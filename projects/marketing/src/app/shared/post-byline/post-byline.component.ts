import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/** A post's byline: author when known, then reading time. The date is on the cover. */
@Component({
  selector: "mkt-post-byline",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (author(); as name) {
      <span class="byline__author">{{ name }}</span>
    }
    @if (minutes(); as m) {
      <span>{{ m }} min read</span>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      column-gap: var(--gt-space-4);
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .byline__author {
      font-weight: 500;
      color: var(--mat-sys-on-surface);
    }
  `,
})
export class PostBylineComponent {
  readonly author = input<string>();
  readonly minutes = input<number>();
}
