// Shoots the marketing product stills from a running GlitchTip frontend: the
// hero tour, the errors, performance and uptime tours (list, then a detail)
// and the logs still. API data is staged so every page looks like a busy shop
// in production: real issue rows with production-sized counts, a full route
// list, a fleet of monitors and a dense log stream.
// Writes <name>.png plus hover.json (the clicked row's box, in % of the shot).
//
// env: BASE (frontend url), SID (session cookie), OUT (png dir), PWE (chrome)
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.BASE ?? "http://127.0.0.1:4210";
const OUT = process.env.OUT;
const ORG = "acme-shop";
const HERO_ISSUE = "323"; // frontend TypeError
const ERRORS_ISSUE = "328"; // backend IntegrityError
const PERF_GROUP = "6"; // POST /api/checkout
const UPTIME_MONITOR = "36"; // Checkout API health
const NOW = new Date("2026-10-23T00:14:00Z");
const LOGS_NOW = new Date("2026-12-10T18:08:00Z");
const LIST = { width: 1180, height: 1000 };
const DETAIL = { width: 1180, height: 1240 }; // tall enough to pan

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PWE });
const ctx = await browser.newContext({
  viewport: LIST,
  deviceScaleFactor: 3, // downsampled to 2600w, so text stays crisp
  colorScheme: "light",
});
await ctx.addCookies([
  { name: "sessionid", value: process.env.SID, url: BASE },
]);
await ctx.addInitScript(() => {
  localStorage.setItem("glitchtip-sidenav-collapsed", "true");
  localStorage.setItem("theme", "light");
});
const page = await ctx.newPage();
await page.clock.install({ time: NOW });
await page.clock.resume();

// ── Helpers ─────────────────────────────────────────────────────────────────
// Deterministic pseudo-random so every shoot gets the same shapes.
function rand(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const ago = (min, from = NOW) =>
  new Date(from.getTime() - min * 60000).toISOString();
const hourEnd = Math.floor(NOW.getTime() / 3600000) * 3600;
const dayEnd =
  Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), NOW.getUTCDate()) / 1000;

// Bucket weights by story: a release spike, a slow climb, bursts, or noise.
const SHAPES = {
  spike: (x, r) => (x > 0.8 ? 3 + 4 * r() : 0.15 * r()),
  ramp: (x, r) => (0.1 + x ** 2.2) * (0.6 + 0.8 * r()),
  burst: (x, r) => (r() < 0.25 ? 1.2 + 2 * r() : 0.2 * r()),
  steady: (x, r) => 0.7 + 0.6 * r(),
};
function trend(id, total, n, stepSec, endSec, shape, age) {
  const r = rand(Number(id) * 97 + n);
  const w = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1);
    if ((n - 1 - i) * stepSec > age * 86400) return 0; // before first seen
    return SHAPES[shape](x, r);
  });
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  return w.map((x, i) => [
    endSec - (n - 1 - i) * stepSec,
    Math.round((x / sum) * total),
  ]);
}

// Rewrites a JSON response; list responses keep x-hits in step.
async function stage(pattern, edit, hits, url) {
  await page.route(pattern, async (route) => {
    const res = await route.fetch(
      url ? { url: url(route.request().url()) } : {},
    );
    const body = edit(await res.json(), route.request().url());
    const headers = { ...res.headers() };
    if (Array.isArray(body)) headers["x-hits"] = String(hits ?? body.length);
    await route.fulfill({ response: res, headers, json: body });
  });
}

