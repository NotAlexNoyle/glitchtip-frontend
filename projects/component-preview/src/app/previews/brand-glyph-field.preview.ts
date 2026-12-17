import { Component, ChangeDetectionStrategy } from "@angular/core";
import { GlyphFieldComponent } from "projects/marketing/src/app/shared/glyph-field/glyph-field.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-glyph-field",
  imports: [GlyphFieldComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .gf-fit {
      height: 240px;
    }
  `,
  template: `
    <preview-doc
      title="Glyph field"
      status="stable"
      description="Odd one out: a grid of identical glyphs where one turns red and swings. With several stops it moves between them on one 16 second loop. The glyph is a mask, so a large field stays a few elements per cell."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="cell      one glyph, optionally an ink tile
odd one   brand red, turned by turn degrees
stops     cell indexes it visits, in order"
      a11y="The field is one image: set label to say what it shows. Under prefers-reduced-motion it stops moving and shows the first stop."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">One stop, plain grid</div>
        <mkt-glyph-field
          glyph="north_east"
          [cols]="8"
          [rows]="3"
          [gap]="4"
          [stops]="[10]"
          [turn]="90"
          label="Arrows pointing up and to the right; one is red and points down"
        />
      </div>
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">Four stops, tiles, faded</div>
        <mkt-glyph-field
          glyph="north_east"
          anchor="end"
          [cols]="10"
          [rows]="4"
          [gap]="4"
          [tiles]="true"
          [fade]="true"
          [stops]="[3, 14, 22, 36]"
          [turn]="90"
          label="Arrows pointing up and to the right; one at a time turns red and points down"
        />
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Fit, quiet, behind copy</div>
        <mkt-glyph-field
          class="gf-fit"
          glyph="north_east"
          anchor="end"
          [fit]="true"
          [cols]="16"
          [rows]="6"
          [gap]="8"
          [tiles]="true"
          [quiet]="true"
          [stops]="[20, 30]"
          [turn]="90"
          label="A quiet field of arrows; one turns red"
        />
      </div>
    </preview-doc>
  `,
})
export class BrandGlyphFieldPreview {
  readonly whenToUse = [
    "A full-bleed backdrop that makes one point, as a single outlier among many",
  ];
  readonly dos = [
    "Use quiet when text sits on it",
    "Use fit with a host that has a height",
    "Anchor to the copy side with anchor and fade",
  ];
  readonly donts = [
    "Use it as an icon or a chart",
    "Pick a glyph outside the icons subset",
    "Add more than one red tile at a time",
  ];
  readonly api: ApiRow[] = [
    {
      name: "glyph",
      type: "IconName (required)",
      default: "",
      description: "Glyph from the marketing icons",
    },
    {
      name: "cols / rows",
      type: "number",
      default: "8 / 4",
      description: "Grid size",
    },
    {
      name: "size",
      type: "string",
      default: '"minmax(0, 1fr)"',
      description: "Tile size as a CSS length; the default shares the width",
    },
    {
      name: "anchor",
      type: '"start" | "end"',
      default: '"start"',
      description: "Edge the field hangs from",
    },
    {
      name: "stops",
      type: "number[]",
      default: "[0]",
      description: "Cell indexes the red one visits; one entry stays put",
    },
    {
      name: "turn",
      type: "number",
      default: "0",
      description: "Degrees the red glyph swings",
    },
    {
      name: "tiles",
      type: "boolean",
      default: "false",
      description: "Checkerboard ink tiles",
    },
    {
      name: "gap",
      type: "number",
      default: "0",
      description: "Gap between cells, in px",
    },
    {
      name: "fit",
      type: "boolean",
      default: "false",
      description: "Size tiles to fill the host; overrides size",
    },
    {
      name: "fade",
      type: "boolean",
      default: "false",
      description: "Step down in opacity toward the anchored edge",
    },
    {
      name: "quiet",
      type: "boolean",
      default: "false",
      description: "Low-contrast greys, for use behind text",
    },
    {
      name: "label",
      type: "string",
      default: '""',
      description: "Accessible name for the whole field",
    },
  ];
  readonly code = `<mkt-glyph-field
  glyph="north_east"
  anchor="end"
  [fit]="true"
  [cols]="16"
  [rows]="10"
  [tiles]="true"
  [quiet]="true"
  [turn]="90"
  [stops]="[30, 44, 28, 45]"
  label="Arrows; one at a time turns red"
/>`;
}
