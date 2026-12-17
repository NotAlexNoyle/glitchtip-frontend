import { ResolveFn } from "@angular/router";
import { NOT_FOUND_SEO, PageSeo } from "../shared/seo.service";

const LEGAL_PAGES: Record<string, { title: string; description: string }> = {
  tos: {
    title: "Terms of Service",
    description:
      "The terms for using hosted GlitchTip and glitchtip.com: your rights and responsibilities, and our commitments to you.",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "What GlitchTip collects, why, who we share it with, where it is stored, and how to delete your data.",
  },
  "data-processing-agreement": {
    title: "Data Processing Agreement",
    description:
      "The data processing agreement covering personal data your apps send to hosted GlitchTip.",
  },
};

export const legalSeo: ResolveFn<PageSeo> = (route) => {
  const slug = route.paramMap.get("slug") ?? "";
  const [, base, date] = slug.match(/^(.*?)(?:-(\d{4}-\d{2}-\d{2}))?$/)!;
  const page = LEGAL_PAGES[base];
  if (!page) return NOT_FOUND_SEO;
  return {
    title: date ? `${page.title} (${date})` : page.title,
    description: page.description,
    // Dated copies are archives of the current terms; keep them out of search.
    robots: date ? "noindex" : undefined,
  };
};
