import {
  Component,
  ViewEncapsulation,
  inject,
  ChangeDetectionStrategy,
} from "@angular/core";
import { PageShellComponent } from "../shared/page-shell/page-shell.component";
import { ActivatedRoute } from "@angular/router";
import { SeoService } from "../shared/seo.service";
import { MarkdownComponent } from "../shared/markdown/markdown.component";

@Component({
  imports: [PageShellComponent, MarkdownComponent],
  templateUrl: "./legal.component.html",
  preserveWhitespaces: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LegalComponent {
  private route = inject(ActivatedRoute);
  private seo = inject(SeoService);

  slug: string | null = null;

  ngOnInit(): void {
    const slug: string = this.route.snapshot.params.slug;
    this.slug = `/legal/${slug}.md`;
    // Dated copies are archives of the current terms; keep them out of search.
    if (/-\d{4}-\d{2}-\d{2}$/.test(slug)) {
      this.seo.setPageSeo({ robots: "noindex" });
    }
  }
}
