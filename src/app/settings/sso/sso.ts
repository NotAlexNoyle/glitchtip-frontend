import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { OrganizationsService } from "src/app/api/organizations.service";
import { CopyInputComponent } from "src/app/shared/copy-input/copy-input.component";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";
import { EmptyStateComponent } from "src/app/shared/empty-state/empty-state.component";
import { ListComponent } from "src/app/shared/list/list.component";
import { ListRowComponent } from "src/app/shared/list/list-row.component";
import { ListRowLinkComponent } from "src/app/shared/list/list-row-link.component";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { SettingsSectionComponent } from "src/app/shared/settings-section/settings-section.component";
import { TopAppBar } from "src/app/shared/top-app-bar/top-app-bar";
import { SSO_ICON } from "./sso-icon";
import { SsoProvider, SsoService } from "./sso.service";

@Component({
  selector: "gt-sso",
  templateUrl: "./sso.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatButtonModule,
    TopAppBar,
    PanelComponent,
    EmptyStateComponent,
    LoadErrorComponent,
    SkeletonRowsComponent,
    SettingsSectionComponent,
    ListComponent,
    ListRowComponent,
    ListRowLinkComponent,
    CopyInputComponent,
  ],
})
export class SsoComponent {
  #ssoService = inject(SsoService);
  #orgService = inject(OrganizationsService);

  orgSlug = input.required<string>({ alias: "org-slug" });
  icon = SSO_ICON;
  canWriteOrg = this.#orgService.canWriteOrg;
  providers = this.#ssoService.providers;
  accessLoaded = this.#orgService.accessLoaded;
  orgFailed = this.#orgService.activeOrganizationFailed;
  loaded = this.#ssoService.loaded;
  failed = this.#ssoService.failed;
  /** The same for every provider; the server builds it with its own host. */
  loginUrl = computed(() => this.providers()[0]?.loginUrl ?? "");

  constructor() {
    effect(() => {
      // Listing needs manager or above, so members don't fetch at all.
      this.#ssoService.setOrganization(
        this.canWriteOrg() ? this.orgSlug() : null,
      );
    });
  }

  retryOrg() {
    this.#orgService.refreshActiveOrganization();
  }

  retryProviders() {
    this.#ssoService.reload();
  }

  providerLabel(provider: SsoProvider) {
    if (provider.brand === "google") {
      return "Google";
    }
    return provider.serverUrl ?? $localize`OpenID Connect`;
  }
}
