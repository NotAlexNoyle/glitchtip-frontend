import { Component, ChangeDetectionStrategy } from "@angular/core";
import { PostCoverComponent } from "projects/marketing/src/app/shared/post-cover/post-cover.component";
import { PostBylineComponent } from "projects/marketing/src/app/shared/post-byline/post-byline.component";
import { ApiRow, PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-post-cover",
  imports: [PostCoverComponent, PostBylineComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <preview-doc
      title="Post cover"
      description="A blog post's cover: dateline and headline on one panel, subway bands on the other, both on grained paper. The bands are seeded by the post's route, so every post gets its own art. Long titles step down a size. On phones the bands become a strip above the words. The byline sits under the cover."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      a11y="The headline is a real h1 on the post and an h2 on the index. The band art is decorative and hidden from assistive tech."
      [api]="api"
      [code]="code"
    >
      <div class="preview-section">
        <div class="preview-section__title">On the post, with byline</div>
        <mkt-post-cover
          title="GlitchTip 6.2 released"
          route="/blog/2026-06-22-glitchtip-6-2-released"
          date="2026-06-22"
          [level]="1"
        />
        <mkt-post-byline class="pc-byline" author="David Burke" [minutes]="4" />
      </div>
      <div class="preview-section">
        <div class="preview-section__title">Long title, no date</div>
        <mkt-post-cover
          title="No Hype, Just Context: Using GlitchTip's MCP server to debug GlitchTip"
          route="/blog/2026-03-27-mcp"
        />
      </div>
      <div class="preview-section preview-narrow">
        <div class="preview-section__title">Narrow column</div>
        <mkt-post-cover
          title="Monitoring Content Security Policy with GlitchTip"
          route="/blog/2022-05-26-csp"
          date="2022-05-26"
        />
      </div>
    </preview-doc>
  `,
  styles: `
    .pc-byline {
      margin-top: var(--gt-space-4);
    }
  `,
})
export class BrandPostCoverPreview {
  readonly whenToUse = [
    "The top of a blog post and its card on the blog index",
  ];
  readonly dos = [
    "Pass the post's route so its bands stay the same everywhere",
    "Use level 1 on the post itself and 2 where the cover links to it",
  ];
  readonly donts = [
    "Add per-post art or images inside the cover",
    "Put the date in the byline too; the cover carries it",
  ];
  readonly api: ApiRow[] = [
    {
      name: "title",
      type: "string (required)",
      description: "Headline; past 56 characters it steps down a size",
    },
    {
      name: "route",
      type: "string (required)",
      description: "Seeds the band map",
    },
    { name: "date", type: "string", description: "ISO date for the dateline" },
    {
      name: "level",
      type: "1 | 2",
      default: "2",
      description: "Heading level of the headline",
    },
    {
      name: "author, minutes",
      type: "string, number",
      description: "mkt-post-byline: author when known, then reading time",
    },
  ];
  readonly code = `<mkt-post-cover
  [title]="post.title"
  [route]="'/blog/' + post.slug"
  [date]="post.date"
  [level]="1"
/>
<mkt-post-byline [author]="post.author" [minutes]="minutes" />`;
}
