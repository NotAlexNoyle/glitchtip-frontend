import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
} from "@angular/core";

/** Card-less page container: one centered, width-capped column, matching the home page. */
@Component({
  selector: "mkt-page-shell",
  template: `<div class="page-shell"><ng-content /></div>`,
  styleUrl: "./page-shell.component.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.Emulated,
})
export class PageShellComponent {}
