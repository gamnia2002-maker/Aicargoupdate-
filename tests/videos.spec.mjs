import { readFileSync, existsSync, statSync } from "node:fs";
import { expect, test as base } from "@playwright/test";

const root = new URL("../", import.meta.url);
const committed = JSON.parse(readFileSync(new URL("data/videos.json", root), "utf8"));
const localVideo = committed.find(v => typeof v.source === "string" && !v.source.startsWith("https://"));

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("https://fonts.googleapis.com/**", route => route.fulfill({ contentType: "text/css", body: "" }));
    await page.route(/https:\/\/(www\.youtube-nocookie\.com|player\.vimeo\.com)\//, route =>
      route.fulfill({ contentType: "text/html", body: "<!doctype html><html><body>Embedded player</body></html>" }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await use(page);
    expect(errors).toEqual([]);
  },
});

const fixture = (id, overrides = {}) => ({
  id,
  title_zh: "測試用影片 " + id,
  title_en: "Test fixture " + id,
  summary_zh: "測試用摘要",
  summary_en: "Fixture summary",
  category: "AI 新聞",
  date: "2026-12-10",
  duration: "1:00",
  orientation: "16:9",
  poster: localVideo?.poster || "",
  source: "https://www.youtube.com/embed/abcdefghijk?autoplay=1",
  ...overrides,
});

async function open(page, lang = "zh", data) {
  if (data !== undefined) {
    await page.route("**/data/videos.json", route => route.fulfill({ json: data }));
  }
  await page.goto("/?lang=" + lang);
  await expect(page.locator("#main")).toHaveAttribute("data-ready", "true");
  await expect(page.locator("#sec-videos")).toBeVisible();
  await expect(page.locator("#sec-videos")).toHaveAttribute("aria-busy", "false");
}

