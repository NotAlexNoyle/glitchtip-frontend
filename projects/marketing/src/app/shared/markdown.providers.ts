import { SecurityContext } from "@angular/core";
import { provideMarkdown, SANITIZE } from "ngx-markdown";

// Route-level, so the markdown parser only loads with the pages that render it.
export const markdownProviders = [
  provideMarkdown({
    // Keeps attributes on html elements in the markdown.
    sanitize: { provide: SANITIZE, useValue: SecurityContext.STYLE },
  }),
];
