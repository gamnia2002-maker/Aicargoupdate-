import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
const items = readData("items");
const reports = readData("reports");
const meta = readData("meta");
const newest = [...items].sort((a, b) => b.sort.localeCompare(a.sort))[0];
const sections = ["overview", "trends", "geography", "incidents", "insights"];
const copy = {
  zh: {
    nav: ["概覽", "趨勢", "地理分布", "事故紀錄", "產業洞察"],
    count: (n) => `顯示 ${n} / ${items.length} 筆事故`,
    clear: "清除全部篩選",
    totals: ["已收錄事故", "產業報告"],
    updated: "最近資料更新：",
    latest: "最新收錄事故",
  },
  en: {
    nav: ["Overview", "Trends", "Geography", "Incidents", "Insights"],
    count: (n) => `Showing ${n} of ${items.length} incidents`,
    clear: "Clear all filters",
    totals: ["Incidents tracked", "Industry reports"],
    updated: "Last data update: ",
    latest: "Latest recorded incident",
  },
};

async function ready(page, language) {
  await page.goto(`/?lang=${language}`);
  await expect(page.locator("#main")).toHaveAttribute("data-ready", "true");
}

async function expectNoOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(await page.evaluate(() => document.documentElement.clientWidth));
}

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.googleapis.com/**", (route) => route.fulfill({
    contentType: "text/css",
    body: "",
  }));
});

for (const [language, label] of Object.entries(copy)) {
  test.describe(`Phase 1 ${language}`, () => {
    test("section links track clicks, scrolling and page boundaries", async ({ page }) => {
      await ready(page, language);
      const nav = page.locator("#section-nav");
      const links = nav.getByRole("link");
      await expect(nav).toBeVisible();
      await expect(links).toHaveText(label.nav);
      expect(await links.evaluateAll((anchors) => anchors.map((a) => a.hash)))
        .toEqual(sections.map((section) => `#sec-${section}`));
      await expect(nav.locator("a[aria-current=true].is-active")).toHaveText(label.nav[0]);
      if (page.viewportSize().width > 768) await expect(nav).toHaveCSS("position", "sticky");

      const trends = links.nth(1);
      await trends.click();
      await expect(trends).toHaveAttribute("aria-current", "true");
      await expect(page).toHaveURL(/#sec-trends$/);
      await expect.poll(() => page.locator("#sec-trends").evaluate((section) =>
        Math.abs(section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop)),
      )).toBeLessThan(3);
      await expect(page.locator("#h-month")).toBeInViewport();
      if (page.viewportSize().width > 768) {
        await expect.poll(() => nav.evaluate((node) => node.getBoundingClientRect().top)).toBe(0);
      }

      await page.locator("#sec-incidents").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
      await expect(nav.locator("a[aria-current=true].is-active")).toHaveText(label.nav[3]);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await expect(nav.locator("a[aria-current=true].is-active")).toHaveText(label.nav[4]);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await expect(nav.locator("a[aria-current=true].is-active")).toHaveText(label.nav[0]);
    });

    for (const width of [390, 375]) {
      test(`mobile navigation scrolls within the page at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await ready(page, language);
        const nav = page.locator("#section-nav");
        await expect(nav).toHaveCSS("overflow-x", "auto");
        expect(await nav.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
        await expectNoOverflow(page);
        for (const link of await nav.getByRole("link").all()) {
          const { width, height } = await link.boundingBox();
          expect(width).toBeGreaterThanOrEqual(44);
          expect(height).toBeGreaterThanOrEqual(44);
        }
        await nav.getByRole("link", { name: label.nav[4], exact: true }).click();
        await expect(nav.locator("a[aria-current=true].is-active")).toHaveText(label.nav[4]);
        await expect(page.locator("#h-insights")).toBeInViewport();
        await expectNoOverflow(page);
      });
    }

    test("charts and geography use paired panels on a twelve-column desktop grid", async ({ page }) => {
      test.skip(page.viewportSize().width < 960, "Desktop layout");
      await ready(page, language);
      await expect(page.locator("#month-chart .month-bar")).toHaveCount(12);
      await expect(page.locator("#map-canvas svg")).toBeVisible();
      await expect(page.locator("#map-rank button").first()).toBeVisible();
      for (const [section, left, right] of [
        ["#main", "#month-chart", "#type-bars"],
        ["#sec-geography", "#map-canvas", "#map-rank"],
      ]) {
        const grid = page.locator(section);
        await expect(grid).toHaveCSS("gap", "20px");
        expect(await grid.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(12);
        const first = await grid.locator(left).locator("xpath=ancestor::section[1]").boundingBox();
        const second = await grid.locator(right).locator("xpath=ancestor::section[1]").boundingBox();
        expect(first.y).toBeCloseTo(second.y);
        expect(first.x + first.width).toBeLessThan(second.x);
      }
    });

    test("composes all filters, synchronizes the URL and clears from both entry points", async ({ page }) => {
      await ready(page, language);
      const mobile = page.viewportSize().width <= 768;
      const cards = page.locator("#incident-cards .incident-card");
      const count = page.locator("#filter-result-count");
      const clear = page.locator("#filter-clear-all");
      const search = page.locator("#filter-q");
      await expect(count).toHaveText(label.count(items.length));
      await expect(clear).toBeHidden();
      if (mobile) await page.locator(".filter-toggle").click();
      await search.fill("GPU");
      await search.press("Enter");
      await page.locator(".filter-chips button").nth(1).click();
      await page.locator("#filter-month").selectOption("2026-02");
      await page.locator("#filter-state").selectOption("CA");
      await expect(count).toHaveText(label.count(1));
      await expect(cards).toHaveCount(1);
      const filters = { q: "GPU", month: "2026-02", state: "CA", type: "運輸竊盜" };
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ lang: language, ...filters });
      expect(await page.evaluate(() => window.__AICARGO_STATE__.filterStore.getState())).toEqual(filters);
      await page.reload();
      await expect(count).toHaveText(label.count(1));
      if (mobile) await page.locator(".filter-toggle").click();

      await search.fill("no matching cargo phase one");
      await expect(count).toHaveText(label.count(0));
      const empty = page.locator("#incident-cards .empty-state");
      await expect(empty).toBeVisible();
      await expect(cards).toHaveCount(0);
      await empty.getByRole("button", { name: label.clear }).click();
      await expect(count).toHaveText(label.count(items.length));
      await expect(cards).toHaveCount(mobile ? 6 : items.length);

      await search.fill("GPU");
      await expect(count).not.toHaveText(label.count(items.length));
      await expect(clear).toBeEnabled();
      await clear.click();
      await expect(count).toHaveText(label.count(items.length));
      await expect(search).toHaveValue("");
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ lang: language });
    });

    test("reports freshness and separate totals from the data", async ({ page }) => {
      await ready(page, language);
      const summary = page.locator("#sec-overview #update-summary");
      await expect(summary.locator(".update-date")).toHaveText(label.updated + meta.last_updated);
      await expect(summary.locator("time")).toHaveAttribute("datetime", meta.last_updated);
      await expect(summary.locator("dt")).toHaveText(label.totals);
      await expect(summary.locator("dd")).toHaveText([String(items.length), String(reports.length)]);
      await expect(summary.locator(".update-latest strong")).toHaveText(label.latest);
      const record = language === "en" ? newest.en : newest;
      await expect(summary.locator("#update-latest")).toHaveText(
        `${record.date || newest.date} · ${record.cargo || newest.cargo}`,
      );
      expect(await summary.innerText()).not.toMatch(/本週新增|added this week/i);
    });

    test("reduced motion and bilingual chrome stay clean", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await ready(page, language);
      await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
      for (const selector of [
        "#section-nav a.is-active", "#filter-panel .chip", "#incident-cards .incident-card:first-child",
      ]) {
        await expect(page.locator(selector).first()).toHaveCSS("transition-duration", "0s");
      }
      await expectNoOverflow(page);
      const chrome = await page.locator(
        "[data-i18n]:visible, #filter-result-count:visible, button:visible, .filter-label:visible, .map-legend:visible",
      ).allTextContents();
      expect(chrome.join("\n")).not.toMatch(/[—–]|[货损纪实汇总运输险网资载筛选报类贮获赔诉讼价显还笔开关结详计发数递进览体转过将]|marsh/iu);
    });
  });
}
