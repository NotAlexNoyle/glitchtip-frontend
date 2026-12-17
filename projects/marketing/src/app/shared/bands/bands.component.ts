import { ChangeDetectionStrategy, Component, input } from "@angular/core";

// The band palette: brand red and the theme's neutrals, nothing else.
export const BAND_COLORS = {
  red: "var(--mat-sys-primary)",
  charcoal: "var(--mat-sys-on-surface)",
  grey: "var(--mat-sys-outline)",
  light: "var(--mat-sys-outline-variant)",
} as const;
export type BandColor = keyof typeof BAND_COLORS;

// One band: a path in the map's own px, and the fade's direction (faint at
// the first point, full at the second).
export interface Band {
  color: BandColor;
  d: string;
  fade: [number, number, number, number];
}

// The marketing line style: wide translucent bands that overlap like a
// transit map and draw in once. Brand red and neutrals only, no icons.
@Component({
  selector: "mkt-bands",
  templateUrl: "./bands.component.html",
  styleUrl: "./bands.component.scss",
  host: { "aria-hidden": "true" },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BandsComponent {
  protected readonly colors = BAND_COLORS;
  // Prefixes the gradient ids, which are page-global.
  readonly name = input.required<string>();
  readonly bands = input.required<Band[]>();
  // The map's viewBox: x, y, width, height. It draws at 1:1 px.
  readonly box = input.required<[number, number, number, number]>();
  // Opacity at each band's faint end; 0 lets ends dissolve on wide screens.
  readonly faint = input(0.15);
}
