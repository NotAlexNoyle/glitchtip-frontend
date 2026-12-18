import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from "@angular/core";
import { MatTabsModule } from "@angular/material/tabs";
import { PageHeaderComponent } from "../detail/page-header/page-header.component";
import { RecordBandComponent } from "../record-band/record-band.component";
import { SkeletonComponent } from "./skeleton.component";

const TAB_WIDTHS = ["6rem", "6.5rem", "5.5rem", "4.5rem", "6rem"];

/** A record page's band on first load, built from the real band, header and tabs. */
@Component({
  selector: "gt-record-skeleton",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatTabsModule,
    PageHeaderComponent,
    RecordBandComponent,
    SkeletonComponent,
  ],
  host: { role: "status", "aria-busy": "true" },
  template: `
    <span class="cdk-visually-hidden">{{ label() }}</span>
    <gt-record-band [summary]="summary()">
      <gt-page-header [title]="null" [reserveSubtitle]="subtitle()" />
      <!-- The page's own summary; inert because the label above speaks for it. -->
      <div slot="summary" inert>
        <ng-content select="[slot=summary]" />
      </div>
      @if (tabs()) {
        <nav
          slot="tabs"
          mat-tab-nav-bar
          mat-stretch-tabs="false"
          disablePagination
          aria-hidden="true"
          [tabPanel]="panel"
        >
          @for (w of tabList(); track $index) {
            <a mat-tab-link disabled><gt-skeleton [width]="w" /></a>
          }
        </nav>
      }
    </gt-record-band>
    <!-- Required by the tab bar; never shown. -->
    <mat-tab-nav-panel #panel />
  `,
  styles: `
    :host {
      display: block;
    }
    mat-tab-nav-panel {
      display: none;
    }
  `,
})
export class RecordSkeletonComponent {
  readonly label = input.required<string>();
  /** Reserve the line under the title, for records that have one (an issue's culprit). */
  readonly subtitle = input(false, { transform: booleanAttribute });
  readonly tabs = input(0, { transform: numberAttribute });
  readonly summary = input<"line" | "strip">("line");

  protected readonly tabList = computed(() => TAB_WIDTHS.slice(0, this.tabs()));
}
