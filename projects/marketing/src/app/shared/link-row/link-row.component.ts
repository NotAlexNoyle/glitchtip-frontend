import {
  Component,
  ChangeDetectionStrategy,
  booleanAttribute,
  input,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatIconModule } from "@angular/material/icon";

/** A link as a row: optional icon, title, one-line description and an arrow. */
@Component({
  selector: "mkt-link-row",
  imports: [RouterLink, MatIconModule, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: "./link-row.component.html",
  styleUrl: "./link-row.component.scss",
  host: { "[class.inset]": "inset()" },
})
export class LinkRowComponent {
  readonly title = input.required<string>();
  readonly description = input("");
  readonly icon = input("");
  /** In-site route. */
  readonly link = input<string | readonly string[]>();
  /** Outside URL, opened in a new tab. */
  readonly href = input<string>();
  /** Inside a panel: pad the row off the panel edges. */
  readonly inset = input(false, { transform: booleanAttribute });
}
