import {
  Component,
  ViewEncapsulation,
  inject,
  ChangeDetectionStrategy,
} from "@angular/core";
import { PageShellComponent } from "../shared/page-shell/page-shell.component";
import { ActivatedRoute } from "@angular/router";
import { MarkdownComponent } from "../shared/markdown/markdown.component";
import { NotFoundComponent } from "../shared/not-found/not-found.component";

@Component({
  imports: [PageShellComponent, MarkdownComponent, NotFoundComponent],
  templateUrl: "./legal.component.html",
  preserveWhitespaces: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LegalComponent {
  private route = inject(ActivatedRoute);

  slug: string | null = null;

  ngOnInit(): void {
    const { params, data } = this.route.snapshot;
    if (!data["seo"]?.notFound) this.slug = `/legal/${params.slug}.md`;
  }
}
