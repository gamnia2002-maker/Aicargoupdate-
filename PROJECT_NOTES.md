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

Direction: 80% Enterprise Risk Intelligence + 20% Executive Intelligence Briefing. A "Cargo Risk Intelligence Platform" look for high-tech and semiconductor executives. Visual and UX polish only: no data schema change, no change to anything in `data/`.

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

- Fonts: Google Fonts `Inter` (400, 500, 600, 700) and `Noto Sans TC` (400, 500, 700). Stack: `'Inter', 'Noto Sans TC', system-ui, sans-serif`.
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
2. Never mention Marsh or any company name as the curator or publisher. The only credit is Gary Chen.
3. No em dashes or en dashes in English UI strings. Use commas, colons, periods, or "to". (Hyphens inside words are fine.)
4. On mobile, the US map sits directly below Latest incidents. The order is set with CSS `order` in `styles.css` (KPIs, incident zone header, filter, latest incidents, map, then the rest).
5. No count-up animations. KPI values come straight from the data: the incident total is `items.length`, the other tiles use `headlines[].target` with `headlines[].format` from `data/meta.json`. Chinese and English must show identical figures.
6. `type` values stay as the Chinese data keys. They drive matching, colors and filtering; only the display label is translated.
7. Keep `?lang=en`, `en` and `geo` field handling, month chart, type breakdown, state map click-to-filter, and search and filter controls working.

## Known pitfalls

- The old `countUp()` animation made screenshots show US$149M+ in one capture and US$150M+ in another, because the figure was caught mid-animation. It was removed; values are now written once, exactly as the data says. Do not reintroduce it.
- The KPI value is split into styled parts (`.unit` spans for `US$`, `M+`, `%`). The element text is still the exact formatted string, so copy and screenshots stay consistent.
- The month chart picks its drawing width at render time (360 wide at 640px and below, 640 wide above) and repaints when the viewport crosses that breakpoint.
- The Latest incidents carousel still auto-advances (it has a pause button and respects reduced motion). If "no auto-play" is meant to cover it, that is a one-line change in `arm()` in `app.js`; confirm with Gary first.
- A wrong state abbreviation in `geo.states` is silently ignored by the map (see `docs/EDITOR_GUIDE.md`).

## Current version and status

- Branch: `design/visual-intelligence-refresh` (branched from `main`).
- Status: redesign implemented in `index.html`, `styles.css`, `app.js`, plus this file. Awaiting Gary's preview approval before merging to `main`. Do not merge or push to `main` until approved.
