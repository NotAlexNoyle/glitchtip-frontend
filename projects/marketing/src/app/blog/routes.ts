import { Route } from "@angular/router";
import { markdownProviders } from "../shared/markdown.providers";
import { BlogIndexComponent } from "./blog-index.component";
import { BlogPostComponent } from "./blog-post.component";

export default [
  {
    path: "",
    providers: markdownProviders,
    children: [
      { path: "", component: BlogIndexComponent },
      { path: ":slug", component: BlogPostComponent },
    ],
  },
] as Route[];
