import {
  Component,
  Input,
  output,
  ChangeDetectionStrategy,
} from "@angular/core";
import type { components } from "src/app/api/api-schema";

import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatToolbarModule } from "@angular/material/toolbar";
import { SkeletonComponent } from "src/app/shared/skeleton/skeleton.component";

type Organization = components["schemas"]["OrganizationDetailSchema"];

@Component({
  selector: "gt-mobile-nav-toolbar",
  templateUrl: "./mobile-nav-toolbar.component.html",
  styleUrls: ["./mobile-nav-toolbar.component.scss"],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    SkeletonComponent,
  ],
})
export class MobileNavToolbarComponent {
  @Input() activeOrg: Organization | null | undefined;
  readonly buttonClicked = output();
}
