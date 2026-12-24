import { isPlatformBrowser } from "@angular/common";
import {
  Component,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  ViewEncapsulation,
  inject,
  ChangeDetectionStrategy,
} from "@angular/core";

import { addCodeCopyButtons } from "../shared/code-copy";
import { HighlightService } from "../shared/highlight.service";
import { MarkdownComponent } from "../shared/markdown/markdown.component";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { NotFoundComponent } from "../shared/not-found/not-found.component";
import { flattenedPlatforms } from "src/app/settings/projects/new-project/platform-picker/platforms-for-picker";

@Component({
  imports: [MarkdownComponent, NotFoundComponent, RouterLink],
  templateUrl: "./sdkdocs.component.html",
  styleUrl: "./sdkdocs.component.scss",
  preserveWhitespaces: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.Emulated,
})
export class SDKDocsComponent implements OnInit {
  private highlightService = inject(HighlightService);
  private route = inject(ActivatedRoute);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private platformId = inject(PLATFORM_ID);

  slug: string | null = null;
  title?: string;
  notFound = false;

  ngOnInit() {
    const { params, data } = this.route.snapshot;
    const sdk = params.slug;
    this.notFound = !!data["seo"]?.notFound;
    if (!this.notFound) this.slug = `/static/sdk-docs/${sdk}.md`;
    this.title = flattenedPlatforms.find(
      (platform) => platform.id === sdk,
    )?.name;
  }

  onReady() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.highlightService.highlightAll();
    addCodeCopyButtons(this.host.nativeElement);
  }
}