function supported(source) {
  if (typeof source !== "string") return false;
  if (!source.startsWith("https://")) {
    return /^(?:[A-Za-z0-9_][A-Za-z0-9_.-]*\/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\.mp4$/i.test(source);
  }
  try {
    const u = new URL(source);
    if (/\.mp4$/i.test(u.pathname)) return true;
    if (["youtu.be", "www.youtu.be"].includes(u.hostname)) return /^\/[A-Za-z0-9_-]{11}\/?$/.test(u.pathname);
    if (/^(www\.|m\.)?youtube\.com$|^(www\.)?youtube-nocookie\.com$/.test(u.hostname)) {
      const id = u.pathname === "/watch" ? u.searchParams.get("v") : u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
      return !!id && /^[A-Za-z0-9_-]{11}$/.test(id);
    }
    if (u.hostname === "player.vimeo.com") return /^\/video\/\d+\/?$/.test(u.pathname);
    if (["vimeo.com", "www.vimeo.com"].includes(u.hostname)) return /^\/\d+(?:\/[A-Za-z0-9]+)?\/?$/.test(u.pathname);
    return false;
  } catch {
    return false;
  }
}

test("video catalog contains complete bilingual entries and supported media", () => {
  expect(Array.isArray(committed)).toBe(true);
  const ids = new Set();
  for (const video of committed) {
    expect(video.id).toEqual(expect.stringMatching(/\S/));
    expect(ids.has(video.id)).toBe(false);
    ids.add(video.id);
    for (const field of ["title_zh", "title_en", "summary_zh", "summary_en", "duration"]) {
      expect(typeof video[field]).toBe("string");
      expect(video[field].trim()).not.toBe("");
    }
    expect(["AI 新聞", "保險知識"]).toContain(video.category);
    expect(["16:9", "9:16"]).toContain(video.orientation);
    expect(video.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(video.date + "T00:00:00Z").toISOString().slice(0, 10)).toBe(video.date);
    expect(supported(video.source), video.source).toBe(true);
    const publicCopy = [video.title_zh, video.title_en, video.summary_zh, video.summary_en].join("\n");
    expect(publicCopy).not.toMatch(/marsh|[—–]/i);
    for (const path of [video.poster, video.source]) {
      if (path && !path.startsWith("https://")) {
        const file = new URL(path, root);
        expect(existsSync(file), path).toBe(true);
        if (path === video.source) expect(statSync(file).size).toBeLessThan(20 * 1000 * 1000);
      }
    }
  }
});

for (const lang of ["zh", "en"]) {
  test(lang + " published videos show newest first and their reference links", async ({ page }) => {
    await open(page, lang);
    const sorted = [...committed].sort((a, b) => b.date.localeCompare(a.date));
    if (!sorted.length) return;
    await expect(page.locator(".video-card").first()).toHaveAttribute("data-video-id", sorted[0].id);
    const withRefs = sorted.slice(0, 3).find(v => Array.isArray(v.references) && v.references.length);
    if (withRefs) {
      await page.locator('.video-card[data-video-id="' + withRefs.id + '"]').click();
      await expect(page.locator("#video-dialog-references")).toBeVisible();
      await expect(page.locator("#video-dialog-references a")).toHaveText(withRefs.references.map(r => r.label));
      const hrefs = await page.locator("#video-dialog-references a").evaluateAll(nodes => nodes.map(n => n.getAttribute("href")));
      expect(hrefs).toEqual(withRefs.references.map(r => new URL(r.url).href));
      await page.locator("#video-dialog-close").click();
    }
    const withoutRefs = sorted.slice(0, 3).find(v => !v.references || !v.references.length);
    if (withoutRefs) {
      await page.locator('.video-card[data-video-id="' + withoutRefs.id + '"]').click();
      await expect(page.locator("#video-dialog-references")).toBeHidden();
      await page.locator("#video-dialog-close").click();
    }
  });
}

for (const lang of ["zh", "en"]) {
  const en = lang === "en";

  test(lang + " video navigation and category filters are bilingual", async ({ page }) => {
    const rows = [
      fixture("news"),
      fixture("insurance", { category: "保險知識", date: "2026-12-11" }),
    ];
    const external = [];
    page.on("request", request => {
      if (/youtube|vimeo|\.mp4(?:\?|$)/i.test(request.url())) external.push(request.url());
    });
    await open(page, lang, rows);
    const link = page.locator('#section-nav a[href="#sec-videos"]');
    await expect(link).toHaveText(en ? "Videos" : "影片區");
    await link.click();
    await expect(page).toHaveURL(/#sec-videos$/);
    await expect(link).toHaveAttribute("aria-current", "true");
    await expect(page.locator("#h-videos")).toHaveText(en ? "Videos" : "影片區");
    await expect(page.locator("#h-videos")).toBeInViewport();

    const filters = page.locator("#video-filters button");
    await expect(filters).toHaveText(en ? ["All", "AI News", "Insurance Insights"] : ["全部", "AI 新聞", "保險知識"]);
    await expect(page.locator(".video-card")).toHaveCount(2);
    await expect(page.locator(".video-card").first()).toHaveAttribute("data-video-id", "insurance");
    await filters.nth(1).click();
    await expect(filters.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".video-card")).toHaveCount(1);
    await expect(page.locator(".video-card-title")).toHaveText(en ? "Test fixture news" : "測試用影片 news");
    await expect(page.locator(".video-duration")).toContainText("1:00");
    await expect(page.locator(".video-date")).toHaveAttribute("datetime", "2026-12-10");
    await filters.nth(2).click();
    await expect(page.locator(".video-card")).toHaveAttribute("data-video-id", "insurance");
    await filters.nth(0).click();
    await expect(page.locator(".video-card")).toHaveCount(2);
    await page.locator('.lang-switch [data-lang="' + (en ? "zh" : "en") + '"]').click();
    await expect(page.locator("#h-videos")).toHaveText(en ? "影片區" : "Videos");
    await expect(link).toHaveText(en ? "影片區" : "Videos");

    await expect(page.locator("#sec-videos video, #sec-videos iframe, #video-dialog video, #video-dialog iframe")).toHaveCount(0);
    expect(external).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#sec-videos")).toBeHidden();
  });

  test(lang + " video section shows empty and failed loading states", async ({ page }) => {
    await open(page, lang, []);
    await expect(page.locator("#video-status")).toHaveText(en
      ? "No videos yet. New videos will appear here when they are released."
      : "目前尚無影片，新影片完成後會在這裡上架。");
    await page.locator("#video-filters button").nth(2).click();
    await expect(page.locator("#video-status")).toBeVisible();

    await page.unroute("**/data/videos.json");
    await page.route("**/data/videos.json", route => route.fulfill({ json: [fixture("only")] }));
    await page.reload();
    await expect(page.locator(".video-card")).toHaveCount(1);
    await page.locator("#video-filters button").nth(2).click();
    await expect(page.locator("#video-status")).toHaveText(en ? "No videos in this category yet." : "這個類別目前尚無影片。");

    await page.unroute("**/data/videos.json");
    await page.route("**/data/videos.json", route => route.fulfill({ status: 503, body: "Unavailable" }));
    await page.reload();
    await expect(page.locator("#video-status")).toHaveText(en
      ? "The video list could not be loaded. Please try again later."
      : "影片清單暫時無法載入，請稍後再試。");
    await page.unroute("**/data/videos.json");
    await page.route("**/data/videos.json", route => route.fulfill({ json: [] }));
    await page.locator("#video-retry").click();
    await expect(page.locator("#video-retry")).toBeHidden();
    await expect(page.locator("#video-status")).toContainText(en ? "No videos yet." : "目前尚無影片");
  });
}

test("embedded players load on demand, remain inline and are removed on close", async ({ page }) => {
  const rows = [
    fixture("youtube", { orientation: "9:16" }),
    fixture("vimeo", { source: "https://player.vimeo.com/video/123456?h=abc123&autoplay=1" }),
    fixture("unsafe", { source: "javascript:alert(1)" }),
  ];
  await open(page, "en", rows);
  await expect(page.locator(".video-card")).toHaveCount(2);
  const dialog = page.locator("#video-dialog");
  const youtube = page.locator('[data-video-id="youtube"]');
  await youtube.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleName("Test fixture youtube");
  const frame = dialog.locator("iframe");
  await expect(frame).toHaveAttribute("loading", "lazy");
  const url = new URL(await frame.getAttribute("src"));
  expect(url.origin).toBe("https://www.youtube-nocookie.com");
  expect(url.searchParams.get("autoplay")).toBe("0");
  expect(url.searchParams.get("playsinline")).toBe("1");
  const box = await frame.boundingBox();
  expect(box.width / box.height).toBeCloseTo(9 / 16, 1);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  await expect(page.locator("#video-dialog-close")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(frame).toBeFocused();
  await page.locator("#video-dialog-close").focus();

  await dialog.click({ position: { x: 1, y: 1 } });
  await expect(dialog).toBeHidden();
  await expect(dialog.locator("iframe")).toHaveCount(0);
  await expect(youtube).toBeFocused();

  const vimeo = page.locator('[data-video-id="vimeo"]');
  await vimeo.click();
  const vurl = new URL(await dialog.locator("iframe").getAttribute("src"));
  expect(vurl.origin).toBe("https://player.vimeo.com");
  expect(vurl.searchParams.get("h")).toBe("abc123");
  expect(vurl.searchParams.get("autoplay")).toBe("0");
  const landscape = await dialog.locator("iframe").boundingBox();
  expect(landscape.width / landscape.height).toBeCloseTo(16 / 9, 1);
  await dialog.locator("#video-dialog-title").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(vimeo).toBeFocused();

  await vimeo.click();
  await page.locator("#video-dialog-close").click();
  await expect(dialog).toBeHidden();
  await expect(dialog.locator("iframe, video")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("self hosted video plays inline and stops when the player closes", async ({ page }) => {
  test.skip(!localVideo, "No self hosted video is currently published.");
  // Serve the media through the test runner only after the player is opened.
  const media = readFileSync(new URL(localVideo.source, root));
  await page.route("**/media/**/*.mp4", async route => {
    const range = route.request().headers()["range"];
    const match = range && /^bytes=(\d+)-(\d*)$/.exec(range);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), media.length - 1) : media.length - 1;
      await route.fulfill({
        status: 206,
        headers: {
          "Content-Type": "video/mp4",
          "Accept-Ranges": "bytes",
          "Content-Range": "bytes " + start + "-" + end + "/" + media.length,
          "Content-Length": String(end - start + 1),
        },
        body: media.subarray(start, end + 1),
      });
    } else {
      await route.fulfill({ status: 200, contentType: "video/mp4", headers: { "Accept-Ranges": "bytes" }, body: media });
    }
  });

  await open(page, "zh", [fixture("local", { source: localVideo.source, orientation: "9:16" })]);
  const card = page.locator(".video-card");
  await card.click();
  const video = page.locator("#video-dialog video");
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("playsinline", "");
  await expect(video).toHaveAttribute("webkit-playsinline", "");
  await expect(video).toHaveJSProperty("autoplay", false);
  await expect(video).toHaveJSProperty("paused", true);
  await expect(video).toHaveJSProperty("controls", true);

  await video.evaluate(async element => {
    window.__closedVideo = element;
    element.muted = true;
    await element.play();
  });
  await expect.poll(() => video.evaluate(element => element.currentTime)).toBeGreaterThan(0);
  await page.locator("#video-dialog-close").click();
  await expect(page.locator("#video-dialog")).toBeHidden();
  await expect(video).toHaveCount(0);
  expect(await page.evaluate(() => ({
    paused: window.__closedVideo.paused,
    src: window.__closedVideo.getAttribute("src"),
  }))).toEqual({ paused: true, src: null });
  await expect(card).toBeFocused();
});

for (const lang of ["zh", "en"]) {
  test(lang + " videos appear first and open from the top of the page", async ({ page, request }) => {
    await open(page, lang);
    if (!committed.length) return;
    const order = await page.evaluate(() => {
      const nav = document.querySelector("#section-nav");
      const videos = document.querySelector("#sec-videos");
      const overview = document.querySelector("#sec-overview");
      return {
        afterNav: !!(nav.compareDocumentPosition(videos) & Node.DOCUMENT_POSITION_FOLLOWING),
        beforeOverview: !!(videos.compareDocumentPosition(overview) & Node.DOCUMENT_POSITION_FOLLOWING),
        firstNav: nav.querySelector("a").getAttribute("href"),
      };
    });
    expect(order).toEqual({ afterNav: true, beforeOverview: true, firstNav: "#sec-videos" });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator(".video-card").first()).toBeInViewport({ ratio: page.viewportSize().height >= 844 ? 0.95 : 0 });
    if (page.viewportSize().width <= 640) {
      const grid = page.locator("#video-grid");
      await expect(grid).toHaveCSS("overflow-x", "auto");
      if (committed.length > 1) {
        await grid.evaluate(el => { el.scrollTo({ left: el.scrollWidth, behavior: "instant" }); });
        await expect.poll(() => grid.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
        await page.locator("#video-filters button").first().click();
        await expect.poll(() => grid.evaluate(el => el.scrollLeft)).toBe(0);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.locator(".video-card").first().click();
    await expect(page.locator("#video-dialog")).toBeVisible();
    await page.locator("#video-dialog-close").click();
    await expect(page.locator("#video-dialog")).toBeHidden();
  });
}
