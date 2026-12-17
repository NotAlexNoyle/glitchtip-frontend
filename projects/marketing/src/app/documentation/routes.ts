import { ResolveFn, Route } from "@angular/router";
import { NOT_FOUND_SEO, PageSeo } from "../shared/seo.service";
import { DocumentationLayoutComponent } from "./documentation-layout.component";
import { DocumentationIndexComponent } from "./documentation-index.component";
import { DocumentationPageComponent } from "./documentation-page.component";
import { findDoc } from "./docs-nav";

const docSeo: ResolveFn<PageSeo> = (route) => {
  const slug = route.paramMap.get("slug") ?? "";
  const doc = findDoc(slug);
  if (!doc) return NOT_FOUND_SEO;
  const name = doc.title;
  return {
    title: `${name} | Documentation`,
    description: doc.description,
    breadcrumb: name,
  };
};

export default [
  {
    path: "",
    component: DocumentationLayoutComponent,
    children: [
      {
        path: "",
        component: DocumentationIndexComponent,
        data: {
          description:
            "Guides for GlitchTip: getting started, error tracking, performance, uptime monitoring, logs, and self-hosting.",
        },
      },
      {
        path: ":slug",
        component: DocumentationPageComponent,
        resolve: { seo: docSeo },
      },
    ],
  },
] as Route[];
