import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from "@angular/core";

export type SkeletonShape =
  "text" | "title" | "chip" | "field" | "button" | "block";

/** First-load placeholder in the shape of its content; reloads use gt-loading-overlay. */
@Component({
  selector: "gt-skeleton",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (line of lineList(); track $index) {
      <span
        class="gt-skeleton__bar gt-skeleton__bar--{{ shape() }}"
        [style.width]="line"
        [style.height]="height()"
      ></span>
    }
  `,
  host: {
    "aria-hidden": "true",
    class: "gt-skeleton",
    "[class.gt-skeleton--text]": "shape() === 'text' || shape() === 'title'",
  },
  styles: `
    @use "skeleton";
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--gt-space-2);
      min-width: 0;
      @include skeleton.reveal;
    }
    :host(.gt-skeleton--text) {
      gap: 0;
    }
    .gt-skeleton__bar {
      display: block;
      max-width: 100%;
      background: var(--mat-sys-surface-container-highest);
      border-radius: var(--gt-radius-control);
      animation: gt-skeleton-pulse 1.6s ease-in-out 350ms infinite;
    }
    // Matches the height of the text it replaces.
    .gt-skeleton__bar--text {
      height: 0.75em;
      margin-block: calc((1lh - 0.75em) / 2);
    }
    .gt-skeleton__bar--title {
      height: 1.25rem;
      margin-block: max(0.25rem, calc((1lh - 1.25rem) / 2));
    }
    .gt-skeleton__bar--chip {
      height: 1.25rem;
      border-radius: var(--mat-sys-corner-full);
    }
    // An empty outline reads as a field, not as content.
    .gt-skeleton__bar--field {
      height: 40px; // outlined mat-form-field at the app density
      box-sizing: border-box;
      background: none;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--gt-radius-control);
      animation: none;
    }
    .gt-skeleton__bar--button {
      height: 2.25rem;
      border-radius: var(--mat-sys-corner-full);
    }
    .gt-skeleton__bar--block {
      height: 6rem;
      border-radius: var(--gt-radius-surface);
    }
    @keyframes gt-skeleton-pulse {
      50% {
        opacity: 0.55;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .gt-skeleton__bar {
        animation: none;
      }
    }
  `,
})
export class SkeletonComponent {
  readonly shape = input<SkeletonShape>("text");
  /** Any CSS width; several text lines shorten the last to read as a paragraph. */
  readonly width = input("100%");
  /** Overrides the shape's height, e.g. for a chart. */
  readonly height = input<string | null>(null);
  readonly lines = input(1, { transform: numberAttribute });

  protected readonly lineList = computed(() => {
    const n = Math.max(1, this.lines());
    return Array.from({ length: n }, (_, i) =>
      n > 1 && i === n - 1 && this.shape() === "text"
        ? `calc(${this.width()} * 0.6)`
        : this.width(),
    );
  });
}
