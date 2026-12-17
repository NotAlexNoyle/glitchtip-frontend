import { Component, ChangeDetectionStrategy } from "@angular/core";
import { FeatureSwitcherComponent } from "projects/marketing/src/app/shared/feature-switcher/feature-switcher.component";
import { PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-feature-switcher",
  imports: [FeatureSwitcherComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <preview-doc
      title="Feature switcher"
      status="stable"
      description="The home page's product tabs: Errors, Performance, Uptime and Logs. Each tab shows a heading, a short body and three points beside a product tour of that area. It has no inputs; the features are fixed in the component."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="tabs     short labels, one underline on the active tab
copy     heading, body, three points
media    mkt-product-tour for the active feature, cropped by the band"
      a11y="A real tablist: arrow keys move between tabs with a roving tabindex, each tab controls its panel, and hidden panels are aria-hidden. On touch screens the tabs are 44px tall."
      [code]="code"
      [flushExample]="true"
    >
      <mkt-feature-switcher />
    </preview-doc>
  `,
})
export class BrandFeatureSwitcherPreview {
  readonly whenToUse = [
    "Once, on the home page, to show the product areas side by side",
  ];
  readonly dos = [
    "Keep tab labels to one word; the heading carries the benefit",
    "Shoot new stills with scripts/product-shots when the app changes",
  ];
  readonly donts = [
    "Add a fifth tab; four fit on a phone without scrolling",
    "Put long copy in the points; three short lines each",
  ];
  readonly code = `<mkt-feature-switcher />`;
}
