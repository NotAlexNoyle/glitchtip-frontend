import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  input,
  signal,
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

/** Product stills staged by CSS (list, hover, detail pan), shot by scripts/product-shots. */
@Component({
  selector: "mkt-product-tour",
  hostDirectives: [ImagesReadyDirective],
  host: {
    "[class.is-tour]": "!!detail()",
    "[class.is-armed]": "armed()",
    "[class.is-priority]": "priority()",
    "[class.is-paused]": "paused()",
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
  /** Rendered width of the stills, for picking 1000w to 2600w. */
  readonly sizes = input("(min-width: 961px) 62vw, 150vw");
  /** The first, above-the-fold still: fetch it eagerly and first. */
  readonly priority = input(false);
  /** Freezes the animation, e.g. while the tour is off screen. */
  readonly paused = input(false);

  // Stills past the first one wait for page load, so they don't compete with the LCP still.
  protected readonly armed = signal(false);

  constructor() {
    afterNextRender(() => {
      if (document.readyState === "complete") {
        this.armed.set(true);
      } else {
        addEventListener("load", () => this.armed.set(true), { once: true });
      }
    });
  }

  protected readonly hoverVars = computed(() =>
    [box("hover", this.hover()), box("back", this.back())].join(""),
  );

  protected src(name: string) {
    return `/assets/home/product/${name}-1300.webp`;
  }

  protected srcset(name: string, ext: string) {
    const at = (w: number) => `/assets/home/product/${name}-${w}.${ext} ${w}w`;
    return `${at(1000)}, ${at(1300)}, ${at(1950)}, ${at(2600)}`;
  }
}
