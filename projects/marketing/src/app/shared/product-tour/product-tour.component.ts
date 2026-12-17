import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { ImagesReadyDirective } from "../images-ready.directive";

/** A clicked row's box, in % of the list still (scripts/product-shots hover.json). */
export interface TourHover {
  top: number;
  left: number;
  width: number;
  height: number;
}

const box = (name: string, b?: TourHover) =>
  b
    ? `--${name}-top:${b.top}%;--${name}-left:${b.left}%;--${name}-width:${b.width}%;--${name}-height:${b.height}%;`
    : "";

/**
 * Product stills staged by CSS: a list, a hover on one row, the row opening
 * into its detail and a slow pan down it. Without a detail it is one still.
 * Images come from assets/home/product, shot by scripts/product-shots.
 */
@Component({
  selector: "mkt-product-tour",
  hostDirectives: [ImagesReadyDirective],
  host: {
    "[class.is-tour]": "!!detail()",
    "[class.is-once]": "once()",
    "[style.--tour-pan]": "'-' + pan() + '%'",
    "[style]": "hoverVars()",
  },
  templateUrl: "./product-tour.component.html",
  styleUrl: "./product-tour.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTourComponent {
  readonly list = input.required<string>();
  readonly detail = input<string>();
  readonly hover = input<TourHover>();
  /** The detail's back link, pressed to return to the list when looping. */
  readonly back = input<TourHover>();
  readonly alt = input("");
  /** How far down the detail the pan travels, in % of its height. */
  readonly pan = input(24);
  /** Play once and hold on the detail instead of looping. */
  readonly once = input(false);
  /** Rendered width of the stills, for picking 1300w, 1950w or 2600w. */
  readonly sizes = input("(min-width: 961px) 62vw, 150vw");
  /** The first, above-the-fold still: fetch it eagerly and first. */
  readonly priority = input(false);

  protected readonly hoverVars = computed(() =>
    [box("hover", this.hover()), box("back", this.back())].join(""),
  );

  protected src(name: string) {
    return `/assets/home/product/${name}-1300.webp`;
  }

  protected srcset(name: string, ext: string) {
    const at = (w: number) => `/assets/home/product/${name}-${w}.${ext} ${w}w`;
    return `${at(1300)}, ${at(1950)}, ${at(2600)}`;
  }
}
