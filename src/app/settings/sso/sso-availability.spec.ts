import type {} from "@angular/localize/init";
import { afterEach, describe, expect, it, vi } from "vitest";
import { signal, Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { MicroSentryModule } from "@micro-sentry/angular";
import { OrganizationsService } from "src/app/api/organizations.service";
import { LoginComponent } from "src/app/login/login";
import { MainNavComponent } from "src/app/main-nav/main-nav/main-nav.component";
import { client } from "src/app/shared/api/api";
import { SsoComponent } from "./sso";
import { SsoProviderFormComponent } from "./sso-provider-form";

const provider = {
  id: 1,
  name: "Acme",
  brand: "openid_connect",
  clientID: "c",
  serverUrl: "https://sso.example.com",
};

describe("organization SSO availability", () => {
  afterEach(() => vi.restoreAllMocks());

  function setUp({ available = false, settings = {}, providers = [] as {}[] }) {
    vi.spyOn(client, "GET").mockImplementation((async (url: string) => ({
      data: url.endsWith("/social-apps/") ? providers : settings,
      response: new Response(null, { status: 200 }),
    })) as unknown as typeof client.GET);
    TestBed.configureTestingModule({
      imports: [MicroSentryModule.forRoot({})],
      providers: [
        provideRouter([]),
        {
          provide: OrganizationsService,
          useValue: {
            activeOrganizationSlug: signal("acme"),
            activeOrganization: signal(undefined),
            organizations: signal([]),
            initialLoad: signal(true),
            organizationsCount: signal(1),
            canWriteOrg: signal(true),
            ssoAvailable: signal(available),
            orgPath: () => ({}),
          },
        },
      ],
    });
  }

  async function render<T>(component: Type<T>, inputs = {}) {
    const fixture = TestBed.createComponent(component);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  const has = (fixture: { nativeElement: HTMLElement }, selector: string) =>
    !!fixture.nativeElement.querySelector(selector);

  it.each([true, false])(
    "offers the menu item and the form when available: %s",
    async (available) => {
      setUp({ available });
      const nav = await render(MainNavComponent);
      const routes = nav.componentInstance
        .visibleOrgMenuItems()
        .map((item) => item.route.at(-1));
      expect(routes).toContain("members");
      expect(routes.includes("sso")).toBe(available);
      const list = await render(SsoComponent, { "org-slug": "acme" });
      expect(has(list, "#new-provider")).toBe(available);
      const form = await render(SsoProviderFormComponent, {
        "org-slug": "acme",
      });
      expect(has(form, "form")).toBe(available);
      for (const page of [list, form]) {
        expect(
          page.nativeElement.textContent.includes("Not included in your plan"),
        ).toBe(!available);
      }
    },
  );

  it("keeps existing providers editable after the plan stops including SSO", async () => {
    setUp({ available: false, providers: [provider] });
    const list = await render(SsoComponent, { "org-slug": "acme" });
    expect(list.nativeElement.textContent).toContain("Acme");
    const form = await render(SsoProviderFormComponent, {
      "org-slug": "acme",
      "provider-id": "1",
    });
    expect(has(form, "form")).toBe(true);
  });

  it("reads availability from the organization", async () => {
    vi.spyOn(client, "GET").mockResolvedValue({
      data: { slug: "acme", ssoAvailable: true },
      response: new Response(null, { status: 200 }),
    } as never);
    const service = TestBed.inject(OrganizationsService);
    service.setActiveOrganizationSlug("acme");
    await vi.waitFor(() => expect(service.ssoAvailable()).toBe(true));
  });

  // Undefined is a server whose settings haven't loaded or failed to
  it.each([
    [true, false],
    [false, true],
    [undefined, true],
  ])(
    "billing %s: links to the organization login page: %s",
    async (billing, linked) => {
      setUp({ settings: { billingEnabled: billing } });
      const login = await render(LoginComponent);
      expect(has(login, 'a[href="/sso-login"]')).toBe(linked);
    },
  );
});
