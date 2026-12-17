import { Route } from "@angular/router";
import { markdownProviders } from "../shared/markdown.providers";
import { LegalComponent } from "./legal.component";

// Own chunk, so the markdown parser stays out of the main bundle.
export default [
  { path: "", component: LegalComponent, providers: markdownProviders },
] as Route[];