// ── Issues ──────────────────────────────────────────────────────────────────
// [count, users, first seen (days ago), last seen (min ago), trend shape]
const ISSUES = {
  323: [12483, 2941, 3, 1, "spike"], // TypeError reading 'price', new release
  325: [9870, 3120, 41, 1, "steady"], // ResizeObserver noise
  329: [6120, 1388, 9, 2, "burst"], // payment provider timeout
  324: [3412, 1650, 3, 4, "spike"], // ChunkLoadError after deploy
  334: [2870, 911, 23, 3, "steady"], // mobile network
  331: [2410, 0, 52, 7, "steady"], // DeprecationWarning
  332: [1544, 0, 15, 6, "burst"], // payments-worker connection reset
  328: [987, 412, 2, 8, "ramp"], // IntegrityError on orders
  326: [760, 402, 30, 11, "steady"],
  337: [512, 287, 1, 5, "ramp"],
  330: [341, 198, 6, 17, "burst"],
  182157: [226, 140, 1, 9, "ramp"],
  338: [158, 0, 12, 42, "burst"],
  327: [97, 61, 2, 25, "spike"],
  339: [88, 0, 1, 14, "ramp"],
  333: [64, 0, 18, 180, "burst"],
  340: [45, 31, 4, 70, "burst"],
  335: [39, 22, 5, 130, "burst"],
};
function stageIssue(i) {
  const s = ISSUES[i.id];
  if (!s) return null;
  const [count, users, firstDays, lastMin] = s;
  return {
    ...i,
    count: String(count),
    userCount: users,
    firstSeen: ago(firstDays * 1440 + 37),
    lastSeen: ago(lastMin),
  };
}
// Some demo issues were resolved while testing; list them all as open.
function anyStatus(u) {
  const url = new URL(u);
  url.searchParams.set("query", "");
  url.searchParams.set("limit", "100");
  return url.toString();
}
await stage(
  /\/api\/0\/organizations\/[^/]+\/issues\/\?/,
  (list) =>
    list
      .map(stageIssue)
      .filter(Boolean)
      .map((i) => ({ ...i, status: "unresolved" }))
      .sort((a, b) => b.count - a.count),
  undefined,
  anyStatus,
);
await stage(/\/issues-stats\//, (list) => {
  for (const i of list) {
    const s = ISSUES[i.id];
    if (!s) continue;
    const [count, , firstDays, , shape] = s;
    i.stats = {
      "24h": trend(
        i.id,
        Math.round(count * 0.3),
        24,
        3600,
        hourEnd,
        shape,
        firstDays,
      ),
      "14d": trend(i.id, count, 14, 86400, dayEnd, shape, firstDays),
    };
  }
  return list;
});
await stage(/\/organizations\/[^/]+\/issues\/\d+\/(\?|$)/, stageIssue);
// Detail user counts come from the user tags; scale tags to the staged count.
await stage(/\/issues\/\d+\/tags\//, (tags, url) => {
  const s = ISSUES[url.match(/issues\/(\d+)/)[1]];
  if (!s) return tags;
  for (const t of tags) {
    const k = s[0] / (t.totalValues || 1);
    t.totalValues = s[0];
    for (const v of t.topValues ?? []) v.count = Math.round(v.count * k);
    if (t.key.startsWith("user")) t.uniqueValues = s[1];
  }
  return tags;
});

