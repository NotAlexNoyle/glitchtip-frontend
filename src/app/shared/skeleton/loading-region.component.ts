import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/** Hand-built first-load content as one labelled status region. */
@Component({
  selector: "gt-loading-region",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: "status", "aria-busy": "true" },
  template: `
    <span class="cdk-visually-hidden">{{ label() }}</span>
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class LoadingRegionComponent {
  readonly label = input.required<string>();
}
