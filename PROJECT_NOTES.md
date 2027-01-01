# PROJECT_NOTES: AI 貨損紀實｜AI Cargo Loss Ledger

## Purpose

A public, bilingual (繁體中文 / English) digest of transit incidents involving AI servers, GPUs and chips, and data center equipment, plus industry reports, market trends and insurance market updates. Every incident and report links to its original public source.

- Live URL: https://gamnia2002-maker.github.io/Aicargoupdate-/
- English view: append `?lang=en`
- Curated by Gary Chen (credit line: `Gary Chen 整理` / `Curated by Gary Chen`)

## Architecture

- Static HTML / CSS / JS. No build step, no framework. `index.html`, `styles.css`, `app.js`.
- D3 (`d3-array`, `d3-geo`) and `topojson-client` are vendored in `vendor/` and draw the US state map from `data/geo/us-states-albers-10m.json`.
- All content is JSON read in the browser: `data/items.json` (incidents), `data/reports.json` (reports), `data/meta.json` (last updated date, KPI headlines, trends, extra sources), `data/geo/*` (map data and city coordinates).
- `data/` is updated weekly (automated commits, "Add the YYYY-MM-DD weekly cargo data update"). The page computes counts, month chart, type breakdown, map and filter options from the data, so nothing in code is hard coded per week.
- Static hosting via `.github/workflows/pages.yml` on every push to `main`.
- Editor rules for `en` and `geo` fields: `docs/EDITOR_GUIDE.md`. Field reference: `README.md`.

## v3.1 · Risk Lens, Data Transparency & Series Footer

- Five bilingual lenses use only incident `type` and `area`. The optional `lens` query parameter shares the filter store with type, state, month and keyword. The observation count, ledger, charts and map follow the selection. All Incidents clears the lens, while Reset clears every filter.
- An expandable overview explains public sources, automated Monday updates, preliminary estimates and the handling of missing dates and locations. It reads `meta.last_updated` and both array lengths at render time.
- The Gary Chen footer marks the current ledger and links to BEYOND THE CRATE and the floating solar simulator. Print omits the series, methodology and lens controls while retaining the selected lens in the brief.
- All five sticky links fit in one row at 375px and 390px in both languages with 44px tap heights. `tests/v3.1-features.spec.mjs` checks both widths and the bilingual features.

## v3.0 · Liquid Glass Edition

Stage 2 on `feat/v3-liquid-glass` builds on checkpoint `f7e3163`. The BEYOND THE CRATE series pairs a geometric ◇ SVG mark with a deep navy header and warm amber details. Both languages share the same control styles and reading order.

### Palette

| Role | Value |
| --- | --- |
| Header | `#0B172A` to `#0E1722` |
| Diamond, upper facet, accent text | `#E07A2F`, `#F59E0B`, `#9A4618` |
| Reading surface and solid cards | `#F5F7FA`, `#FFFFFF` |
| Primary and secondary text | `#172334`, `#475569` |
| Section titles and dividers | `#142C4C`, `#E2E8F0` |

### Tactile controls

- Apple/Lumen Liquid Glass uses `--lg-sheen` with stops at 0%, 55% and 100%. A 1px navy rim at 12% opacity frames a 98% white top highlight and a 6% navy inner bottom edge. Two soft shadows at 1px and 8px give controls depth.
- The sticky navigation uses 18px backdrop blur. Its active pill, the dark language switch, carousel arrows and map tooltip use 12px blur.
- The glossy primary action (`查看完整明細` / `View full details`) uses white text over `#1E3E6E`, `#142C4C` and `#0B172A`, with a 34% white inner highlight.
- Hover lifts controls 1px on hover-capable devices. Press scales to 0.97 in 90ms. Release settles over 240ms with `cubic-bezier(0.34, 1.25, 0.64, 1)`. Only transform and opacity transition. Reduced motion removes transitions and control movement.

Incident category colors appear ONLY on small tags and badges, chart legends and chart marks (month chart, type bars, map routes). They are one restrained navy / blue / slate family (see `TYPE_COLORS` in `app.js`). `理賠與訴訟` (Claims and litigation) stays a neutral slate blue. Filter pills carry no colored dots.

