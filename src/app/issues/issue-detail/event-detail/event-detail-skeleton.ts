import { ChangeDetectionStrategy, Component } from "@angular/core";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { SkeletonRowsComponent } from "src/app/shared/skeleton/skeleton-rows.component";

/** The event view's first load, built from the real panel: frames, then facts. */
@Component({
  selector: "gt-event-detail-skeleton",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelComponent, SkeletonRowsComponent],
  template: `
    <gt-panel flush>
      <gt-skeleton-rows
        [columns]="['1fr', '3rem']"
        [rows]="6"
        i18n-label
        label="Loading event"
      />
    </gt-panel>
    <gt-panel flush>
      <gt-skeleton-rows
        [columns]="['6rem', '1fr']"
        [rows]="3"
        i18n-label
        label="Loading event details"
      />
    </gt-panel>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--gt-space-3);
    }
  `,
})
export class EventDetailSkeleton {}