// The latest event lands a minute before "now", with the session that led to it.
const HERO_TRAIL = [
  [-412, "navigation", "/ -> /collections/summer", null],
  [
    -395,
    "http",
    null,
    { method: "GET", url: "/api/products?collection=summer", status_code: 200 },
  ],
  [-341, "ui.click", "a.product-card[href='/product/linen-shirt']", null],
  [-338, "navigation", "/collections/summer -> /product/linen-shirt", null],
  [
    -336,
    "http",
    null,
    { method: "GET", url: "/api/products/linen-shirt", status_code: 200 },
  ],
  [-298, "ui.click", "button#add-to-cart", null],
  [
    -297,
    "http",
    null,
    { method: "POST", url: "/api/cart/items", status_code: 201 },
  ],
  [-61, "console", "[cart] price missing for sku LS-204, refetching", null],
  [-44, "ui.click", "a.cart-link", null],
];
function stageEvent(e, issueId) {
  const shift =
    new Date(ago(ISSUES[issueId][3])).getTime() -
    new Date(e.dateCreated).getTime();
  const move = (t) => new Date(new Date(t).getTime() + shift).toISOString();
  e.dateCreated = move(e.dateCreated);
  e.dateReceived = e.dateCreated;
  const crumbs = e.entries.find((x) => x.type === "breadcrumbs");
  if (crumbs) {
    const vals = crumbs.data.values;
    for (const c of vals) if (c.timestamp) c.timestamp = move(c.timestamp);
    if (issueId === HERO_ISSUE && vals.length) {
      const first = new Date(vals[0].timestamp).getTime();
      const extra = HERO_TRAIL.map(([sec, category, message, data]) => ({
        timestamp: new Date(first + sec * 1000).toISOString(),
        type: category === "http" ? "http" : "default",
        category,
        level: category === "console" ? "warning" : "info",
        message,
        data,
        event_id: null,
      }));
      crumbs.data.values = [...extra, ...vals];
    }
  }
  return e;
}
for (const id of [HERO_ISSUE, ERRORS_ISSUE]) {
  await stage(new RegExp(`/issues/${id}/events/latest/`), (e) =>
    stageEvent(e, id),
  );
}

// ── Performance ─────────────────────────────────────────────────────────────
// [transaction, op, project, avg ms, p95 ms, count]
const EXTRA_GROUPS = [
  ["/product/[slug]", "pageload", 43, 1310, 2480, 48210],
  ["/cart", "navigation", 43, 690, 1240, 22140],
  ["/account/orders", "pageload", 43, 1040, 2210, 6120],
  ["POST /api/payments/intent", "http.server", 45, 1120, 2210, 15402],
  ["process_payout", "queue.task", 45, 2640, 5900, 1488],
  ["GET /api/search", "http.server", 44, 455, 980, 129003],
  ["GET /api/recommendations", "http.server", 44, 312, 760, 64220],
  ["POST /api/cart/items", "http.server", 44, 172, 390, 86012],
  ["POST /api/auth/login", "http.server", 44, 248, 610, 9876],
  ["sync_inventory", "queue.task", 47, 3820, 7100, 2976],
  ["send_receipt_email", "queue.task", 45, 182, 420, 18420],
  ["GET /api/account", "http.server", 44, 61, 140, 221040],
];
await stage(/\/transaction-groups\/(\?|$)/, (list) => {
  const extra = EXTRA_GROUPS.map(
    ([transaction, op, project, avg, p95, count], n) => ({
      ...list[0],
      id: 900 + n,
      transaction,
      op,
      method: "",
      project,
      count,
      avgDuration: avg,
      p50: avg * 0.82,
      p95,
      errorCount: 0,
      lastSeen: ago(1 + n * 3),
    }),
  );
  const real = list.filter(
    (g) => !extra.some((x) => x.transaction === g.transaction),
  );
  return [...real, ...extra].sort((a, b) => b.avgDuration - a.avgDuration);
});

const CHECKOUT_TX = 18420;
await stage(new RegExp(`/transaction-groups/${PERF_GROUP}/(\\?|$)`), (g) => ({
  ...g,
  count: CHECKOUT_TX,
  errorCount: 37,
  errorRate: 37 / CHECKOUT_TX,
  lastSeen: ago(1),
}));

