import { Route } from "@angular/router";
import { markdownProviders } from "../shared/markdown.providers";
import { DocumentationLayoutComponent } from "./documentation-layout.component";
import { DocumentationIndexComponent } from "./documentation-index.component";
import { DocumentationPageComponent } from "./documentation-page.component";

export default [
  {
    path: "",
    component: DocumentationLayoutComponent,
    providers: markdownProviders,
    children: [
      { path: "", component: DocumentationIndexComponent },
      { path: ":slug", component: DocumentationPageComponent },
    ],
  },
] as Route[];
