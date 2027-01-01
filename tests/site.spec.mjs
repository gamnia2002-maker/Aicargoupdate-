import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const itemData = readData("items");
const reportData = readData("reports");
const meta = readData("meta");
const incidentCards = "#incident-cards > .incident-card";
const reportCards = "#report-cards > .report-card";
const tickerCount = ".ticker-count";
const canonical = "https://gamnia2002-maker.github.io/Aicargoupdate-/";

function readData(name) {
  return JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
}

async function routeData(page, name, change) {
  await page.route(`**/data/${name}.json`, async (route) => {
    const response = await route.fetch();
    const rows = await response.json();
    await route.fulfill({ response, json: change(rows) });
  });
}

async function ready(page, path) {
  await page.goto(path);
  await expect(page.locator("#main")).toHaveAttribute("data-ready", "true");
  await expect(page.locator("#map-canvas svg")).toBeVisible();
}

async function expectNoOverflow(page) {
  const dimensions = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.body.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(Math.max(dimensions[0], dimensions[1])).toBeLessThanOrEqual(dimensions[2]);
}

const languages = {
  zh: {
    path: "/",
    lang: "zh-Hant",
    credit: "Gary Chen 整理",
    source: "來源：",
    prev: "上一則事故",
    next: "下一則事故",
    third: "第 3 則",
    details: "查看完整明細",
    expand: "展開摘要",
    collapse: "收合摘要",
    moreIncidents: (n) => `顯示更多事故（還有 ${n} 筆）`,
    moreReports: (n) => `顯示更多報告（還有 ${n} 筆）`,
    reset: "重設",
    month: /^\d{4}-\d{2}：\d+ 則事故$/,
  },
  en: {
    path: "/?lang=en",
    lang: "en",
    credit: "Curated by Gary Chen",
    source: "Source: ",
    prev: "Previous incident",
    next: "Next incident",
    third: "Incident 3",
    details: "View full details",
    expand: "Expand",
    collapse: "Collapse",
    moreIncidents: (n) => `Show more incidents (${n} more)`,
    moreReports: (n) => `Show more reports (${n} more)`,
    reset: "Reset",
    month: /^\d{4}-\d{2}: \d+ incidents?$/,
  },
};

test.beforeEach(async ({ page }) => {
  // Exercise the system-font fallback and keep the suite independent of the external font CDN.
  await page.route("https://fonts.googleapis.com/**", (route) =>
    route.fulfill({ contentType: "text/css", body: "" }));
});

test("publishes static social metadata, canonical URL and lightweight font request", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  for (const tag of [
    /<meta property="og:description" content="[^"]+"/,
    /<meta property="og:type" content="website"/,
    /<meta property="og:locale" content="zh_TW"/,
    /<meta property="og:locale:alternate" content="en_US"/,
    /<meta name="twitter:description" content="[^"]+"/,
  ]) expect(html).toMatch(tag);
  expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
  expect(html).toContain("family=Inter:wght@400;600;700&amp;display=swap");
  expect(html).not.toContain("family=Noto+Sans+TC");
});

