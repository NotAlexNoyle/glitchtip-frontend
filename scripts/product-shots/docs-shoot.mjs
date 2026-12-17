// Shoots the docs stills (Fernhill Coffee walk-through, Acme Shop pages) at 2x; forms are never submitted.
// env: BASE, SID, OUT, PWE as in shoot.mjs; args: shot names to take only those
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.BASE ?? "http://127.0.0.1:4210";
const OUT = process.env.OUT;
const W = 1000; // shown at up to ~840px in the docs column
const only = process.argv.slice(2);
const want = (n) => !only.length || only.includes(n);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PWE });
async function newPage() {
  const ctx = await browser.newContext({
    viewport: { width: W, height: 800 },
    deviceScaleFactor: 2,
    colorScheme: "light",
  });
  await ctx.addCookies([
    { name: "sessionid", value: process.env.SID, url: BASE },
  ]);
  await ctx.addInitScript(() => {
    localStorage.setItem("glitchtip-sidenav-collapsed", "true");
    localStorage.setItem("theme", "light");
  });
  return [ctx, await ctx.newPage()];
}

// No banners, toasts, scrollbars or blinking caret in a still.
const CLEAN = `gt-terms-update-banner, mat-snack-bar-container { display: none !important; }
  * { scrollbar-width: none !important; caret-color: transparent !important; }`;
async function settle(page) {
  await page.addStyleTag({ content: CLEAN });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900); // let enter animations finish
}
async function go(page, url, waitFor) {
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  // The first load can beat the session check to the login redirect.
  if (page.url().includes("/login")) {
    await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  }
  if (waitFor) await page.waitForSelector(waitFor, { timeout: 15000 });
}
async function shot(page, name, height, clip) {
  await page.setViewportSize({ width: W, height });
  await settle(page);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), clip });
  console.log("shot", name);
}
const blur = (page) => page.evaluate(() => document.activeElement?.blur());

// Getting started: Fernhill Coffee
const ORG = "fernhill-coffee";
async function gettingStarted(empty) {
  const [ctx, page] = await newPage();
  // Picking a plan would create a Stripe test customer, so the org borrows
  // Acme Shop's plan in the browser.
  const sub = /\/api\/0\/stripe\/subscriptions\/fernhill-coffee\/$/;
  await ctx.route(sub, async (route) => {
    const url = route.request().url().replace(ORG, "acme-shop");
    await route.fulfill({ response: await route.fetch({ url }) });
  });
  // Public-looking DSNs; `empty` hides the test event for the setup guide.
  await ctx.route(/\/api\/0\//, async (route) => {
    if (sub.test(route.request().url())) return route.fallback();
    const res = await route.fetch();
    if (!(res.headers()["content-type"] ?? "").includes("json")) {
      return route.fulfill({ response: res });
    }
    let body = (await res.text()).replace(
      /http:\/\/([0-9a-f]+@)?localhost:\d+/g,
      (_, key) => `https://${key ?? ""}app.glitchtip.com`,
    );
    const headers = res.headers();
    if (empty) {
      body = body.replace(/"firstEvent":\s*"[^"]*"/g, '"firstEvent": null');
      if (/\/organizations\/[^/]+\/issues\/\?/.test(route.request().url())) {
        body = "[]";
        headers["x-hits"] = "0";
      }
    }
    await route.fulfill({ response: res, body, headers });
  });
  return [ctx, page];
}

{
  const [ctx, page] = await gettingStarted(false);
  const project = await (
    await page.request.get(`${BASE}/api/0/projects/${ORG}/storefront-web/`)
  ).json();
  const issues = `/${ORG}/issues?project=${project.id}`;

  if (want("new-org")) {
    await go(page, "/organizations/new", "input");
    await page.locator("input").first().fill("Fernhill Coffee");
    await blur(page);
    await page.setViewportSize({ width: W, height: 520 });
    const card = await page.locator("form").first().boundingBox();
    await shot(page, "new-org", 520, {
      x: card.x - 24,
      y: 0,
      width: card.width + 48,
      height: card.y + card.height + 24,
    });
  }
  if (want("new-team")) {
    await go(page, `/${ORG}/settings/projects/new`);
    await page.getByRole("button", { name: /new team/i }).click();
    const slug = page.locator("mat-dialog-container input");
    // Typed too early, the opening dialog drops the value.
    await page.waitForTimeout(500);
    await slug.fill("storefront");
    if ((await slug.inputValue()) !== "storefront")
      throw new Error("team slug not filled");
    await blur(page);
    await shot(page, "new-team", 640);
  }
  if (want("new-project")) {
    await go(page, `/${ORG}/settings/projects/new`);
    await page.locator('input[formcontrolname="name"]').fill("storefront-web");
    await page.getByText("Django", { exact: true }).first().click();
    await blur(page);
    await shot(page, "new-project", 790);
  }
  if (want("one-issue")) {
    await go(page, issues, "text=ZeroDivisionError");
    await shot(page, "one-issue", 420);
  }
  if (want("new-project-alert")) {
    await go(page, `/${ORG}/settings/projects/storefront-web?tab=alerts`);
    await page.locator("#create-new-alert").first().click();
    await blur(page);
    await shot(page, "new-project-alert", 1000);
  }
  if (want("subscription")) {
    // Without the borrowed plan the org lands on the plan picker.
    await ctx.unroute(/\/api\/0\/stripe\/subscriptions\/fernhill-coffee\/$/);
    await go(
      page,
      `/${ORG}/settings/subscription`,
      "text=Get started with GlitchTip",
    );
    await shot(page, "subscription", 900);
  }
  if (want("start-project")) {
    const [emptyCtx, emptyPage] = await gettingStarted(true);
    await go(emptyPage, issues, "text=Connect your storefront-web project");
    await shot(emptyPage, "start-project", 820);
    await emptyCtx.close();
  }
  await ctx.close();
}

