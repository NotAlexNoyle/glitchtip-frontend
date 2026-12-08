import { beforeEach, describe, expect, it, vi } from "vitest";
import { computed, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { OrganizationFrameComponent } from "./organization.component";
import { OrganizationsService } from "../api/organizations.service";
import { SettingsService } from "../api/settings.service";
import { SubscriptionService } from "../api/subscriptions/subscription.service";
import { UserService } from "../api/user/user.service";

describe("OrganizationFrameComponent org sync", () => {
  const selected = signal<string | null>(null);
  const organizations = signal([{ slug: "free-org" }, { slug: "paid-org" }]);
  let navigate: ReturnType<typeof vi.spyOn>;

  function render(urlSlug: string) {
    const fixture = TestBed.createComponent(OrganizationFrameComponent);
    fixture.componentRef.setInput("org-slug", urlSlug);
    fixture.detectChanges();
    navigate.mockClear();
    return fixture;
  }

  beforeEach(async () => {
    selected.set(null);
    await TestBed.configureTestingModule({
      imports: [OrganizationFrameComponent],
      providers: [
        provideRouter([]),
        {
          provide: OrganizationsService,
          useValue: {
            organizations,
            organizationsResource: { hasValue: () => true },
            activeOrganizationSlug: computed(
              () => selected() ?? organizations()[0]?.slug ?? null,
            ),
            activeOrganization: signal(undefined),
            setActiveOrganizationSlug: (slug: string | null) =>
              selected.set(slug),
          },
        },
        {
          provide: SettingsService,
          useValue: { billingEnabled: signal(false) },
        },
        { provide: SubscriptionService, useValue: {} },
        {
          provide: UserService,
          useValue: { throttleWarningDismissedOrgs: signal([]) },
        },
      ],
    }).compileComponents();
    navigate = vi
      .spyOn(TestBed.inject(Router), "navigate")
      .mockResolvedValue(true);
  });

  it("follows the URL when it changes (Back), without navigating back to the picker's org", () => {
    const fixture = render("paid-org");

    fixture.componentRef.setInput("org-slug", "free-org");
    fixture.detectChanges();

    expect(selected()).toBe("free-org");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("navigates to the org chosen in the picker", () => {
    const fixture = render("free-org");

    selected.set("paid-org");
    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate.mock.calls[0][0]).toEqual(["../", "paid-org"]);
    // A push, so Back returns to the org the user switched from.
    expect(navigate.mock.calls[0][1]).toMatchObject({ replaceUrl: false });
  });

  it("replaces the URL of an org the user can't see, so Back doesn't return to it", () => {
    const fixture = render("paid-org");

    fixture.componentRef.setInput("org-slug", "deleted-org");
    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate.mock.calls[0][0]).toEqual(["../", "free-org"]);
    expect(navigate.mock.calls[0][1]).toMatchObject({ replaceUrl: true });
  });
});
