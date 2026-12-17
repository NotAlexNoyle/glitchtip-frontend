import { Route } from "@angular/router";
import { markdownProviders } from "../shared/markdown.providers";
import { SDKDocsIndexComponent } from "./sdkdocs-index.component";
import { SDKDocsComponent } from "./sdkdocs.component";

export default [
  {
    path: "",
    providers: markdownProviders,
    children: [
      { path: "", component: SDKDocsIndexComponent },
      { path: ":slug", component: SDKDocsComponent },
    ],
  },
] as Route[];
