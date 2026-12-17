import { SecurityContext } from "@angular/core";
import { Hooks } from "marked";
import {
  MARKED_OPTIONS,
  MarkedOptions,
  provideMarkdown,
  SANITIZE,
} from "ngx-markdown";
import { lazyImages } from "./markdown/lazy-images";

class LazyImageHooks extends Hooks {
  override postprocess(html: string): string {
    return lazyImages(html);
  }
}

// Route-level, so the markdown parser only loads with the pages that render it.
export const markdownProviders = [
  provideMarkdown({
    markedOptions: {
      provide: MARKED_OPTIONS,
      useFactory: (): MarkedOptions => ({ hooks: new LazyImageHooks() }),
    },
    // Keeps attributes on html elements in the markdown.
    sanitize: { provide: SANITIZE, useValue: SecurityContext.STYLE },
  }),
];
