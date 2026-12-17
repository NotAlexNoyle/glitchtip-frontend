import { Component, ChangeDetectionStrategy } from "@angular/core";
import { LinkRowComponent } from "projects/marketing/src/app/shared/link-row/link-row.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-link-row",
  imports: [LinkRowComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <preview-doc
      title="Link row"
      description="A link as a row: optional icon, title, one-line description and an arrow. Outside links get open_in_new and a new tab. Hover underlines the title and nudges the arrow; no fill. The list around the rows draws the hairlines."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      a11y="The whole row is one link, so the title and description are read as its name."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">On the page, between hairlines</div>
        <div class="lr-list">
          <mkt-link-row
            title="Install GlitchTip"
            description="Run it on your own server with Docker or Helm."
            link="/"
          />
          <mkt-link-row
            title="Read the blog"
            description="Release notes and how we build GlitchTip."
            link="/"
          />
        </div>
      </div>
      <div class="preview-section preview-narrow">
        <div class="preview-section__title"
          >Inset, with icons, one outside link</div
        >
        <div class="lr-list lr-panel">
          <mkt-link-row
            inset
            icon="text_snippet"
            title="Documentation"
            description="Setup guides and how-tos for every feature."
            link="/"
          />
          <mkt-link-row
            inset
            icon="code"
            title="Issue tracker"
            description="Report a bug or request a feature on GitLab."
            href="https://gitlab.com/glitchtip"
          />
        </div>
      </div>
    </preview-doc>
  `,
  styles: `
    .lr-list > mkt-link-row + mkt-link-row {
      border-top: 1px solid var(--mat-sys-outline-variant);
    }
    .lr-list:not(.lr-panel) {
      border-block: 1px solid var(--mat-sys-outline-variant);
    }
    .lr-panel {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 8px;
    }
  `,
})
export class BrandLinkRowPreview {
  readonly whenToUse = [
    "Lists of pages to go to: docs sections, support channels",
  ];
  readonly dos = [
    "Keep the description to one line",
    "Use inset when the rows sit inside a panel",
  ];
  readonly donts = [
    "Use it for site navigation menus",
    "Add a hover fill; the underline and arrow show the row",
  ];
  readonly api: ApiRow[] = [
    {
      name: "title",
      type: "string (required)",
      default: "",
      description: "Row title",
    },
    {
      name: "description",
      type: "string",
      default: "",
      description: "One line under the title",
    },
    {
      name: "icon",
      type: "string",
      default: "",
      description: "Leading Material Symbol, from the marketing subset",
    },
    {
      name: "link",
      type: "string | string[]",
      default: "",
      description: "In-site route",
    },
    {
      name: "href",
      type: "string",
      default: "",
      description: "Outside URL; opens in a new tab",
    },
    {
      name: "inset",
      type: "boolean",
      default: "false",
      description: "Pad the row off a panel's edges",
    },
  ];
  readonly code = `<mkt-link-row
  title="Install GlitchTip"
  description="Run it on your own server with Docker or Helm."
  [link]="['/documentation', 'install']"
/>`;
}