### Typography and spacing

- The existing font stylesheet requests Inter 400, 600 and 700 with `display=swap`. Traditional Chinese uses locally available fonts. The stack ends with system sans-serif fallbacks.
- `font-variant-numeric: tabular-nums` on every KPI and numeric value.
- Container max-width 1280px. Side padding 32 to 48px desktop, 16px at 390px.
- Size targets (desktop / mobile): hero title 44 to 48 / 30 to 34px, EN subtitle 20 to 24 / 16 to 18px, section title 24 to 28 / 20 to 22px, KPI number 36 to 42 / 28 to 32px, KPI label 13 to 14 / 12 to 13px, card title 18 to 20 / 17 to 18px, body 15 to 16px at line-height 1.7 (1.8 for Chinese on mobile).
- Card radius 12 to 16px (12px on mobile). Section spacing 32px desktop, 24px mobile.

### Priorities

- P0: deep navy hero with bilingual toggle, last-updated date and credit; 4-column KPI cards on desktop and 2-column on a 390px phone; exact KPI numbers rendered immediately (no count-up); zero horizontal overflow and a clean filter toggle on iPhone.
- P1: restrained month chart and type breakdown; muted blue US map with hover, focus and tap tooltip; neutral filter pills with navy outlines and amber active indicators; editorial incident cards (date, category badge, location, cargo, loss value, summary, source link).
- P2: clear separation between the incident zone and the industry news, reports and market trends zone (zone headers plus a cooler panel tint); footer with data sources note, disclaimer and credit.

### Guardrails

僅於互動控制層採用克制之 Apple 風格液態玻璃；維持零霓虹發光。Bento 指標卡、事故與報告內文、D3 地圖與圖表均維持純白底色。`@media print` 採白底，移除漸層、背景模糊與陰影。

Avoid heavy gradients and shadows. No stock photos in the hero. No invented KPIs or trends. No count-up or auto-play animations. No "LIVE" badge (the latest-incident marker is a static dot).

## Operational rules

1. Weekly auto-update compatibility: the weekly job only changes `data/`. Never rely on code edits per week, and do not edit `data/` as part of design work.
2. The public credit is `Gary Chen 整理` in Traditional Chinese and `Curated by Gary Chen` in English. Company names are excluded from site attribution.
3. UI chrome uses Traditional Chinese and English, with no em or en dashes. Use commas, colons, periods, or “to” where appropriate.
4. The DOM follows the mobile reading and tab order. The five Phase 1 sections run Overview, Trends, Geography, Incidents and Insights.
5. No count-up animations. KPI values come straight from the data: the incident total is `items.length`, the other tiles use `headlines[].target` with `headlines[].format` from `data/meta.json`. Chinese and English must show identical figures.
6. `type` values stay as the Chinese data keys. They drive matching, colors and filtering; only the display label is translated.
7. Keep `?lang=en`, `en` and `geo` field handling, month chart, type breakdown, state map click-to-filter, and search and filter controls working.

## Known pitfalls

- The old `countUp()` animation made screenshots show US$149M+ in one capture and US$150M+ in another, because the figure was caught mid-animation. It was removed; values are now written once, exactly as the data says. Do not reintroduce it.
- The KPI value is split into styled parts (`.unit` spans for `US$`, `M+`, `%`). The element text is still the exact formatted string, so copy and screenshots stay consistent.
- The month chart picks its drawing width at render time (360 wide at 640px and below, 640 wide above) and repaints when the viewport crosses that breakpoint.
- A wrong state abbreviation in `geo.states` is silently ignored by the map (see `docs/EDITOR_GUIDE.md`).

## Mobile polish and accessibility

