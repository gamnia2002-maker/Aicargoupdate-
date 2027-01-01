(() => {
  "use strict";

  // Type and kind VALUES are Chinese data keys. They are used for matching, colors and
  // filtering. Only the displayed label is translated (see typeName / kindName).
  const TYPE_ORDER = ["運輸竊盜", "劫車", "倉儲竊盜", "追回查獲", "理賠與訴訟"];
  const INCIDENT_TYPES = ["運輸竊盜", "劫車", "倉儲竊盜", "追回查獲"];
  const REPORT_KINDS = ["產業報告", "媒體調查", "保險市場"];
  const CLAIMS_TYPE = "理賠與訴訟";
  const ALL = "全部";
  const mobileCards = window.matchMedia("(max-width: 768px)");
  const INCIDENT_PAGE_SIZE = 6;
  const REPORT_PAGE_SIZE = 4;
  const LANG_KEY = "aicargo.lang";
  const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Category colors appear only on small badges, chart legends and chart marks.
  // One restrained navy / blue / slate family; claims stay a neutral slate blue.
  const TYPE_COLORS = {
    運輸竊盜: "#142C4C",
    劫車: "#2563EB",
    倉儲竊盜: "#7BA4E6",
    追回查獲: "#0F766E",
    理賠與訴訟: "#51627F",
  };

  const REPORT_COLORS = {
    產業報告: "#142C4C",
    媒體調查: "#51627F",
    保險市場: "#2563EB",
  };

  const plural = (n, one, many) => (n === 1 ? one : many);

  const I18N = {
    zh: {
      activeFilters: "已套用篩選",
      remove: "移除",
      copyLink: "複製連結",
      copied: "已複製連結",
      copyFailed: "複製失敗，請重試",
      printBrief: "列印情報摘要",
      printDate: "列印日期",
      unfiltered: "全部已收錄事故（未套用篩選）",
      sectionNav: "頁面章節",
      secOverview: "概覽",
      secTrends: "趨勢",
      secGeography: "地理分布",
      secIncidents: "事故紀錄",
      secInsights: "產業洞察",
      secVideos: "影片區",
      updateSummary: "資料更新摘要",
      dataUpdated: "最近資料更新：",
      recordedReports: "產業報告",
      latestRecorded: "最新收錄事故",
      stateBreakdown: "州別排名",
      filterResultCount: (shown, total) => `顯示 ${shown} / ${total} 筆事故`,
      clearFilters: "清除全部篩選",
      emptyFiltered: "沒有符合篩選條件的事故。",
      htmlLang: "zh-Hant",
      title: "AI 貨損紀實",
      subtitle: "AI Cargo Loss Ledger",
      tagline: "AI 產品運輸保險事故新聞彙整",
      curated: "Gary Chen 整理",
      zoneIncidents: "事故紀實",
      zoneIncidentsDesc: "逐筆收錄的實際運輸事故，可依類型、州別、月份與關鍵字篩選。",
      zoneIntel: "產業動態與市場趨勢",
      zoneIntelDesc: "產業報告、媒體調查與保險市場動態，不計入上方事故件數。",
      sourcesNote: "每則事故與報告均附原始來源連結，主要媒體與機構列於延伸閱讀。",
      sourcesLink: "查看延伸閱讀",
      valueLabel: "估計價值",
      pageTitle: "AI 貨損紀實｜AI Cargo Loss Ledger",
      description: "彙整與 AI 伺服器、GPU 與晶片、資料中心設備相關的運輸事故，以及產業報告與保險市場動態。",
      skip: "跳至內容",
      loading: "資料載入中…",
      teaser: "本頁彙整公開網路資訊，僅供參考，詳見免責聲明",
      updatedLabel: "最後更新：",
      metricsAria: "指標",
      hLatest: "最新事故",
      hTrends: "重點趨勢",
      hMonth: "每月事故件數",
      hTypes: "類型分布",
      hList: "事故明細",
      hReports: "產業報告與保險市場動態",
      hExtra: "延伸閱讀",
      kindFilterAria: "依類別篩選報告",
      listNote: "金額以原始報導為準，多為美元；日期標示「約」或月份者，代表來源未公布確切日期。",
      signatureAria: "整理者",
      hMap: "美國事故地圖",
      mapRankAria: "依州別選取事故",
      mapAria: "美國各州事故數地圖",
      mapLoading: "地圖載入中…",
      mapUnavailable: "目前無法載入地圖，其餘內容不受影響，事故仍列於下方明細。",
      mapEmpty: "目前沒有可標示在地圖上的事故。",
      mapStateAria: (name, n) => `${name}，${n} 筆事故`,
      mapSelTitle: (name, n) => `${name}：${n} 筆事故`,
      mapClear: "清除選取",
      mapStateEmpty: "這個州目前沒有收錄的事故。",
      mapLegendScale: "事故數",
      rangeText: (lo, hi) => (lo === hi ? String(lo) : `${lo} 至 ${hi}`),
      mapSolid: "實線：起訖皆為城市座標",
      mapDashed: "虛線：任一端以州中心估計",
      mapOrigin: "空心圓：起點",
      mapDest: "實心圓：終點",
      mapPoint: "圓點：單一地點",
      mapRouteNote: "虛線表示起訖點以州中心估計，非實際路線。所有弧線僅示意起訖兩地，線與點的顏色對應事故類型。",
      mapUnmappedNote: (n) => `${n} 筆未標示（地點不明確、非美國或為法院案件，仍列於下方明細）`,
      mapUnmappedShow: "查看未標示事故",
      mapUnmappedHide: "收合未標示事故",
      mapSrItem: (name, n) => `${name}：${n} 筆事故`,
      types: { 運輸竊盜: "運輸竊盜", 劫車: "劫車", 倉儲竊盜: "倉儲竊盜", 追回查獲: "追回查獲", 理賠與訴訟: "理賠與訴訟" },
      kinds: { 產業報告: "產業報告", 媒體調查: "媒體調查", 保險市場: "保險市場" },
      all: "全部",
      metricIncidents: "已收錄事故",
      monthsUnknown: "月份未明",
      metricUpdated: "每週更新",
      monthRange: (a, b) => `${a} 至 ${b}`,
      summary: (span, n, claims, reports) =>
        `彙整與 AI 伺服器、GPU 與晶片、資料中心設備相關的運輸事故。本站每週自動彙整並更新最新的公開資訊。收錄 ${n} 則事故（含 ${claims} 則理賠與訴訟），另整理 ${reports} 則產業報告與保險市場動態，每則均附原始來源連結。`,
      tickerRole: "輪播",
      tickerLabel: "最新事故輪播",
      noIncidents: "目前沒有事故。",
      noMatches: "目前沒有符合的事故。可調整條件，或按「重設」顯示全部。",
      riskLens: "風險觀察模式",
      lensCount: n => `目前符合 ${n} 筆`,
      lenses: {
        all: ["全部案件", "收錄範圍涵蓋貨物失竊、追回查獲及理賠與訴訟紀錄。"],
        transit: ["在途與劫車", "在途案件分為運輸竊盜與劫車兩類。"],
        warehouse: ["倉儲節點", "此處僅列入歸類為倉儲竊盜的案件。"],
        recovery: ["追回與訴訟", "此處並列追回查獲與理賠、訴訟紀錄，所列金額未必是賠付金額。"],
        "non-us": ["美國境外", "此處依地區欄位排除美國案件，美國州別地圖不涵蓋境外地點。"],
      },
      methodology: "資料口徑與方法說明",
      sourceBasis: "資料來源原則",
      sourcePolicy: "僅彙整公開新聞報導、執法機關公告及產業媒體資訊，未使用保險業者內部理賠資料。",
      cadence: "更新節奏",
      cadenceText: (date, n, r) => `每週一自動更新。最近更新於 ${date}，共收錄 ${n} 筆事故與 ${r} 篇產業報告。`,
      figureBasis: "金額口徑",
      figurePolicy: "所列金額包含媒體或警方的初步估計，部分案件未公開金額。這些數字不代表保險最終理賠金額。",
      mapBasis: "地圖與日期繪製原則",
      mapPolicy: "地點未公開的案件不在地圖上標示。確切日期未公開時，僅保留已知資訊，不推定日期。",
      series: "Gary Chen 系列作品",
      currentPage: "目前頁面",
      crateDescription: "3D 高價設備貨損查勘模擬",
      solarTitle: "漂浮式太陽能 3D 損失模擬",
      solarDescription: "漂浮式太陽能電站 3D 風險與損失模擬",
      filterAria: "篩選事故",
      filterType: "類型",
      filterState: "美國州別",
      filterMonth: "月份",
      filterSearch: "關鍵字",
      filterSearchPh: "搜尋 GPU、Reno、晶片…",
      filterShown: (n) => `目前 ${n} 則`,
      filterReset: "重設",
      filterToggle: "篩選",
      filterAllStates: "全部州別（含未標示）",
      filterUnmapped: "未標示或非美國",
      filterAllMonths: "全部月份",
      filterUndated: "月份未明",
      filterOpt: (label, n) => `${label}（${n}）`,
      tickerPrev: "上一則事故",
      tickerNext: "下一則事故",
      viewDetails: "查看完整明細",
      expandSummary: "展開摘要",
      collapseSummary: "收合摘要",
      moreIncidents: (n) => `顯示更多事故（還有 ${n} 筆）`,
      moreReports: (n) => `顯示更多報告（還有 ${n} 筆）`,
      sourceLabel: (site) => `來源：${site}`,
      nth: (i) => `第 ${i} 則`,
      pairSep: "　",
      fieldSep: "｜",
      yearAria: "選擇年份",
      chartAria: (year) => `${year} 年每月事故件數`,
      monthTick: (m) => String(m),
      monthTip: (m) => `${m}月`,
      monthLabel: (key) => key,
      chartNote: (year, plotted, undated) =>
        `${year} 年圖表計入 ${plotted} 則（該年另有 ${undated} 則月份未明未列入）；可用滑鼠、觸控或鍵盤選取長條，篩選該月事故。尚未找到有公開來源的 AI 設備運輸損壞（非竊盜）案例。`,
      monthFuture: (label) => `${label}：尚未到來`,
      monthCount: (label, n) => `${label}：${n} 則事故`,
      countUnit: (n) => `${n} 則`,
      loadError: (msg) => `無法載入資料：${msg}。請確認 data/items.json、data/reports.json 與 data/meta.json 可被讀取。`,
      retryLater: "請稍後再試",
      badFormat: "資料格式不正確",
      fmtDate: (s) => s,
    },
    en: {
      activeFilters: "Active filters",
      remove: "Remove",
      copyLink: "Copy Link",
      copied: "Link copied",
      copyFailed: "Copy failed, try again",
      printBrief: "Print Intelligence Brief",
      printDate: "Print date",
      unfiltered: "All recorded incidents (unfiltered)",
      sectionNav: "Page sections",
      secOverview: "Overview",
      secTrends: "Trends",
      secGeography: "Geography",
      secIncidents: "Incidents",
      secInsights: "Insights",
      secVideos: "Videos",
      updateSummary: "Data update summary",
      dataUpdated: "Last data update: ",
      recordedReports: "Industry reports",
      latestRecorded: "Latest recorded incident",
      stateBreakdown: "State ranking",
      filterResultCount: (shown, total) => `Showing ${shown} of ${total} incidents`,
      clearFilters: "Clear all filters",
      emptyFiltered: "No incidents match the selected filters.",
      htmlLang: "en",
      title: "AI Cargo Loss Ledger",
      // The English subtitle carries the tagline, so the Chinese tagline line stays empty (hidden by CSS).
      subtitle: "AI Cargo Transit Insurance Incident News Digest",
      tagline: "",
      curated: "Curated by Gary Chen",
      zoneIncidents: "Incident ledger",
      zoneIncidentsDesc: "Individual transit incidents, filterable by type, state, month and keyword.",
      zoneIntel: "Industry and market intelligence",
      zoneIntelDesc: "Industry reports, media investigations and insurance market updates. Not counted in the incident totals above.",
      sourcesNote: "Every incident and report links to its original source. Main outlets and institutions are listed under Further reading.",
      sourcesLink: "See further reading",
      valueLabel: "Est. value",
      pageTitle: "AI 貨損紀實｜AI Cargo Loss Ledger",
      description: "A digest of transit incidents involving AI servers, GPUs and chips, and data center equipment, plus industry reports and insurance market developments.",
      skip: "Skip to content",
      loading: "Loading data...",
      teaser: "This page compiles public information for reference only. See the disclaimer.",
      updatedLabel: "Last updated: ",
      metricsAria: "Key figures",
      hLatest: "Latest incidents",
      hTrends: "Key trends",
      hMonth: "Incidents per month",
      hTypes: "Breakdown by type",
      hList: "Incident details",
      hReports: "Industry reports and insurance market updates",
      hExtra: "Further reading",
      kindFilterAria: "Filter reports by category",
      listNote: "Amounts follow the original reports and are mostly in US dollars. Dates marked approximate, or given only as a month, mean the source did not publish an exact date.",
      signatureAria: "Compiler",
      hMap: "US Incident Map",
      mapRankAria: "Select incidents by state",
      mapAria: "Map of incident counts by US state",
      mapLoading: "Loading map...",
      mapUnavailable: "The map is unavailable right now. The rest of the page is unaffected, and the incidents are still listed in the details below.",
      mapEmpty: "There are no incidents that can be shown on the map.",
      mapStateAria: (name, n) => `${name}, ${n} ${plural(n, "incident", "incidents")}`,
      mapSelTitle: (name, n) => `${name}: ${n} ${plural(n, "incident", "incidents")}`,
      mapClear: "Clear selection",
      mapStateEmpty: "No incidents are recorded for this state.",
      mapLegendScale: "Incidents",
      rangeText: (lo, hi) => (lo === hi ? String(lo) : `${lo} to ${hi}`),
      mapSolid: "Solid line: both ends at city coordinates",
      mapDashed: "Dashed line: an end estimated from the state center",
      mapOrigin: "Hollow circle: origin",
      mapDest: "Filled circle: destination",
      mapPoint: "Dot: single location",
      mapRouteNote: "Dashed lines mean the origin or destination is estimated from the state center, not an actual route. All arcs only indicate the two places, and line and dot colors match the incident type.",
      mapUnmappedNote: (n) => `${n} ${plural(n, "incident", "incidents")} not mapped (location unclear, outside the US, or a court case; still listed in the details below)`,
      mapUnmappedShow: "View unmapped incidents",
      mapUnmappedHide: "Hide unmapped incidents",
      mapSrItem: (name, n) => `${name}: ${n} ${plural(n, "incident", "incidents")}`,
      types: {
        運輸竊盜: "Cargo theft in transit",
        劫車: "Hijacking",
        倉儲竊盜: "Warehouse theft",
        追回查獲: "Recovery or seizure",
        理賠與訴訟: "Claims and litigation",
      },
      kinds: { 產業報告: "Industry report", 媒體調查: "Media investigation", 保險市場: "Insurance market" },
      all: "All",
      metricIncidents: "Incidents tracked",
      monthsUnknown: "Months not specified",
      metricUpdated: "Updated weekly",
      monthRange: (a, b) => `${a} to ${b}`,
      summary: (span, n, claims, reports) =>
        `A digest of transit incidents involving AI servers, GPUs and chips, and data center equipment. This site is compiled and updated automatically every week with the latest public information. It lists ${n} ${plural(n, "incident", "incidents")} (including ${claims} claims and litigation ${plural(claims, "matter", "matters")}), plus ${reports} industry ${plural(reports, "report", "reports")} and insurance market ${plural(reports, "update", "updates")}, each linked to its original source.`,
      tickerRole: "carousel",
      tickerLabel: "Latest incidents carousel",
      noIncidents: "There are no incidents at the moment.",
      noMatches: "No matching incidents. Adjust the filters or press Reset to show everything.",
      riskLens: "Risk Lens",
      lensCount: n => `${n} matching ${plural(n, "incident", "incidents")}`,
      lenses: {
        all: ["All Incidents", "The ledger covers cargo theft, recoveries, claims and litigation."],
        transit: ["Transit & Hijacking", "Transit incidents include theft in transit and vehicle hijacking."],
        warehouse: ["Warehouse & Hub", "Only incidents classified as warehouse theft appear here."],
        recovery: ["Recovery & Litigation", "Recovery and seizure records appear alongside claims and litigation. Values may differ from payouts."],
        "non-us": ["Non-US", "This view excludes US records by area. The state map covers US locations only."],
      },
      methodology: "Data Transparency & Methodology",
      sourceBasis: "Data Source Basis",
      sourcePolicy: "The ledger uses only public news reports, law enforcement releases and industry media. It excludes internal insurer claims data.",
      cadence: "Update Cadence",
      cadenceText: (date, n, r) => `Updates run automatically every Monday. Last updated ${date} with ${n} incidents and ${r} industry reports.`,
      figureBasis: "Financial Figure Basis",
      figurePolicy: "Reported values include preliminary estimates from media or police. Some amounts are undisclosed. Figures do not represent final insurance settlements.",
      mapBasis: "Map & Date Policy",
      mapPolicy: "We leave undisclosed locations off the map and never assign an exact date when the source omits it.",
      series: "Series by Gary Chen",
      currentPage: "Current",
      crateDescription: "3D High-Value Cargo Loss Inspection Simulator",
      solarTitle: "Floating Solar Loss Simulator",
      solarDescription: "3D Floating Solar Plant Risk & Loss Simulation",
      filterAria: "Filter incidents",
      filterType: "Type",
      filterState: "US state",
      filterMonth: "Month",
      filterSearch: "Keyword",
      filterSearchPh: "Search GPU, Reno, chips...",
      filterShown: (n) => `${n} shown`,
      filterToggle: "Filter",
      filterReset: "Reset",
      filterAllStates: "All states (including unmapped)",
      filterUnmapped: "Unmapped or outside the US",
      filterAllMonths: "All months",
      filterUndated: "Month not specified",
      filterOpt: (label, n) => `${label} (${n})`,
      tickerPrev: "Previous incident",
      tickerNext: "Next incident",
      viewDetails: "View full details",
      expandSummary: "Expand",
      collapseSummary: "Collapse",
      moreIncidents: (n) => `Show more incidents (${n} more)`,
      moreReports: (n) => `Show more reports (${n} more)`,
      sourceLabel: (site) => `Source: ${site}`,
      nth: (i) => `Incident ${i}`,
      pairSep: " · ",
      fieldSep: " | ",
      yearAria: "Select year",
      chartAria: (year) => `Incidents per month in ${year}`,
      monthTick: (m) => MONTHS_EN[m - 1],
      monthTip: (m) => MONTHS_EN[m - 1],
      monthLabel: (key) => `${MONTHS_EN[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`,
      chartNote: (year, plotted, undated) =>
        `The ${year} chart counts ${plotted} ${plural(plotted, "incident", "incidents")} (${undated} more from ${year} with an unspecified month ${plural(undated, "is", "are")} not included). Select a bar with the mouse, touch or keyboard to filter incidents by month. No publicly sourced cases of AI equipment damaged in transit (non-theft) have been found.`,
      monthFuture: (label) => `${label}: upcoming`,
      monthCount: (label, n) => `${label}: ${n} ${plural(n, "incident", "incidents")}`,
      countUnit: (n) => `${n} ${plural(n, "incident", "incidents")}`,
      loadError: (msg) => `Unable to load data: ${msg}. Please check that data/items.json, data/reports.json and data/meta.json can be read.`,
      retryLater: "please try again later",
      badFormat: "Unexpected data format",
      fmtDate: (s) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
        return m ? `${MONTHS_EN[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : s;
      },
    },
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- language state -------------------------------------------------------
  function readStoredLang() {
    try {
      const v = window.localStorage.getItem(LANG_KEY);
      return v === "en" || v === "zh" ? v : "";
    } catch (e) {
      return "";
    }
  }

  function initialLang() {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "zh") return q;
    return readStoredLang() || "zh";
  }

  let lang = initialLang();
  let state = null; // { items, reports, meta } once loaded

  const t = () => I18N[lang];

  // Use the English field when lang is en and it is a non-empty string; otherwise Chinese.
  function pick(obj, field, language) {
    if (!obj) return "";
    if (language === "en" && obj.en && typeof obj.en[field] === "string" && obj.en[field].trim()) {
      return obj.en[field];
    }
    const v = obj[field];
    return v == null ? "" : v;
  }
  const pk = (obj, field) => pick(obj, field, lang);

  function typeName(key) {
    return t().types[key] || key;
  }

  // Per-item type label: item.en.type first, then dictionary, then the raw Chinese value.
  function itemTypeName(item, language = lang) {
    if (language !== "en") return item.type;
    const shown = pick(item, "type", "en");
    return shown !== item.type ? shown : I18N.en.types[item.type] || item.type;
  }

  function kindName(key) {
    return t().kinds[key] || key;
  }

  function applyStaticText() {
    const dict = t();
    document.documentElement.lang = dict.htmlLang;
    document.title = dict.pageTitle;
    for (const node of document.querySelectorAll("[data-i18n]")) {
      const value = dict[node.dataset.i18n];
      if (typeof value === "string") node.textContent = value;
    }
    for (const node of document.querySelectorAll("[data-i18n-aria]")) {
      const value = dict[node.dataset.i18nAria];
      if (typeof value === "string") node.setAttribute("aria-label", value);
    }
    const description = document.querySelector('meta[name="description"]');
    if (description && !state) description.setAttribute("content", dict.description);
    for (const button of document.querySelectorAll(".lang-switch button")) {
      button.setAttribute("aria-pressed", button.dataset.lang === lang ? "true" : "false");
    }
  }

  function setLang(next) {
    if (next === lang) return;
    flushSearch();
    lang = next;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch (e) {
      /* storage unavailable; ignore */
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      filterStore?.toSearchParams(url.searchParams);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {
      /* ignore */
    }
    applyStaticText();
    if (state) {
      renderAll();
      const target = linkedIncident();
      if (target) jumpToIncident(target, true);
    }
  }

  // ---- helpers --------------------------------------------------------------
  function inkFor(color) {
    const h = color.replace("#", "");
    const ch = [0, 2, 4].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    const lum = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    return 1.05 / (lum + 0.05) >= 4.5 ? "#FFFFFF" : "#0F172A";
  }

  function svgEl(name) {
    return document.createElementNS("http://www.w3.org/2000/svg", name);
  }

  function pulseDot(color) {
    const span = document.createElement("span");
    span.className = "pulse";
    span.style.setProperty("--c", color);
    span.setAttribute("aria-hidden", "true");
    const ring = document.createElement("span");
    ring.className = "ring";
    const core = document.createElement("span");
    core.className = "core";
    span.append(ring, core);
    return span;
  }

  function tag(text, color) {
    const el = document.createElement("span");
    el.className = "tag";
    el.style.background = color;
    el.style.color = inkFor(color);
    el.textContent = text;
    return el;
  }

  function extLink(href, label) {
    if (typeof href === "string" && /^https?:\/\//i.test(href)) {
      const a = document.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      return a;
    }
    const span = document.createElement("span");
    span.textContent = label;
    return span;
  }

  function bySortDesc(list) {
    return list
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {
        if (a.row.sort < b.row.sort) return 1;
        if (a.row.sort > b.row.sort) return -1;
        return a.index - b.index;
      })
      .map((entry) => entry.row);
  }

  function monthKey(value) {
    return typeof value === "string" && /^\d{4}-\d{2}$/.test(value) ? value : "";
  }

  function yearKey(value) {
    return typeof value === "string" && /^\d{4}/.test(value) ? value.slice(0, 4) : "";
  }

  function yearsInData(items) {
    const years = new Set();
    for (const item of items) {
      const month = monthKey(item.month);
      if (month) years.add(month.slice(0, 4));
      const sortYear = yearKey(item.sort);
      if (sortYear) years.add(sortYear);
    }
    return [...years].sort();
  }

  function monthsOfYear(year) {
    const keys = [];
    for (let month = 1; month <= 12; month += 1) {
      keys.push(`${year}-${String(month).padStart(2, "0")}`);
    }
    return keys;
  }

  function currentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }

  function monthSpan(items) {
    const keys = items.map((item) => monthKey(item.month)).filter(Boolean).sort();
    if (!keys.length) return "";
    const a = t().monthLabel(keys[0]);
    if (keys[0] === keys[keys.length - 1]) return a;
    return t().monthRange(a, t().monthLabel(keys[keys.length - 1]));
  }

  function applyFormat(template, n) {
    return String(template == null ? "{n}" : template).replaceAll("{n}", String(n));
  }

  function chartNote(items, year) {
    const plotted = items.filter((item) => INCIDENT_TYPES.includes(item.type) && monthKey(item.month).startsWith(`${year}-`)).length;
    const undated = items.filter((item) => !monthKey(item.month) && yearKey(item.sort) === year).length;
    return t().chartNote(year, plotted, undated);
  }

  // KPI figures are written once, exactly as the data says. No count-up: a mid-animation
  // frame once showed US$149M+ while the data says US$150M+. Currency and unit parts are
  // wrapped in .unit for styling only; the element's text is still the exact formatted string.
  function setMetricValue(node, text) {
    node.replaceChildren();
    const m = /^(\D*)(\d[\d,.]*)(.*)$/.exec(text);
    if (!m) {
      node.textContent = text;
      return;
    }
    const unit = (part) => {
      const span = document.createElement("span");
      span.className = "unit";
      span.textContent = part;
      return span;
    };
    if (m[1]) node.append(unit(m[1]));
    node.append(document.createTextNode(m[2]));
    if (m[3]) node.append(unit(m[3]));
  }

  async function loadJson(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} (${response.status})`);
    return response.json();
  }

  function showError(error) {
    const loading = document.getElementById("loading");
    loading.hidden = false;
    const skeleton = loading.querySelector(".skeleton");
    if (skeleton) skeleton.remove();
    const panel = loading.querySelector(".panel");
    panel.removeAttribute("data-i18n");
    panel.textContent = t().loadError(error && error.message ? error.message : t().retryLater);
    showFooter();
  }

  // ---- shared incident filters ---------------------------------------------
  // type: Chinese data key or ALL. state: "" | "unmapped" | USPS code. month: "" | "undated" | "YYYY-MM".
  // q: trimmed keyword. Metrics, trends, reports, extra links and the header summary ignore these.
  const lensMatches = new Map([
    ["all", () => true],
    ["transit", item => item.type === "運輸竊盜" || item.type === "劫車"],
    ["warehouse", item => item.type === "倉儲竊盜"],
    ["recovery", item => item.type === "追回查獲" || item.type === CLAIMS_TYPE],
    ["non-us", item => item.area !== "美國"],
  ]);
  const DEFAULT_FILTERS = { type: ALL, state: "", month: "", q: "" };
  const Q_MAX = 200;
  let filterStore;
  let chartYear = ""; // month chart year, kept across filter changes
  let fbar = null; // refs to the built filter bar controls
  let searchTimer = 0;
  const haystacks = new WeakMap();

  function itemStateCodes(item) {
    const g = mappedGeo(item);
    return g ? [...new Set(g.states.filter((c) => typeof c === "string"))] : [];
  }

  function searchHaystack(item) {
    let cached = haystacks.get(item);
    if (cached !== undefined) return cached;
    const parts = [];
    for (const field of ["date", "area", "place", "cargo", "type", "value", "summary", "site"]) {
      parts.push(item[field]);
      if (item.en) parts.push(item.en[field]);
    }
    const g = item.geo || {};
    for (const end of [g.origin, g.dest, g.point]) if (end) parts.push(end.city);
    parts.push(g.note);
    for (const code of Array.isArray(g.states) ? g.states : []) parts.push(code, STATE_ZH[code], STATE_EN[code]);
    cached = parts.filter((v) => typeof v === "string" && v).join("\n").toLowerCase();
    haystacks.set(item, cached);
    return cached;
  }

  // `skip` names one dimension to ignore, used for cascade counts and for views that are
  // also selectors (month chart ignores month, map ignores state).
  function itemMatchesFilters(item, filters, skip) {
    if (filters.lens && !lensMatches.get(filters.lens)(item)) return false;
    if (skip !== "type" && filters.type !== ALL && item.type !== filters.type) return false;
    if (skip !== "state" && filters.state) {
      if (filters.state === "unmapped") {
        if (mappedGeo(item)) return false;
      } else if (!itemStateCodes(item).includes(filters.state)) {
        return false;
      }
    }
    if (skip !== "month" && filters.month) {
      if (filters.month === "undated") {
        if (item.month) return false;
      } else if (item.month !== filters.month) {
        return false;
      }
    }
    if (skip !== "q" && filters.q && !searchHaystack(item).includes(filters.q.toLowerCase())) return false;
    return true;
  }

  function filteredIncidentList(skip) {
    const filters = filterStore.getState();
    return state.items.filter((item) => itemMatchesFilters(item, filters, skip));
  }

  function monthsInData() {
    return [...new Set(state.items.map((item) => monthKey(item.month)).filter(Boolean))].sort();
  }

  function createFilterStore() {
    const keys = [...Object.keys(DEFAULT_FILTERS), "lens"];
    const states = new Set(Object.keys(STATE_ZH));
    const years = new Set(yearsInData(state.items));
    const subscribers = new Set();
    let filters = Object.freeze({ ...DEFAULT_FILTERS });

    function setFilters(patch) {
      const { type, state, month, q, lens } = { ...filters, ...patch };
      const cleanedState = String(state || "").trim().toUpperCase();
      const cleanedMonth = String(month || "").trim();
      const validMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(cleanedMonth) && years.has(cleanedMonth.slice(0, 4));
      const next = {
        type: TYPE_ORDER.includes(type) ? type : ALL,
        state: cleanedState === "UNMAPPED" ? "unmapped" : states.has(cleanedState) ? cleanedState : "",
        month: cleanedMonth === "undated" || validMonth ? cleanedMonth : "",
        q: String(q || "").trim().slice(0, Q_MAX),
      };
      // Keep the original four-field state and URL when no lens is active.
      if (lens !== "all" && lensMatches.has(lens)) next.lens = lens;
      if (keys.every((key) => next[key] === filters[key])) return;
      const previous = filters;
      filters = Object.freeze(next);
      for (const notify of subscribers) notify(next, previous);
    }

    return Object.freeze({
      getState: () => filters,
      setFilters,
      reset() {
        window.clearTimeout(searchTimer);
        searchTimer = 0;
        setFilters({ ...DEFAULT_FILTERS, lens: undefined });
        if (fbar) fbar.input.value = "";
      },
      subscribe(fn) {
        subscribers.add(fn);
        return () => subscribers.delete(fn);
      },
      hasActiveFilters: () => keys.some((key) => filters[key] !== DEFAULT_FILTERS[key]),
      toSearchParams(params = new URLSearchParams()) {
        for (const key of keys) {
          if (filters[key] === DEFAULT_FILTERS[key]) params.delete(key);
          else params.set(key, filters[key]);
        }
        return params;
      },
      fromSearchParams(params) {
        setFilters(Object.fromEntries(keys.map((key) => [key, params.get(key) ?? DEFAULT_FILTERS[key]])));
      },
    });
  }

  function writeUrl(clearIncident = false) {
    try {
      const url = new URL(window.location.href);
      if (clearIncident) url.searchParams.delete("incident");
      if (lang === "en") url.searchParams.set("lang", "en");
      filterStore.toSearchParams(url.searchParams);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {
      /* ignore */
    }
  }

  function flushSearch() {
    if (!searchTimer) return;
    window.clearTimeout(searchTimer);
    searchTimer = 0;
    filterStore.setFilters({ q: fbar.input.value });
  }

  function stateLabel(code) {
    const name = (lang === "en" ? STATE_EN[code] : STATE_ZH[code]) || code;
    return `${name} ${code}`;
  }

  // Mobile only: whether the collapsed filter panel is expanded. Desktop CSS ignores it.
  let filterOpen = false;

  function setFilterOpen(open) {
    filterOpen = open;
    const host = byId("filter-bar");
    if (host) host.classList.toggle("is-open", open);
    if (fbar && fbar.toggle) fbar.toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function buildFilterBar() {
    const host = byId("filter-bar");
    if (!host) return;
    flushSearch();
    const L = t();
    host.replaceChildren();
    fbar = { chips: [], stateOpts: {}, monthOpts: {} };

    const lenses = byId("risk-lenses");
    lenses.replaceChildren();
    for (const key of lensMatches.keys()) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.dataset.lens = key;
      button.textContent = L.lenses[key][0];
      button.addEventListener("click", () => filterStore.setFilters({ lens: key }));
      lenses.append(button);
    }

    const makeLabel = (text, id, forId) => {
      const el = document.createElement(forId ? "label" : "span");
      el.className = "filter-label";
      if (id) el.id = id;
      if (forId) el.htmlFor = forId;
      el.textContent = text;
      return el;
    };
    const makeField = (className, ...children) => {
      const el = document.createElement("div");
      el.className = `filter-field ${className}`;
      el.append(...children);
      return el;
    };
    const makeOption = (select, value) => {
      const option = document.createElement("option");
      option.value = value;
      select.append(option);
      return option;
    };

    // Row 1: type chips on their own full-width row.
    const chipRow = document.createElement("div");
    chipRow.className = "chips filter-chips";
    chipRow.setAttribute("role", "group");
    chipRow.setAttribute("aria-labelledby", "filter-type-label");
    for (const value of [ALL, ...TYPE_ORDER]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      const text = document.createTextNode("");
      button.append(text);
      button.addEventListener("click", () => filterStore.setFilters({ type: value }));
      chipRow.append(button);
      fbar.chips.push({ value, button, text });
    }
    const typeRow = makeField("filter-types", makeLabel(L.filterType, "filter-type-label"), chipRow);

    // Row 2: state, month, keyword, count and reset.
    const stateSelect = document.createElement("select");
    stateSelect.id = "filter-state";
    fbar.stateAll = makeOption(stateSelect, "");
    const codes = new Set(state.items.flatMap(itemStateCodes));
    for (const code of [...codes].filter(code => STATE_ZH[code]).sort()) {
      fbar.stateOpts[code] = makeOption(stateSelect, code);
    }
    fbar.stateUnmapped = makeOption(stateSelect, "unmapped");
    stateSelect.addEventListener("change", () => filterStore.setFilters({ state: stateSelect.value }));

    const monthSelect = document.createElement("select");
    monthSelect.id = "filter-month";
    fbar.monthAll = makeOption(monthSelect, "");
    for (const key of monthsInData()) fbar.monthOpts[key] = makeOption(monthSelect, key);
    fbar.monthUndated = makeOption(monthSelect, "undated");
    fbar.monthEmpty = document.createElement("option");
    monthSelect.addEventListener("change", () => filterStore.setFilters({ month: monthSelect.value }));

    const input = document.createElement("input");
    input.type = "search";
    input.id = "filter-q";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.maxLength = Q_MAX;
    input.placeholder = L.filterSearchPh;
    input.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        searchTimer = 0;
        filterStore.setFilters({ q: input.value });
      }, 200);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      window.clearTimeout(searchTimer);
      searchTimer = 0;
      filterStore.setFilters({ q: input.value });
    });

    const count = document.createElement("p");
    count.id = "filter-result-count";
    count.className = "filter-count";
    count.tabIndex = -1;
    count.setAttribute("role", "status");
    const clear = createClearButton();
    clear.id = "filter-clear-all";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "filter-reset";
    reset.textContent = L.filterReset;
    reset.addEventListener("click", filterStore.reset);
    const actions = makeField("filter-actions", reset);

    const controls = document.createElement("div");
    controls.className = "filter-controls";
    controls.append(
      makeField("filter-state", makeLabel(L.filterState, "", "filter-state"), stateSelect),
      makeField("filter-month", makeLabel(L.filterMonth, "", "filter-month"), monthSelect),
      makeField("filter-search", makeLabel(L.filterSearch, "", "filter-q"), input),
      actions,
    );

    const body = document.createElement("div");
    body.className = "filter-body";
    body.id = "filter-body";
    body.append(typeRow, controls);

    // Mobile toolbar: toggle plus a Reset that stays reachable while collapsed.
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "filter-toggle";
    toggle.setAttribute("aria-controls", "filter-body");
    toggle.addEventListener("click", () => setFilterOpen(!filterOpen));
    const miniReset = document.createElement("button");
    miniReset.type = "button";
    miniReset.className = "filter-reset filter-reset-mini";
    miniReset.textContent = L.filterReset;
    miniReset.addEventListener("click", filterStore.reset);
    const toolbar = document.createElement("div");
    toolbar.className = "filter-toolbar";
    toolbar.append(toggle, miniReset);

    const active = document.createElement("div");
    active.id = "active-filters";
    active.setAttribute("role", "region");
    active.setAttribute("aria-label", L.activeFilters);
    const results = makeField("filter-results", count, active);
    host.append(toolbar, body, results);
    Object.assign(fbar, { stateSelect, monthSelect, input, count, clear, reset, toggle, miniReset });
    setFilterOpen(filterOpen);
  }

  // Updates the built controls in place so focus and a half typed keyword survive.
  function updateFilterBar(shown) {
    if (!fbar) return;
    const filters = filterStore.getState();
    const L = t();
    const lens = filters.lens || "all";
    for (const button of byId("risk-lenses").children) {
      const active = button.dataset.lens === lens;
      button.classList.toggle("is-on", active);
      button.setAttribute("aria-pressed", String(active));
    }
    const note = byId("risk-lens-note");
    note.querySelector("strong").textContent = L.lensCount(shown);
    note.querySelector("span").textContent = L.lenses[lens][1];

    const byType = filteredIncidentList("type");
    for (const chip of fbar.chips) {
      const n = chip.value === ALL ? byType.length : byType.filter((item) => item.type === chip.value).length;
      const on = chip.value === filters.type;
      chip.text.nodeValue = `${chip.value === ALL ? L.all : typeName(chip.value)} ${n}`;
      chip.button.classList.toggle("is-on", on);
      chip.button.setAttribute("aria-pressed", on ? "true" : "false");
    }

    const byState = filteredIncidentList("state");
    fbar.stateAll.textContent = L.filterOpt(L.filterAllStates, byState.length);
    for (const code of Object.keys(fbar.stateOpts)) {
      const n = byState.filter((item) => itemStateCodes(item).includes(code)).length;
      fbar.stateOpts[code].textContent = L.filterOpt(stateLabel(code), n);
    }
    fbar.stateUnmapped.textContent = L.filterOpt(L.filterUnmapped, byState.filter((item) => !mappedGeo(item)).length);
    if (STATE_ZH[filters.state] && !fbar.stateOpts[filters.state]) {
      const option = new Option(L.filterOpt(stateLabel(filters.state), 0), filters.state);
      fbar.stateOpts[filters.state] = option;
      fbar.stateSelect.add(option);
    }
    fbar.stateSelect.value = filters.state;

    const byMonth = filteredIncidentList("month");
    fbar.monthAll.textContent = L.filterOpt(L.filterAllMonths, byMonth.length);
    for (const key of Object.keys(fbar.monthOpts)) {
      const n = byMonth.filter((item) => item.month === key).length;
      fbar.monthOpts[key].textContent = L.filterOpt(L.monthLabel(key), n);
    }
    fbar.monthUndated.textContent = L.filterOpt(L.filterUndated, byMonth.filter((item) => !item.month).length);
    if (monthKey(filters.month) && !fbar.monthOpts[filters.month]) {
      fbar.monthEmpty.value = filters.month;
      fbar.monthEmpty.textContent = L.filterOpt(L.monthLabel(filters.month), 0);
      fbar.monthSelect.append(fbar.monthEmpty);
    } else {
      fbar.monthEmpty.remove();
    }
    fbar.monthSelect.value = filters.month;

    if (!searchTimer && fbar.input.value.trim() !== filters.q) fbar.input.value = filters.q;
    fbar.count.textContent = L.filterResultCount(shown, state.items.length);
    const active = filterStore.hasActiveFilters();
    fbar.reset.disabled = !active;
    fbar.clear.hidden = !active;
    fbar.toggle.textContent = active
      ? `${L.filterToggle} · ${L.filterShown(shown)}`
      : L.filterToggle;
    fbar.miniReset.hidden = !active;
  }

  function activeFilterLabels({ month, type, state, q, lens }) {
    const L = t();
    return [
      ["lens", L.riskLens, lens && L.lenses[lens][0]],
      ["month", L.filterMonth, month === "undated" ? L.filterUndated : month && L.monthLabel(month)],
      ["type", L.filterType, type !== ALL && typeName(type)],
      ["state", L.filterState, state === "unmapped" ? L.filterUnmapped : state && stateLabel(state)],
      ["q", L.filterSearch, q],
    ].filter(([, , value]) => value).map(([key, label, value]) => [key, label + (lang === "en" ? ": " : "：") + value]);
  }

  function renderActiveFilters(labels) {
    const host = byId("active-filters");
    host.replaceChildren();
    host.hidden = !labels.length;
    for (const [key, label] of labels) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-reset active-chip";
      button.dataset.filter = key;
      button.textContent = label + " ×";
      button.setAttribute("aria-label", t().remove + " " + label);
      button.onclick = () => {
        filterStore.setFilters({ [key]: DEFAULT_FILTERS[key] });
        (host.querySelector("button") || fbar.count).focus({ preventScroll: true });
      };
      host.append(button);
    }
    host.append(fbar.clear);
  }

  function renderPrintHeader(labels, count) {
    const L = t();
    const header = byId("print-brief-header");
    const now = new Date();
    const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    const kpis = Array.from(byId("metrics").children, (tile) =>
      tile.querySelector(".label").textContent + " " + tile.querySelector(".value").textContent);
    header.replaceChildren();
    for (const [tag, text] of [
      ["h1", L.title], ["p", L.printDate + " " + date],
      ["p", labels.length ? labels.map(([, label]) => label).join(" · ") : L.unfiltered],
      ["p", L.filterResultCount(count, state.items.length)], ["p", kpis.join(" · ")], ["p", L.curated],
    ]) {
      const el = document.createElement(tag);
      el.textContent = text;
      header.append(el);
    }
  }

  // ---- renderers ------------------------------------------------------------
  function renderUpdateSummary(items, reports, meta) {
    const updated = byId("update-date");
    updated.dateTime = meta.last_updated || "";
    updated.textContent = meta.last_updated || t().monthsUnknown;
    byId("methodology-update").textContent = t().cadenceText(updated.textContent, items.length, reports.length);
    byId("update-incidents").textContent = items.length;
    byId("update-reports").textContent = reports.length;
    const added = byId("update-added");
    const dates = [...items, ...reports].map(row => row.added_at).filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date));
    const latestDate = dates.sort().pop();
    added.hidden = !latestDate;
    if (latestDate) {
      const incidents = items.filter(row => row.added_at === latestDate).length;
      const publications = reports.filter(row => row.added_at === latestDate).length;
      const parts = lang === "en"
        ? [incidents && incidents + " " + plural(incidents, "incident", "incidents"), publications && publications + " " + plural(publications, "report", "reports")]
        : [incidents && incidents + " 筆事故", publications && publications + " 篇報告"];
      added.textContent = lang === "en"
        ? `Latest addition (${latestDate}): ${parts.filter(Boolean).join(" and ")} added`
        : `最近收錄（${latestDate}）：新增 ${parts.filter(Boolean).join("、")}`;
    }
    const latest = bySortDesc(items)[0];
    byId("update-latest").textContent = latest
      ? [pk(latest, "date"), pk(latest, "cargo")].filter(Boolean).join(" · ")
      : t().noIncidents;
  }

  function renderMetrics(items, headlines) {
    const host = document.getElementById("metrics");
    const enHeads = lang === "en" && state.meta.en && Array.isArray(state.meta.en.headlines) ? state.meta.en.headlines : [];
    const tiles = [
      {
        text: String(items.length),
        label: t().metricIncidents,
        detail: t().metricUpdated,
      },
      ...(Array.isArray(headlines) ? headlines : []).map((tile, i) => {
        const en = enHeads[i] || {};
        return {
          text: applyFormat(tile.format, Number(tile.target) || 0),
          label: (lang === "en" && en.label) || tile.label || "",
          detail: (lang === "en" && en.detail) || tile.detail || "",
        };
      }),
    ];
    host.replaceChildren();
    for (const tile of tiles) {
      const card = document.createElement("article");
      card.className = "metric";
      const value = document.createElement("div");
      value.className = "value";
      setMetricValue(value, tile.text);
      const label = document.createElement("div");
      label.className = "label";
      label.textContent = tile.label;
      const detail = document.createElement("div");
      detail.className = "detail";
      detail.textContent = tile.detail;
      card.append(value, label, detail);
      host.append(card);
    }
  }

  function renderTicker(items) {
    const root = byId("ticker");
    const ticker = document.createElement("div");
    ticker.className = "ticker";
    ticker.setAttribute("role", "region");
    ticker.setAttribute("aria-roledescription", t().tickerRole);
    ticker.setAttribute("aria-label", t().tickerLabel);
    root.replaceChildren(ticker);
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = filterStore.hasActiveFilters() ? t().noMatches : t().noIncidents;
      ticker.append(empty);
      return;
    }

    let index = 0;
    const counter = document.createElement("p");
    counter.className = "ticker-count";
    counter.setAttribute("role", "status");

    const body = document.createElement("div");
    body.className = "ticker-body";
    const controls = document.createElement("div");
    controls.className = "ticker-controls";
    const dots = document.createElement("div");
    dots.className = "ticker-dots";
    ticker.append(counter, body, controls);

    function show() {
      const item = items[index];
      const meta = document.createElement("div");
      meta.className = "ticker-meta";
      meta.textContent = `${pk(item, "date")}${t().pairSep}${pk(item, "place")}`;
      const cargo = document.createElement("h3");
      cargo.className = "ticker-cargo";
      cargo.textContent = pk(item, "cargo");
      const summary = document.createElement("p");
      summary.className = "ticker-summary";
      summary.textContent = pk(item, "summary");
      const foot = document.createElement("div");
      foot.className = "ticker-foot";
      const value = document.createElement("span");
      value.className = "ticker-value";
      const valueLabel = document.createElement("span");
      valueLabel.className = "card-metric-label";
      valueLabel.textContent = t().valueLabel;
      value.append(valueLabel, document.createTextNode(pk(item, "value")));
      const source = extLink(item.url, t().sourceLabel(pk(item, "site")));
      const details = document.createElement("button");
      details.type = "button";
      details.className = "filter-reset ticker-details";
      details.setAttribute("aria-controls", "incident-cards");
      details.textContent = t().viewDetails;
      details.addEventListener("click", () => jumpToIncident(item));
      foot.append(tag(itemTypeName(item), TYPE_COLORS[item.type] || "#2563EB"), value, source);
      body.replaceChildren(meta, cargo, summary, foot, details);
      counter.textContent = `${index + 1} / ${items.length}`;
      for (const [i, button] of Array.from(dots.children).entries()) {
        if (i === index) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      }
    }

    function step(direction) {
      index = (index + direction + items.length) % items.length;
      show();
    }

    function arrow(label, direction) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-reset ticker-arrow";
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => step(direction));
      return button;
    }

    if (items.length > 1) {
      items.forEach((item, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", t().nth(i + 1));
        button.title = `${pk(item, "date")}${t().pairSep}${pk(item, "place")}`;
        button.addEventListener("click", () => {
          index = i;
          show();
        });
        dots.append(button);
      });
      controls.append(arrow(t().tickerPrev, -1), arrow(t().tickerNext, 1), dots);
      ticker.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const restoreFocus = body.contains(document.activeElement);
        step(event.key === "ArrowLeft" ? -1 : 1);
        if (restoreFocus) body.querySelector(".ticker-details").focus({ preventScroll: true });
      });

      let touchStart = null;
      ticker.addEventListener("touchstart", (event) => {
        touchStart = event.touches.length === 1 ? event.changedTouches[0] : null;
      }, { passive: true });
      ticker.addEventListener("touchcancel", () => { touchStart = null; });
      ticker.addEventListener("touchend", (event) => {
        if (!touchStart) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - touchStart.clientX;
        const dy = touch.clientY - touchStart.clientY;
        touchStart = null;
        if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    show();
  }

  // `items` is the filtered list without the month dimension, so the other months stay
  // visible and clickable while one month is selected. Years come from the full data.
  function renderMonthChart(items) {
    const filters = filterStore.getState();
    const years = yearsInData(state.items);
    if (!years.includes(chartYear)) chartYear = years[years.length - 1] || "";
    let year = chartYear;
    const host = document.getElementById("month-chart");
    const note = document.getElementById("month-note");
    const focusedMonth = host.contains(document.activeElement) ? document.activeElement.dataset.month : "";
    const restorePickerFocus = document.activeElement?.id === "chart-month";
    host.replaceChildren();

    const switcher = document.createElement("div");
    switcher.className = "chips year-switch";
    switcher.setAttribute("role", "toolbar");
    switcher.setAttribute("aria-label", t().yearAria);
    const chartBody = document.createElement("div");
    host.append(switcher, chartBody);

    function paintYearButtons() {
      switcher.replaceChildren();
      for (const value of years) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.textContent = value;
        button.setAttribute("aria-pressed", value === year ? "true" : "false");
        if (value === year) button.classList.add("is-on");
        button.addEventListener("click", () => {
          if (value === year) return;
          year = value;
          chartYear = value;
          paintYearButtons();
          paintChart();
        });
        switcher.append(button);
      }
    }

    function paintChart() {
      note.textContent = year ? chartNote(items, year) : "";
      const today = currentMonthKey();
      const data = (year ? monthsOfYear(year) : []).map((key) => ({
        key,
        future: key > today,
        items: items.filter((item) => item.month === key && INCIDENT_TYPES.includes(item.type)),
      }));
      chartBody.replaceChildren();
      if (!data.length) return;

      const legend = document.createElement("div");
      legend.className = "legend";
      for (const type of INCIDENT_TYPES) {
        const span = document.createElement("span");
        const dot = document.createElement("i");
        dot.className = "dot";
        dot.style.background = TYPE_COLORS[type];
        span.append(dot, document.createTextNode(typeName(type)));
        legend.append(span);
      }

      // Wider drawing on tablet and desktop so axis text stays near its real pixel size.
      const wide = window.matchMedia("(min-width: 641px)").matches;
      const W = wide ? 640 : 360;
      const H = wide ? 236 : 196;
      const padX = 6;
      const top = 22;
      const bottom = 30;
      const n = data.length;
      const slot = (W - 2 * padX) / n;
      const bw = Math.max(slot * 0.58, 8);
      const max = Math.max(1, ...data.map((d) => d.items.length));
      const ph = H - top - bottom;

      const svg = svgEl("svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("width", "100%");
      svg.setAttribute("role", "group");
      svg.setAttribute("aria-label", t().chartAria(year));
      svg.style.fontFamily = "var(--font-figure)";
      svg.style.fontVariantNumeric = "tabular-nums";
      svg.style.fontFeatureSettings = '"tnum" 1';

      const axis = svgEl("line");
      axis.setAttribute("x1", String(padX));
      axis.setAttribute("x2", String(W - padX));
      axis.setAttribute("y1", String(H - bottom));
      axis.setAttribute("y2", String(H - bottom));
      axis.setAttribute("stroke", "#CBD5E1");
      axis.setAttribute("shape-rendering", "crispEdges");
      svg.append(axis);

      const detail = document.createElement("div");
      detail.className = "month-detail";
      detail.setAttribute("aria-live", "polite");
      const cols = [];

      data.forEach((bucket, i) => {
        const count = bucket.items.length;
        const h = (count / max) * ph;
        const x = padX + i * slot + (slot - bw) / 2;
        const selected = bucket.key === filters.month;
        const g = svgNode("g", {
          class: "month-bar",
          tabindex: "0",
          role: "button",
          "aria-label": t().monthCount(bucket.key, count),
          "aria-pressed": String(selected),
          "data-month": bucket.key,
        });
        if (selected) {
          const band = svgEl("rect");
          band.setAttribute("x", String(padX + i * slot));
          band.setAttribute("y", "0");
          band.setAttribute("width", String(slot));
          band.setAttribute("height", String(H));
          band.setAttribute("rx", "4");
          band.setAttribute("fill", "#EEF3FB");
          band.setAttribute("stroke", "#142C4C");
          band.setAttribute("stroke-width", "1.25");
          g.append(band);
        }
        const tip = svgEl("title");
        tip.textContent = t().monthTip(Number(bucket.key.slice(5)));
        g.append(tip);
        const grow = svgEl("g");
        grow.setAttribute("class", "bar-grow");
        let yTop = H - bottom;
        for (const type of INCIDENT_TYPES) {
          const k = bucket.items.filter((item) => item.type === type).length;
          if (!k) continue;
          const sh = (k / max) * ph;
          yTop -= sh;
          const rect = svgEl("rect");
          rect.setAttribute("x", String(x));
          rect.setAttribute("y", String(yTop));
          rect.setAttribute("width", String(bw));
          rect.setAttribute("height", String(Math.max(sh - 1, 0)));
          rect.setAttribute("rx", "2");
          rect.setAttribute("fill", TYPE_COLORS[type]);
          grow.append(rect);
        }
        if (count > 0) g.append(grow);

        let label = null;
        if (!bucket.future) {
          label = svgEl("text");
          label.setAttribute("x", String(x + bw / 2));
          label.setAttribute("y", String(count > 0 ? H - bottom - h - 5 : H - bottom - 8));
          label.setAttribute("text-anchor", "middle");
          label.setAttribute("font-size", "12");
          label.setAttribute("font-weight", "600");
          label.setAttribute("fill", "var(--muted)");
          label.textContent = String(count);
          g.append(label);
        }
        const tick = svgEl("text");
        tick.setAttribute("x", String(x + bw / 2));
        tick.setAttribute("y", String(H - 8));
        tick.setAttribute("text-anchor", "middle");
        tick.setAttribute("font-size", "12");
        tick.setAttribute("fill", selected ? "var(--navy)" : bucket.future ? "var(--muted)" : "var(--muted-strong)");
        if (selected) tick.setAttribute("font-weight", "700");
        tick.textContent = t().monthTick(Number(bucket.key.slice(5)));
        g.append(tick);
        const hit = svgEl("rect");
        hit.setAttribute("x", String(padX + i * slot));
        hit.setAttribute("y", "0");
        hit.setAttribute("width", String(slot));
        hit.setAttribute("height", String(H));
        hit.setAttribute("fill", "transparent");
        g.append(hit);
        hit.setAttribute("class", "month-bar-hit");
        const toggleMonth = () => filterStore.setFilters({ month: selected ? "" : bucket.key });
        g.addEventListener("mouseenter", () => setActive(i));
        g.addEventListener("focus", () => setActive(i));
        g.addEventListener("click", toggleMonth);
        g.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
          event.preventDefault();
          if (!event.repeat) toggleMonth();
        });
        svg.append(g);
        cols.push({ grow: count > 0 ? grow : null, label });
      });

      function renderDetail(bucket) {
        detail.replaceChildren();
        const title = document.createElement("div");
        title.className = "month-detail-title";
        const name = t().monthLabel(bucket.key);
        title.textContent = bucket.future ? t().monthFuture(name) : t().monthCount(name, bucket.items.length);
        detail.append(title);
        for (const item of bucket.items) {
          const row = document.createElement("div");
          row.className = "month-item";
          const dot = document.createElement("i");
          dot.className = "dot";
          dot.style.background = TYPE_COLORS[item.type] || "#2563EB";
          const text = document.createElement("span");
          const sep = t().fieldSep;
          text.textContent = `${pk(item, "date")}${t().pairSep}${pk(item, "place")}${sep}${pk(item, "cargo")}${sep}${pk(item, "value")}`;
          row.append(dot, text);
          detail.append(row);
        }
      }

      function setActive(i) {
        cols.forEach((col, idx) => {
          const on = idx === i;
          if (col.grow) col.grow.style.opacity = on ? "1" : "0.6";
          if (col.label) col.label.setAttribute("fill", on ? "var(--ink)" : "var(--muted)");
        });
        renderDetail(data[i]);
      }

      const monthPicker = document.createElement("div");
      monthPicker.className = "filter-field chart-month-picker";
      const label = document.createElement("label");
      label.className = "filter-label";
      label.htmlFor = "chart-month";
      label.textContent = t().filterMonth;
      const select = document.createElement("select");
      select.id = "chart-month";
      select.add(new Option(t().filterAllMonths, ""));
      for (const bucket of data) {
        select.add(new Option(t().monthCount(bucket.key, bucket.items.length), bucket.key));
      }
      if (filters.month && !data.some((bucket) => bucket.key === filters.month)) {
        const selectedMonth = filters.month === "undated" ? t().filterUndated : t().monthLabel(filters.month);
        select.add(new Option(selectedMonth, filters.month));
      }
      select.value = filters.month;
      select.addEventListener("change", () => filterStore.setFilters({ month: select.value }));
      monthPicker.append(label, select);
      chartBody.append(legend, svg, monthPicker, detail);
      let last = data.findIndex((bucket) => !bucket.future);
      if (last < 0) last = 0;
      data.forEach((bucket, i) => {
        if (bucket.items.length > 0) last = i;
      });
      const picked = data.findIndex((bucket) => bucket.key === filters.month);
      setActive(picked >= 0 ? picked : last);
    }

    paintYearButtons();
    paintChart();
    if (focusedMonth) host.querySelector(`[data-month="${focusedMonth}"]`)?.focus({ preventScroll: true });
    if (restorePickerFocus) byId("chart-month")?.focus({ preventScroll: true });
  }

  function renderTrends(meta) {
    const list = document.getElementById("trends");
    list.replaceChildren();
    const en = meta.en && Array.isArray(meta.en.trends) && meta.en.trends.length ? meta.en.trends : null;
    const trends = lang === "en" && en ? en : meta.trends;
    for (const text of trends || []) {
      const li = document.createElement("li");
      li.textContent = text;
      list.append(li);
    }
  }

  function renderTypeBars(items) {
    const bars = TYPE_ORDER.map((type) => {
      const n = items.filter((item) => item.type === type).length;
      return { key: type, label: typeName(type), value: n, display: t().countUnit(n) };
    }).sort((a, b) => b.value - a.value);
    const max = Math.max(1, ...bars.map((bar) => bar.value));
    const host = document.getElementById("type-bars");
    const focusedType = host.contains(document.activeElement) && document.activeElement.dataset.type;
    host.replaceChildren();
    bars.forEach((bar) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "type-row";
      row.dataset.type = bar.key;
      const selected = filterStore.getState().type === bar.key;
      row.classList.toggle("is-active", selected);
      row.setAttribute("aria-pressed", String(selected));
      row.onclick = () => filterStore.setFilters({ type: selected ? ALL : bar.key });
      const name = document.createElement("span");
      name.className = "type-name";
      name.textContent = bar.label;
      const track = document.createElement("span");
      track.className = "bar-track";
      const fill = document.createElement("span");
      fill.className = "bar-fill";
      fill.style.width = `${(bar.value / max) * 100}%`;
      fill.style.background = TYPE_COLORS[bar.key] || "#2563EB";
      track.append(fill);
      const count = document.createElement("span");
      count.className = "type-count";
      count.textContent = bar.display;
      row.append(name, track, count);
      host.append(row);
      if (focusedType === bar.key) row.focus({ preventScroll: true });
    });
  }

  function copyLinkButton(id, L) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-reset copy-link-btn";
    button.textContent = L.copyLink;
    button.setAttribute("aria-live", "polite");
    let timer;
    button.onclick = async () => {
      const url = new URL(location.pathname, location.origin);
      if (lang === "en") url.searchParams.set("lang", "en");
      url.searchParams.set("incident", id);
      let copied = false;
      try {
        await navigator.clipboard.writeText(url.href);
        copied = true;
      } catch {
        const field = document.createElement("textarea");
        field.value = url.href;
        field.style.position = "fixed";
        document.body.append(field);
        try {
          field.focus({ preventScroll: true });
          field.select();
          copied = document.execCommand("copy");
        } catch { /* Feedback below also covers browsers that deny both methods. */ }
        field.remove();
        button.focus({ preventScroll: true });
      }
      button.textContent = copied ? L.copied : L.copyFailed;
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = L.copyLink; }, 2000);
    };
    return button;
  }

  let summaryId = 0;

  function createIncidentCard(item, language, latest) {
    const L = I18N[language];
    const color = TYPE_COLORS[item.type] || "#2563EB";
    const card = document.createElement("article");
    card.className = "incident-card";
    if (item.id) card.dataset.incidentId = item.id;
    card.tabIndex = -1;
    const title = document.createElement("h3");
    title.textContent = pick(item, "cargo", language);
    const metadata = document.createElement("div");
    metadata.className = "card-top";
    const date = document.createElement("span");
    date.className = "date-cell";
    if (item === latest) date.append(pulseDot("#2563EB"));
    date.append(document.createTextNode(pick(item, "date", language)));
    const place = document.createElement("span");
    place.className = "card-place";
    place.textContent = pick(item, "place", language);
    metadata.append(date);
    if (place.textContent) metadata.append(place);
    metadata.append(tag(itemTypeName(item, language), color));
    const value = document.createElement("span");
    value.className = "card-value";
    value.textContent = pick(item, "value", language);
    if (value.textContent.trim()) {
      value.setAttribute("aria-label", `${L.valueLabel}: ${value.textContent}`);
      metadata.append(value);
    }
    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = pick(item, "summary", language);
    summary.id = `incident-summary-${++summaryId}`;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "filter-reset summary-toggle";
    toggle.setAttribute("aria-controls", summary.id);
    function setExpanded(on) {
      card.classList.toggle("summary-expanded", on);
      toggle.setAttribute("aria-expanded", String(on));
      toggle.textContent = on ? L.collapseSummary : L.expandSummary;
    }
    toggle.addEventListener("click", () => setExpanded(!card.classList.contains("summary-expanded")));
    setExpanded(false);
    const link = extLink(item.url, L.sourceLabel(pick(item, "site", language)));
    link.classList.add("card-link");
    const footer = document.createElement("footer");
    footer.className = "card-footer";
    const sourceUrl = document.createElement("span");
    sourceUrl.className = "print-url";
    sourceUrl.textContent = item.url;
    footer.append(link, sourceUrl, toggle);
    if (item.id) footer.append(copyLinkButton(item.id, L));
    card.append(title, metadata, summary, footer);
    return card;
  }

  // Appends pages in place so expanded summaries and existing cards keep their state.
  function renderCardPages(grid, rows, pageSize, label, createCard, continuation) {
    const more = grid.nextElementSibling;
    grid.replaceChildren();
    // Stage remaining incident pages for CSS-only printing. Show More moves those same cards.
    if (continuation) continuation.replaceChildren(...rows.map(createCard));
    let shown = 0;

    function show(limit) {
      const end = Math.min(limit, rows.length);
      if (continuation) {
        for (let i = shown; i < end; i++) grid.append(continuation.firstElementChild);
      } else {
        grid.append(...rows.slice(shown, end).map(createCard));
      }
      shown = end;
      more.hidden = shown === rows.length;
      more.textContent = label(rows.length - shown);
    }

    more.onclick = () => {
      const firstNew = shown;
      show(shown + pageSize);
      grid.children[firstNew]?.focus();
    };
    show(mobileCards.matches ? pageSize : rows.length);
    return (index) => {
      if (index >= shown) show((Math.floor(index / pageSize) + 1) * pageSize);
      return grid.children[index];
    };
  }

  let incidentPage;

  function createClearButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-reset";
    button.textContent = t().clearFilters;
    button.addEventListener("click", () => {
      filterStore.reset();
      fbar.count.focus();
    });
    return button;
  }

  function renderIncidents(list, latest) {
    const cards = byId("incident-cards");
    const reveal = renderCardPages(cards, list, INCIDENT_PAGE_SIZE, t().moreIncidents,
      (item) => createIncidentCard(item, lang, latest), byId("print-continuation"));
    incidentPage = { list, latest, reveal };
    if (list.length) return;
    const active = filterStore.hasActiveFilters();
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const message = document.createElement("p");
    message.textContent = active ? t().emptyFiltered : t().noIncidents;
    empty.append(message);
    if (active) empty.append(createClearButton());
    cards.append(empty);
  }

  function linkedIncident() {
    const id = new URLSearchParams(location.search).get("incident");
    return id && state.items.find(item => item.id === id);
  }

  function jumpToIncident(item, deepLink = false) {
    // Commit a pending search before revealing the card, so it cannot disappear mid-scroll.
    flushSearch();
    if (!incidentPage.list.includes(item)) filterStore.reset();
    const card = incidentPage.reveal(incidentPage.list.indexOf(item));
    if (!card) return;
    const toggle = card.querySelector(".summary-toggle");
    if (toggle.getAttribute("aria-expanded") === "false") toggle.click();
    // The map above the ledger can still change the card position during initial load.
    const scrollToCard = () => requestAnimationFrame(() => {
      if (!card.isConnected) return;
      if (deepLink) {
        card.classList.add("is-deep-linked");
        setTimeout(() => card.classList.remove("is-deep-linked"), 2500);
      }
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: "start", behavior: deepLink && !reducedMotion.matches ? "smooth" : "instant" });
    });
    if (deepLink && geoPromise) geoPromise.then(scrollToCard);
    else scrollToCard();
  }

  let reportKind = ALL;

  function renderReports(reports) {
    const host = byId("report-seg");
    host.replaceChildren();
    for (const kind of [ALL, ...REPORT_KINDS]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      const count = kind === ALL ? reports.length : reports.filter((report) => report.kind === kind).length;
      button.textContent = `${kind === ALL ? t().all : kindName(kind)} ${count}`;
      button.dataset.kind = kind;
      button.addEventListener("click", () => {
        if (reportKind === kind) return;
        reportKind = kind;
        updateReportChips();
        renderReportCards(reports);
      });
      host.append(button);
    }
    updateReportChips();
    renderReportCards(reports);
  }

  function updateReportChips() {
    for (const chip of byId("report-seg").children) {
      const active = chip.dataset.kind === reportKind;
      chip.classList.toggle("is-on", active);
      chip.setAttribute("aria-pressed", String(active));
    }
  }

  function renderReportCards(reports) {
    const shown = bySortDesc(reports.filter((report) => reportKind === ALL || report.kind === reportKind));
    renderCardPages(byId("report-cards"), shown, REPORT_PAGE_SIZE, t().moreReports, (report) => {
      const color = REPORT_COLORS[report.kind] || "#142C4C";
      const card = document.createElement("article");
      card.className = "report-card";
      card.tabIndex = -1;
      const top = document.createElement("div");
      top.className = "report-top";
      const when = document.createElement("span");
      when.textContent = `${pk(report, "date")}${t().pairSep}${pk(report, "scope")}`;
      top.append(tag(kindName(report.kind), color), when);
      const title = document.createElement("h3");
      title.textContent = pk(report, "title");
      const value = document.createElement("p");
      value.className = "report-value";
      value.textContent = pk(report, "value");
      const summary = document.createElement("p");
      summary.className = "report-summary";
      summary.textContent = pk(report, "summary");
      const link = extLink(report.url, t().sourceLabel(pk(report, "site")));
      link.classList.add("card-link");
      card.append(top, title, value, summary, link);
      return card;
    });
  }

  function renderExtra(sources) {
    const host = document.getElementById("extra-links");
    host.replaceChildren();
    for (const source of sources || []) {
      const card = extLink(source.href, "");
      card.classList.add("link-card");
      card.textContent = "";
      const title = document.createElement("span");
      title.className = "title";
      title.textContent = pk(source, "title");
      const meta = document.createElement("span");
      meta.className = "meta";
      const site = pk(source, "site");
      meta.textContent = source.date ? `${site}${t().pairSep}${t().fmtDate(source.date)}` : site;
      card.append(title, meta);
      host.append(card);
    }
  }

  // ---- US incident map ------------------------------------------------------
  const FIPS_TO_USPS = {
    "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT", "10": "DE",
    "11": "DC", "12": "FL", "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN", "19": "IA",
    "20": "KS", "21": "KY", "22": "LA", "23": "ME", "24": "MD", "25": "MA", "26": "MI", "27": "MN",
    "28": "MS", "29": "MO", "30": "MT", "31": "NE", "32": "NV", "33": "NH", "34": "NJ", "35": "NM",
    "36": "NY", "37": "NC", "38": "ND", "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI",
    "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT", "50": "VT", "51": "VA", "53": "WA",
    "54": "WV", "55": "WI", "56": "WY",
  };

  const STATE_ZH = {
    AL: "阿拉巴馬州", AK: "阿拉斯加州", AZ: "亞利桑那州", AR: "阿肯色州", CA: "加州", CO: "科羅拉多州",
    CT: "康乃狄克州", DE: "德拉瓦州", DC: "華盛頓特區", FL: "佛羅里達州", GA: "喬治亞州", HI: "夏威夷州",
    ID: "愛達荷州", IL: "伊利諾州", IN: "印第安納州", IA: "愛荷華州", KS: "堪薩斯州", KY: "肯塔基州",
    LA: "路易斯安那州", ME: "緬因州", MD: "馬里蘭州", MA: "麻薩諸塞州", MI: "密西根州", MN: "明尼蘇達州",
    MS: "密西西比州", MO: "密蘇里州", MT: "蒙大拿州", NE: "內布拉斯加州", NV: "內華達州", NH: "新罕布夏州",
    NJ: "紐澤西州", NM: "新墨西哥州", NY: "紐約州", NC: "北卡羅來納州", ND: "北達科他州", OH: "俄亥俄州",
    OK: "奧克拉荷馬州", OR: "奧勒岡州", PA: "賓夕法尼亞州", RI: "羅德島州", SC: "南卡羅來納州",
    SD: "南達科他州", TN: "田納西州", TX: "德州", UT: "猶他州", VT: "佛蒙特州", VA: "維吉尼亞州",
    WA: "華盛頓州", WV: "西維吉尼亞州", WI: "威斯康辛州", WY: "懷俄明州",
  };

  const STATE_EN = {
    AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado",
    CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii",
    ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky",
    LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
    MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire",
    NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio",
    OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
    SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
    WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  };

  // Muted single-hue blue choropleth, light to dark. Zero is a neutral cool grey.
  const MAP_COUNT_COLORS = ["#D3E0F4", "#A3BDE4", "#6D93D1", "#3D68AE", "#1B3A6B"];
  const MAP_ZERO = "#E7ECF3";
  const MAP_URL = "data/geo/us-states-albers-10m.json";
  const CITY_URL = "data/geo/city_coords.json";

  let geoPromise = null;
  let mapToken = 0;
  let unmappedOpen = false;
  // Set by a map click, consumed by the next renderMap: { scroll, focus: { kind, code } }.
  let mapIntent = null;

  const byId = (id) => document.getElementById(id);

  function svgNode(name, attrs) {
    const node = svgEl(name);
    for (const key of Object.keys(attrs || {})) node.setAttribute(key, String(attrs[key]));
    return node;
  }

  function withTitle(node, text) {
    const title = svgEl("title");
    title.textContent = text;
    node.append(title);
    return node;
  }

  // Cached: the TopoJSON and city lookup are fetched once; language switches reuse them.
  function loadGeo() {
    if (geoPromise) return geoPromise;
    geoPromise = (async () => {
      try {
        if (
          typeof d3 === "undefined" || typeof topojson === "undefined" ||
          !d3.geoPath || !d3.geoAlbersUsa || !topojson.feature
        ) return null;
        const res = await fetch(MAP_URL);
        if (!res.ok) return null;
        const topo = await res.json();
        const features = topojson.feature(topo, topo.objects.states).features || [];
        let cities = {};
        try {
          const cityRes = await fetch(CITY_URL);
          if (cityRes.ok) {
            const json = await cityRes.json();
            cities = (json && json.cities) || {};
          }
        } catch (e) {
          cities = {};
        }
        const path = d3.geoPath();
        const projection = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]);
        const states = {};
        for (const feature of features) {
          const code = FIPS_TO_USPS[String(feature.id).padStart(2, "0")];
          if (!code) continue;
          const c = path.centroid(feature);
          states[code] = {
            code,
            name: (feature.properties && feature.properties.name) || code,
            d: path(feature) || "",
            center: c && isFinite(c[0]) && isFinite(c[1]) ? c : null,
          };
        }
        if (!Object.keys(states).length) return null;
        return { states, cities, projection };
      } catch (e) {
        return null;
      }
    })();
    return geoPromise;
  }

  function mappedGeo(item) {
    const g = item && item.geo;
    return g && g.mapped === true && Array.isArray(g.states) && g.states.length > 0 ? g : null;
  }

  // City coordinate when available, otherwise the state center flagged as approximate.
  function resolveEnd(geo, end) {
    if (!end || typeof end.state !== "string") return null;
    const st = geo.states[end.state];
    if (!st) return null;
    if (end.city) {
      const c = geo.cities[`${end.city}, ${end.state}`];
      if (c && isFinite(c.lat) && isFinite(c.lon)) {
        const xy = geo.projection([c.lon, c.lat]);
        if (xy && isFinite(xy[0]) && isFinite(xy[1])) return { xy, approx: false };
      }
    }
    return st.center ? { xy: st.center, approx: true } : null;
  }

  function renderUnmapped(items, language, latest) {
    const L = I18N[language];
    const host = byId("map-unmapped");
    host.replaceChildren();
    const list = bySortDesc(items.filter((item) => !mappedGeo(item)));
    if (!list.length) return;
    const note = document.createElement("p");
    note.className = "note map-unmapped-note";
    note.textContent = L.mapUnmappedNote(list.length);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "chip map-unmapped-toggle";
    toggle.setAttribute("aria-controls", "map-unmapped-list");
    const box = document.createElement("div");
    box.id = "map-unmapped-list";
    box.className = "map-list";
    for (const item of list) box.append(createIncidentCard(item, language, latest));
    function paint() {
      toggle.setAttribute("aria-expanded", unmappedOpen ? "true" : "false");
      toggle.textContent = unmappedOpen ? L.mapUnmappedHide : L.mapUnmappedShow;
      box.hidden = !unmappedOpen;
    }
    toggle.addEventListener("click", () => {
      unmappedOpen = !unmappedOpen;
      paint();
    });
    paint();
    host.append(note, toggle, box);
  }

  function legendIcon(kind) {
    const color = "#142C4C";
    const svg = svgNode("svg", { width: 28, height: 12, viewBox: "0 0 28 12", "aria-hidden": "true", focusable: "false" });
    if (kind === "solid" || kind === "dashed") {
      const line = svgNode("line", { x1: 1, y1: 6, x2: 27, y2: 6, stroke: color, "stroke-width": 2 });
      if (kind === "dashed") line.setAttribute("stroke-dasharray", "5 4");
      svg.append(line);
    } else if (kind === "origin") {
      svg.append(svgNode("circle", { cx: 14, cy: 6, r: 4.5, fill: "#fff", stroke: color, "stroke-width": 2 }));
    } else {
      svg.append(svgNode("circle", { cx: 14, cy: 6, r: kind === "point" ? 5 : 4.5, fill: color, stroke: "#fff", "stroke-width": 1 }));
    }
    return svg;
  }

  function drawMap(geo, items, language, latest, intent) {
    const L = I18N[language];
    const canvas = byId("map-canvas");
    const legend = byId("map-legend");
    const rank = byId("map-rank");
    const selBox = byId("map-selected");
    const sr = byId("map-sr");
    const status = byId("map-status");

    // Entries: mapped items with at least one state that exists in the TopoJSON.
    const entries = [];
    for (const item of items) {
      const g = mappedGeo(item);
      if (!g) continue;
      const codes = [...new Set(g.states)].filter((c) => typeof c === "string" && geo.states[c]);
      if (codes.length) entries.push({ item, g, codes });
    }
    const counts = {};
    for (const e of entries) for (const c of e.codes) counts[c] = (counts[c] || 0) + 1;
    const max = Math.max(0, ...Object.values(counts));
    if (!max && !STATE_ZH[filterStore.getState().state]) {
      status.textContent = L.mapEmpty;
      status.hidden = false;
      return;
    }
    const filters = filterStore.getState();
    // The selected state is the shared state filter; "unmapped" selects nothing on the map.
    const selected = filters.state && geo.states[filters.state] ? filters.state : "";

    if (selected && !counts[selected]) counts[selected] = 0;
    const levels = Math.max(1, Math.min(5, max));
    const palette = levels === 1
      ? [MAP_COUNT_COLORS[2]]
      : Array.from({ length: levels }, (_, i) => MAP_COUNT_COLORS[Math.round((i * 4) / (levels - 1))]);
    const levelOf = (n) => Math.min(levels, Math.ceil((n * levels) / max));
    const fillOf = (n) => (n > 0 ? palette[levelOf(n) - 1] : MAP_ZERO);
    const nameOf = (code) => (language === "en" ? geo.states[code].name : STATE_ZH[code] || geo.states[code].name);

    // ---- SVG ----
    const svg = svgNode("svg", {
      viewBox: "0 0 975 610",
      width: "100%",
      role: "group",
      "aria-label": L.mapAria,
    });
    const gStates = svgNode("g", { class: "map-states" });
    const gOutline = svgNode("g", { class: "map-outline-layer" });
    const gNumbers = svgNode("g", { class: "map-numbers", "aria-hidden": "true" });
    const gMarks = svgNode("g", { class: "map-marks", "aria-hidden": "true" });
    svg.append(gStates, gOutline, gMarks, gNumbers);

    const focusRing = svgNode("path", { class: "map-focus-ring", d: "" });
    gOutline.append(focusRing);

    // Tooltip for hover, keyboard focus and tap: state name plus its incident count. Positions
    // are canvas pixels; it never takes pointer events, so clicks still reach the states.
    const tipEl = document.createElement("div");
    tipEl.className = "map-tip";
    tipEl.setAttribute("aria-hidden", "true");
    tipEl.hidden = true;
    let tipTimer = 0;
    const hideTip = () => {
      window.clearTimeout(tipTimer);
      tipEl.hidden = true;
    };
    const showTip = (code, px, py, autoHideMs) => {
      window.clearTimeout(tipTimer);
      const name = document.createElement("strong");
      name.textContent = nameOf(code);
      const num = document.createElement("span");
      num.textContent = L.countUnit(counts[code] || 0);
      tipEl.replaceChildren(name, num);
      tipEl.hidden = false;
      const box = canvas.getBoundingClientRect();
      const half = tipEl.offsetWidth / 2 + 4;
      tipEl.style.left = `${Math.max(half, Math.min(box.width - half, px))}px`;
      tipEl.style.top = `${Math.max(tipEl.offsetHeight + 14, py)}px`;
      if (autoHideMs) tipTimer = window.setTimeout(hideTip, autoHideMs);
    };
    // Canvas pixel position of a point given in SVG units.
    const svgToCanvas = (xy) => {
      const c = canvas.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      const k = s.width / 975;
      return [s.left - c.left + xy[0] * k, s.top - c.top + xy[1] * k];
    };
    const tipAtPointer = (code, event) => {
      const c = canvas.getBoundingClientRect();
      showTip(code, event.clientX - c.left, event.clientY - c.top);
    };
    const paths = {};
    const codes = Object.keys(geo.states);
    for (const code of codes) {
      const st = geo.states[code];
      const n = counts[code] || 0;
      const fill = fillOf(n);
      const p = svgNode("path", {
        d: st.d,
        class: "map-state",
        fill,
        tabindex: "0",
        role: "button",
        "aria-label": L.mapStateAria(nameOf(code), n),
        "aria-pressed": "false",
        "data-state": code,
      });
      p.addEventListener("click", () => toggleState(code, "path"));
      p.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          toggleState(code, "path");
        }
      });
      // Keyboard focus ring is an overlay stroke (no browser bounding-box outline).
      p.addEventListener("focus", () => {
        let visible = true;
        try {
          visible = p.matches(":focus-visible");
        } catch (e) {
          visible = true;
        }
        focusRing.setAttribute("d", visible ? st.d : "");
        if (visible && st.center) {
          const [px, py] = svgToCanvas(st.center);
          showTip(code, px, py);
        }
      });
      p.addEventListener("blur", () => {
        focusRing.setAttribute("d", "");
        hideTip();
      });
      p.addEventListener("pointerenter", (event) => tipAtPointer(code, event));
      p.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse") tipAtPointer(code, event);
      });
      p.addEventListener("pointerleave", hideTip);
      gStates.append(p);
      paths[code] = p;
      if (n > 0 && st.center) {
        const label = svgNode("text", {
          x: st.center[0],
          y: st.center[1],
          class: "map-count",
          "text-anchor": "middle",
          "dominant-baseline": "central",
        });
        // Dark fills get white digits, light fills get dark digits; a thin halo of the
        // opposite tone keeps the number readable on any level. Inline style wins over CSS.
        const ink = inkFor(fill);
        label.style.fill = ink;
        label.style.stroke = ink === "#FFFFFF" ? "rgba(0, 15, 71, 0.55)" : "rgba(255, 255, 255, 0.75)";
        label.style.strokeWidth = "2.5px";
        label.style.paintOrder = "stroke";
        label.style.strokeLinejoin = "round";
        label.textContent = String(n);
        gNumbers.append(label);
      }
    }
    // Selection = dark outer stroke (#142C4C) + white inner stroke, so it reads on both the
    // darkest states and the pale ones. Both paths always receive the same `d`.
    const outline = svgNode("path", { class: "map-outline", d: "" });
    const outlineInner = svgNode("path", { class: "map-outline-inner", d: "" });
    gOutline.append(outline, outlineInner);

    // Routes and points, oldest first so newer incidents draw on top.
    const seenPoints = {};
    const ordered = [...entries].sort((a, b) => (a.item.sort < b.item.sort ? -1 : a.item.sort > b.item.sort ? 1 : 0));
    for (const { item, g } of ordered) {
      const color = TYPE_COLORS[item.type] || "#2563EB";
      const tip = `${pick(item, "date", language)}${L.pairSep}${pick(item, "place", language)}`;
      const related = [...new Set([
        ...g.states,
        g.origin && g.origin.state,
        g.dest && g.dest.state,
        g.point && g.point.state,
      ])].filter((c) => typeof c === "string" && geo.states[c]);
      const mark = svgNode("g", { class: "map-mark", "data-states": related.join(" ") });
      const origin = resolveEnd(geo, g.origin);
      const dest = resolveEnd(geo, g.dest);
      const circle = (xy, attrs, code) => {
        const c = svgNode("circle", Object.assign({ cx: xy[0], cy: xy[1] }, attrs));
        withTitle(c, tip);
        if (code && geo.states[code]) c.addEventListener("click", () => toggleState(code, ""));
        return c;
      };
      if (origin && dest) {
        const dx = dest.xy[0] - origin.xy[0];
        const dy = dest.xy[1] - origin.xy[1];
        const dist = Math.hypot(dx, dy);
        if (dist >= 2) {
          const cx = (origin.xy[0] + dest.xy[0]) / 2;
          const cy = (origin.xy[1] + dest.xy[1]) / 2 - dist * 0.25;
          const d = `M${origin.xy[0]} ${origin.xy[1]} Q${cx} ${cy} ${dest.xy[0]} ${dest.xy[1]}`;
          // Light halo underneath keeps dark routes (e.g. 運輸竊盜) visible over dark states.
          const halo = svgNode("path", {
            d,
            class: "map-route-halo",
            fill: "none",
            stroke: "#fff",
            "stroke-opacity": 0.85,
            "stroke-width": 4.5,
            "stroke-linecap": "round",
          });
          const line = svgNode("path", {
            d,
            class: "map-route",
            fill: "none",
            stroke: color,
            "stroke-width": 2,
            "stroke-linecap": "round",
          });
          if (origin.approx || dest.approx) {
            halo.setAttribute("stroke-dasharray", "6 4");
            line.setAttribute("stroke-dasharray", "6 4");
          }
          withTitle(line, tip);
          mark.append(halo, line);
        }
        mark.append(
          circle(origin.xy, { r: 4.5, fill: "#fff", stroke: color, "stroke-width": 2 }, g.origin.state),
          circle(dest.xy, { r: 4.5, fill: color, stroke: "#fff", "stroke-width": 1.5 }, g.dest.state),
        );
      } else if (g.point) {
        const p = resolveEnd(geo, g.point);
        if (p) {
          // Nudge repeated locations so several incidents in one city stay distinguishable.
          const key = `${Math.round(p.xy[0])},${Math.round(p.xy[1])}`;
          const nth = seenPoints[key] || 0;
          seenPoints[key] = nth + 1;
          mark.append(circle([p.xy[0] + nth * 7, p.xy[1] - nth * 7], {
            r: 5, fill: color, "fill-opacity": 0.85, stroke: "#fff", "stroke-width": 1.5,
          }, g.point.state));
        }
      }
      if (mark.childNodes.length) gMarks.append(mark);
    }

    canvas.replaceChildren(svg, tipEl);

    // ---- legend ----
    legend.replaceChildren();
    const scale = document.createElement("div");
    scale.className = "map-scale";
    const scaleLabel = document.createElement("span");
    scaleLabel.className = "map-scale-label";
    scaleLabel.textContent = L.mapLegendScale;
    scale.append(scaleLabel);
    const swatch = (color, text) => {
      const s = document.createElement("span");
      s.className = "map-swatch";
      const i = document.createElement("i");
      i.style.background = color;
      s.append(i, document.createTextNode(text));
      return s;
    };
    scale.append(swatch(MAP_ZERO, "0"));
    for (let level = 1; max && level <= levels; level += 1) {
      let lo = 0;
      let hi = 0;
      for (let c = 1; c <= max; c += 1) {
        if (levelOf(c) === level) {
          if (!lo) lo = c;
          hi = c;
        }
      }
      scale.append(swatch(palette[level - 1], L.rangeText(lo, hi)));
    }
    const keys = document.createElement("div");
    keys.className = "legend";
    for (const [kind, text] of [["solid", L.mapSolid], ["dashed", L.mapDashed], ["origin", L.mapOrigin], ["dest", L.mapDest], ["point", L.mapPoint]]) {
      const s = document.createElement("span");
      s.append(legendIcon(kind), document.createTextNode(text));
      keys.append(s);
    }
    const typeKeys = document.createElement("div");
    typeKeys.className = "legend";
    for (const type of INCIDENT_TYPES) {
      const s = document.createElement("span");
      const dot = document.createElement("i");
      dot.className = "dot";
      dot.style.background = TYPE_COLORS[type];
      s.append(dot, document.createTextNode(I18N[language].types[type] || type));
      typeKeys.append(s);
    }
    const routeNote = document.createElement("p");
    routeNote.className = "note";
    routeNote.textContent = L.mapRouteNote;
    legend.append(scale, keys, typeKeys, routeNote);

    // ---- state ranking chips ----
    rank.replaceChildren();
    const chipFor = {};
    const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
    for (const code of ranked) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.setAttribute("aria-pressed", "false");
      const name = document.createElement("span");
      name.textContent = nameOf(code);
      const count = document.createElement("span");
      count.className = "state-count";
      count.textContent = counts[code];
      button.dataset.state = code;
      button.append(name, document.createTextNode(" "), count);
      button.addEventListener("click", () => toggleState(code, "chip"));
      rank.append(button);
      chipFor[code] = button;
    }

    // ---- screen reader list ----
    sr.replaceChildren();
    for (const code of ranked) {
      const li = document.createElement("li");
      li.textContent = L.mapSrItem(nameOf(code), counts[code]);
      sr.append(li);
    }

    // ---- selection ----
    function applySelection(scroll) {
      for (const code of Object.keys(paths)) {
        paths[code].setAttribute("aria-pressed", code === selected ? "true" : "false");
      }
      const outlineD = selected ? geo.states[selected].d : "";
      outline.setAttribute("d", outlineD);
      outlineInner.setAttribute("d", outlineD);
      for (const code of Object.keys(chipFor)) {
        const on = code === selected;
        chipFor[code].classList.toggle("is-on", on);
        chipFor[code].setAttribute("aria-pressed", on ? "true" : "false");
      }
      for (const mark of gMarks.querySelectorAll(".map-mark")) {
        const hit = !selected || (mark.getAttribute("data-states") || "").split(" ").includes(selected);
        mark.classList.toggle("is-dim", !hit);
      }
      selBox.replaceChildren();
      if (!selected) return;
      const list = bySortDesc(entries.filter((e) => e.codes.includes(selected)).map((e) => e.item));
      const head = document.createElement("div");
      head.className = "map-selected-head";
      const title = document.createElement("h3");
      title.className = "map-selected-title";
      title.textContent = L.mapSelTitle(nameOf(selected), list.length);
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "chip";
      clearBtn.textContent = L.mapClear;
      clearBtn.addEventListener("click", () => toggleState(selected, ""));
      head.append(title, clearBtn);
      selBox.append(head);
      if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = L.mapStateEmpty;
        selBox.append(empty);
      } else {
        const grid = document.createElement("div");
        grid.className = "map-list";
        for (const item of list) grid.append(createIncidentCard(item, language, latest));
        selBox.append(grid);
      }
      if (scroll) {
        selBox.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
      }
    }

    // The shared filter rebuilds the map, so the next draw
    // is told to scroll to the selection and to put keyboard focus back on the control used.
    function toggleState(code, kind) {
      const clearing = code === selected;
      mapIntent = { scroll: !clearing, focus: kind ? { kind, code } : null };
      filterStore.setFilters({ state: clearing ? "" : code });
      // setFilters returns early when nothing changed, which would leave a stale intent.
      mapIntent = null;
    }

    applySelection(Boolean(intent && intent.scroll));
    // A tap or click rebuilds the map; show the tapped state's tooltip again briefly.
    if (selected && intent && intent.focus && intent.focus.kind === "path" && geo.states[selected].center) {
      const [px, py] = svgToCanvas(geo.states[selected].center);
      showTip(selected, px, py, 3500);
    }
    if (intent && intent.focus) {
      const target = intent.focus.kind === "chip" ? chipFor[intent.focus.code] : paths[intent.focus.code];
      if (target) target.focus({ preventScroll: true });
    }
  }

  function renderMap(items, unmappedItems, language, latest) {
    // Take the one-shot intent now so a failed or superseded draw cannot leave it behind.
    const intent = mapIntent;
    mapIntent = null;
    const token = ++mapToken;
    const L = I18N[language];
    const status = byId("map-status");
    const rankEmpty = byId("state-rank-empty");
    if (!status) return;
    const setStatus = (text) => {
      status.textContent = text;
      status.hidden = !text;
    };
    renderUnmapped(unmappedItems, language, latest);
    for (const id of ["map-canvas", "map-legend", "map-rank", "map-selected", "map-sr"]) {
      byId(id).replaceChildren();
    }
    rankEmpty.hidden = true;
    if (!items.some(mappedGeo) && !STATE_ZH[filterStore.getState().state]) {
      setStatus(L.mapEmpty);
      rankEmpty.hidden = false;
      return;
    }
    setStatus(L.mapLoading);
    loadGeo()
      .then((geo) => {
        if (token !== mapToken) return;
        if (!geo) {
          setStatus(L.mapUnavailable);
          return;
        }
        setStatus("");
        drawMap(geo, items, language, latest, intent);
      })
      .catch(() => {
        if (token === mapToken) setStatus(L.mapUnavailable);
      });
  }

  // Views that follow the shared filters. Called by setFilters and by renderAll; it never
  // calls either of them. The map discards late fetches from a previous render.
  function renderFilteredViews() {
    const filters = filterStore.getState();
    const list = bySortDesc(filteredIncidentList());
    updateFilterBar(list.length);
    const labels = activeFilterLabels(filters);
    renderActiveFilters(labels);
    renderPrintHeader(labels, list.length);
    // The pulse marker stays on the site-wide latest incident, not the latest match.
    const latest = bySortDesc(state.items.filter((item) => INCIDENT_TYPES.includes(item.type)))[0] || null;
    renderTicker(list.filter((item) => INCIDENT_TYPES.includes(item.type)).slice(0, 6));
    // Selector views ignore their own dimension so the other months and states stay clickable.
    renderMonthChart(filteredIncidentList("month"));
    renderTypeBars(filteredIncidentList("type"));
    renderMap(filteredIncidentList("state"), list, lang, latest);
    renderIncidents(list, latest);
  }

  function renderAll() {
    const { items, reports, meta } = state;
    const claims = items.filter((item) => item.type === CLAIMS_TYPE).length;
    const summaryNode = document.getElementById("summary");
    const summaryText = t().summary(monthSpan(items), items.length, claims, reports.length);
    summaryNode.removeAttribute("data-i18n");
    summaryNode.textContent = summaryText;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", summaryText);
    const updated = document.getElementById("updated");
    updated.dateTime = meta.last_updated || "";
    updated.textContent = t().fmtDate(meta.last_updated || "");

    renderMetrics(items, meta.headlines);
    renderUpdateSummary(items, reports, meta);
    renderTrends(meta);
    buildFilterBar();
    renderFilteredViews();
    renderReports(reports);
    renderExtra(meta.extra_sources);
  }

  function setupSectionNav() {
    const nav = byId("section-nav");
    const links = [...nav.querySelectorAll("a")];
    const sections = links.map((link) => byId(link.hash.slice(1)));
    let active = -1;
    let frame = 0;
    let destination = null;

    function activate(index) {
      if (active === index) return;
      active = index;
      for (const [i, link] of links.entries()) {
        link.classList.toggle("is-active", i === index);
        if (i === index) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    }

    function sync() {
      frame = 0;
      const position = window.scrollY;
      const atBottom = position + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (destination) return;
      if (position <= 2) return activate(0);
      if (atBottom) return activate(sections.length - 1);
      const readingLine = nav.offsetHeight + 32;
      let index = 0;
      let bestTop = -Infinity;
      for (const [i, section] of sections.entries()) {
        const top = section.getBoundingClientRect().top;
        if (top <= readingLine && top >= bestTop) {
          bestTop = top;
          index = i;
        }
      }
      activate(index);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }

    function release() {
      destination = null;
      schedule();
    }

    for (const [index, link] of links.entries()) {
      const section = sections[index];
      section.tabIndex = -1;
      link.addEventListener("click", (event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (window.location.hash !== link.hash) history.pushState(null, "", link.hash);
        section.focus({ preventScroll: true });
        activate(index);
        const behavior = reducedMotion.matches ? "auto" : "smooth";
        const offset = parseFloat(getComputedStyle(section).scrollMarginTop);
        destination = behavior === "smooth" && "onscrollend" in document &&
          Math.abs(section.getBoundingClientRect().top - offset) > 2 ? section : null;
        section.scrollIntoView({ block: "start", behavior });
        schedule();
      });
    }

    const observer = new IntersectionObserver(schedule);
    for (const section of sections) observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", release);
    document.addEventListener("scrollend", release);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    window.addEventListener("popstate", release);

    nav.hidden = false;
    const initial = links.findIndex((link) => link.hash === window.location.hash);
    if (initial !== -1) sections[initial].scrollIntoView({ block: "start", behavior: "instant" });
    schedule();
  }

  async function boot() {
    const [items, reports, meta] = await Promise.all([
      loadJson("data/items.json"),
      loadJson("data/reports.json"),
      loadJson("data/meta.json"),
    ]);
    if (!Array.isArray(items) || !Array.isArray(reports)) {
      throw new Error(t().badFormat);
    }
    state = { items, reports, meta: meta || {} };
    filterStore = createFilterStore();
    window.__AICARGO_STATE__ = Object.freeze({ filterStore });
    function restoreUrl() {
      const params = new URLSearchParams(location.search);
      filterStore.fromSearchParams(params);
      const target = linkedIncident();
      if (target && !itemMatchesFilters(target, filterStore.getState())) filterStore.reset();
      return target;
    }
    let restoring = false;
    const target = restoreUrl();
    chartYear = monthKey(filterStore.getState().month).slice(0, 4);
    filterStore.subscribe((next, previous) => {
      if (next.month !== previous.month && monthKey(next.month)) chartYear = next.month.slice(0, 4);
      if (restoring) return;
      writeUrl(true);
      renderFilteredViews();
    });
    window.addEventListener("popstate", () => {
      window.clearTimeout(searchTimer);
      searchTimer = 0;
      restoring = true;
      lang = initialLang();
      const incident = restoreUrl();
      restoring = false;
      applyStaticText();
      renderAll();
      writeUrl();
      if (incident) jumpToIncident(incident, true);
    });
    writeUrl(); // drops invalid or default filter params; leaves ?lang= as is
    renderAll();

    document.getElementById("loading").hidden = true;
    const main = document.getElementById("main");
    main.hidden = false;
    showFooter();
    setupSectionNav();
    main.dataset.ready = "true";
    if (target) jumpToIncident(target, true);
  }

  function showFooter() {
    const footer = document.getElementById("site-footer");
    if (footer) footer.hidden = false;
  }

  // The month chart picks its drawing width from the viewport; repaint when it crosses the breakpoint.
  const wideQuery = window.matchMedia("(min-width: 641px)");
  const onWideChange = () => {
    if (state) renderMonthChart(filteredIncidentList("month"));
  };
  if (wideQuery.addEventListener) wideQuery.addEventListener("change", onWideChange);
  else if (wideQuery.addListener) wideQuery.addListener(onWideChange);

  const onCardBreakpointChange = () => {
    if (!state) return;
    renderIncidents(incidentPage.list, incidentPage.latest);
    renderReportCards(state.reports);
  };
  if (mobileCards.addEventListener) mobileCards.addEventListener("change", onCardBreakpointChange);
  else if (mobileCards.addListener) mobileCards.addListener(onCardBreakpointChange);

  for (const button of document.querySelectorAll(".lang-switch button")) {
    button.addEventListener("click", () => setLang(button.dataset.lang));
  }
  window.addEventListener("beforeprint", () => {
    if (!incidentPage) return;
    flushSearch();
    renderPrintHeader(activeFilterLabels(filterStore.getState()), incidentPage.list.length);
  });
  byId("print-brief-btn").onclick = () => {
    flushSearch();
    window.print();
  };
  applyStaticText();
  boot().catch(showError);
})();
