import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PageShellComponent } from "../page-shell/page-shell.component";

// Shown when a slug names no page, instead of fetching a file that isn't there.
@Component({
  selector: "mkt-not-found",
  imports: [RouterLink],
  template: `<div class="not-found">
    <h1 class="marketing-heading">Page not found</h1>
    <p class="marketing-body"
      >We couldn't find the page you were looking for.</p
    >
    <a [routerLink]="back()">{{ backLabel() }}</a>
  </div>`,
  styles: `
    .not-found {
      padding-block: var(--mkt-section);
    }

    h1 {
      margin: 0;
    }

    p {
      margin: var(--gt-space-3) 0 var(--gt-space-4);
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {
  readonly back = input("/");
  readonly backLabel = input("Back to the homepage");
}

// The catch-all route: any address no other route matches. Its route sets
// the title and noindex. Prerendered as /404 and shipped as 404.html, which
// GitLab Pages serves with a 404 status.
@Component({
  selector: "mkt-not-found-page",
  imports: [PageShellComponent, NotFoundComponent],
  template: `<mkt-page-shell><mkt-not-found /></mkt-page-shell>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {}
