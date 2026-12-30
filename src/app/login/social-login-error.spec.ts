// Type-only: declares the $localize global for the spec program.
import type {} from "@angular/localize/init";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { importProvidersFrom } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import {
  provideRouter,
  Router,
  withComponentInputBinding,
} from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";
import { MicroSentryModule } from "@micro-sentry/angular";
import { AuthService } from "../auth.service";
import { AuthenticationService } from "../api/allauth/authentication.service";
import { client } from "../shared/api/api";
import { FinalizeLogin } from "./finalize-login";
import { LoginComponent } from "./login";
import { LoginService } from "./login.service";
import { Register } from "../register/register";

const unauthenticated = (flows: unknown[] = []) =>
  ({
    error: { status: 401, data: { flows }, meta: { is_authenticated: false } },
  }) as unknown as Awaited<
    ReturnType<AuthenticationService["getAuthenticationStatus"]>
  >;

describe("Failed social login", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    vi.spyOn(client, "GET").mockResolvedValue({
      data: { socialApps: [] },
      response: new Response(null, { status: 200 }),
    } as unknown as Awaited<ReturnType<typeof client.GET>>);
    TestBed.configureTestingModule({
      providers: [
        importProvidersFrom(MicroSentryModule.forRoot({})),
        provideRouter(
          [
            { path: "login/finalize", component: FinalizeLogin },
            { path: "login", component: LoginComponent },
            { path: "register", component: Register },
            { path: "login/:org-slug", component: LoginComponent },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
  });

  async function finalize(query: string, flows: unknown[] = []) {
    vi.spyOn(
      TestBed.inject(AuthenticationService),
      "getAuthenticationStatus",
    ).mockResolvedValue(unauthenticated(flows));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl("/login/finalize" + query);
    await TestBed.inject(AuthService).checkServerAuthStatus();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const errors: Element[] = [
      ...harness.fixture.nativeElement.querySelectorAll("mat-error"),
    ];
    return {
      url: TestBed.inject(Router).url,
      errors: errors.map((element) => element.textContent?.trim()).join(),
    };
  }

  it("shows the error on the login page and keeps next", async () => {
    const { url, errors } = await finalize(
      "?next=%2Facme%2Fissues&error=cancelled&error_process=login",
    );
    expect(url).toBe("/login?next=%2Facme%2Fissues&error=cancelled");
    expect(errors).toContain("cancelled or access was denied");
  });

  it("returns to the organization's login page", async () => {
    const { url, errors } = await finalize("?org=acme&error=unknown");
    expect(url).toBe("/login/acme?error=unknown");
    expect(errors).toContain("The login couldn't be completed");
  });

  it("explains a signup that could not be completed", async () => {
    const { errors } = await finalize("", [
      { id: "login" },
      { id: "provider_signup", is_pending: true },
    ]);
    expect(errors).toContain("An account couldn't be created");
  });

  it("does not show text from the URL", async () => {
    const { errors } = await finalize("?error=Call%20555-0100");
    expect(errors).toContain("The login couldn't be completed");
    expect(errors).not.toContain("555");
  });

  it("shows no error when there is none", async () => {
    const { url, errors } = await finalize("", [{ id: "provider_signup" }]);
    expect(url).toBe("/login");
    expect(errors).toBe("");
  });

  it("shows the backend's fallback error", async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl("/login?socialLoginError=true");
    harness.detectChanges();
    expect(harness.fixture.nativeElement.textContent).toContain(
      "The login couldn't be completed",
    );
  });

  it("comes back through finalize from login and register", async () => {
    const redirect = vi
      .spyOn(TestBed.inject(AuthenticationService), "providerRedirect")
      .mockImplementation(() => undefined);
    const harness = await RouterTestingHarness.create();
    const service = TestBed.inject(LoginService);
    service.socialLogin("github");
    await harness.navigateByUrl("/login/acme?next=%2Fa%3Fb%3D1");
    service.socialLogin("acme-oidc", "acme");
    const register = await harness.navigateByUrl(
      "/register?next=%2Foauth%2Fauthorize",
      Register,
    );
    register.onSocialApp({ provider: "github" } as Parameters<
      typeof register.onSocialApp
    >[0]);
    expect(redirect.mock.calls.map((call) => call[1])).toEqual([
      "/login/finalize",
      "/login/finalize?next=%2Fa%3Fb%3D1&org=acme",
      "/login/finalize?next=%2Foauth%2Fauthorize",
    ]);
  });
});
