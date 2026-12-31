import { Component, ChangeDetectionStrategy } from "@angular/core";
import {
  Band,
  BandsComponent,
} from "projects/marketing/src/app/shared/bands/bands.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-bands",
  imports: [BandsComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .bb-stage {
      position: relative;
      overflow: hidden;
      height: 220px;
      border-block: 1px solid var(--mat-sys-outline-variant);
    }
  `,
  template: `
    <preview-doc
      title="Bands"
      status="stable"
      description="The marketing line style: wide translucent bands that overlap like a transit map and draw in once. Each band is an SVG path with a fade from faint to full along a line. Colors are brand red and the theme's neutrals; there are no icons."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="svg viewBox   box, drawn at 1:1 px
band          path d + color + fade direction
gradient      faint at the first point, full at the second"
      a11y="Decorative: the host is aria-hidden and ignores the pointer. Animation is off under prefers-reduced-motion."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section">
        <div class="preview-section__title">Four colors, overlapping</div>
        <div class="bb-stage">
          <mkt-bands name="demo" [bands]="bands" [box]="[0, 0, 900, 220]" />
        </div>
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Faint ends at 0.4</div>
        <div class="bb-stage">
          <mkt-bands
            name="demo-faint"
            [bands]="bands"
            [box]="[0, 0, 900, 220]"
            [faint]="0.4"
          />
        </div>
      </div>
    </preview-doc>
  `,
})
export class BrandBandsPreview {
  readonly bands: Band[] = [
    {
      color: "red",
      d: "M-24 60 H300 q40 0 40 40 V140 q0 40 40 40 H924",
      fade: [0, 0, 400, 0],
    },
    {
      color: "charcoal",
      d: "M-24 160 H200 q40 0 40 -40 V100 q0 -40 40 -40 H924",
      fade: [0, 0, 500, 0],
    },
    { color: "grey", d: "M520 -24 V244", fade: [0, 0, 0, 160] },
    { color: "light", d: "M700 -24 V244", fade: [0, 0, 0, 160] },
  ];
  readonly whenToUse = [
    "Behind a hero, newsletter or other full-width section as decoration",
  ];
  readonly dos = [
    "Draw the map around the copy so the bands stay outside its column",
    "Clip the stage with overflow hidden; the paths overshoot on purpose",
    "Give each map its own name",
  ];
  readonly donts = [
    "Add colors outside the four",
    "Put text or controls on the bands",
    "Reuse a name on one page; gradient ids are page-global",
  ];
  readonly api: ApiRow[] = [
    {
      name: "name",
      type: "string (required)",
      default: "",
      description: "Prefix for the gradient ids",
    },
    {
      name: "bands",
      type: "Band[] (required)",
      default: "",
      description: "Each band: color, path d, fade [x1, y1, x2, y2]",
    },
    {
      name: "box",
      type: "[x, y, w, h] (required)",
      default: "",
      description: "The viewBox; it draws at 1:1 px",
    },
    {
      name: "faint",
      type: "number",
      default: "0.15",
      description:
        "Opacity at each band's faint end; 0 lets ends dissolve on wide screens",
    },
  ];
  readonly code = `<mkt-bands
  name="hero"
  [bands]="heroBands"
  [box]="[-960, 0, 1920, 640]"
  [faint]="0"
/>

heroBands: Band[] = [
  { color: "red", d: "M470 -24 V90 q0 40 -40 40 H370", fade: [0, 0, 0, 220] },
];`;
}