- The latest-incidents ticker advances only through Previous, Next, the slide dots, Left and Right Arrow, or horizontal touch swipes. The footer wraps the category badge, estimated value and source link with consistent spacing.
- The details button reveals the matching incident card, including additional mobile pages as needed. It commits any pending search first and resets incident filters if they hide the target. The jump expands the summary and moves focus to the card. Smooth scrolling and the brief highlight honor reduced motion.
- At 768px and below, incident summaries start at three lines and can expand individually. Show More appends six incidents or four reports at a time. A filter change restarts pagination for the affected list. Crossing the breakpoint recalculates the visible cards and preserves the selected report category. On desktop all matching cards and incident summaries are shown.
- Key controls have 44 × 44 CSS pixel targets. The filter drawer shows one Reset button when open, with a compact Reset available while collapsed if a filter is active.
- Monthly chart bars expose bilingual button labels and pressed states. Enter and Space toggle the month filter and retain focus. The selected month stays in sync with the URL and filter control, including months with zero matches.
- KPI labels balance across short lines, estimated-value labels stay together, and incident category badges align to the right. The unused hidden table is removed.
- Incident, report, ticker and extra-reading source labels use the same bilingual field lookup as other display fields. `pick(row, "site", language)` (or the current-language `pk` wrapper) prefers a nonblank `en.site` in English and falls back to `site`. Traditional Chinese always uses `site`. Keyword search indexes both values.
- Static social preview descriptions, page type and locale metadata, and the canonical URL are in `index.html` so social and search crawlers can read them before JavaScript runs.

## Regression tests

`tests/v3-liquid-glass.spec.mjs` checks the series mark and credit, control depth, solid reading surfaces, five mobile anchors, horizontal overflow, reduced motion and white-paper printing in both languages. Run the focused check with `npx playwright test tests/v3-liquid-glass.spec.mjs --project=chromium-desktop`.

Run `npx playwright test` for desktop Chromium and three mobile Chromium and WebKit projects. The Playwright configuration starts a static server on port 4173 and runs with one worker. The release check uses `npx playwright test --project=chromium-desktop --project=webkit-iphone`.

The suite checks both languages for runtime errors, failed local requests, overflow, ticker navigation and jumps, card pagination, summary expansion, mobile section order, keyboard chart controls, touch targets, metadata, source-name fallback and public copy. Source-name fixtures are injected through Playwright routes. The font stylesheet is stubbed in browser tests to exercise the system fallback consistently.

## 影片區 / Videos

