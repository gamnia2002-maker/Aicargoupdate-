import { readFileSync } from "node:fs";
import { test as base, expect } from "@playwright/test";

const read = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
const items = read("items");
const reports = read("reports");
const meta = read("meta");
const lenses = [
  ["all", "全部案件", "All Incidents", () => true, /收錄範圍/, /ledger covers/],
  ["transit", "在途與劫車", "Transit & Hijacking", i => ["運輸竊盜", "劫車"].includes(i.type), /運輸竊盜/, /hijacking/],
  ["warehouse", "倉儲節點", "Warehouse & Hub", i => i.type === "倉儲竊盜", /倉儲竊盜/, /warehouse theft/],
  ["recovery", "追回與訴訟", "Recovery & Litigation", i => ["追回查獲", "理賠與訴訟"].includes(i.type), /訴訟紀錄/, /claims and litigation/],
  ["non-us", "美國境外", "Non-US", i => i.area !== "美國", /地區欄位/, /US records by area/],
];

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.route("https://fonts.googleapis.com/**", route => route.fulfill({ contentType: "text/css", body: "" }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await use(page);
    expect(errors).toEqual([]);
  },
});

for (const lang of ["zh", "en"]) {
  const en = lang === "en";
  const count = n => en ? `${n} matching incident${n === 1 ? "" : "s"}` : `目前符合 ${n} 筆`;
  const open = async page => {
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator("#main")).toHaveAttribute("data-ready", "true");
  };

  test(`${lang} lenses update the ledger, type chart and observation`, async ({ page }) => {
    await open(page);
    await expect(page.locator("#risk-lenses button")).toHaveText(lenses.map(l => l[en ? 2 : 1]));
    for (const [key, , , matches, zhNote, enNote] of lenses) {
      const rows = items.filter(matches);
      const button = page.locator(`[data-lens="${key}"]`);
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#risk-lens-note strong")).toHaveText(count(rows.length));
      await expect(page.locator("#risk-lens-note span")).toHaveText(en ? enNote : zhNote);
      await expect(page.locator("#filter-result-count")).toHaveText(en
        ? `Showing ${rows.length} of ${items.length} incidents` : `顯示 ${rows.length} / ${items.length} 筆事故`);
      const ids = await page.locator("#incident-cards > .incident-card, #print-continuation > .incident-card").evaluateAll(cards => cards.map(c => c.dataset.incidentId));
      expect(ids.sort()).toEqual(rows.map(row => row.id).sort());
      const bars = await page.locator("#type-bars button").evaluateAll(nodes =>
        nodes.map(b => [b.dataset.type, parseInt(b.querySelector(".type-count").textContent, 10)]));
      expect(bars).toHaveLength(5);
      for (const [type, n] of bars) expect(n).toBe(rows.filter(i => i.type === type).length);
    }
    await page.locator('[data-lens="all"]').click();
    await expect(page.locator("#risk-lens-note strong")).toHaveText(count(items.length));
  });

  test(`${lang} lenses compose with type, survive reload and reset`, async ({ page }) => {
    await open(page);
    const type = "倉儲竊盜";
    const warehouse = items.filter(i => i.type === type);
    const total = page.locator("#risk-lens-note strong");
    await page.locator('[data-lens="non-us"]').click();
    await page.locator(`#type-bars [data-type="${type}"]`).click();
    await page.reload();
    await expect(total).toHaveText(count(warehouse.filter(i => i.area !== "美國").length));
    await page.locator('[data-lens="all"]').click();
    await expect(total).toHaveText(count(warehouse.length));
    await page.locator('[data-lens="transit"]').click();
    await expect(total).toHaveText(count(0));
    await page.locator("#filter-bar .filter-reset:visible").first().click();
    await expect(total).toHaveText(count(items.length));
    await expect(page.locator('[data-lens="all"]')).toHaveAttribute("aria-pressed", "true");
    expect(new URL(page.url()).search).toBe(`?lang=${lang}`);
  });

  test(`${lang} methodology shows data provenance and current totals`, async ({ page }) => {
    await open(page);
    const panel = page.locator("details#methodology-panel");
    const summary = panel.locator("summary");
    await expect(summary).toHaveText(en ? "Data Transparency & Methodology" : "資料口徑與方法說明");
    await expect(panel.locator("dl")).toBeHidden();
    await summary.click();
    await expect(panel.locator("dl")).toBeVisible();
    await expect(panel.locator("dd")).toHaveText(en ? [
      /public news reports.*law enforcement releases.*industry media.*internal insurer claims data/,
      new RegExp(`every Monday.*${meta.last_updated}.*${items.length} incidents and ${reports.length} industry reports`),
      /preliminary estimates.*undisclosed.*final insurance settlements/,
      /undisclosed locations off the map.*never assign an exact date/,
    ] : [
      /公開新聞報導.*執法機關公告.*產業媒體.*未使用保險業者內部理賠資料/,
      new RegExp(`每週一自動更新.*${meta.last_updated}.*${items.length} 筆事故與 ${reports.length} 篇產業報告`),
      /初步估計.*未公開金額.*不代表保險最終理賠金額/,
      /地點未公開.*不在地圖上標示.*不推定日期/,
    ]);
    await summary.click();
    await expect(panel.locator("dl")).toBeHidden();
  });

  test(`${lang} series links, current badge and print exclusions`, async ({ page }) => {
    await open(page);
    const series = page.locator("#site-footer #series-collection");
    await expect(series.locator("h2")).toHaveText(en ? "Series by Gary Chen" : "Gary Chen 系列作品");
    await expect(series.locator(".series-card")).toHaveCount(3);
    const current = series.locator('[aria-current="page"]');
    await expect(current.locator("strong")).toHaveText("AI 貨損紀實｜AI Cargo Loss Ledger");
    await expect(current.locator(".series-badge")).toHaveText(en ? "Current" : "目前頁面");
    await expect(series.locator("a strong")).toHaveText(["BEYOND THE CRATE", en ? "Floating Solar Loss Simulator" : "漂浮式太陽能 3D 損失模擬"]);
    await expect(series.locator("a span")).toHaveText(en
      ? ["3D High-Value Cargo Loss Inspection Simulator", "3D Floating Solar Plant Risk & Loss Simulation"]
      : ["3D 高價設備貨損查勘模擬", "漂浮式太陽能電站 3D 風險與損失模擬"]);
    for (const [i, path] of ["beyond-the-crate", "floating-solar-loss-sim"].entries()) {
      const link = series.locator("a").nth(i);
      await expect(link).toHaveAttribute("href", `https://gamnia2002-maker.github.io/${path}/`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await page.emulateMedia({ media: "print" });
    for (const id of ["series-collection", "risk-lens-panel", "methodology-panel"]) {
      await expect(page.locator("#" + id)).toBeHidden();
    }
  });

  for (const [width, height] of [[390, 844], [375, 667]]) {
    test(`${lang} all sticky links fit at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await page.locator("#sec-incidents").evaluate(el => el.scrollIntoView());
      const links = page.locator("#section-nav .section-nav-links a");
      await expect(links).toHaveCount(5);
      const rects = await links.evaluateAll(nodes => nodes.map(node => {
        const { left, right, height, top } = node.getBoundingClientRect();
        return { left, right, height, top, fits: node.scrollWidth <= node.clientWidth };
      }));
      for (const rect of rects) {
        expect(rect.left).toBeGreaterThanOrEqual(0);
        expect(rect.right).toBeLessThanOrEqual(width);
        expect(rect.height).toBeGreaterThanOrEqual(36);
        expect(rect.top).toBe(rects[0].top);
        expect(rect.fits).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  }
}
