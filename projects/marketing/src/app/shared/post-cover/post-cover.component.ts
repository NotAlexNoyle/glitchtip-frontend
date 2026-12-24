import { DatePipe } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { bandMap, MAP_HEIGHT, MAP_WIDTH } from "./band-map";

// Past this many characters the title steps down a size to keep two lines.
const LONG_TITLE = 56;

/** A post's cover: dateline and headline beside subway bands seeded by the route, so no post needs art. */
@Component({
  selector: "mkt-post-cover",
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class.is-long]": "isLong()" },
  template: `
    <div class="cover__text">
      @if (date(); as d) {
        <time class="cover__date marketing-eyebrow" [dateTime]="d">{{
          d | date: "longDate"
        }}</time>
      }
      @if (level() === 1) {
        <h1 class="cover__title">{{ title() }}</h1>
      } @else {
        <h2 class="cover__title">{{ title() }}</h2>
      }
    </div>
    <div class="cover__art" aria-hidden="true">
      <svg
        class="cover__map"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        @for (band of bands(); track $index) {
          <path
            class="cover__band"
            [attr.d]="band.d"
            [style.stroke]="band.color"
          />
        }
      </svg>
    </div>
  `,
  styleUrl: "./post-cover.component.scss",
})
export class PostCoverComponent {
  readonly title = input.required<string>();
  readonly route = input.required<string>();
  readonly date = input<string>();
  /** 1 on the post itself, 2 where the cover links to it. */
  readonly level = input<1 | 2>(2);

  protected readonly isLong = computed(() => this.title().length > LONG_TITLE);
  protected readonly viewBox = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;
  protected readonly bands = computed(() => bandMap(this.route()));
}