// What a checkout endpoint spends its time on; calls per transaction.
const SPANS = [
  ["http.client", "POST https://api.payments.example/v1/charges", 1, 412, 940],
  ["http.client", "POST https://fraud.example/v1/score", 1, 118, 260],
  ["http.client", "POST https://tax.example/v2/quote", 1, 96, 210],
  ["db", "SELECT ... FROM orders_order WHERE id = %s FOR UPDATE", 1, 38, 96],
  ["db", "SELECT ... FROM catalog_product WHERE id IN (%s, ...)", 1, 21, 54],
  [
    "db",
    "INSERT INTO orders_lineitem (order_id, sku, qty) VALUES ...",
    3.4,
    9,
    22,
  ],
  ["db", "UPDATE inventory_stock SET reserved = reserved + %s", 3.4, 7, 19],
  ["serialize", "OrderSerializer", 1, 14, 31],
  ["cache", "GET cart:{session}", 2, 3, 8],
  ["queue.publish", "send_receipt_email", 1, 5, 12],
];
await page.route(/\/transaction-groups\/\d+\/spans\//, (route) =>
  route.fulfill({
    json: SPANS.map(([op, description, per, avg, p95]) => {
      const count = Math.round(per * CHECKOUT_TX);
      return {
        op,
        description,
        count,
        avgDuration: avg,
        p95Duration: p95,
        totalTime: count * avg,
      };
    }),
  }),
);

// ── Uptime ──────────────────────────────────────────────────────────────────
// [id, name, type, url, project, up since (min ago), blip check index or null]
const MONITORS = [
  [
    35,
    "Storefront homepage",
    "GET",
    "https://shop.example.com/",
    43,
    17280,
    null,
  ],
  [
    36,
    "Checkout API health",
    "GET",
    "https://api.shop.example.com/health",
    44,
    38,
    8,
  ],
  [
    801,
    "Payments webhook",
    "POST",
    "https://api.shop.example.com/webhooks/payments",
    45,
    31680,
    null,
  ],
  [
    802,
    "Search API",
    "GET",
    "https://api.shop.example.com/search?q=ping",
    44,
    4210,
    31,
  ],
  [
    803,
    "shop.example.com certificate",
    "SSL",
    "https://shop.example.com",
    null,
    64800,
    null,
  ],
  [
    804,
    "Postgres primary",
    "TCP Port",
    "db-primary.internal:5432",
    44,
    87120,
    null,
  ],
  [38, "Payouts reconcile job", "Heartbeat", null, 45, 38880, null],
  [805, "Inventory sync", "Heartbeat", null, 47, 45360, null],
  [
    806,
    "Image CDN",
    "GET",
    "https://cdn.shop.example.com/health",
    null,
    21600,
    null,
  ],
  [37, "Docs site", "GET", "https://docs.shop.example.com/", null, 51840, null],
];
const LABELS = {
  43: "storefront-web",
  44: "checkout-api",
  45: "payments-worker",
  47: "infra-cron",
};
// Healthy jitter around a base; the checks just before a blip slow down.
function checks(n, stepMin, base, blipAt, seed) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const down = blipAt !== null && i >= blipAt && i <= blipAt + 1;
    const before = blipAt !== null ? blipAt + 2 + 4 - i : 0; // 4 slow checks
    const slow = before > 0 && before <= 4 ? 600 * before : 0;
    return {
      startCheck: ago(i * stepMin + (seed % 7) / 10),
      isUp: !down,
      reason: down ? 1 : null,
      responseTime: down
        ? null
        : Math.round(
            base * (0.7 + 0.6 * r()) + (r() < 0.06 ? base * 1.5 : 0) + slow,
          ),
    };
  });
}
function monitor(base, [id, name, monitorType, url, projectID, upMin, blipAt]) {
  const beat = monitorType === "Heartbeat";
  return {
    ...base,
    id,
    name,
    monitorType,
    url: beat ? "" : url,
    projectID: projectID ? String(projectID) : null,
    projectName: LABELS[projectID] ?? null,
    heartbeatEndpoint: beat ? "x" : null,
    isUp: true,
    lastChange: ago(upMin),
    interval: beat ? 3600 : 60,
    checks: checks(60, 5, beat ? 0 : 80 + (id % 9) * 25, blipAt, id),
  };
}
await stage(/\/monitors\/(\?|$)/, (list) =>
  MONITORS.map((m) => monitor(list[0], m)),
);
await stage(new RegExp(`/monitors/${UPTIME_MONITOR}/(\\?|$)`), (m) => ({
  ...monitor(
    m,
    MONITORS.find(([id]) => String(id) === UPTIME_MONITOR),
  ),
  // One check a minute: the slowdown, two timeouts, then back to normal.
  checks: checks(90, 1, 160, 39, 36),
}));

