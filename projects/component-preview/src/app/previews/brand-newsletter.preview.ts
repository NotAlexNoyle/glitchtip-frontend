import { Component, ChangeDetectionStrategy } from "@angular/core";
import { NewsletterComponent } from "projects/marketing/src/app/shared/newsletter/newsletter.component";
import { PreviewDocComponent } from "../docs/preview-doc.component";

@Component({
  selector: "preview-brand-newsletter",
  imports: [NewsletterComponent, PreviewDocComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <preview-doc
      title="Newsletter"
      status="stable"
      description="The signup band: a heading, one line and a Mailchimp form, centered on the lighter sheet between hairlines, with transit bands either side. It has no inputs. The form posts to Mailchimp in a new tab."
      [whenToUse]="whenToUse"
      [dos]="dos"
      [donts]="donts"
      anatomy="sheet    full width, hairlines above and below
bands    mkt-bands either side, hidden on small screens
column   560px: heading, line, email field + Subscribe"
      a11y="The email field has a visible label. A hidden text field is the Mailchimp bot trap: it is off screen, aria-hidden and out of the tab order."
      [code]="code"
      [flushExample]="true"
    >
      <!-- A preview must not subscribe anyone. -->
      <div (submit)="$event.preventDefault()">
        <mkt-newsletter />
      </div>
    </preview-doc>
  `,
})
export class BrandNewsletterPreview {
  readonly whenToUse = ["Once per page, near the foot, above the site footer"];
  readonly dos = [
    "Keep the bot trap field when editing the form",
    "Let it sit full width, outside a page shell",
  ];
  readonly donts = [
    "Add a second signup form on the same page",
    "Move the bands inside the 560px column",
  ];
  readonly code = `<mkt-newsletter />`;
}
