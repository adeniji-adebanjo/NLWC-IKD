import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { sendMail } = vi.hoisted(() => ({ sendMail: vi.fn() }));
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail }) },
}));
vi.mock("@/lib/rateLimit", () => ({ rateLimitMiddleware: async () => null }));

import { POST } from "@/app/api/contact/route";

const message = {
  name: "Adébáyọ̀ O'Neil",
  email: "ade@example.com",
  subject: "prayer",
  message: "Please pray <b>with</b> us.",
};

const post = (body: object) =>
  POST(
    new NextRequest("http://localhost/api/contact", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  sendMail.mockReset().mockResolvedValue({});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
  vi.stubEnv("CHURCH_EMAIL_ADDRESS", "church@example.com");
  vi.stubEnv("CHURCH_EMAIL_PASSWORD", "secret");
});

describe("POST /api/contact", () => {
  it("emails the church, with replies going to the sender", async () => {
    expect((await post(message)).status).toBe(200);

    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe("church@example.com");
    expect(mail.replyTo).toEqual({
      name: message.name,
      address: "ade@example.com",
    });
    expect(mail.subject).toContain("Prayer Request");
    expect(mail.text).toContain(message.message);
    expect(mail.html).toContain("&lt;b&gt;with&lt;/b&gt;");
    expect(mail.html).not.toContain("<b>with");
  });

  it("reports a failure when the email can't be sent", async () => {
    sendMail.mockRejectedValue(new Error("connection refused"));
    const res = await post(message);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/couldn't send/);
  });

  it("reports a failure when the mailbox isn't set up", async () => {
    vi.stubEnv("CHURCH_EMAIL_PASSWORD", "");
    expect((await post(message)).status).toBe(503);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("sends nothing when the bot check is missing or the input is invalid", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "key");
    expect((await post(message)).status).toBe(400);
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect((await post({ ...message, email: "nope" })).status).toBe(400);
    expect((await post({ ...message, name: "A\r\nBcc: x" })).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });
});