// Product pages: Acme Shop, staged like shoot.mjs; see the README before changing either.
const JUNK_PROJECTS = new Set(["mr853-review", "test", "web-shop"]);
const NOW = new Date("2026-10-23T00:14:00Z"); // just after the demo seed

async function stageDemo(page) {
  // Staged data
  // Deterministic pseudo-random so every shoot gets the same shapes.
  function rand(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function trend(id, total, n, stepSec, endSec) {
    const r = rand(Number(id) * 97 + n);
    const w = Array.from({ length: n }, (_, i) => {
      const ramp = 0.35 + (i / n) ** 1.6; // busier toward now
      return r() < 0.18 ? 0 : ramp * (0.4 + r());
    });
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    return w.map((x, i) => [
      endSec - (n - 1 - i) * stepSec,
      Math.round((x / sum) * total),
    ]);
  }
  const hourEnd = Math.floor(NOW.getTime() / 3600000) * 3600;
  const dayEnd =
    Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), NOW.getUTCDate()) / 1000;
  const ago = (min) => new Date(NOW.getTime() - min * 60000).toISOString();

  // Rewrites a JSON list response, keeping headers in step with the new length.
  async function stage(pattern, edit) {
    await page.route(pattern, async (route) => {
      const res = await route.fetch();
      const list = edit(await res.json());
      const headers = { ...res.headers(), "x-hits": String(list.length) };
      await route.fulfill({ response: res, headers, json: list });
    });
  }

  const isJunk = (i) => JUNK_PROJECTS.has(i.project?.slug);
  await stage(/\/api\/0\/organizations\/[^/]+\/issues\/\?/, (list) =>
    list.filter((i) => new Date(i.lastSeen) <= NOW && !isJunk(i)),
  );
  await stage(/\/issues-stats\//, (list) => {
    for (const i of list) {
      const c = Number(i.count);
      i.stats = {
        "24h": trend(i.id, Math.max(1, Math.round(c * 0.4)), 24, 3600, hourEnd),
        "14d": trend(i.id, c, 14, 86400, dayEnd),
      };
    }
    return list;
  });

  // A fuller service: the real groups plus the routes a shop like this has.
  const EXTRA_GROUPS = [
    ["/product/[slug]", "pageload", "", 43, 1310, 2480, 412],
    ["/cart", "navigation", "", 43, 690, 1240, 233],
    ["POST /api/payments/intent", "http.server", "", 45, 1120, 2210, 154],
    ["process_payout", "queue.task", "", 45, 2640, 5900, 48],
    ["GET /api/search", "http.server", "", 44, 455, 980, 1290],
    ["POST /api/cart/items", "http.server", "", 44, 172, 390, 860],
    ["sync_inventory", "queue.task", "", 47, 3820, 7100, 96],
    ["GET /api/account", "http.server", "", 44, 61, 140, 2210],
  ];
  await stage(/\/transaction-groups\/(\?|$)/, (list) => {
    const extra = EXTRA_GROUPS.map(
      ([transaction, op, method, project, avg, p95, count], n) => ({
        ...list[0],
        id: 900 + n,
        transaction,
        op,
        method,
        project,
        count,
        avgDuration: avg,
        p50: avg * 0.82,
        p95,
        errorCount: 0,
        lastSeen: ago(3 + n * 7),
      }),
    );
    return [...list, ...extra].sort((a, b) => b.avgDuration - a.avgDuration);
  });

  // What a checkout endpoint spends its time on.
  const SPANS = [
    [
      "http.client",
      "POST https://api.payments.example/v1/charges",
      64,
      412,
      940,
    ],
    ["db", "SELECT ... FROM orders_order WHERE id = %s FOR UPDATE", 64, 38, 96],
    [
      "db",
      "INSERT INTO orders_lineitem (order_id, sku, qty) VALUES ...",
      312,
      9,
      22,
    ],
    ["db", "UPDATE inventory_stock SET reserved = reserved + %s", 312, 7, 19],
    ["cache", "GET cart:{session}", 64, 3, 8],
    ["http.client", "POST https://tax.example/v2/quote", 64, 96, 210],
    ["serialize", "OrderSerializer", 64, 14, 31],
    ["queue.publish", "send_receipt_email", 64, 5, 12],
  ];
  await page.route(/\/transaction-groups\/\d+\/spans\//, (route) =>
    route.fulfill({
      json: SPANS.map(([op, description, count, avg, p95]) => ({
        op,
        description,
        count,
        avgDuration: avg,
        p95Duration: p95,
        totalTime: count * avg,
      })),
    }),
  );

  // Mostly green, with one recent blip that recovered.
  const MONITORS = [
    ["Storefront homepage", "https://shop.example.com/", "GET", 43, null],
    [
      "Checkout API health",
      "https://api.shop.example.com/health",
      "GET",
      44,
      9,
    ],
    [
      "Payments webhook",
      "https://api.shop.example.com/webhooks/payments",
      "POST",
      45,
      null,
    ],
    ["Nightly payout job", null, "HEARTBEAT", 45, null],
    ["Inventory sync", null, "HEARTBEAT", 47, null],
    ["Docs site", "https://docs.shop.example.com/", "GET", null, null],
  ];
  await stage(/\/monitors\/(\?|$)/, (list) => {
    const base = list[0];
    return MONITORS.map(([name, url, monitorType, projectID, blipAt], n) => {
      const checks = Array.from({ length: 60 }, (_, i) => ({
        startCheck: ago(i * 5 + n),
        isUp: blipAt === null || i < blipAt || i > blipAt + 1,
        reason: null,
      }));
      return {
        ...base,
        id: 800 + n,
        name,
        url: url ?? "",
        monitorType,
        projectID,
        projectName: projectID
          ? {
              43: "storefront-web",
              44: "checkout-api",
              45: "payments-worker",
              47: "infra-cron",
            }[projectID]
          : null,
        heartbeatEndpoint: url ? null : "x",
        isUp: true,
        lastChange: ago(blipAt ? blipAt * 5 - 1 : 60 * 24 * (12 + n * 5)),
        checks,
      };
    });
  });
}