// ── Logs ────────────────────────────────────────────────────────────────────
const LOG_HITS = 9412;
function logs(n) {
  const r = rand(4242);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const ms = (lo, hi) => Math.round(lo + (hi - lo) * r() ** 2);
  const id = () => Math.floor(10000 + r() * 89999);
  const sku = () => pick(["LS-204", "TB-118", "SN-332", "CP-090", "WB-471"]);
  const route = () =>
    pick([
      ["GET", "/api/products?page=2", 200],
      ["GET", "/api/search?q=linen", 200],
      ["GET", "/api/recommendations", 200],
      ["POST", "/api/cart/items", 201],
      ["GET", "/api/account", 200],
      ["GET", "/api/orders/" + id(), 200],
      ["POST", "/api/auth/login", 200],
      ["GET", "/api/products/linen-shirt", 200],
    ]);
  // [weight, level, service, host prefix, message]
  const KINDS = [
    [
      26,
      "info",
      "edge-proxy",
      "edge",
      () => {
        const [m, p, s] = route();
        return `${m} ${p} ${s} ${ms(9, 180)}ms`;
      },
    ],
    [
      10,
      "info",
      "checkout",
      "checkout-api",
      () => {
        const n = 1 + Math.floor(r() * 4);
        return `Order A-${id()} placed: ${n} item${n > 1 ? "s" : ""}, $${(20 + r() * 240).toFixed(2)}`;
      },
    ],
    [
      8,
      "info",
      "payments",
      "payments-worker",
      () =>
        `Charge ch_${id().toString(36)}${id().toString(36)} succeeded in ${ms(280, 900)}ms`,
    ],
    [
      6,
      "info",
      "worker",
      "worker",
      () =>
        pick([
          `send_receipt_email finished in ${ms(90, 400)}ms`,
          `sync_inventory: ${ms(200, 1800)} SKUs updated`,
          `reindex_search: batch ${id()} done`,
        ]),
    ],
    [
      5,
      "info",
      "storefront",
      "web",
      () =>
        `SSR /product/${pick(["linen-shirt", "tote-bag", "sneaker-low", "wool-beanie"])} rendered in ${ms(40, 260)}ms`,
    ],
    [
      9,
      "debug",
      "checkout",
      "checkout-api",
      () => `cache ${pick(["hit", "hit", "hit", "miss"])} cart:${id()}`,
    ],
    [
      4,
      "debug",
      "edge-proxy",
      "edge",
      () =>
        `upstream checkout-api-${1 + Math.floor(r() * 3)} picked (least_conn)`,
    ],
    [
      5,
      "warn",
      "checkout",
      "checkout-api",
      () => `Slow query on orders_order took ${ms(800, 2400)}ms`,
    ],
    [
      3,
      "warn",
      "payments",
      "payments-worker",
      () =>
        `Payment provider slow: ${(1.5 + r() * 2).toFixed(1)}s for POST /v1/charges`,
    ],
    [
      2,
      "warn",
      "worker",
      "worker",
      () => `Retrying sync_inventory for ${sku()} (attempt 2/5)`,
    ],
    [
      2,
      "error",
      "payments",
      "payments-worker",
      () => `Payment provider timeout after 30000ms (attempt 3/3)`,
    ],
    [
      1,
      "error",
      "storefront",
      "web",
      () =>
        `TypeError: Cannot read properties of undefined (reading 'price') at CartSummary`,
    ],
    [
      1,
      "error",
      "checkout",
      "checkout-api",
      () =>
        `IntegrityError: duplicate key value violates unique constraint "orders_order_pkey"`,
    ],
  ];
  const total = KINDS.reduce((a, k) => a + k[0], 0);
  let t = LOGS_NOW.getTime() - 1400;
  return Array.from({ length: n }, (_, i) => {
    let x = r() * total;
    const k = KINDS.find((k) => (x -= k[0]) < 0) ?? KINDS[0];
    t -= Math.round(60 + r() ** 2 * 1600);
    return {
      id: `01a26122-${String(i).padStart(4, "0")}-7f15-9ea9-b9450011ae06`,
      timestamp: new Date(t).toISOString(),
      level: k[1],
      body: k[4](),
      service: k[2],
      environment: "production",
      host: `${k[3]}-${1 + Math.floor(r() * 3)}`,
      traceID: null,
      spanID: null,
      severityNumber: null,
      data: {},
      projectId: 44,
    };
  });
}
await stage(/\/organizations\/[^/]+\/logs\/\?/, () => logs(200), LOG_HITS);

