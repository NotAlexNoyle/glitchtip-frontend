// Seeds the Fernhill Coffee org for the docs shots; safe to rerun.
// env: API (backend url), TOKEN (full-scope API token of the user SID logs in as)
const API = process.env.API ?? "http://localhost:8000";
const ORG = "fernhill-coffee";
const headers = {
  Authorization: `Bearer ${process.env.TOKEN}`,
  "Content-Type": "application/json",
};

async function api(method, url, body) {
  const res = await fetch(`${API}/api/0${url}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
  });
  if (!res.ok && res.status !== 404)
    throw new Error(`${method} ${url}: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return res.status === 404 || !text ? null : JSON.parse(text);
}

if (!(await api("GET", `/organizations/${ORG}/`))) {
  const org = await api("POST", "/organizations/", { name: "Fernhill Coffee" });
  // A suffixed slug means the org exists but this token's user can't see it.
  if (org.slug !== ORG) {
    await api("DELETE", `/organizations/${org.slug}/`);
    throw new Error(
      `${ORG} belongs to another user: use a token of the SID user`,
    );
  }
}
const teams = await api("GET", `/organizations/${ORG}/teams/`);
if (!teams.some((t) => t.slug === "storefront")) {
  await api("POST", `/organizations/${ORG}/teams/`, { slug: "storefront" });
}
let project = await api("GET", `/projects/${ORG}/storefront-web/`);
if (!project) {
  project = await api("POST", `/teams/${ORG}/storefront/projects/`, {
    name: "storefront-web",
    platform: "python-django",
  });
}

// The error the setup guide's test view raises.
const issues = await api(
  "GET",
  `/organizations/${ORG}/issues/?project=${project.id}`,
);
if (!issues.length) {
  const [key] = await api("GET", `/projects/${ORG}/storefront-web/keys/`);
  const site = "/usr/local/lib/python3.13/site-packages/django/core/handlers";
  const event = {
    event_id: crypto.randomUUID().replaceAll("-", ""),
    timestamp: new Date().toISOString(),
    platform: "python",
    level: "error",
    environment: "production",
    release: "storefront@1.0.0",
    server_name: "web-1",
    transaction: "/glitchtip-debug/",
    exception: {
      values: [
        {
          type: "ZeroDivisionError",
          value: "division by zero",
          module: "builtins",
          mechanism: { type: "django", handled: false },
          stacktrace: {
            frames: [
              {
                filename: "django/core/handlers/exception.py",
                module: "django.core.handlers.exception",
                function: "inner",
                lineno: 55,
                in_app: false,
                abs_path: `${site}/exception.py`,
                context_line: "            response = get_response(request)",
              },
              {
                filename: "django/core/handlers/base.py",
                module: "django.core.handlers.base",
                function: "_get_response",
                lineno: 197,
                in_app: false,
                abs_path: `${site}/base.py`,
                context_line:
                  "                response = wrapped_callback(request, *callback_args, **callback_kwargs)",
              },
              {
                filename: "storefront/urls.py",
                module: "storefront.urls",
                function: "trigger_error",
                lineno: 5,
                in_app: true,
                abs_path: "/app/storefront/urls.py",
                pre_context: ["from django.urls import path", "", ""],
                context_line: "    division_by_zero = 1 / 0",
                post_context: [
                  "",
                  "urlpatterns = [",
                  '    path("glitchtip-debug/", trigger_error),',
                ],
              },
            ],
          },
        },
      ],
    },
    request: { url: "https://fernhill.coffee/glitchtip-debug/", method: "GET" },
    sdk: { name: "sentry.python.django", version: "2.19.0" },
  };
  const res = await fetch(`${API}/api/${project.id}/store/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${key.public}, sentry_client=sentry.python/2.19.0`,
    },
    body: JSON.stringify(event),
  });
  if (!res.ok) throw new Error(`store: ${res.status} ${await res.text()}`);
}
console.log(`${ORG} ready: project ${project.id}`);
