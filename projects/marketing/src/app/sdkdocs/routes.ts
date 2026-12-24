import { ResolveFn, Route } from "@angular/router";
import { flattenedPlatforms } from "src/app/settings/projects/new-project/platform-picker/platforms-for-picker";
import { NOT_FOUND_SEO, PageSeo } from "../shared/seo.service";
import { SDKDocsIndexComponent } from "./sdkdocs-index.component";
import { SDKDocsComponent } from "./sdkdocs.component";
import { DocumentationLayoutComponent } from "../documentation/documentation-layout.component";

const sdkSeo: ResolveFn<PageSeo> = (route) => {
  const sdk = route.paramMap.get("slug");
  // all-sdks is the general guide, not a platform in the picker.
  if (sdk === "all-sdks") {
    return {
      title: "General SDK setup",
      description:
        "Set up any sentry SDK with GlitchTip: install it, configure your DSN, and initialize it when your app starts.",
    };
  }
  const name = flattenedPlatforms.find((platform) => platform.id === sdk)?.name;
  return name
    ? {
        title: `${name} SDK`,
        description: `Set up the ${name} SDK to send errors and performance data to GlitchTip.`,
      }
    : NOT_FOUND_SEO;
};

export default [
  {
    path: "",
    component: DocumentationLayoutComponent,
    children: [
      {
        path: "",
        component: SDKDocsIndexComponent,
        data: {
          description:
            "Set up a sentry SDK to send your app's errors and performance data to GlitchTip. Guides for JavaScript, Python, PHP, Ruby, Go, and more.",
        },
      },
      { path: ":slug", component: SDKDocsComponent, resolve: { seo: sdkSeo } },
    ],
  },
] as Route[];