{
  const [ctx, page] = await newPage();
  await page.clock.install({ time: NOW });
  await page.clock.resume();
  await stageDemo(page);
  const ACME = "acme-shop";

  if (want("issue-detail")) {
    await page.setViewportSize({ width: W, height: 1000 });
    await go(page, `/${ACME}/issues?sort=-count`, 'a[href*="/issues/328?"]');
    await page.locator('a[href*="/issues/328?"]').first().click();
    await page.waitForSelector("text=IntegrityError");
    await shot(page, "issue-detail", 1000);
  }
  if (want("performance-list") || want("performance-detail")) {
    await page.setViewportSize({ width: W, height: 720 });
    const group = 'a[href*="transaction-groups/6"]';
    await go(page, `/${ACME}/performance/transaction-groups`, group);
    await shot(page, "performance-list", 720);
    await page.locator(group).first().click();
    await page.waitForSelector("text=Span breakdown", { timeout: 15000 });
    await shot(page, "performance-detail", 1000);
  }
  if (want("uptime-monitors")) {
    await go(page, `/${ACME}/uptime-monitors`, "text=Nightly payout job");
    await shot(page, "uptime-monitors", 560);
  }
  if (want("new-monitor")) {
    await go(
      page,
      `/${ACME}/uptime-monitors/new`,
      'input[formcontrolname="name"]',
    );
    await page
      .locator('input[formcontrolname="name"]')
      .fill("Storefront homepage");
    await page
      .locator('input[formcontrolname="url"]')
      .fill("https://shop.example.com/");
    await page.locator('mat-select[formcontrolname="project"]').click();
    await page.getByRole("option", { name: /storefront-web/ }).click();
    await blur(page);
    await shot(page, "new-monitor", 1060);
  }
  if (want("auth-token")) {
    await go(page, "/profile/auth-tokens/new", "input");
    await page.locator("input").first().fill("GitLab error tracking");
    // Read-only, as the integrations doc suggests for GitLab and Grafana.
    for (const name of [
      "Projects: read",
      "Events: read",
      "Organization: read",
    ]) {
      await page.getByRole("checkbox", { name }).check();
    }
    await blur(page);
    await shot(page, "auth-token", 640);
  }
  if (want("logs")) {
    // Logs were seeded later than issues; move the clock to just after them.
    await page.clock.setSystemTime(new Date("2026-12-10T18:08:00Z"));
    await go(page, `/${ACME}/logs`, ".log-line");
    await shot(page, "logs", 720);
  }
  await ctx.close();
}
await browser.close();
