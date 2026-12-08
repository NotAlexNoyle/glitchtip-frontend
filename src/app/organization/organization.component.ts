import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  OnDestroy,
  OnInit,
  untracked,
} from "@angular/core";
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterOutlet,
} from "@angular/router";
import { filter, Subscription } from "rxjs";
import { OrganizationsService } from "../api/organizations.service";
import { SettingsService } from "../api/settings.service";
import { SubscriptionService } from "../api/subscriptions/subscription.service";
import { UserService } from "../api/user/user.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { OverLimitSnackbar } from "./over-limit-snackbar/over-limit-snackbar";

@Component({
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationFrameComponent implements OnDestroy, OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  settings = inject(SettingsService);
  subscription = inject(SubscriptionService);
  user = inject(UserService);
  private snackBar = inject(MatSnackBar);
  private childRoutePath: string[] = [];
  private subscriptions: Subscription[] = [];
  // Orgs whose throttle warning has already been opened this session.
  private throttleWarningShownFor = new Set<string>();
  organizationService = inject(OrganizationsService);
  orgSlug = input.required<string>({ alias: "org-slug" });

  constructor() {
    // The active org is held twice: in the URL and in OrganizationsService,
    // which the org picker sets. A URL change (Back, Forward, a link) moves the
    // active org to the URL's org; a picker change moves the URL to the active
    // org. This effect must be declared first: effects run in declaration
    // order, so by the time the next one runs after a URL change the two
    // already agree. Otherwise it would see the old picker org as a mismatch
    // and navigate forward to it again, trapping the Back button.
    effect(() => {
      const orgSlug = this.orgSlug();
      untracked(() =>
        this.organizationService.setActiveOrganizationSlug(orgSlug),
      );
    });

    effect(() => {
      const organizations = this.organizationService.organizations();
      const activeOrganizationSlug =
        this.organizationService.activeOrganizationSlug();
      const orgSlug = untracked(this.orgSlug);
      const loaded = this.organizationService.organizationsResource.hasValue();

      // Once the organizations have loaded, clear an active slug that matches
      // none of them so activeOrganizationSlug falls back to the first org.
      if (
        loaded &&
        !organizations.find((org) => org.slug === activeOrganizationSlug)
      ) {
        this.organizationService.setActiveOrganizationSlug(null);
      }

      // Leaving a URL for an org the user can't see (deleted, left, mistyped)
      // replaces it, so Back past it doesn't land there and redirect again.
      const replaceUrl =
        loaded && !organizations.some((org) => org.slug === orgSlug);
      if (activeOrganizationSlug) {
        if (activeOrganizationSlug !== orgSlug) {
          this.router.navigate(
            ["../", activeOrganizationSlug, ...this.childRoutePath],
            { relativeTo: this.route, replaceUrl },
          );
        }
      } else {
        this.router.navigate(["/"], { replaceUrl });
      }
    });

    effect(() => {
      const billingEnabled = this.settings.billingEnabled();
      const activeOrgSlug = this.organizationService.activeOrganizationSlug();
      if (billingEnabled && activeOrgSlug) {
        this.subscription.checkIfUserHasSubscription(activeOrgSlug);
      }
    });

    effect(() => {
      const activeOrgSlug = this.organizationService.activeOrganizationSlug();
      const billingEnabled = this.settings.billingEnabled();
      const activeOrg = this.organizationService.activeOrganization();
      const warningDismissed = this.user
        .throttleWarningDismissedOrgs()
        .includes(activeOrgSlug);
      const snackbarDurationSeconds = 60;

      if (
        !billingEnabled ||
        !activeOrgSlug ||
        !activeOrg?.eventThrottleRate ||
        warningDismissed
      ) {
        return;
      }

      // A second open stacks a snackbar and fires the first one's
      // afterDismissed, recording a dismissal the customer never made.
      if (this.throttleWarningShownFor.has(activeOrgSlug)) {
        return;
      }
      this.throttleWarningShownFor.add(activeOrgSlug);

      const snackBarRef = this.snackBar.openFromComponent(OverLimitSnackbar, {
        // The remedy is read inside the snackbar: reading overage status here
        // would re-trigger this effect and open a second snackbar.
        data: { activeOrgSlug, throttleRate: activeOrg.eventThrottleRate },
        verticalPosition: "top",
        duration: snackbarDurationSeconds * 1000,
      });

      snackBarRef
        .afterDismissed()
        .subscribe(() => this.user.dismissThrottleWarning(activeOrgSlug));
    });
  }

  ngOnInit() {
    this.extractChildRoutePath();
    this.organizationService.setActiveOrganizationSlug(this.orgSlug());
    this.subscribeToRouteChanges();
  }

  ngOnDestroy() {
    this.subscriptions.map((sub) => sub.unsubscribe());
  }

  private subscribeToRouteChanges() {
    this.subscriptions.push(
      this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => {
          this.extractChildRoutePath();
        }),
    );
  }

  /** Stop at the first dynamic-segment route (`:id`, `:slug`) — never carry per-org IDs across an org switch. */
  private extractChildRoutePath() {
    const segments: string[] = [];
    let child = this.route.firstChild;
    while (child && !child.routeConfig?.path?.includes(":")) {
      for (const segment of child.snapshot.url) {
        segments.push(segment.path);
      }
      child = child.firstChild;
    }
    this.childRoutePath = segments;
  }
}
