import { Component, ChangeDetectionStrategy, signal } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { SkeletonComponent } from "src/app/shared/skeleton/skeleton.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";
import { RecordSkeletonComponent } from "src/app/shared/skeleton/record-skeleton.component";
import { FormSkeletonComponent } from "src/app/shared/skeleton/form-skeleton.component";
import { LoadErrorComponent } from "src/app/shared/load-error/load-error.component";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { PageHeaderComponent } from "src/app/shared/detail/page-header/page-header.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

/** Skeletons: one bar primitive and three compositions, picked by content. */
@Component({
  selector: "preview-skeleton",
  imports: [
    SkeletonComponent,
    SkeletonRowsComponent,
    RecordSkeletonComponent,
    FormSkeletonComponent,
    LoadErrorComponent,
    PanelComponent,
    PageHeaderComponent,
    MatButtonModule,
    PreviewDocComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .sk-shapes {
        display: grid;
        grid-template-columns: 6rem 1fr;
        gap: var(--gt-space-3) var(--gt-space-4);
        align-items: center;
      }
      .sk-label {
        font: var(--mat-sys-label-medium);
        color: var(--mat-sys-on-surface-variant);
      }
      .sk-row {
        display: grid;
        grid-template-columns: 1fr 8rem;
        align-items: center;
        gap: var(--gt-space-4);
        min-height: 40px;
        padding-inline: var(--gt-space-4);
      }
      .sk-row + .sk-row {
        border-top: 1px solid var(--mat-sys-outline-variant);
      }
      .sk-row > :last-child {
        text-align: end;
      }
    `,
  ],
  template: `
    <preview-doc
      title="Skeleton"
      status="stable"
      description="The first-load state of a region. The frame (panels, titles, tabs, buttons) is real; only the data inside it is grey. Pick the piece by the content that is loading, not by the page. Bars fade in after 150ms, so fast loads never flash them."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      a11y="Bars are aria-hidden. gt-skeleton-rows is its own status region and requires a label. Other compositions sit in one role=status, aria-busy region with a visually hidden label."
      [content]="content"
      [api]="api"
      [importCode]="importCode"
      [code]="code"
    >
      <div class="preview-section">
        <div class="preview-section__title"
          >Repeating content: gt-skeleton-rows</div
        >
        <p class="preview-section__note">
          Tables, lists and panel lists. Give it the real grid tracks; the last
          of several columns aligns to the end. Replay to see rows arrive at the
          same height.
        </p>
        <button mat-stroked-button (click)="replay()">Replay load</button>
        <gt-panel title="Releases" flush style="margin-top: 12px">
          @if (loading()) {
            <gt-skeleton-rows
              [columns]="['1fr', '8rem']"
              [rows]="4"
              label="Loading releases"
            />
          } @else {
            @for (r of releases; track r.version) {
              <div class="sk-row">
                <span class="gt-mono">{{ r.version }}</span>
                <span>{{ r.events }}</span>
              </div>
            }
          }
        </gt-panel>
      </div>
      <div class="preview-section">
        <div class="preview-section__title"
          >Detail header: gt-record-skeleton</div
        >
        <p class="preview-section__note">
          A record page opened from a link. Settings pages pass a null title to
          the real gt-page-header instead.
        </p>
        <gt-record-skeleton subtitle [tabs]="3" label="Loading issue" />
        <div style="margin-top: 16px">
          <gt-page-header [title]="null" icon="folder" compact />
        </div>
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Inputs: gt-form-skeleton</div>
        <p class="preview-section__note">
          A whole form. Inside a settings section with a real title, use the
          field and button shapes instead.
        </p>
        <gt-form-skeleton [fields]="3" label="Loading settings" />
      </div>
      <div class="preview-section">
        <div class="preview-section__title">A chart: real panel, one block</div>
        <p class="preview-section__note">
          No chart component. Keep the panel and its title; draw one block at
          the chart's height. Never fake axes or data.
        </p>
        <gt-panel title="Response time">
          <gt-skeleton shape="block" height="160px" />
        </gt-panel>
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Primitive: gt-skeleton</div>
        <div class="sk-shapes">
          <span class="sk-label">text</span><gt-skeleton width="18rem" />
          <span class="sk-label">lines=3</span
          ><gt-skeleton [lines]="3" width="24rem" />
          <span class="sk-label">title</span
          ><gt-skeleton shape="title" width="14rem" />
          <span class="sk-label">chip</span
          ><gt-skeleton shape="chip" width="6rem" />
          <span class="sk-label">field</span
          ><gt-skeleton shape="field" width="20rem" />
          <span class="sk-label">button</span
          ><gt-skeleton shape="button" width="7rem" />
          <span class="sk-label">block</span
          ><gt-skeleton shape="block" height="4rem" />
        </div>
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Load failed: gt-load-error</div>
        <p class="preview-section__note">
          Every load ends in data, an empty state, or this. Never an empty state
          when the request failed.
        </p>
        <gt-panel>
          <gt-load-error
            title="Releases could not be loaded"
            (retry)="replay()"
          />
        </gt-panel>
      </div>
    </preview-doc>
  `,
})
export class SkeletonPreview {
  readonly loading = signal(true);
  readonly releases = [
    { version: "v2.4.1", events: "1,204" },
    { version: "v2.4.0", events: "3,410" },
    { version: "v2.3.7", events: "88" },
    { version: "v2.3.6", events: "12" },
  ];

  constructor() {
    setTimeout(() => this.loading.set(false), 1200);
  }

  replay() {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1200);
  }

  readonly whenToUse = [
    "Repeating rows: gt-skeleton-rows",
    "A detail page header: gt-record-skeleton, or gt-page-header with a null title",
    "A form: gt-form-skeleton, or field and button shapes in a titled section",
    "Hand-built sections: wrap them once in gt-loading-region",
    "A chart: the real panel with one block at the chart's height",
    "A single value: one text bar",
  ];
  readonly dos = [
    "Keep the frame real: panels, titles, tabs and buttons render; only the data loads",
    "Match the silhouette: row count, column tracks and heights",
    "Label every loading region once; the compositions and gt-loading-region are status regions, so don't wrap them",
    "In a select or autocomplete panel, use a disabled mat-option with a hidden label and one bar",
  ];
  readonly donts = [
    "Skeleton menus, regions under 3 rows or fast endpoints: one line or nothing",
    "Build a page-specific skeleton with its own CSS; compose these pieces",
    "Draw content: no fake axes, icons or text",
  ];
  readonly content = ["Grey bars only; no text, icons or real values"];
  readonly api: ApiRow[] = [
    {
      name: "gt-skeleton shape",
      type: '"text" | "title" | "chip" | "field" | "button" | "block"',
      default: '"text"',
      description: "Height and radius of each bar",
    },
    {
      name: "gt-skeleton width / height / lines",
      type: "string / string | null / number",
      default: '"100%" / null / 1',
      description:
        "Any CSS width; height for a chart block; several text lines",
    },
    {
      name: "gt-skeleton-rows columns",
      type: "string[]",
      default: '["1fr"]',
      description:
        "Grid tracks of the real rows; the last of several aligns to the end",
    },
    {
      name: "gt-skeleton-rows rows / twoLine / chips",
      type: "number / boolean / number[]",
      default: "6 / false / []",
      description: "Row count; title over description; columns drawn as chips",
    },
    {
      name: "gt-skeleton-rows label",
      type: "string (required)",
      default: "",
      description: "Names the region for assistive tech",
    },
    {
      name: "gt-record-skeleton label / tabs / summary / subtitle",
      type: 'string (required) / number / "line" | "strip" / boolean',
      default: 'required / 0 / "line" / false',
      description:
        "Status label (it is its own status region; don't wrap it), tab count, band style, culprit line. Project a [slot=summary] element to show the page's own summary loading state",
    },
    {
      name: "gt-form-skeleton label / fields",
      type: "string (required) / number",
      default: "required / 4",
      description:
        "Status label; label and field pairs above the submit button",
    },
    {
      name: "gt-loading-region label",
      type: "string (required)",
      default: "required",
      description:
        "Makes hand-built skeleton markup one labelled status region",
    },
  ];
  readonly importCode = `import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";`;
  readonly code = `@if (releases(); as releases) {
  <gt-loading-overlay [loading]="loading()" label="Loading releases">
    <!-- the table -->
  </gt-loading-overlay>
} @else if (loading()) {
  <gt-skeleton-rows [columns]="['1fr', '8rem']" label="Loading releases" />
}`;
}
