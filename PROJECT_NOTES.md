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
- Hosting: GitHub Pages, deployed by `.github/workflows/pages.yml` on every push to `main`.
- Editor rules for `en` and `geo` fields: `docs/EDITOR_GUIDE.md`. Field reference: `README.md`.

## Visual design system (Gary approved)

Original direction (v1): 80% Enterprise Risk Intelligence + 20% Executive Intelligence Briefing. A "Cargo Risk Intelligence Platform" look for high-tech and semiconductor executives. Visual and UX polish only: no data schema change, no change to anything in `data/`.

### Palette

| Role | Value |
| --- | --- |
| Hero / brand background | `#0B172A` |
| Section titles, selected and active states | `#142C4C` |
| Primary accent | `#2563EB` |
| Primary text | `#0F172A` |
| Secondary text | `#64748B` |
| Page background | `#F1F5F9` |
| Card background | `#FFFFFF` |
| Borders and dividers | `#E2E8F0` |

Incident category colors appear ONLY on small tags and badges, chart legends and chart marks (month chart, type bars, map routes). They are one restrained navy / blue / slate family (see `TYPE_COLORS` in `app.js`). `理賠與訴訟` (Claims and litigation) stays a neutral slate blue. Filter pills carry no colored dots.

### Typography and spacing

- Google Fonts delivers Inter 400, 600 and 700 with `display=swap`. Traditional Chinese uses locally available fonts. The stack is `'Inter', 'PingFang TC', 'Hiragino Sans TC', 'Microsoft JhengHei', system-ui, -apple-system, sans-serif`.
- `font-variant-numeric: tabular-nums` on every KPI and numeric value.
- Container max-width 1280px. Side padding 32 to 48px desktop, 16px at 390px.
- Size targets (desktop / mobile): hero title 44 to 48 / 30 to 34px, EN subtitle 20 to 24 / 16 to 18px, section title 24 to 28 / 20 to 22px, KPI number 36 to 42 / 28 to 32px, KPI label 13 to 14 / 12 to 13px, card title 18 to 20 / 17 to 18px, body 15 to 16px at line-height 1.7 (1.8 for Chinese on mobile).
- Card radius 12 to 16px (12px on mobile). Section spacing 32px desktop, 24px mobile.

### Priorities

- P0: deep navy hero with bilingual toggle, last-updated date and credit; 4-column KPI cards on desktop and 2-column on a 390px phone; exact KPI numbers rendered immediately (no count-up); zero horizontal overflow and a clean filter toggle on iPhone.
- P1: restrained month chart and type breakdown; muted blue US map with hover, focus and tap tooltip; neutral filter pills with `#142C4C` active state; editorial incident cards (date, category badge, location, cargo, loss value, summary, source link).
- P2: clear separation between the incident zone and the industry news, reports and market trends zone (zone headers plus a cooler panel tint); footer with data sources note, disclaimer and credit.

### Guardrails

No neon glow, glassmorphism, heavy gradients or heavy shadows. No stock photos in the hero. No invented KPIs or trends. No count-up or auto-play animations. No "LIVE" badge (the latest-incident marker is a static dot).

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
- Static Open Graph and Twitter descriptions, page type and locale metadata, and the canonical URL are in `index.html` so social and search crawlers can read them before JavaScript runs.

## Regression tests

Run `npx playwright test` for desktop Chromium and three mobile Chromium and WebKit projects. The Playwright configuration starts a static server on port 4173 and runs with one worker. The release check uses `npx playwright test --project=chromium-desktop --project=webkit-iphone`.

The suite checks both languages for runtime errors, failed local requests, overflow, ticker navigation and jumps, card pagination, summary expansion, mobile section order, keyboard chart controls, touch targets, metadata, source-name fallback and public copy. Source-name fixtures are injected through Playwright routes. The Google Fonts stylesheet is stubbed in browser tests to exercise the system fallback consistently.

## Current version and status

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
- **Tooling & usage:** Codex `gpt-6.2-sol` (reasoning effort: `medium`) — non-cached input + output: **223,138 tokens** (Run 1b: 133,383; Run 2 `$impeccable` + fixes: 89,755); total including cached input: **3,317,641 tokens** (3,094,503 cached). Claude Code: **0%**.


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