for (const [language, copy] of Object.entries(languages)) {
  test.describe(language, () => {
    test("loads cleanly with exact KPIs, public chrome and no horizontal overflow", async ({ page, baseURL }) => {
      const errors = [];
      const local = new URL(baseURL).origin;
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("requestfailed", (req) => {
        if (new URL(req.url()).origin === local) errors.push(req.url());
      });
      page.on("response", (res) => {
        if (new URL(res.url()).origin === local && res.status() >= 400) errors.push(`${res.status()} ${res.url()}`);
      });

      await ready(page, copy.path);
      await expect(page.locator("html")).toHaveAttribute("lang", copy.lang);
      await expect(page.locator(".curated")).toHaveText([copy.credit, copy.credit]);
      const figures = [String(itemData.length), ...meta.headlines.map(({ target, format }) =>
        format.replaceAll("{n}", String(target)))];
      await expect(page.locator(".metric .value")).toHaveText(figures);
      await expect(page.locator("#incident-table-wrap")).toHaveCount(0);

      expect(await page.locator("body").innerText()).not.toMatch(/marsh/i);
      const chrome = await page.locator([
        "[data-i18n]", "[data-i18n-aria]", ".curated", "button", "#ticker", ".filter-label",
        "#filter-panel option", ".card-metric-label", "#month-chart [aria-label]", ".map-legend",
        ".map-unmapped-note", "#month-note", ".legend", ".type-name", ".disclaimer",
        ".metric .label", ".ticker-foot .tag", "#filter-q", ".empty",
      ].join(", ")).evaluateAll((nodes) => nodes.flatMap((node) => [
        // Ticker stories are sourced content. Check the region's accessible label separately.
        node.id === "ticker" ? "" : node.textContent,
        node.getAttribute("aria-label") || "",
        node.getAttribute("placeholder") || "",
      ]).join("\n"));
      expect(chrome).not.toMatch(/[—–]|[货损纪实汇总运输险网资载筛选报类贮获赔诉讼价显还笔开关结详计发数递进览体转过将]/u);
      await expectNoOverflow(page);
      expect(errors).toEqual([]);
    });

    test("ticker stays put until manually navigated and opens the matching card", async ({ page }) => {
      await ready(page, copy.path);
      const ticker = page.locator("#ticker");
      const first = await ticker.locator(".ticker-cargo").innerText();
      await expect(page.locator(tickerCount)).toHaveText("1 / 6");
      await page.waitForTimeout(5500);
      await expect(page.locator(tickerCount)).toHaveText("1 / 6");
      await expect(ticker.locator(".ticker-cargo")).toHaveText(first);
      await expect(ticker.locator(".ticker-pause")).toHaveCount(0);

      const next = ticker.getByRole("button", { name: copy.next, exact: true });
      const prev = ticker.getByRole("button", { name: copy.prev, exact: true });
      await next.click();
      await expect(page.locator(tickerCount)).toHaveText("2 / 6");
      await prev.click();
      await expect(page.locator(tickerCount)).toHaveText("1 / 6");
      const third = ticker.getByRole("button", { name: copy.third, exact: true });
      await third.click();
      await expect(third).toHaveAttribute("aria-current", "true");
      await expect(page.locator(tickerCount)).toHaveText("3 / 6");
      await third.press("ArrowRight");
      await expect(page.locator(tickerCount)).toHaveText("4 / 6");
      await third.press("ArrowLeft");
      await expect(page.locator(tickerCount)).toHaveText("3 / 6");

      await ticker.locator(".ticker-body").evaluate((slide) => {
        // Minimal touch coordinates exercise the swipe handler in each browser.
        const start = { clientX: 200, clientY: 60 };
        slide.dispatchEvent(Object.assign(new Event("touchstart", { bubbles: true }), {
          touches: [start], changedTouches: [start],
        }));
        slide.dispatchEvent(Object.assign(new Event("touchend", { bubbles: true }), {
          changedTouches: [{ clientX: 120, clientY: 64 }],
        }));
      });
      await expect(page.locator(tickerCount)).toHaveText("4 / 6");

      const layout = await ticker.locator(".ticker-foot").evaluate((footer) => ({
        display: getComputedStyle(footer).display,
        clamp: getComputedStyle(footer).webkitLineClamp,
        children: Array.from(footer.children, (el) => el.getBoundingClientRect().toJSON()),
      }));
      expect(layout.display).toBe("flex");
      expect(layout.clamp).toBe("none");
      expect(layout.children).toHaveLength(3);
      for (let i = 1; i < layout.children.length; i++) {
        const previous = layout.children[i - 1];
        const current = layout.children[i];
        expect(current.left - previous.right >= 7 || current.top - previous.bottom >= 7).toBe(true);
      }

      const title = await ticker.locator(".ticker-cargo").innerText();
      const source = await ticker.locator(".ticker-foot a").innerText();
      const href = await ticker.locator(".ticker-foot a").getAttribute("href");
      const card = page.locator(incidentCards).filter({
        has: page.getByRole("heading", { name: title, exact: true }),
      }).filter({ has: page.getByRole("link", { name: source, exact: true }) });
      await ticker.getByRole("button", { name: copy.details, exact: true }).click();
      await expect(card).toBeFocused();
      await expect(card.getByRole("link", { name: source, exact: true })).toHaveAttribute("href", href);
      await expect(card.getByRole("heading")).toBeInViewport({ ratio: 1 });
      if (page.viewportSize().width <= 768) {
        await expect(card.getByRole("button", { name: copy.collapse })).toHaveAttribute("aria-expanded", "true");
      }
    });

    test("paginates mobile cards, preserves tab order and provides 44px controls", async ({ page }) => {
      await ready(page, copy.path);
      const cards = page.locator(incidentCards);
      const reports = page.locator(reportCards);
      const mobile = page.viewportSize().width <= 768;

      if (mobile) {
        const sections = await page.locator("#main > *").evaluateAll((nodes) =>
          nodes.map((node) => [
            node.id || node.getAttribute("aria-labelledby")
              || ["metrics-section", "zone-incidents", "zone-intel"].find((name) => node.classList.contains(name)),
            node.getBoundingClientRect().top,
          ]));
        expect(sections.map(([name]) => name)).toEqual([
          "metrics-section", "zone-incidents", "filter-panel", "h-latest", "map-panel",
          "h-month", "h-types", "h-list", "zone-intel", "h-trends", "h-reports", "h-extra",
        ]);
        expect(sections.every(([, top], i) => i === 0 || top > sections[i - 1][1])).toBe(true);
        // Preserve the original limit for existing content and bound the added video section separately.
        await expect(page.locator("#sec-videos")).toHaveAttribute("aria-busy", "false");
        const pageHeights = await page.evaluate(() => {
          const videos = document.getElementById("sec-videos");
          const total = document.documentElement.scrollHeight;
          const videoHeight = videos.getBoundingClientRect().height;
          const previous = videos.style.display;
          videos.style.setProperty("display", "none", "important");
          const existing = document.documentElement.scrollHeight;
          if (previous) videos.style.setProperty("display", previous);
          else videos.style.removeProperty("display");
          return { total, existing, videoHeight };
        });
        expect(pageHeights.existing).toBeLessThan(16000);
        expect(pageHeights.videoHeight).toBeLessThan(1800);
        expect(pageHeights.total).toBeLessThan(17800);
        await expect(cards).toHaveCount(Math.min(6, itemData.length));
        await expect(reports).toHaveCount(Math.min(4, reportData.length));

        const summary = cards.first().locator(".card-summary");
        const summaryToggle = cards.first().getByRole("button", { name: copy.expand, exact: true });
        await expect(summary).toHaveCSS("-webkit-line-clamp", "3");
        const collapsed = (await summary.boundingBox()).height;
        await summaryToggle.click();
        await expect(summary).toHaveCSS("-webkit-line-clamp", "none");
        expect((await summary.boundingBox()).height).toBeGreaterThan(collapsed);
        await cards.first().getByRole("button", { name: copy.collapse, exact: true }).click();
        await expect(cards.first().getByRole("button", { name: copy.expand, exact: true }))
          .toHaveAttribute("aria-expanded", "false");
      } else {
        await expect(cards).toHaveCount(itemData.length);
        await expect(reports).toHaveCount(reportData.length);
        await expect(cards.first().locator(".card-summary")).toHaveCSS("-webkit-line-clamp", "none");
        await expect(cards.first().locator(".summary-toggle")).toBeHidden();
      }

      const filterToggle = page.locator(".filter-toggle");
      if (mobile) await filterToggle.click();
      const controls = page.locator([
        ".lang-switch button", ".ticker-arrow", ".ticker-dots button", ".ticker-details", ".filter-toggle",
        ".filter-reset", ".chip", ".summary-toggle", ".show-more", "main a[href]", ".filter-field select",
        "#filter-q", ".disclaimer-teaser a", ".footer-sources a",
      ].map((selector) => `${selector}:visible`).join(", "));
      expect(await controls.count()).toBeGreaterThan(10);
      for (const [name, width, height] of await controls.evaluateAll((nodes) => nodes.map((node) => {
        const { width, height } = node.getBoundingClientRect();
        return [node.getAttribute("aria-label") || node.textContent, width, height];
      }))) {
        expect(width, name).toBeGreaterThanOrEqual(44);
        expect(height, name).toBeGreaterThanOrEqual(44);
      }
      if (!mobile) return;

      await page.getByRole("button", { name: copy.moreIncidents(itemData.length - 6), exact: true }).click();
      await expect(cards).toHaveCount(Math.min(12, itemData.length));
      await expect(cards.nth(6)).toBeFocused();
      await page.getByRole("button", { name: copy.moreReports(reportData.length - 4), exact: true }).click();
      await expect(reports).toHaveCount(Math.min(8, reportData.length));
      await page.locator("#report-seg button").nth(1).click();
      await expect(reports).toHaveCount(Math.min(4, reportData.filter((r) => r.kind === "產業報告").length));

      const reset = page.getByRole("button", { name: copy.reset, exact: true });
      await page.locator(".filter-chips button").nth(1).click();
      await expect(reset).toHaveCount(1);
      await expect(cards).toHaveCount(Math.min(6, itemData.filter((item) => item.type === "運輸竊盜").length));
      await filterToggle.click();
      await expect(reset).toHaveCount(1);
      await reset.click();
      await expect(cards).toHaveCount(6);

      await page.setViewportSize({ width: 769, height: 900 });
      await expect(cards).toHaveCount(itemData.length);
      await expect(reports).toHaveCount(reportData.filter((r) => r.kind === "產業報告").length);
      await page.setViewportSize({ width: 768, height: 900 });
      await expect(cards).toHaveCount(6);
      await expect(cards.first().locator(".card-summary")).toHaveCSS("-webkit-line-clamp", "3");
      await expectNoOverflow(page);
    });

    test("monthly bars expose bilingual button semantics and retain focus when toggled", async ({ page }) => {
      await ready(page, copy.path);
      const bars = page.locator("#month-chart .month-bar");
      await expect(bars).toHaveCount(12);
      for (const bar of await bars.all()) {
        await expect(bar).toHaveAttribute("tabindex", "0");
        await expect(bar).toHaveRole("button");
        await expect(bar).toHaveAttribute("aria-label", copy.month);
        await expect(bar).toHaveAttribute("aria-pressed", "false");
      }
      await page.keyboard.press("Tab");
      await bars.first().focus();
      const month = await bars.first().getAttribute("data-month");
      await expect(bars.first()).toBeFocused();
      await expect(bars.first().locator(".month-bar-hit")).toHaveCSS("stroke", "rgb(37, 99, 235)");
      await page.keyboard.press("Enter");
      await expect(bars.first()).toHaveAttribute("aria-pressed", "true");
      await expect(bars.first()).toBeFocused();
      await expect(page.locator("#filter-month")).toHaveValue(month);
      expect(new URL(page.url()).searchParams.get("month")).toBe(month);
      await page.keyboard.press("Space");
      await expect(bars.first()).toHaveAttribute("aria-pressed", "false");
      await expect(bars.first()).toBeFocused();
      await expect(page.locator("#filter-month")).toHaveValue("");
      expect(new URL(page.url()).searchParams.has("month")).toBe(false);

      const picker = page.locator("#chart-month");
      if (await page.evaluate(() => matchMedia("(pointer: coarse)").matches)) {
        await picker.focus();
        await picker.selectOption(month);
        await expect(picker).toBeFocused();
        await expect(bars.first()).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("#filter-month")).toHaveValue(month);
        await picker.selectOption("");
        await expect(bars.first()).toHaveAttribute("aria-pressed", "false");
      } else {
        await expect(picker).toBeHidden();
      }
    });

    test("uses en.site when present and falls back to the original source", async ({ page }) => {
      const incidentName = "Localized incident source";
      const reportName = "Localized report source";
      let originalIncident, originalReport, fallbackIncident, fallbackReport;
      const latest = (rows) => rows.slice().sort((a, b) => b.sort.localeCompare(a.sort));
      await routeData(page, "items", (rows) => {
        const incidents = latest(rows.filter((item) => item.type !== "理賠與訴訟"));
        const [first, second] = incidents;
        originalIncident = first.site;
        fallbackIncident = second.site;
        first.en = { ...first.en, site: incidentName };
        second.en = { ...second.en, site: "" };
        return rows;
      });
      await routeData(page, "reports", (rows) => {
        const [first, second] = latest(rows);
        originalReport = first.site;
        fallbackReport = second.site;
        first.en = { ...first.en, site: reportName };
        second.en = { ...second.en };
        delete second.en.site;
        return rows;
      });
      await ready(page, copy.path);
      const incident = language === "en" ? incidentName : originalIncident;
      const report = language === "en" ? reportName : originalReport;
      await expect(page.locator(".ticker-foot a")).toHaveText(copy.source + incident);
      await expect(page.locator(incidentCards).first().locator(".card-link")).toHaveText(copy.source + incident);
      await expect(page.locator(reportCards).first().locator(".card-link")).toHaveText(copy.source + report);
      await page.getByRole("button", { name: copy.next, exact: true }).click();
      await expect(page.locator(".ticker-foot a")).toHaveText(copy.source + fallbackIncident);
      await expect(page.locator(incidentCards).nth(1).locator(".card-link")).toHaveText(copy.source + fallbackIncident);
      await expect(page.locator(reportCards).nth(1).locator(".card-link")).toHaveText(copy.source + fallbackReport);
    });

    test("ticker reveals an off-page incident after a pending search", async ({ page }) => {
      test.skip(page.viewportSize().width > 768, "Mobile pagination");
      await routeData(page, "items", (rows) => {
        const claim = rows.find((item) => item.type === "理賠與訴訟");
        const newest = rows.map(({ sort }) => sort).sort().at(-1);
        return rows.concat(Array.from({ length: 6 }, (_, i) => ({
          ...claim, sort: `${newest}T00:00:0${i}`,
        })));
      });
      await ready(page, copy.path);
      const original = await page.locator(".ticker-cargo").innerText();
      const card = page.locator(incidentCards).filter({
        has: page.getByRole("heading", { name: original, exact: true }),
      });
      await expect(card).toHaveCount(0);
      await page.locator(".filter-toggle").click();
      await page.getByRole("button", { name: copy.details, exact: true }).evaluate((button) => {
        const search = document.getElementById("filter-q");
        search.value = "no match for ticker regression";
        search.dispatchEvent(new Event("input", { bubbles: true }));
        button.click();
      });
      await expect(page.locator("#filter-q")).toHaveValue("");
      await expect(page.locator(incidentCards)).toHaveCount(12);
      await expect(card).toBeFocused();
      await expect(card.getByRole("heading")).toBeInViewport({ ratio: 1 });
      await expect(card.getByRole("button", { name: copy.collapse, exact: true })).toHaveAttribute("aria-expanded", "true");
    });
  });
}
