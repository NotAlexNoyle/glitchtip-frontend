import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { StatusPillComponent } from "../../status-pill/status-pill.component";
import { SkeletonComponent } from "../../skeleton/skeleton.component";

@Component({
  selector: "gt-page-header",
  imports: [MatIconModule, StatusPillComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: "./page-header.component.html",
  styleUrl: "./page-header.component.scss",
  host: {
    "[attr.title]": "null",
    "[class.gt-page-header--compact]": "compact()",
  },
})
export class PageHeaderComponent {
  /** null while the record loads: the header keeps its frame and shows bars. */
  readonly title = input.required<string | null>();
  readonly subtitle = input<string | null>(null);
  /** With a null title, draw a bar where the subtitle will be. */
  readonly reserveSubtitle = input(false, { transform: booleanAttribute });
  readonly icon = input<string | null>(null);
  readonly status = input<string | null>(null);
  readonly statusColor = input("var(--mat-sys-outline)");
  /** One line for a settings page; data pages keep the full header. */
  readonly compact = input(false, { transform: booleanAttribute });
}
