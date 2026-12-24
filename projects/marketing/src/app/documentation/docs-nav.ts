/**
 * Single source of truth for documentation navigation. Drives the sidebar, the
 * index landing, the breadcrumb and prev/next. Previously this structure only
 * existed as hand-authored markup in documentation-index.component.html.
 */
export interface DocLink {
  title: string;
  /** Slug of an internal markdown doc page (rendered by DocumentationPage). */
  slug?: string;
  /** In-site route outside /documentation that renders inside the docs shell. */
  route?: string;
  /** External destination: an in-app path ('/hipaa/') or an https URL. */
  href?: string;
  /** Meta description for a doc page. */
  description?: string;
  /** One line under the link on the docs home. */
  blurb: string;
}

export interface DocGroup {
  title: string;
  summary: string;
  items: DocLink[];
}

// Most used guides, shown first on the docs home and the SDK index.
export const POPULAR_SDKS = [
  { slug: "python", name: "Python" },
  { slug: "javascript", name: "JavaScript" },
  { slug: "node", name: "Node.js" },
  { slug: "javascript-react", name: "React" },
  { slug: "python-django", name: "Django" },
  { slug: "ruby-rails", name: "Rails" },
  { slug: "php-laravel", name: "Laravel" },
  { slug: "go", name: "Go" },
  { slug: "csharp-aspnetcore", name: "ASP.NET Core" },
];

export const DOCS_NAV: DocGroup[] = [
  {
    title: "Using GlitchTip",
    summary: "Basic information to help you get started.",
    items: [
      {
        slug: "frequently-asked-questions",
        title: "Frequently asked questions",
        blurb: "Sampling, GDPR, and where we host.",
        description:
          "Answers to common GlitchTip questions: cutting monthly event usage with sampling, GDPR compliance, and where we offer hosting.",
      },
      {
        href: "https://app.glitchtip.com/register",
        title: "Sign up for GlitchTip",
        blurb: "Create a free hosted account.",
      },
      {
        slug: "getting-started",
        title: "Getting started",
        blurb: "Organization, plan, project, and team.",
        description:
          "Set up GlitchTip for your app: create an organization, choose a subscription, make a project, and add your team.",
      },
    ],
  },
  {
    title: "Feature guides",
    summary: "Get GlitchTip up and running for your app.",
    items: [
      {
        slug: "error-tracking",
        title: "Error tracking",
        blurb: "Send errors and get notified.",
        description:
          "Send your app's errors to GlitchTip. It records each one as an issue with the full details and notifies you.",
      },
      {
        route: "/sdkdocs",
        title: "SDK integration",
        blurb: "Setup guides for every supported SDK.",
      },
      {
        slug: "performance",
        title: "Performance monitoring",
        blurb: "Find slow endpoints and queries.",
        description:
          "Capture transactions and spans in GlitchTip to find slow endpoints, database queries, and performance regressions.",
      },
      {
        slug: "uptime-monitoring",
        title: "Uptime monitoring",
        blurb: "Get alerted when your app goes down.",
        description:
          "Create uptime monitors that check your app at regular intervals and alert you when it stops responding.",
      },
      {
        slug: "logs",
        title: "Logs",
        blurb: "Send logs and link them to issues.",
        description:
          "Send application logs to GlitchTip through the same SDK you use for errors, and correlate them with traces and issues.",
      },
      {
        slug: "integrations",
        title: "Integrations",
        blurb: "GitLab, Grafana, and other tools.",
        description:
          "Connect GlitchTip to GitLab error tracking and Grafana, plus other tools built for Sentry API compatible services.",
      },
      {
        slug: "mcp",
        title: "MCP (AI integration)",
        blurb: "Let AI assistants read your errors.",
        description:
          "Use GlitchTip's built-in MCP server so AI assistants can read your errors, performance data, and logs.",
      },
      {
        slug: "cli",
        title: "CLI (beta)",
        blurb: "Source maps, releases, and test events.",
        description:
          "Install the GlitchTip CLI to upload source maps and debug symbols, manage releases, and send test events.",
      },
    ],
  },
  {
    title: "Self-hosting",
    summary: "Run the source on a server you control.",
    items: [
      {
        slug: "install",
        title: "Installation guide",
        blurb: "Docker Compose, Helm, or a one-click host.",
        description:
          "Self-host GlitchTip with Docker Compose, Helm, or a one-click host. System requirements, upgrades, and every configuration option.",
      },
      {
        slug: "hosted-architecture",
        title: "Hosted architecture",
        blurb: "Security, data residency, and sub-processors.",
        description:
          "Infrastructure, security controls, data residency, and sub-processors behind hosted GlitchTip, in the US and the EU.",
      },
    ],
  },
  {
    title: "Contributing",
    summary: "Help make GlitchTip better.",
    items: [
      {
        slug: "contribute",
        title: "Contributor guide",
        blurb: "Where the code lives and how to help.",
        description:
          "Contribute to GlitchTip: where the code lives, best practices, and how to submit a client SDK test case.",
      },
      {
        href: "https://app.glitchtip.com/api/docs",
        title: "API documentation",
        blurb: "The full API reference.",
      },
      {
        href: "/hipaa/",
        title: "HIPAA compliance",
        blurb: "Using GlitchTip with health data.",
      },
    ],
  },
];

/** Ordered flat list of the internal doc pages, for prev/next navigation. */
export const DOC_ORDER: { slug: string; title: string }[] = DOCS_NAV.flatMap(
  (group) => group.items,
)
  .filter((item): item is DocLink & { slug: string } => !!item.slug)
  .map((item) => ({ slug: item.slug, title: item.title }));

/** Look up a doc page's title + its group title from a slug. */
export function findDoc(
  slug: string,
): { title: string; group: string; description?: string } | undefined {
  for (const group of DOCS_NAV) {
    const item = group.items.find((i) => i.slug === slug);
    if (item) {
      return {
        title: item.title,
        group: group.title,
        description: item.description,
      };
    }
  }
  return undefined;
}
