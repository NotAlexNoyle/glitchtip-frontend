import type {} from "@angular/localize/init";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";
import { MicroSentryModule } from "@micro-sentry/angular";
import { client } from "../shared/api/api";
import { AuthService } from "../auth.service";
import { LoginComponent } from "./login";
import { LoginService } from "./login.service";

const MFA = { id: "mfa_authenticate", types: ["totp"], is_pending: true };

const answer = (status: number, flows: object[] = []) => ({
  data: undefined,
  error: { status, data: { flows }, errors: [] },
  response: new Response(null, { status }),
});

describe("LoginComponent after a refused login", () => {
  let harness: RouterTestingHarness;
  const text = () => {
    harness.detectChanges();
    return harness.routeNativeElement!.textContent;
  };

  beforeEach(async () => {
    vi.spyOn(client, "GET").mockImplementation((async () => ({
      data: { socialApps: [] },
      response: new Response(null, { status: 200 }),
    })) as unknown as typeof client.GET);
    TestBed.configureTestingModule({
      imports: [MicroSentryModule.forRoot({})],
      providers: [
        provideRouter([
          { path: "login", component: LoginComponent },
          { path: "login/:org-slug", component: LoginComponent },
        ]),
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it("only suggests the profile page for providers it offers", async () => {
    await harness.navigateByUrl("/login?socialLoginError=signup_incomplete");
    expect(text()).toContain("connect it from your profile");
    await harness.navigateByUrl(
      "/login/acme?socialLoginError=signup_incomplete",
    );
    expect(text()).toContain("couldn't be completed");
    expect(text()).not.toContain("profile");
  });

  it("drops the social login's error once a password is tried", async () => {
    const login = await harness.navigateByUrl(
      "/login?socialLoginError=permission_denied",
      LoginComponent,
    );
    expect(text()).toContain("isn't allowed to log in here");
    vi.spyOn(client, "POST").mockResolvedValue(answer(401, [MFA]) as never);
    login.form.setValue({ email: "a@example.com", password: "password" });
    login.onSubmit();
    await vi.waitFor(() => expect(text()).toContain("Verification Code"));
    expect(text()).not.toContain("isn't allowed to log in here");
  });

  it.each([
    ["TOTP", "POST", 401, true],
    ["TOTP", "POST", 409, true],
    ["TOTP", "POST", 400, false],
    ["webauthn", "GET", 409, true],
  ] as const)(
    "%s %s answered with %i ends the login: %s",
    async (method, verb, status, ends) => {
      TestBed.inject(AuthService).mfaFlows.set([MFA] as never);
      await harness.navigateByUrl("/login");
      expect(text()).toContain("Verification Code");
      vi.spyOn(client, verb).mockResolvedValue(answer(status) as never);
      const service = TestBed.inject(LoginService);
      await (method === "TOTP"
        ? service.totpAuthenticate("123456")
        : service.webAuthnAuthenticate());
      expect(text().includes("Verification Code")).toBe(!ends);
      expect(text().includes("no longer allowed")).toBe(ends);
    },
  );
});
