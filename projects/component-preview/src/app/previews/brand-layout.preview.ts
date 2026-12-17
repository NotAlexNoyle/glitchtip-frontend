import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  effect,
  inject,
  signal,
} from "@angular/core";
import { resolveCssVar } from "../foundations/tokens";
import { ThemeStore } from "../theme-store";

interface ResolvedContainer {
  name: string;
  usage: string;
  value: string;
  /** Bar width as a percent of the widest container, for the scaled preview. */
  pct: number;
}

interface ResolvedRhythm {
  name: string;
  value: string;
  usage: string;
}

/**
 * The marketing layout system: the page frame, the page padding and the
 * section rhythm, read live from the mirrored --mkt-* tokens. Spacing itself
 * is the product scale (Foundations, Layout).
 */
@Component({
  selector: "preview-brand-layout",
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .bl-cont-row {
        display: flex;
        align-items: center;
        gap: var(--gt-space-4);
        margin-bottom: var(--gt-space-3);
      }
      .bl-cont-name {
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.78rem;
        min-width: 210px;
        flex: none;
      }
      .bl-cont-track {
        flex: 1;
        min-width: 0;
      }
      .bl-cont-bar {
        display: block;
        height: 20px;
        border-radius: 3px;
        background-color: var(--mat-sys-primary);
        opacity: 0.85;
      }
      .bl-cont-meta {
        display: flex;
        align-items: baseline;
        gap: var(--gt-space-2);
        margin-top: var(--gt-space-1);
      }
      .bl-cont-value {
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.72rem;
        color: var(--mat-sys-on-surface);
      }
      .bl-cont-use {
        font: var(--mat-sys-body-small);
        color: var(--mat-sys-on-surface-variant);
      }

      // Gutter diagram: an outer viewport strip with the content column
      // centered inside it, so the two symmetric gutters read at a glance.
      .bl-gutter {
        border: 1px dashed var(--mat-sys-outline-variant);
        border-radius: 6px;
        padding: var(--gt-space-3) 0;
        background-color: var(
          --mat-sys-surface-container-lowest,
          var(--mat-sys-background)
        );
      }
      .bl-gutter-col {
        width: min(100% - 2 * var(--mkt-pad), var(--mkt-container));
        margin-inline: auto;
        height: 44px;
        border-radius: 4px;
        background-color: var(--mat-sys-primary);
        opacity: 0.85;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.72rem;
      }

      .bl-rhythm {
        display: flex;
        flex-direction: column;
        gap: var(--gt-space-2);
      }
      .bl-rhythm-band {
        border-radius: 6px;
        border: 1px solid var(--mat-sys-outline-variant);
        background-color: var(--mat-sys-surface-container-low);
        padding-block: var(--mkt-section);
        text-align: center;
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.72rem;
        color: var(--mat-sys-on-surface-variant);
      }
      .bl-divider {
        height: 1px;
        border: none;
        margin: 0;
        background-color: var(--mat-sys-outline-variant);
      }
      .bl-token-table {
        border-collapse: collapse;
        font: var(--mat-sys-body-small);
        min-width: 420px;
      }
      .bl-token-table th,
      .bl-token-table td {
        text-align: left;
        padding: var(--gt-space-2) var(--gt-space-3);
        border-bottom: 1px solid var(--mat-sys-outline-variant);
        vertical-align: top;
      }
      .bl-token-table th {
        font: var(--mat-sys-label-medium);
        color: var(--mat-sys-on-surface-variant);
      }
      .bl-token-table code {
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.85em;
      }
      .bl-sidepattern-demo {
        display: flex;
        align-items: stretch;
        justify-content: space-between;
        min-height: 180px;
        border: 1px solid var(--mat-sys-outline-variant);
        border-radius: 6px;
        overflow: hidden;
        background-color: var(--mat-sys-surface-container-low);
      }
      .bl-sidepattern-band {
        width: 96px;
        background-image: url("/static/assets/patterns/side-pattern.webp");
        background-size: 140px auto;
        -webkit-mask-image: linear-gradient(
          to right,
          #000 20%,
          transparent 100%
        );
        mask-image: linear-gradient(to right, #000 20%, transparent 100%);
        opacity: 0.6;
      }
      .bl-sidepattern-band--right {
        transform: scaleX(-1);
      }
      .bl-sidepattern-col {
        align-self: center;
        flex: 0 1 420px;
        text-align: center;
        padding: var(--gt-space-4);
        font-family: var(--gt-font-mono, monospace);
        font-size: 0.72rem;
        color: var(--mat-sys-on-surface-variant);
        border-inline: 1px dashed var(--mat-sys-outline-variant);
      }
    `,
  ],
  template: `
    <header class="preview-page-header">
      <h1 class="preview-page-title">Layout</h1>
      <p class="preview-lead">
        How marketing pages size and space themselves: one page frame with two
        narrower columns inside it, one page padding, the product's spacing
        scale, and a section rhythm. Header, footer, bands and page shells all
        sit on the frame, so their edges line up down the whole site.
      </p>
    </header>

    <div class="preview-section">
      <div class="preview-section__title">Container widths</div>
      <p class="preview-section__note">
        The frame (<code>--mkt-container</code>) holds header, footer, bands and
        page shells; content and reading columns centre inside it. Bars are
        scaled to the frame.
      </p>
      @for (c of containers(); track c.name) {
        <div>
          <div class="bl-cont-row">
            <span class="bl-cont-name">{{ c.name }}</span>
            <span class="bl-cont-track">
              <span class="bl-cont-bar" [style.width.%]="c.pct"></span>
            </span>
          </div>
          <div class="bl-cont-meta" style="margin-left: 226px">
            <span class="bl-cont-value">{{ c.value }}</span>
            <span class="bl-cont-use">{{ c.usage }}</span>
          </div>
        </div>
      }
    </div>

    <div class="preview-section">
      <div class="preview-section__title">The page padding</div>
      <p class="preview-section__note">
        Every frame centres with the <code>container()</code> mixin:
        <code
          >width: min(100% - 2 * var(--mkt-pad), max); margin-inline: auto</code
        >. <code>--mkt-pad</code> is the page on each side: 24px on phones,
        growing with the viewport to 48px. Breakpoints are the product's
        <code>$small</code>, <code>$medium</code> and <code>$large</code> only.
      </p>
      <div class="bl-gutter">
        <div class="bl-gutter-col">content column</div>
      </div>
    </div>

    <div class="preview-section">
      <div class="preview-section__title">Spacing scale</div>
      <p class="preview-section__note">
        Marketing uses the product scale as is:
        <code>--gt-space-1</code> through
        <code>--gt-space-7</code> (Foundations, Layout). The only marketing
        additions are the section tokens below.
      </p>
    </div>

    <div class="preview-section">
      <div class="preview-section__title">Section rhythm</div>
      <p class="preview-section__note">
        Vertical space between sections is a fluid clamp, so bands breathe more
        on wide screens and tighten on phones. Three tokens cover every page:
        between sections, between full bands, and above a page's first heading.
      </p>
      <table class="bl-token-table">
        <thead>
          <tr>
            <th>Token</th>
            <th>Value</th>
            <th>Drives</th>
          </tr>
        </thead>
        <tbody>
          @for (t of rhythm(); track t.name) {
            <tr>
              <td
                ><code>{{ t.name }}</code></td
              >
              <td
                ><code>{{ t.value }}</code></td
              >
              <td>{{ t.usage }}</td>
            </tr>
          }
        </tbody>
      </table>
      <div class="bl-rhythm" style="margin-top: var(--gt-space-4)">
        <div class="bl-rhythm-band">padding-block: --mkt-section</div>
        <hr class="bl-divider" />
        <div class="bl-rhythm-band">padding-block: --mkt-section</div>
      </div>
    </div>

    <div class="preview-section">
      <div class="preview-section__title">Side pattern</div>
      <p class="preview-section__note">
        Decorative brand-pattern bands down the left and right screen edges of
        sparse pages (support, blog). The
        <code>side-pattern($content-width)</code> mixin owns the column cap and
        the band math: each band's width tracks the free margin beside the
        centred column (capped at 330px), fades inward along an organic edge,
        and disappears below the small breakpoint. Pages pair it with
        <code>side-pattern-host</code> on the :host to clip horizontal overflow.
      </p>
      <div class="bl-sidepattern-demo">
        <div class="bl-sidepattern-band"></div>
        <div class="bl-sidepattern-col">content column</div>
        <div class="bl-sidepattern-band bl-sidepattern-band--right"></div>
      </div>
    </div>
  `,
})
export class BrandLayoutPreview {
  private readonly host = inject(ElementRef);
  private readonly themeStore = inject(ThemeStore);

  readonly containers = signal<ResolvedContainer[]>([]);
  readonly rhythm = signal<ResolvedRhythm[]>([]);

  private readonly containerDefs = [
    {
      name: "--mkt-container",
      usage: "The page frame: header, footer, bands, home, pricing, docs",
    },
    {
      name: "--mkt-container-content",
      usage: "Standard content pages (support, etc.)",
    },
    { name: "--mkt-container-reading", usage: "Prose / blog reading column" },
  ];

  private readonly rhythmDefs = [
    {
      name: "--mkt-section",
      usage: "Between sections inside a band, .divider, page bottoms",
    },
    {
      name: "--mkt-section-lg",
      usage: "Padding of full-width bands (hero copy, newsletter, banners)",
    },
    {
      name: "--mkt-page-top",
      usage: "Above a page's first heading (page shell, docs)",
    },
    {
      name: "--mkt-tap",
      usage: "Minimum touch target for icon buttons on phones",
    },
  ];

  constructor() {
    effect(() => {
      this.themeStore.theme();
      const el = this.host.nativeElement as Element;

      const resolved = this.containerDefs.map((c) => ({
        ...c,
        value: resolveCssVar(c.name, el),
      }));
      const widest =
        Math.max(...resolved.map((c) => parseFloat(c.value) || 0)) || 1;
      this.containers.set(
        resolved.map((c) => ({
          name: c.name,
          usage: c.usage,
          value: c.value,
          pct: Math.round(((parseFloat(c.value) || 0) / widest) * 100),
        })),
      );

      this.rhythm.set(
        this.rhythmDefs.map((t) => ({
          ...t,
          value: resolveCssVar(t.name, el),
        })),
      );
    });
  }
}
