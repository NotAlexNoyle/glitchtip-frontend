import { describe, expect, it } from "vitest";
import { socialLoginErrorMessage } from "./social-login-error";

describe("socialLoginErrorMessage", () => {
  it("never repeats an unknown code from the URL", () => {
    const message = socialLoginErrorMessage("call 555-0100 for help", "login");
    expect(message).not.toContain("555");
    expect(message).toBe(socialLoginErrorMessage("unknown", "login"));
  });
});
