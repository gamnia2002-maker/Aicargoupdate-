import { expect, test as base } from "@playwright/test";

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

const white = "rgb(255, 255, 255)";
const controls = [".chip:not(.is-on)", ".map-rank .chip:not(.is-on)", ".ticker-arrow", "#print-brief-btn", ".copy-link-btn", ".map-tip"];

async function backdrop(locator) {
  return locator.evaluate(el => {
    const style = getComputedStyle(el);
    return style.backdropFilter || style.webkitBackdropFilter;
  });
}

for (const lang of ["zh", "en"]) {
  test.describe(`Liquid glass ${lang}`, () => {
    test("diamond mark and personal attribution", async ({ page }) => {
      await open(page, { lang });
      const diamond = page.locator(".site-header svg.brand-mark path").first();
      await expect(diamond).toBeVisible();
      await expect(diamond).toHaveAttribute("d", "M18 2 34 18 18 34 2 18Z");
      const credit = lang === "en" ? "Curated by Gary Chen" : "Gary Chen 整理";
      await expect(page.locator(".site-header .curated, .site-footer .curated")).toHaveText([credit, credit]);
    });

    test("frosted navigation, dark switch and dimensional controls", async ({ page }) => {
      await open(page, { lang });
      for (const selector of [".section-nav", ".section-nav a.is-active", ".lang-switch", ".map-tip"]) {
        expect(await backdrop(page.locator(selector))).toContain("blur(");
      }
      const toggle = page.locator(".lang-switch");
      await expect(toggle).toHaveCSS("background-color", "rgba(11, 23, 42, 0.48)");
      await expect(toggle).toHaveCSS("border-top-color", "rgba(255, 255, 255, 0.22)");
      const details = page.locator(".ticker-details");
      await expect(details).toHaveCSS("background-image", /linear-gradient.*rgb\(30, 62, 110\).*rgb\(11, 23, 42\)/);
      await expect(details).toHaveCSS("color", white);
      await expect(details).toHaveCSS("box-shadow", /(?=.*inset)(?=.*rgba\(255, 255, 255, 0\.34\))(?=.*0px 1px 0px)/);
      for (const selector of controls) {
        const control = page.locator(selector).first();
        await expect(control).toHaveCSS("border-top-width", "1px");
        await expect(control).toHaveCSS("border-top-color", "rgba(11, 23, 42, 0.12)");
        await expect(control).toHaveCSS("box-shadow", /inset.*inset.*8px 20px/);
      }
    });

    test("cards and charts stay free of glass", async ({ page }) => {
      await open(page, { lang });
      for (const selector of [".metric", ".incident-card", ".report-card", ".map-canvas", "#month-chart"]) {
        const surface = page.locator(selector).first();
        if (selector !== "#month-chart") await expect(surface).toHaveCSS("background-color", white);
        await expect(surface).toHaveCSS("background-image", "none");
        expect(await backdrop(surface)).toBe("none");
      }
    });

    test("mobile navigation fits and exposes all five anchors", async ({ page }) => {
      for (const vp of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) {
        await page.setViewportSize(vp);
        await open(page, { lang });
        const nav = page.locator(".section-nav");
        await expect(nav).toHaveCSS("position", "sticky");
        expect(await nav.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
        await nav.evaluate(el => el.scrollIntoView());
        const links = nav.getByRole("link");
        await expect(links).toHaveCount(5);
        for (const link of await links.all()) {
          await expect(link).toHaveAccessibleName(/\S/);
          await link.scrollIntoViewIfNeeded();
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute("href", /^#sec-/);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      }
    });

    test("reduced motion removes spring and press transforms", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await open(page, { lang });
      const details = page.locator(".ticker-details");
      await expect(details).toHaveCSS("transition-duration", "0.24s");
      await details.hover();
      await expect(details).toHaveCSS("color", white);
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const selector of [".ticker-details", ".section-nav a", ".chip", ".filter-field input"]) {
        const control = page.locator(selector).first();
        await expect(control).toHaveCSS("transition-duration", "0s");
        await expect(control).toHaveCSS("transform", "none");
      }
    });

    test("print removes glass and uses white paper", async ({ page }) => {
      await open(page, { lang });
      await page.emulateMedia({ media: "print" });
      await expect(page.locator("body")).toHaveCSS("background-color", white);
      await expect(page.locator("#print-brief-header")).toBeVisible();
      for (const selector of [".section-nav", ".lang-switch", ".ticker-details", ...controls, ".incident-card"]) {
        const element = page.locator(selector).first();
        await expect(element).toHaveCSS("box-shadow", "none");
        expect(await backdrop(element)).toBe("none");
      }
    });
  });
}
