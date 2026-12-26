import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { quizPepper } from "@/lib/quizPepper.server";

describe("quizPepper", () => {
  beforeEach(() => {
    vi.stubEnv("QUIZ_SECURITY_PEPPER", "");
    vi.stubEnv("WEBHOOK_SECRET", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("refuses to run on a guessable default", () => {
    expect(() => quizPepper()).toThrow(/QUIZ_SECURITY_PEPPER/);
  });

  it("uses WEBHOOK_SECRET until a dedicated value is set", () => {
    vi.stubEnv("WEBHOOK_SECRET", "webhook");
    expect(quizPepper()).toBe("webhook");
    vi.stubEnv("QUIZ_SECURITY_PEPPER", "dedicated");
    expect(quizPepper()).toBe("dedicated");
  });
});
