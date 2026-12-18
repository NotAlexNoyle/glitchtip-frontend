import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { EmptyStateComponent } from "../empty-state/empty-state.component";

/** Where a failed load ends: what failed, and a way to try again. */
@Component({
  selector: "gt-load-error",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyStateComponent, MatButtonModule],
  host: { role: "alert" },
  template: `
    <gt-empty-state
      icon="cloud_off"
      [title]="title()"
      [message]="shownMessage()"
      [headingLevel]="headingLevel()"
    >
      <button mat-stroked-button (click)="retry.emit()" i18n>Try again</button>
    </gt-empty-state>
  `,
})
export class LoadErrorComponent {
  /** Names what failed, e.g. "Releases could not be loaded". */
  readonly title = input($localize`This could not be loaded`);
  /** Falls back to a generic hint when empty, e.g. a network error with no server detail. */
  readonly message = input<string | null | undefined>(null);
  protected readonly shownMessage = computed(
    () => this.message() || $localize`Check your connection, then try again.`,
  );
  readonly headingLevel = input(3);
  readonly retry = output();
}
