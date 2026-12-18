import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from "@angular/core";
import { SkeletonComponent } from "./skeleton.component";

const LABEL_WIDTHS = ["5rem", "7rem", "4rem", "8rem", "6rem"];

/** A form on first load: a label and an outlined field per row, then the submit button. */
@Component({
  selector: "gt-form-skeleton",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonComponent],
  host: { role: "status", "aria-busy": "true" },
  template: `
    <span class="cdk-visually-hidden">{{ label() }}</span>
    @for (w of fieldList(); track $index) {
      <div class="field">
        <gt-skeleton [width]="w" />
        <gt-skeleton shape="field" width="100%" />
      </div>
    }
    <gt-skeleton class="submit" shape="button" width="7rem" />
  `,
  styles: `
    @use "skeleton";
    :host {
      @include skeleton.reveal;
      display: flex;
      flex-direction: column;
      gap: var(--gt-space-4);
      max-width: 36rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: var(--gt-space-1);
    }
    .submit {
      align-self: flex-start;
    }
  `,
})
export class FormSkeletonComponent {
  readonly label = input.required<string>();
  readonly fields = input(4, { transform: numberAttribute });
  protected readonly fieldList = computed(() =>
    Array.from(
      { length: this.fields() },
      (_, i) => LABEL_WIDTHS[i % LABEL_WIDTHS.length],
    ),
  );
}
