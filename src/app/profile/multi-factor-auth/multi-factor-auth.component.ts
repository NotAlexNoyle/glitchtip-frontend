import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  inject,
} from "@angular/core";

import { MultiFactorAuthService } from "./multi-factor-auth.service";
import { TOTPComponent } from "./totp/totp.component";
import { WebAuthnComponent } from "./webauthn/webauthn.component";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { SettingsSectionComponent } from "src/app/shared/settings-section/settings-section.component";
import { SkeletonComponent } from "src/app/shared/skeleton/skeleton.component";
import { LoadingRegionComponent } from "src/app/shared/skeleton/loading-region.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";
import { VerifyEmailBannerComponent } from "src/app/shared/verify-email-banner/verify-email-banner.component";

@Component({
  selector: "gt-multi-factor-auth",
  templateUrl: "./multi-factor-auth.component.html",
  styleUrls: ["./multi-factor-auth.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TOTPComponent,
    WebAuthnComponent,
    VerifyEmailBannerComponent,
    LoadErrorComponent,
    PanelComponent,
    SettingsSectionComponent,
    SkeletonComponent,
    LoadingRegionComponent,
    SkeletonRowsComponent,
  ],
})
export class MultiFactorAuthComponent implements OnInit {
  private service = inject(MultiFactorAuthService);

  loaded = this.service.loaded;
  failed = this.service.failed;

  retry() {
    this.service.reload();
  }

  ngOnInit() {
    this.service.reload();
  }
}