// ── Shooting ────────────────────────────────────────────────────────────────
// No terms banner, scrollbars or blinking caret in a marketing still.
const CLEAN = `gt-terms-update-banner { display: none !important; }
  * { scrollbar-width: none !important; caret-color: transparent !important; }`;
async function settle() {
  await page.addStyleTag({ content: CLEAN });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900); // let enter animations finish
}
const shot = (name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

// The clicked row's box as % of the viewport, for the CSS hover highlight.
const hover = {};
async function measure(name, link, own = false) {
  const vp = page.viewportSize();
  const box = await link.evaluate((a, own) => {
    const row = own
      ? a
      : (a.closest("tr, [role=row], li, .row, mat-list-item") ?? a);
    const r = row.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }, own);
  const pct = (v, of) => +((v / of) * 100).toFixed(2);
  hover[name] = {
    top: pct(box.y, vp.height),
    left: pct(box.x, vp.width),
    width: pct(box.w, vp.width),
    height: pct(box.h, vp.height),
  };
}

// A list, then one of its rows opened on a taller viewport.
async function tour(name, url, linkSel, waitFor) {
  await page.setViewportSize(LIST);
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  const link = page.locator(linkSel).first();
  await link.waitFor();
  await settle();
  await measure(name, link);
  await shot(`${name}-list`);
  await page.setViewportSize(DETAIL);
  await link.click();
  await page.waitForSelector(waitFor, { timeout: 15000 });
  await settle();
  // The page header's back link, for the hero loop's way back to the list.
  await measure(
    `${name}Back`,
    page
      .locator("a.mat-mdc-button", { hasText: "keyboard_arrow_left" })
      .first(),
    true,
  );
  await shot(`${name}-detail`);
}

async function still(name, url, waitFor) {
  await page.setViewportSize(LIST);
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  await page.waitForSelector(waitFor, { timeout: 15000 });
  await settle();
  await shot(name);
}

const issues = `/${ORG}/issues?sort=-count`;
await tour(
  "hero",
  issues,
  `a[href*="/issues/${HERO_ISSUE}?"]`,
  "text=Cannot read properties of undefined",
);
await tour(
  "errors",
  issues,
  `a[href*="/issues/${ERRORS_ISSUE}?"]`,
  "text=IntegrityError",
);
await tour(
  "performance",
  `/${ORG}/performance/transaction-groups`,
  `a[href*="transaction-groups/${PERF_GROUP}"]`,
  "text=Span breakdown",
);
await tour(
  "uptime",
  `/${ORG}/uptime-monitors`,
  `a[href$="/uptime-monitors/${UPTIME_MONITOR}"]`,
  "text=Response time",
);
// Logs were seeded later than issues; move the clock to just after them.
await page.clock.setSystemTime(LOGS_NOW);
await still("logs", `/${ORG}/logs`, ".log-line");

fs.writeFileSync(path.join(OUT, "hover.json"), JSON.stringify(hover, null, 2));
await browser.close();
console.log("shots in", OUT, hover);
