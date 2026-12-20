import { readFileSync } from "node:fs";
import { expect, test as base } from "@playwright/test";

const read = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const items = read("items").sort((a, b) => b.sort.localeCompare(a.sort));
const reports = read("reports");
const cards = "#incident-cards > .incident-card";
const forbidden = /marsh|[—–货损纪实汇总运输险网资载筛选报类贮获赔诉讼价显还笔开关结详计发数递进览体转过将]/iu;
const type = "運輸竊盜";
const month = "2026-02";
const state = "CA";
const selected = { state, type, month, q: "GPU" };

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
    await use(page);
    expect(errors).toEqual([]);
  },
});

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.googleapis.com/**", route => route.fulfill({ contentType: "text/css", body: "" }));
  await page.emulateMedia({ reducedMotion: "reduce" });
});

async function open(page, params) {
  await page.goto("/?" + new URLSearchParams(params));
  await expect(page.locator("#main")).toHaveAttribute("data-ready", "true");
}

async function expectCards(page, matches) {
  const limit = page.viewportSize().width <= 768 ? 6 : matches.length;
  await expect.poll(() => page.locator(cards).evaluateAll(nodes => nodes.map(node => node.dataset.incidentId)))
    .toEqual(matches.slice(0, limit).map(item => item.id));
}

for (const lang of ["zh", "en"]) {
  const en = lang === "en";
  test.describe(`Interactive intelligence ${lang}`, () => {
    test("cross-filters from all four views and toggles each selection off", async ({ page }) => {
      await open(page, { lang });
      const chart = page.locator(`#month-chart [data-month="${month}"]`);
      const row = page.locator(`#type-bars button[data-type="${type}"]`);
      const map = page.locator('#map-canvas path[data-state="TX"]');
      const rank = page.locator('#map-rank button[data-state="TX"]');
      const region = page.getByRole("region", { name: en ? "Active filters" : "已套用篩選" });
      for (const [control, key, matches] of [
        [chart, "month", items.filter(i => i.month === month)],
        [row, "type", items.filter(i => i.type === type)],
        [map, "state", items.filter(i => i.geo?.mapped && i.geo.states.includes("TX"))],
        [rank, "state", items.filter(i => i.geo?.mapped && i.geo.states.includes("TX"))],
      ]) {
        await control.click();
        await expect(control).toHaveAttribute("aria-pressed", "true");
        await expect(region.locator(`[data-filter="${key}"]`)).toBeVisible();
        await expectCards(page, matches);
        if (key === "state") {
          await expect(map).toHaveAttribute("aria-pressed", "true");
          await expect(rank).toHaveAttribute("aria-pressed", "true");
        }
        if (key === "type") {
          await expect(row).toHaveClass(/is-active/);
          const other = page.locator('#type-bars [data-type="劫車"]');
          await expect(other.locator(".type-count")).toContainText(String(items.filter(i => i.type === "劫車").length));
        }
        await control.click();
        await expect(region).toBeHidden();
        await expectCards(page, items);
      }
      for (const button of [row, rank]) {
        await button.press("Enter");
        await expect(button).toBeFocused();
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await page.keyboard.press("Space");
        await expect(button).toHaveAttribute("aria-pressed", "false");
      }
    });

    test("restores shared filters, highlights and individually removable chips", async ({ page }) => {
      await open(page, { lang, ...selected });
      const chips = page.locator("#active-filters");
      const check = async () => {
        await expect(chips.locator("[data-filter]")).toHaveCount(4);
        await expect(page.locator(cards)).toHaveCount(1);
        for (const selector of [
          `#type-bars [data-type="${type}"]`, `#month-chart [data-month="${month}"]`,
          '#map-canvas [data-state="CA"]', '#map-rank [data-state="CA"]',
        ]) await expect(page.locator(selector)).toHaveAttribute("aria-pressed", "true");
        expect(await page.evaluate(() => window.__AICARGO_STATE__.filterStore.getState())).toEqual(selected);
      };
      await check();
      await page.reload();
      await check();
      await chips.locator('[data-filter="month"]').click();
      const { month: removed, ...remaining } = selected;
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ lang, ...remaining });
      await chips.locator("#filter-clear-all").click();
      await expect(chips).toBeHidden();
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ lang });
    });

    test("copies a clean incident URL and reveals a later mobile page", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(useClipboard => {
        if (useClipboard) {
          Object.defineProperty(navigator, "clipboard", { value: { writeText: async url => { window.copied = url; } } });
        } else {
          Object.defineProperty(navigator, "clipboard", { value: undefined });
          document.execCommand = command => {
            window.copied = document.activeElement.value;
            return command === "copy";
          };
        }
      }, en);
      const target = items[8];
      await open(page, { lang, type: target.type });
      const card = page.locator(`${cards}[data-incident-id="${target.id}"]`);
      if (!(await card.count())) await page.locator('.show-more[aria-controls="incident-cards"]').click();
      const copy = card.locator(".copy-link-btn");
      await copy.click();
      await expect(copy).toHaveText(en ? "Link copied" : "已複製連結");
      const url = new URL(await page.evaluate(() => window.copied));
      const params = en ? { lang, incident: target.id } : { incident: target.id };
      expect(Object.fromEntries(url.searchParams)).toEqual(params);
      expect(url.hash).toBe("");
      await expect(copy).toHaveText(en ? "Copy Link" : "複製連結");
      await page.goto(url.href + "&q=conflicting-search");
      await expect(card).toHaveClass(/is-deep-linked/);
      await expect(card.locator(".summary-toggle")).toHaveAttribute("aria-expanded", "true");
      await expect(card.locator("h3")).toBeInViewport();
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual(params);
      await page.locator("#type-bars button").first().click();
      expect(new URL(page.url()).searchParams.has("incident")).toBe(false);
    });

    test("counts incident and report additions independently of occurrence dates", async ({ page }) => {
      const added = "2027-01-04";
      for (const [name, rows] of [["items", items], ["reports", reports]]) {
        const fixture = rows.map((row, index) => ({
          ...row, added_at: index === 0 ? added : undefined,
        }));
        await page.route(`**/data/${name}.json`, route => route.fulfill({ json: fixture }));
      }
      await open(page, { lang });
      await expect(page.locator("#update-added")).toHaveText(en
        ? `Latest addition (${added}): 1 incident and 1 report added`
        : `最近收錄（${added}）：新增 1 筆事故、1 篇報告`);
    });

    test("prints all matching records with source URLs, attribution and current filters", async ({ page }) => {
      await open(page, { lang });
      const header = page.locator("#print-brief-header");
      const print = page.locator("#print-brief-btn");
      await expect(header).toBeHidden();
      await page.evaluate(() => { window.print = () => { window.printCalled = true; }; });
      await print.click();
      expect(await page.evaluate(() => window.printCalled)).toBe(true);
      const latest = [...items, ...reports].map(row => row.added_at).filter(Boolean).sort().at(-1);
      const n = items.filter(i => i.added_at === latest).length;
      const r = reports.filter(i => i.added_at === latest).length;
      const parts = en
        ? [n && `${n} incident${n === 1 ? "" : "s"}`, r && `${r} report${r === 1 ? "" : "s"}`]
        : [n && `${n} 筆事故`, r && `${r} 篇報告`];
      await expect(page.locator("#update-added")).toHaveText(en
        ? `Latest addition (${latest}): ${parts.filter(Boolean).join(" and ")} added`
        : `最近收錄（${latest}）：新增 ${parts.filter(Boolean).join("、")}`);
      await page.emulateMedia({ media: "print" });
      await expect(header).toBeVisible();
      await expect(header).toContainText(en ? "All recorded incidents (unfiltered)" : "全部已收錄事故（未套用篩選）");
      await expect(header).toContainText(en ? "Curated by Gary Chen" : "Gary Chen 整理");
      await expect(header).toContainText(/\d{4}-\d{2}-\d{2}/);
      await expect(page.locator("#disclaimer")).toBeVisible();
      const urls = page.locator(".print-url:visible");
      await expect(urls).toHaveText(items.map(i => i.url));
      for (const selector of ["#section-nav", "#filter-panel", "#print-brief-btn", ".lang-switch", ".copy-link-btn", ".summary-toggle", ".show-more", ".ticker-controls"]) {
        await expect(page.locator(selector + ":visible")).toHaveCount(0);
      }
      await expect(page.locator(".card-summary:visible").first()).toHaveCSS("-webkit-line-clamp", "none");
      expect(await page.locator("body").innerText()).not.toMatch(forbidden);
      await page.emulateMedia({ media: "screen" });
      await page.locator(`#type-bars [data-type="${type}"]`).click();
      const matches = items.filter(i => i.type === type);
      for (const width of [1440, 390, 375]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      }
      await page.emulateMedia({ media: "print" });
      await expect(header).toContainText(en ? "Type: Cargo theft in transit" : "類型：運輸竊盜");
      await expect(header).toContainText(en ? `Showing ${matches.length} of ${items.length}` : `顯示 ${matches.length} / ${items.length}`);
      await expect(urls).toHaveText(matches.map(i => i.url));
    });
  });
}
