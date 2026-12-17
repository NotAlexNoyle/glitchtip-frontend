import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { ICONS, IconName } from "../icons/icons";

interface Cell {
  ink: boolean;
  hop: number;
  /** Columns from the anchored edge. */
  k: number;
  /** Rows from the top. */
  r: number;
}

/**
 * Odd one out: a field of identical glyphs where one turns red and swings by
 * `turn` degrees. With several stops it moves between them on one loop.
 */
@Component({
  selector: "mkt-glyph-field",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class.fit]": "fit()" },
  template: `
    <div
      class="field"
      role="img"
      [attr.aria-label]="label()"
      [style.--cols]="cols()"
      [style.--size]="size()"
      [style.--gap.px]="gap()"
      [style.--turn.deg]="turn()"
      [style.--glyph]="mask()"
      [class.field--end]="anchor() === 'end'"
      [class.field--fit]="fit()"
      [class.field--fade]="fade()"
      [class.field--quiet]="quiet()"
      [class.field--hops]="stops().length > 1"
    >
      @for (cell of cells(); track $index) {
        <span
          class="cell"
          [class.cell--ink]="cell.ink"
          [style.--k]="cell.k"
          [style.--r]="cell.r"
        >
          @if (cell.hop >= 0) {
            <span
              class="odd"
              [class.odd--first]="cell.hop === 0"
              [style.--i]="cell.hop"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path [attr.d]="icons[glyph()]" />
              </svg>
            </span>
          }
        </span>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .field {
      display: grid;
      grid-template-columns: repeat(var(--cols), var(--size));
      gap: var(--gap);
    }

    // Fixed-size tiles from the far edge; wider screens just show more.
    .field--end {
      justify-content: end;
    }

    // Fills the host: tiles size so --glyph-rows whole rows meet top and
    // bottom; the far side bleeds off, like a poster.
    :host(.fit) {
      container-type: size;
    }

    .field--fit {
      --pitch: calc((100cqh + var(--gap)) / var(--glyph-rows, 6));
      height: 100%;
      overflow: hidden;
      grid-template-columns: repeat(
        var(--cols),
        calc(var(--pitch) - var(--gap))
      );
      align-content: start;
    }

    // Steps down toward the anchored edge, where the copy sits. Stacked, it
    // steps down toward the top instead. Tiles stay solid; the red never fades.
    .field--fade .cell {
      --fade: min(1, 0.2 + var(--k) * 0.2);
    }

    @media (max-width: 960px) {
      .field--fade .cell {
        --fade: min(1, 0.2 + var(--r) * 0.3);
      }
    }

    .cell {
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: 1;
      color: var(--mat-sys-on-surface-variant);
    }

    .cell--ink {
      color: var(--mat-sys-surface);
    }

    .cell--ink::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--mat-sys-on-surface);
      opacity: var(--fade, 1);
    }

    // The glyph is a mask, not an SVG per cell, to keep the DOM small.
    .cell::after {
      content: "";
      position: absolute;
      inset: 23%;
      background: currentColor;
      mask: var(--glyph) center / contain no-repeat;
      opacity: var(--fade, 1);
    }

    svg {
      width: 54%;
      fill: currentColor;
    }

    // Background use: low-contrast greys so only the red reads at a glance.
    .field--quiet .cell {
      color: var(--mat-sys-outline-variant);
    }

    .field--quiet .cell--ink {
      color: var(--mat-sys-surface-container-low);
    }

    .field--quiet .cell--ink::before {
      background: var(--mat-sys-surface-container-highest);
    }

    .odd {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: grid;
      place-items: center;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);

      svg {
        transform: rotate(var(--turn));
      }
    }

    // Four stops, 4s each; negative delays keep every stop on one clock.
    .field--hops .odd {
      opacity: 0;
      animation: lit 16s linear infinite;
      animation-delay: calc(var(--i) * 4s - 16s);

      svg {
        animation: turn 16s cubic-bezier(0.65, 0, 0.35, 1) infinite;
        animation-delay: inherit;
      }
    }

    @keyframes lit {
      0% {
        opacity: 0;
      }
      2%,
      22% {
        opacity: 1;
      }
      25%,
      100% {
        opacity: 0;
      }
    }

    @keyframes turn {
      0%,
      1% {
        transform: rotate(0);
      }
      4%,
      21% {
        transform: rotate(var(--turn));
      }
      24%,
      100% {
        transform: rotate(0);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .field--hops .odd,
      .field--hops .odd svg {
        animation: none;
      }

      .field--hops .odd {
        opacity: 0;
      }

      .field--hops .odd--first {
        opacity: 1;
      }
    }
  `,
})
export class GlyphFieldComponent {
  readonly glyph = input.required<IconName>();
  readonly cols = input(8);
  readonly rows = input(4);
  /** Tile size as a CSS length; the default shares the width out. */
  readonly size = input("minmax(0, 1fr)");
  /** Edge the field hangs from; `end` keeps tiles fixed beside the copy. */
  readonly anchor = input<"start" | "end">("start");
  /** Cell indexes the outlier visits, in order. One entry means it stays. */
  readonly stops = input<number[]>([0]);
  /** Degrees the outlier swings when it turns red. */
  readonly turn = input(0);
  /** Alternate ink tiles, checkerboard style. */
  readonly tiles = input(false);
  readonly gap = input(0);
  /** Size tiles to fill the host exactly; overrides `size`. */
  readonly fit = input(false);
  /** Step the field down in opacity toward the anchored edge. */
  readonly fade = input(false);
  /** Low-contrast greys, for use behind text. */
  readonly quiet = input(false);
  readonly label = input("");

  protected readonly icons = ICONS;
  protected readonly mask = computed(
    () =>
      `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${ICONS[this.glyph()]}"/></svg>`,
      )}")`,
  );
  protected readonly cells = computed<Cell[]>(() => {
    const cols = this.cols();
    const rows = this.rows();
    const stops = this.stops();
    const end = this.anchor() === "end";
    return Array.from({ length: cols * rows }, (_, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      return {
        ink: this.tiles() && (r + c) % 2 === 1,
        hop: stops.indexOf(i),
        k: end ? cols - 1 - c : c,
        r,
      };
    });
  });
}
