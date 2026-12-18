import { Component, ChangeDetectionStrategy, signal } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";
import { LoadingOverlayComponent } from "src/app/shared/loading-overlay/loading-overlay.component";
import { LoadingButtonComponent } from "src/app/shared/loading-button/loading-button.component";
import { EmptyStateComponent } from "src/app/shared/empty-state/empty-state.component";
import { PreviewDocComponent } from "../docs/preview-doc.component";

type Phase = "first-load" | "data" | "reloading" | "error" | "empty";

interface Release {
  version: string;
  note: string;
  events: string;
}

const RELEASES: Release[] = [
  { version: "v2.4.1", note: "Checkout retries on timeout", events: "1,204" },
  { version: "v2.4.0", note: "New payment form", events: "3,410" },
  { version: "v2.3.7", note: "Fix login redirect", events: "88" },
];

/** The loading-state rulebook: one treatment per kind of loading, on every page. */
@Component({
  selector: "preview-loading-states",
  imports: [
    MatButtonModule,
    MatSlideToggleModule,
    PanelComponent,
    SkeletonRowsComponent,
    LoadErrorComponent,
    LoadingOverlayComponent,
    LoadingButtonComponent,
    EmptyStateComponent,
    PreviewDocComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .ls-table {
        width: 100%;
        border-collapse: collapse;
        font: var(--mat-sys-body-medium);
      }
      .ls-table th,
      .ls-table td {
        padding: var(--gt-space-2) var(--gt-space-3);
        border-bottom: 1px solid var(--mat-sys-outline-variant);
        text-align: start;
        vertical-align: top;
      }
      .ls-table th {
        font: var(--mat-sys-label-medium);
        color: var(--mat-sys-on-surface-variant);
      }
      .ls-table code {
        white-space: nowrap;
      }
      .ls-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--gt-space-2);
        margin-bottom: var(--gt-space-3);
      }
      .ls-phase {
        margin-inline-start: auto;
        font: var(--mat-sys-label-medium);
        color: var(--mat-sys-on-surface-variant);
      }
      .ls-row {
        display: grid;
        grid-template-columns: 6rem 1fr 4rem 6rem;
        align-items: center;
        gap: var(--gt-space-4);
        min-height: 48px;
        padding-inline: var(--gt-space-4);
      }
      .ls-row + .ls-row {
        border-top: 1px solid var(--mat-sys-outline-variant);
      }
      .ls-row > :nth-child(3) {
        justify-self: end;
      }
      .ls-row > :last-child {
        justify-self: end;
      }
    `,
  ],
  template: `
    <preview-doc
      title="Loading states"
      status="stable"
      description="Every page picks its loading treatment by what is loading, never per page. The page frame renders at once and shows whatever is already known; a region with no data yet shows a skeleton in its final shape; a region that already has data keeps it under the loading overlay; spinners live only inside the control that started an action. Loading always ends in data, an empty state, or an error."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      a11y="Mark a loading region role=status with aria-busy=true and one visually hidden line naming what loads (Loading releases). Skeleton bars are aria-hidden. Keep one busy signal per region: the overlay's bar, or a skeleton, never both, and no extra spinner in the pagination."
      [code]="code"
    >
      <div class="preview-section">
        <div class="preview-section__title">Pick the treatment</div>
        <table class="ls-table">
          <thead>
            <tr>
              <th>What is loading</th>
              <th>Treatment</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            @for (r of rules; track r.what) {
              <tr>
                <td>{{ r.what }}</td>
                <td>{{ r.treatment }}</td>
                <td
                  ><code>{{ r.use }}</code></td
                >
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="preview-section">
        <div class="preview-section__title">One region, every state</div>
        <p class="preview-section__note">
          The panel frame and title never change. Only what is inside does, and
          the panel keeps its height from skeleton to rows to reload.
        </p>
        <div class="ls-controls">
          <button mat-stroked-button (click)="firstLoad()">First load</button>
          <button
            mat-stroked-button
            [disabled]="phase() !== 'data'"
            (click)="reload()"
          >
            Change filter
          </button>
          <mat-slide-toggle
            [checked]="failNext()"
            (change)="failNext.set($event.checked)"
            >Fail next load</mat-slide-toggle
          >
          <mat-slide-toggle
            [checked]="emptyNext()"
            (change)="emptyNext.set($event.checked)"
            >Next load is empty</mat-slide-toggle
          >
          <span class="ls-phase">{{ phaseLabel[phase()] }}</span>
        </div>
        <gt-panel title="Releases" flush>
          @switch (phase()) {
            @case ("first-load") {
              <gt-skeleton-rows
                [columns]="['6rem', '1fr', '4rem', '6rem']"
                [chips]="[3]"
                [rows]="3"
                label="Loading releases"
              />
            }
            @case ("error") {
              <gt-load-error
                title="Releases could not be loaded"
                (retry)="firstLoad()"
              />
            }
            @case ("empty") {
              <gt-empty-state
                icon="rocket_launch"
                title="No releases yet"
                message="Releases appear here once an SDK reports one."
              />
            }
            @default {
              <gt-loading-overlay
                [loading]="phase() === 'reloading'"
                label="Loading releases"
              >
                @for (r of rows(); track r.version) {
                  <div class="ls-row">
                    <span class="gt-mono">{{ r.version }}</span>
                    <span>{{ r.note }}</span>
                    <span>{{ r.events }}</span>
                    <gt-loading-button
                      buttonStyle="stroked"
                      buttonText="Archive"
                      [loading]="busy() === r.version"
                      (buttonClick)="archive(r.version)"
                    />
                  </div>
                }
              </gt-loading-overlay>
            }
          }
        </gt-panel>
      </div>
    </preview-doc>
  `,
})
export class LoadingStatesPreview {
  readonly phase = signal<Phase>("data");
  readonly rows = signal<Release[]>(RELEASES);
  readonly busy = signal<string | null>(null);
  readonly failNext = signal(false);
  readonly emptyNext = signal(false);
  readonly phaseLabel: Record<Phase, string> = {
    "first-load": "First load: skeleton",
    data: "Data",
    reloading: "Reload: overlay over old rows",
    error: "Error: says what failed, offers retry",
    empty: "Empty: only after the load finished",
  };

  readonly rules = [
    {
      what: "Moving to a page",
      treatment:
        "Frame (top bar, title, tabs) renders at once, with any data already known, such as the clicked list row",
      use: "page template",
    },
    {
      what: "First load of repeating rows",
      treatment: "Rows with the real tracks, inside the real panel",
      use: "gt-skeleton-rows",
    },
    {
      what: "First load of a detail page",
      treatment: "The header band in grey; tabs and panels real",
      use: "gt-record-skeleton",
    },
    {
      what: "First load of a form",
      treatment: "Real section titles; empty fields and button",
      use: "gt-form-skeleton",
    },
    {
      what: "First load of a chart",
      treatment: "The real panel and title, one block at the chart's height",
      use: 'gt-skeleton shape="block"',
    },
    {
      what: "A region that already has data",
      treatment: "Keep the data, dimmed, with a bar across the top",
      use: "gt-loading-overlay + keepPreviousValue",
    },
    {
      what: "An action the user started",
      treatment: "Spinner inside that control only",
      use: "gt-loading-button",
    },
    {
      what: "A menu, a region under 3 rows, a fast endpoint",
      treatment: "One labelled line, or nothing",
      use: 'gt-skeleton-rows [rows]="1"; a disabled mat-option in a select',
    },
    {
      what: "A load that failed",
      treatment: "Say what failed and offer Retry; never leave a skeleton",
      use: "region template",
    },
  ];

  firstLoad() {
    this.phase.set("first-load");
    this.settle(1400);
  }

  reload() {
    this.phase.set("reloading");
    this.settle(1200);
  }

  archive(version: string) {
    this.busy.set(version);
    setTimeout(() => {
      this.busy.set(null);
      this.rows.update((rows) => rows.filter((r) => r.version !== version));
    }, 1000);
  }

  private settle(ms: number) {
    setTimeout(() => {
      if (this.failNext()) {
        this.failNext.set(false);
        this.phase.set("error");
      } else if (this.emptyNext()) {
        this.emptyNext.set(false);
        this.phase.set("empty");
      } else {
        this.rows.set(RELEASES);
        this.phase.set("data");
      }
    }, ms);
  }

  readonly whenToUse = [
    "Any page, panel, table, chart or menu that waits on the API",
    "Deciding between a skeleton, the overlay and a spinner: the table above decides, not the page",
  ];
  readonly dos = [
    "Render the page frame and every heading before data arrives",
    "Show what you already know, such as a clicked list row, and load the rest",
    "Pick the skeleton by content (rows, header, form, chart, value), never per page",
    "Keep old data on screen during a reload",
    "End every load in data, an empty state or an error with Retry",
  ];
  readonly donts = [
    "Blank the whole page, or the top bar, while it loads",
    "Write Loading… as text, or center a spinner in an empty panel",
    "Build a page-specific skeleton with its own CSS, or fake chart axes and data",
    "Collapse a region back to a skeleton on a filter or time range change",
    "Show an empty state while the request is still running",
    "Stack two busy signals on one region, such as the overlay plus a pagination spinner",
  ];
  readonly code = `<!-- Region template: first load, reload, empty, error -->
@if (failed()) {
  <gt-load-error title="Releases could not be loaded" (retry)="reload()" />
} @else if (rows(); as rows) {
  <gt-loading-overlay [loading]="loading()" label="Loading releases">
    @if (rows.length) { <!-- table --> } @else { <gt-empty-state ... /> }
  </gt-loading-overlay>
} @else if (loading()) {
  <gt-skeleton-rows [columns]="['1fr', '8rem']" label="Loading releases" />
}

// State: hasValue() drops on any error, so failed covers a failed reload too.
#state = loadState(this.resource); // { loaded, failed, reloading }
rows = keepPreviousValue(() => resourceValue(this.resource));
// A record loader: null on 404, any other failure throws so the page can retry.
return nullIfNotFound(data, response);`;
}
