import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from "@angular/core";
import { SkeletonComponent } from "./skeleton.component";

/** Bar lengths cycled down a flexible column so rows read as real text. */
const TEXT_WIDTHS = ["72%", "54%", "86%", "63%", "78%", "47%"];

/** First-load rows for a repeating list; pass the real rows' grid tracks as columns. */
@Component({
  selector: "gt-skeleton-rows",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonComponent],
  template: `
    <span class="cdk-visually-hidden">{{ label() }}</span>
    @for (row of rowList(); track $index; let r = $index) {
      <div class="row" [style.grid-template-columns]="tracks()">
        @for (col of columns(); track $index; let c = $index) {
          @if (twoLine() && c === firstFlex()) {
            <div class="stack">
              <gt-skeleton [width]="barWidth(col, r, c, 0.55)" />
              <gt-skeleton class="sub" [width]="barWidth(col, r + 2, c, 0.8)" />
            </div>
          } @else {
            <gt-skeleton
              [class.end]="c > 0 && c === columns().length - 1"
              [shape]="chips().includes(c) ? 'chip' : 'text'"
              [width]="barWidth(col, r, c)"
            />
          }
        }
      </div>
    }
  `,
  host: {
    role: "status",
    "aria-busy": "true",
    "[class.two-line]": "twoLine()",
  },
  styles: `
    :host {
      display: block;
    }
    .row {
      display: grid;
      align-items: center;
      gap: var(--gt-space-4);
      min-height: 40px;
      padding-inline: var(--gt-space-4);
      box-sizing: border-box;
    }
    .row + .row {
      border-top: 1px solid var(--mat-sys-outline-variant);
    }
    :host(.two-line) .row {
      min-height: 52px;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .sub {
      font-size: 0.85em;
    }
    .end {
      align-items: flex-end;
    }
  `,
})
export class SkeletonRowsComponent {
  /** CSS grid tracks of the real rows, e.g. ["2.5rem", "1fr", "6rem"]. */
  readonly columns = input<string[]>(["1fr"]);
  readonly rows = input(6, { transform: numberAttribute });
  /** A title line over a description line in the first flexible column. */
  readonly twoLine = input(false, { transform: booleanAttribute });
  /** Column indexes drawn as chips (status pills, tags). */
  readonly chips = input<number[]>([]);
  /** Names the loading region for assistive tech, e.g. "Loading issues". */
  readonly label = input.required<string>();

  protected readonly tracks = computed(() => this.columns().join(" "));
  protected readonly rowList = computed(() =>
    Array.from({ length: Math.max(1, this.rows()) }),
  );
  protected readonly firstFlex = computed(() =>
    this.columns().findIndex((c) => c.includes("fr")),
  );

  protected barWidth(track: string, row: number, col: number, scale = 1) {
    // Fixed columns hold short values; flexible ones vary per row like text.
    if (!track.includes("fr")) return "80%";
    const pct = parseFloat(TEXT_WIDTHS[(row + col) % TEXT_WIDTHS.length]);
    return `${Math.round(pct * scale)}%`;
  }
}
