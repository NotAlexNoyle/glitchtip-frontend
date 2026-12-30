import type {} from "@angular/localize/init";
import { describe, expect, it, vi } from "vitest";
import { signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { MicroSentryModule } from "@micro-sentry/angular";
import { OrganizationsService } from "src/app/api/organizations.service";
import { client } from "src/app/shared/api/api";
import { SsoProviderFormComponent, normalizeIssuer } from "./sso-provider-form";

describe("normalizeIssuer", () => {
  const stored = normalizeIssuer("https://idp.example.com/realms/acme");

  it.each([
    [" https://IDP.example.com/realms/acme/ ", true],
    ["https://idp.example.com:443/realms/acme", true],
    [
      "https://idp.example.com/realms/acme/.well-known/openid-configuration",
      true,
    ],
    ["https://idp.example.com/realms/Acme", false],
    ["https://idp.example.com", false],
    ["idp.example.com", false],
  ])("%s is the same issuer: %s", (url, same) => {
    expect(normalizeIssuer(url) === stored).toBe(same);
  });
});

describe("SsoProviderFormComponent", () => {
  it("doesn't ask for the secret again once a new issuer is saved", async () => {
    const provider = {
      id: 1,
      name: "Acme",
      brand: "openid_connect",
      clientID: "c",
      serverUrl: "https://old.example.com",
      isApproved: true,
    };
    const response = new Response(null, { status: 200 });
    let loads = 0;
    vi.spyOn(client, "GET").mockImplementation((async (url: string) => {
      if (!url.endsWith("/social-apps/")) return { data: {}, response };
      // The reload after saving never answers
      return loads++ ? new Promise(() => {}) : { data: [provider], response };
    }) as unknown as typeof client.GET);
    const saved = {
      ...provider,
      serverUrl: "https://new.example.com",
      isApproved: false,
    };
    vi.spyOn(client, "PUT").mockResolvedValue({
      data: saved,
      response,
    } as never);
    TestBed.configureTestingModule({
      imports: [MicroSentryModule.forRoot({})],
      providers: [
        provideRouter([]),
        {
          provide: OrganizationsService,
          useValue: {
            canWriteOrg: signal(true),
            orgPath: (slug: string) => ({ organization_id_or_slug: slug }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(SsoProviderFormComponent);
    fixture.componentRef.setInput("org-slug", "acme");
    fixture.componentRef.setInput("provider-id", "1");
    const form = fixture.componentInstance;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(form.form.value.name).toBe("Acme");
    });

    form.form.patchValue({ serverUrl: "https://new.example.com/" });
    fixture.detectChanges();
    expect(form.form.valid).toBe(false);
    form.form.patchValue({ clientSecret: "s" });
    form.form.markAllAsTouched();
    await form.onSubmit();
    fixture.detectChanges();
    expect(form.issuerChanged()).toBe(false);
    expect(form.form.valid).toBe(true);
    expect(form.form.controls.clientSecret.touched).toBe(false);
    expect(fixture.nativeElement.textContent).toContain("approv");
  });
});