- **Status:** Approved by Gary Chen and merged to `main` on 2027-01-01 through [PR #19](https://github.com/gamnia2002-maker/Aicargoupdate-/pull/19), merge commit `15765507aca7ac05c899a7266e70ac12727f8c79`. Verified live on GitHub Pages (https://gamnia2002-maker.github.io/Aicargoupdate-/#sec-videos) and Cloudflare Pages (https://aicargoupdate.pages.dev/#sec-videos), with two videos: 「AI 伺服器假全損真轉售」 and 「損失藏在正常裡」.
- **Position change:** [PR #20](https://github.com/gamnia2002-maker/Aicargoupdate-/pull/20), merge commit `fb1e5fc4023634dd81255577d87e8110403cb84d`, went live on 2027-01-01 on both hosts. The Videos tab is the first navigation item to match the page order. Full Playwright run: 280 passed, 8 skipped, 0 failed.
- Since 2027-01-01, located directly below the hero and sticky navigation, before Overview, so visitors see it on the first screen. Mobile screens up to 640px show a compact horizontal scrolling card row; wider screens use compact horizontal cards in a grid. The sticky navigation includes `影片區` / `Videos`, linking to `#sec-videos`. Six links remain in one row on desktop and mobile.
- `videos.js` and `videos.css` render `data/videos.json`, a JSON array sorted newest first by `date`. Six videos are shown initially on wider screens and three on screens up to 640px, with a button to show more.
- Players are created only when a visitor opens a card. Opening does not start playback; the visitor uses the player controls. Closing removes the player and stops playback. Both 16:9 and 9:16 videos play inline.
- Weekly news updates must leave `data/videos.json` and `media/videos/` unchanged.
- GitHub Pages and Cloudflare Pages (https://aicargoupdate.pages.dev) both deploy from `main`.
- Tests: `tests/videos.spec.mjs`.
- **Release verification:** Before release, the full Playwright suite across all four projects had 272 passed, 8 skipped, 0 failed.

- **Verification:** Across all four Playwright projects, the full run had 262 passed, 8 skipped and 2 failed. Both failures were the 375px English page height limit: the existing page alone measured 15,941px. The height test now preserves the 16,000px limit for existing content and separately limits the video section. The six mobile pagination tests and the video tests passed when rerun after that adjustment.

### 新增一部影片

只需在 `data/videos.json` 的陣列中加入一筆資料，不必修改程式。自架影片與封面圖另存到 `media/videos/`；使用 YouTube 時，可直接在資料中填入網址。封面可留空字串，畫面會顯示深藍底的預設封面。

範例（請換成實際影片的內容）：

```json
{
  "id": "2027-01-05-unique-video",
  "title_zh": "影片中文標題",
  "title_en": "English video title",
  "summary_zh": "影片中文簡介",
  "summary_en": "English video summary",
  "category": "保險知識",
  "date": "2027-01-05",
  "duration": "1:30",
  "orientation": "16:9",
  "poster": "media/videos/2027-01-05-unique-video.jpg",
  "source": "https://www.youtube.com/embed/VIDEO_ID_11"
}
```

1. 自架影片：Cloudflare Pages 單一檔案上限為 25 MB，GitHub Pages 為 100 MB。請先用 ffmpeg 壓縮再上傳，MP4 建議控制在 20 MB 以下（`tests/videos.spec.mjs` 會檢查是否小於 20 MB）。使用 H.264 影像與 AAC 音訊，並啟用 fast start。壓縮範例：`ffmpeg -i original.mp4 -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart media/videos/example.mp4`。壓縮後用 `ls -l` 確認大小，仍過大就提高 CRF 數值或降低位元率。將壓縮後的 MP4 與封面圖放到 `media/videos/`，檔名使用 ASCII 字元。較大或較長的影片請上傳到 YouTube，設為「不公開」（unlisted），並允許嵌入。
2. 在 `data/videos.json` 中加入上面格式的一筆資料。每個 `id` 都必須唯一。`category` 固定填 `AI 新聞` 或 `保險知識`；`date` 為 `YYYY-MM-DD`；`orientation` 為 `16:9` 或 `9:16`。
3. `source` 可填自架相對路徑（例如 `media/videos/example.mp4`）、YouTube 嵌入網址（例如 `https://www.youtube.com/embed/VIDEO_ID_11`）或 Vimeo 嵌入網址（例如 `https://player.vimeo.com/video/123456789`）。也支援一般 YouTube 觀看、Shorts、youtu.be 與 Vimeo 分享連結。本機路徑開頭不要加 `/`，檔名請用英文字母、數字、底線或連字號，才能同時在 GitHub Pages 子目錄與 Cloudflare Pages 使用。
4. 選填欄位 `references` 可列出原始報導，連結會顯示在播放視窗中。格式為 `"references": [{"label": "媒體名稱 (2027-01-01)", "url": "https://example.com/article"}]`，只接受 HTTPS 連結。
5. 移除一支影片時，刪除 `data/videos.json` 中對應的那一筆。陣列為 `[]` 時會顯示尚無影片的訊息。
6. 本機預覽並執行 `npx playwright test tests/videos.spec.mjs`。經 Gary 核准後合併至 `main`，兩邊網站會自動部署。

## Current version and status

- v3.1 is in development on `feat/v3.1-risk-lens-series`.

- The 12/19 v1 redesign went live on `main` at `2d2c59d`.
- On 2026-12-20, PR #13 (`fix/data-en-sources-and-dashes`, `42efb1c`, merge `bb99c5a`) and the mobile UX and polish changes (`fix/mobile-ux-and-polish`, `116ba52`, merge `ca2f987`) were both merged into `main` after Gary approved going live, and are live.
- On 2026-12-20, v2.1 Phase 2 Interactive Intelligence (`feature/v2-interactive-intelligence`, `8ee1a8b`, merge `03a2399`) was merged into `main` after Gary approved going live, and is live.

## v1.1 Polish & Mobile UX Upgrade (`fix/mobile-ux-and-polish`)

- **Base:** `main` at `2d2c59d` (2026-12-19 v1 enterprise risk intelligence redesign live).
- **Status:** Implemented, visually reviewed with `$impeccable`, and verified with Playwright on `fix/mobile-ux-and-polish`. Merged into `main` on 2026-12-20 (merge `ca2f987`) together with PR #13 (`42efb1c`, merge `bb99c5a`) after Gary approved going live, and live.
- **Measured improvements:**
  - Mobile scroll height: 390×844 ZH 27,955 → 12,138 px (-56.6%), EN 36,800 → 14,678 px (-60.1%); 375×667 ZH 28,549 → 12,295 px (-56.9%), EN 37,959 → 15,044 px (-60.4%).
  - Font payload: ZH 28 reqs / 1.99 MB → 2 reqs / 54.5 KB (-97.2%); EN 15 reqs / 1.28 MB → 2 reqs / 54.5 KB (-95.6%).
  - Touch targets: key interactive controls aligned to ≥44×44 CSS px (min observed 48×44 px).
- **Tests:** `npx playwright test` across `chromium-desktop` (1440×900), `webkit-iphone` (390×844), `chromium-small` (375×667), and `webkit-small` (375×667) in ZH & EN: **50 passed, 0 failed, 2 skipped** (desktop skips the mobile-only off-page pagination test).
- **Tooling & usage:** Codex `gpt-6.2-sol` (reasoning effort: `medium`), non-cached input + output: **223,138 tokens** (Run 1b: 133,383; Run 2 `$impeccable` + fixes: 89,755); total including cached input: **3,317,641 tokens** (3,094,503 cached). Claude Code: **0%**.


## v2.0 Phase 1 · Modern Intelligence

- **Branch and status** · `feature/v2-modern-intelligence` (`4e82228`) merged into `main` with `--no-ff` (merge `86203dc`) on 2026-12-20 after Gary approved going live; v2.0 Phase 1 is merged and live on `main` (2026-12-20).
- **Design** · The 70% business intelligence and 30% editorial dashboard retains the navy header, light slate canvas, white modules, lightweight Inter, and tabular figures. At 960px and above, the 12-column Bento Grid pairs the monthly chart with the type distribution (7/5) and the US map with state ranking and selection (8/4). Modules stack in DOM and keyboard order on mobile.
- **Section navigation** · Overview, Trends, Geography, Incidents and Insights have stable bilingual anchor links. IntersectionObserver and scroll position track the active section, including the top and bottom boundaries. The desktop bar sticks at the top, and mobile pills scroll horizontally within the navigation. Section jumps honor reduced-motion preferences.
- **Filter state** · `window.__AICARGO_STATE__.filterStore` holds `q`, `type`, `month` and `state`. It exposes `getState()`, `setFilters(patch)`, `reset()`, `subscribe(fn)`, `hasActiveFilters()`, `toSearchParams()` and `fromSearchParams(params)`. Controls, chart and map share one state. Subscribers keep the URL and rendered results in sync. The result count counts all matches across pages. Both the result bar and the empty state can clear all filters.
- **Step 0 data schema** · `items.json` (27 incident records) and `reports.json` (26 industry records) have no stable `id`, `addedAt` or `ingestedAt` field. The overview reads the snapshot date from `meta.last_updated`, counts the two arrays separately, and uses the latest incident in the existing `sort` order for its recorded date and bilingual headline. Occurrence dates convey the record date only.
- **Regression coverage** · `tests/site.spec.mjs` (50 existing tests) is preserved unchanged and passes 100% on both desktop and mobile by keeping `#main`'s 12 direct children in natural reading/Tab order while applying the 12-column Bento Grid on desktop. `tests/v2-phase1.spec.mjs` adds 50 bilingual Phase 1 assertions.

### v2.0 Phase 1 Verification & Token Usage (2026-12-20)

- Branch: `feature/v2-modern-intelligence` (based on `main` `f595d10`). Merged into `main` on 2026-12-20 (merge `86203dc`) after Gary approved going live, and live.
- Codex (`gpt-6.2-sol`, `medium`): **132,380** non-cached input + output tokens (input: 2,679,419, cached input: 2,568,120, output: 21,081; total including cached: 2,700,500). Within 150,000 stop-loss limit. Claude Code: **0%**.
- Playwright (`npx playwright test --workers=1` across `chromium-desktop`, `webkit-iphone`, `chromium-small`, `webkit-small`): **100 passed, 0 failed, 8 viewport-specific skipped** (all 50 unchanged legacy tests in `tests/site.spec.mjs` passed; 50 new Phase 1 tests in `tests/v2-phase1.spec.mjs` passed).
- `data/` untouched (`git diff main -- data/` empty); `og-image.png` unchanged; no images generated.

## v2.1 Phase 2 · Interactive Intelligence

**Status** · Branch `feature/v2-interactive-intelligence` (`8ee1a8b`, based on `origin/main` `e1b5d71`, including PR #14) merged into `main` with `--no-ff` (merge `03a2399`) on 2026-12-20 after Gary approved going live; v2.1 Phase 2 merged and live on `main` (2026-12-20). `data/` untouched.

- **Cross-filtering.** The month chart, type distribution, map and state ranking all write to the existing filter store. Each selector counts matches while ignoring its own dimension. Native type and ranking buttons expose their pressed state and support Enter and Space. The active-filter region reuses the result bar’s Clear All action and gives each dimension its own removal button.
- **Shared views.** The store validates incoming query parameters and serializes active filters with `history.replaceState`. Type values retain the original data keys. Copy Link uses the stable incident ID and the current English language parameter when applicable. Opening an incident URL keeps compatible filters, resets conflicting ones, reveals its mobile page, expands the summary and focuses the card. Changing filters clears the incident parameter.
- **Update provenance.** The update card retains the snapshot date and latest recorded incident. A separate line counts incidents and reports on the greatest available `added_at` date across both files. Rows without an addition date do not contribute to this count.
- **Print brief.** The overview print button opens the browser print dialog. Print styles show the localized title, local print date, active filters, matching count, site-wide KPI figures, fixed byline, full incident summaries, raw source URLs and disclaimer. Additional mobile pages are staged in a print-only container. Show More moves the same cards into the visible ledger, so printing includes each match once and preserves screen pagination.
- **Verification & token usage (2026-12-20).**
  - Playwright (`npx playwright test --workers=1` across `chromium-desktop`, `webkit-iphone`, `chromium-small`, `webkit-small`): **140 passed, 0 failed, 8 expected viewport-specific skipped** (50 unchanged `tests/site.spec.mjs` passed, 50 unchanged `tests/v2-phase1.spec.mjs` passed, 40 new `tests/v2-phase2.spec.mjs` passed).
  - Codex (`gpt-6.2-astra`, `medium`): **90,255** non-cached input + output tokens (input: 1,706,029, cached input: 1,628,914, non-cached input: 77,115, output: 13,140; total including cached: 1,719,169). Within 120,000 checkpoint and 180,000 hard stop. Claude Code: **0%**.
  - `data/`, `tests/site.spec.mjs`, and `tests/v2-phase1.spec.mjs` remain untouched (`git diff origin/main -- data/ tests/site.spec.mjs tests/v2-phase1.spec.mjs` empty). Visual inspection completed across desktop 1440, iPhone 390, deep-link, and print/PDF brief previews in `/workspace/aicargo-v2-phase2-shots/`.

### v3.0 Liquid Glass Edition Verification (2026-12-24)

- **Branch:** `feat/v3-liquid-glass` (PR open against `main`, awaiting Gary Chen approval before merge).
- **Playwright full multi-device regression (`npx playwright test` across `chromium-desktop`, `webkit-iphone`, `chromium-small`, `webkit-small`):** **188 passed, 8 expected viewport-specific skipped, 0 failed** (140 existing tests + 48 new `tests/v3-liquid-glass.spec.mjs` tests).
- **Codex (`gpt-6.3-astra`, `medium`):** **97,977** combined non-cached tokens (Stage 1: 55,732 + Stage 2: 42,245; within 150,000 cap). Claude Code: **0%**. Image generation: **0**.
- **Redlines:** `data/` 0 changes, 0 simplified Chinese, 0 em-dashes, 0 company names, 0 external CDN additions.
