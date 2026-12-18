import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import {
  MatCard,
  MatCardContent,
  MatCardHeader,
  MatCardTitle,
} from "@angular/material/card";
import { SettingsService } from "../api/settings.service";
import { MatDivider } from "@angular/material/divider";
import { MatHint } from "@angular/material/form-field";
import { NgTemplateOutlet } from "@angular/common";
import { SkeletonComponent } from "../shared/skeleton/skeleton.component";
import { MarkdownComponent, provideMarkdown } from "ngx-markdown";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";

@Component({
  selector: "gt-system-info",
  imports: [
    LoadErrorComponent,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatDivider,
    MatHint,
    MarkdownComponent,
    NgTemplateOutlet,
    SkeletonComponent,
  ],
  providers: [provideMarkdown()],
  templateUrl: "./system-info.component.html",
  styleUrls: ["./system-info.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemInfoComponent {
  private settingsService = inject(SettingsService);

  settled = this.settingsService.settled;
  failed = this.settingsService.failed;
  retry() {
    this.settingsService.reload();
  }
  enableOrganizationCreate = this.settingsService.enableOrganizationCreation;
  enableUserRegistration = this.settingsService.enableUserRegistration;
  serverTimeZone = this.settingsService.serverTimeZone;
  version = this.settingsService.version;
  instanceName = this.settingsService.instanceName;
}
