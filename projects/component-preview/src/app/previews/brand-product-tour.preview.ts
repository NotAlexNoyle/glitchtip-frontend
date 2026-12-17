import { Component, ChangeDetectionStrategy } from "@angular/core";
import { ProductTourComponent } from "projects/marketing/src/app/shared/product-tour/product-tour.component";
import { SHOT_HOVER } from "projects/marketing/src/app/shared/product-tour/product-shots";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-product-tour",
  imports: [ProductTourComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    // The host is the crop window; the page positions and sizes it.
    mkt-product-tour {
      position: relative;
      width: 100%;
      height: 360px;
    }
  `,
  template: `
    <preview-doc
      title="Product tour"
      status="stable"
      description="Product stills played by CSS: a list, a hover on one row, the row opening into its detail, a slow pan down it and back. With only a list it is one still. The host is a window that crops the stills, so the page sets its size."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="list     the still the tour starts and ends on
hover    box over the row that opens (% of the list)
detail   the page it opens into, panned with the app chrome pinned
back     box over the detail's back link"
      a11y="The tour's cursor and highlights are hidden from assistive tech. Give alt for the still image; the detail copies have empty alt. Under prefers-reduced-motion it should be paired with copy that carries the same point."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section">
        <div class="preview-section__title">Looping tour</div>
        <p class="preview-section__note">
          Stills are served from assets/home/product, shot by
          scripts/product-shots.
        </p>
        <mkt-product-tour
          list="hero-list"
          detail="hero-detail"
          [hover]="hover.hero"
          [back]="hover.heroBack"
          alt="The GlitchTip issue list"
        />
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Single still</div>
        <mkt-product-tour list="logs" alt="The GlitchTip logs view" />
      </div>
    </preview-doc>
  `,
})
export class BrandProductTourPreview {
  readonly hover = SHOT_HOVER;
  readonly whenToUse = [
    "Showing the product in a hero or feature section without video",
  ];
  readonly dos = [
    "Size the host in the page; the stills overflow it as a crop",
    "Pass priority only for the first still above the fold",
    "Re-copy the hover boxes after a re-shoot",
  ];
  readonly donts = [
    "Use it for UI that is not a shot from scripts/product-shots",
    "Load several tours above the fold",
  ];
  readonly api: ApiRow[] = [
    {
      name: "list",
      type: "string (required)",
      default: "",
      description: "Still name under assets/home/product, such as hero-list",
    },
    {
      name: "detail",
      type: "string",
      default: "",
      description: "Detail still; without it the tour is one still",
    },
    {
      name: "hover",
      type: "TourHover",
      default: "",
      description: "Box of the row that opens, in % of the list still",
    },
    {
      name: "back",
      type: "TourHover",
      default: "",
      description: "Box of the detail's back link, tapped to loop",
    },
    {
      name: "alt",
      type: "string",
      default: '""',
      description: "Alt text for the list still",
    },
    {
      name: "pan",
      type: "number",
      default: "24",
      description: "How far down the detail it travels, in % of its height",
    },
    {
      name: "sizes",
      type: "string",
      default: '"(min-width: 961px) 62vw, 150vw"',
      description: "Rendered width, for picking the 1000w to 2600w files",
    },
    {
      name: "priority",
      type: "boolean",
      default: "false",
      description: "Fetch the list still eagerly and first",
    },
  ];
  readonly code = `<mkt-product-tour
  class="window"
  list="hero-list"
  detail="hero-detail"
  [hover]="hover.hero"
  [back]="hover.heroBack"
  alt="The GlitchTip issue list"
/>`;
}
