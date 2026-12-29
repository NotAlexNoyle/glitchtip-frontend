import { Component, ChangeDetectionStrategy } from "@angular/core";
import { NotFoundComponent } from "projects/marketing/src/app/shared/not-found/not-found.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-not-found",
  imports: [NotFoundComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <preview-doc
      title="Not found"
      status="stable"
      description="The message for an address that names no page: a heading, one line and a link back. Content pages show it in place when their slug has no file. NotFoundPageComponent wraps it in a page shell as the catch-all route, which is prerendered as 404.html."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="heading:  Page not found (marketing-heading)
line:     marketing-body, muted
link:     back to the section, or the homepage"
      a11y="The heading is a real h1 and the back link is plain text in a link, so it reads as a normal page. The catch-all route sets the title and noindex."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">Default, back to the homepage</div>
        <mkt-not-found />
      </div>
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">Back to a section</div>
        <mkt-not-found back="/documentation" backLabel="All documentation" />
      </div>
    </preview-doc>
  `,
})
export class BrandNotFoundPreview {
  readonly whenToUse = [
    "A docs page, blog post, SDK page or legal page whose slug has no file",
    "The catch-all route for any address nothing else matches",
  ];
  readonly dos = [
    "Point the link at the section the reader was in",
    "Name the destination in backLabel, such as All posts",
  ];
  readonly donts = [
    "Fetch a file before checking the slug exists",
    "Add copy or illustrations; it is a way out, not a feature",
  ];
  readonly api: ApiRow[] = [
    {
      name: "back",
      type: "string | string[]",
      default: '"/"',
      description: "Route the link goes to",
    },
    {
      name: "backLabel",
      type: "string",
      default: '"Back to the homepage"',
      description: "Link text",
    },
  ];
  readonly code = `<mkt-not-found back="/blog" backLabel="All posts" />`;
}
