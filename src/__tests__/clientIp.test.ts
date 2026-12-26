import { afterEach, describe, expect, it, vi } from "vitest";
import { getClientIp } from "@/lib/clientIp";

const req = (headers: Record<string, string>) => ({
  headers: new Headers(headers),
});

describe("getClientIp", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("ignores a made-up Netlify header on Vercel", () => {
    const spoofed = {
      "x-nf-client-connection-ip": "6.6.6.6",
      "x-forwarded-for": "198.51.100.4",
    };
    expect(getClientIp(req({ ...spoofed, "x-vercel-id": "lhr1::abc" }))).toBe(
      "198.51.100.4",
    );
    vi.stubEnv("VERCEL", "1");
    expect(getClientIp(req(spoofed))).toBe("198.51.100.4");
  });

  it("can't be fooled on Netlify by a made-up Vercel header", () => {
    expect(
      getClientIp(
        req({
          "x-vercel-id": "fake",
          "x-nf-client-connection-ip": "203.0.113.9",
          "x-forwarded-for": "6.6.6.6, 203.0.113.9",
        }),
      ),
    ).toBe("203.0.113.9");
  });

  it("prefers Netlify's own client header over anything the client sent", () => {
    expect(
      getClientIp(
        req({
          "x-nf-client-connection-ip": "203.0.113.9",
          "x-forwarded-for": "1.1.1.1, 203.0.113.9",
        }),
      ),
    ).toBe("203.0.113.9");
  });

  it("uses the right-most forwarded hop, not a spoofed left-most one", () => {
    expect(
      getClientIp(req({ "x-forwarded-for": "6.6.6.6, 198.51.100.4" })),
    ).toBe("198.51.100.4");
  });

  it("falls back to x-real-ip, then null", () => {
    expect(getClientIp(req({ "x-real-ip": "192.0.2.1" }))).toBe("192.0.2.1");
    expect(getClientIp(req({}))).toBeNull();
  });
});
