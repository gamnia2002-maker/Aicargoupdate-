(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const section = $("sec-videos");
  const dialog = $("video-dialog");
  const main = $("main");
  if (!section || !dialog || !main) return;

  const COPY = {
    zh: {
      title: "影片區",
      intro: "掌握 AI 產品運輸新聞與貨運保險知識。",
      filter: "依類別篩選影片",
      all: "全部",
      "AI 新聞": "AI 新聞",
      "保險知識": "保險知識",
      loading: "影片載入中…",
      empty: "目前尚無影片，新影片完成後會在這裡上架。",
      emptyCategory: "這個類別目前尚無影片。",
      error: "影片清單暫時無法載入，請稍後再試。",
      retry: "重新載入",
      play: "觀看影片",
      close: "關閉影片",
      references: "資料來源",
      more: "顯示更多影片",
      duration: "片長",
      playbackError: "這部影片無法播放，請關閉視窗後再試一次。",
      count: (n) => "共 " + n + " 部影片",
    },
    en: {
      title: "Videos",
      intro: "Watch news about AI product shipments and learn about cargo insurance.",
      filter: "Filter videos by category",
      all: "All",
      "AI 新聞": "AI News",
      "保險知識": "Insurance Insights",
      loading: "Loading videos…",
      empty: "No videos yet. New videos will appear here when they are released.",
      emptyCategory: "No videos in this category yet.",
      error: "The video list could not be loaded. Please try again later.",
      retry: "Reload",
      play: "Watch video",
      close: "Close video",
      references: "Sources",
      more: "Show more videos",
      duration: "Duration",
      playbackError: "This video could not be played. Close this window and try again.",
      count: (n) => n + (n === 1 ? " video" : " videos"),
    },
  };

  const CATEGORIES = ["AI 新聞", "保險知識"];
  const PAGE_SIZE = 6;
  let videos = [];
  let filter = "all";
  let status = "loading";
  const mobileVideos = window.matchMedia("(max-width: 640px)");
  const pageSize = () => mobileVideos.matches ? 3 : PAGE_SIZE;
  let visible = pageSize();
  let active = null;
  let opener = null;
  let savedOverflow = null;
  let pointerOnBackdrop = false;

  const language = () => document.documentElement.lang === "en" ? "en" : "zh";
  const copy = () => COPY[language()];
  const text = (video, field) => {
    if (language() === "en" && typeof video[field + "_en"] === "string" && video[field + "_en"].trim()) {
      return video[field + "_en"];
    }
    return typeof video[field + "_zh"] === "string" ? video[field + "_zh"] : "";
  };

  function localPath(value, extension) {
    if (typeof value !== "string" || !value) return null;
    const segments = value.split("/");
    if (!segments.every((part) => /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(part) && part !== "." && part !== "..")) return null;
    return extension.test(value) ? "./" + value : null;
  }

  function httpsUrl(value) {
    if (typeof value !== "string" || !value.startsWith("https://")) return null;
    try {
      const url = new URL(value);
      return url.username || url.password ? null : url;
    } catch {
      return null;
    }
  }

  function resolveSource(source) {
    const local = localPath(source, /\.mp4$/i);
    if (local) return { type: "mp4", url: local };
    const url = httpsUrl(source);
    if (!url) return null;
    const host = url.hostname.toLowerCase();
    const parts = url.pathname.split("/").filter(Boolean);

    let youtube = null;
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      if (url.pathname === "/watch") youtube = url.searchParams.get("v");
      else if (parts.length === 2 && ["embed", "shorts", "live"].includes(parts[0])) youtube = parts[1];
    } else if (["youtu.be", "www.youtu.be"].includes(host) && parts.length === 1) {
      youtube = parts[0];
    }
    if (youtube && /^[A-Za-z0-9_-]{11}$/.test(youtube)) {
      const embed = new URL("https://www.youtube-nocookie.com/embed/" + youtube);
      embed.searchParams.set("autoplay", "0");
      embed.searchParams.set("playsinline", "1");
      embed.searchParams.set("rel", "0");
      return { type: "embed", url: embed.href };
    }

    let vimeo = null;
    let hash = url.searchParams.get("h");
    if (host === "player.vimeo.com" && parts.length === 2 && parts[0] === "video") {
      vimeo = parts[1];
    } else if (["vimeo.com", "www.vimeo.com"].includes(host) && (parts.length === 1 || parts.length === 2)) {
      vimeo = parts[0];
      if (parts[1]) hash = parts[1];
    }
    if (vimeo && /^\d+$/.test(vimeo)) {
      const embed = new URL("https://player.vimeo.com/video/" + vimeo);
      if (hash) {
        if (!/^[A-Za-z0-9]+$/.test(hash)) return null;
        embed.searchParams.set("h", hash);
      }
      embed.searchParams.set("autoplay", "0");
      embed.searchParams.set("playsinline", "1");
      return { type: "embed", url: embed.href };
    }

    if (/\.mp4$/i.test(url.pathname)) return { type: "mp4", url: url.href };
    return null;
  }

  function resolvePoster(poster) {
    const local = localPath(poster, /\.(jpe?g|png|webp|avif|svg)$/i);
    if (local) return local;
    const remote = httpsUrl(poster);
    return remote ? remote.href : null;
  }

  function el(name, className, content) {
    const node = document.createElement(name);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }

  function playIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M8 5.5v13l10.5-6.5z");
    path.setAttribute("fill", "currentColor");
    svg.append(path);
    return svg;
  }

  function formatDate(value) {
    if (typeof value !== "string") return "";
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match || language() !== "en") return value;
    return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))));
  }

  function dateNode(video) {
    const time = el("time", "video-date", formatDate(video.date));
    time.dateTime = video.date || "";
    return time;
  }

  function makeCard(video) {
    const c = copy();
    const item = el("li", "video-item");
    const card = el("button", "video-card");
    card.type = "button";
    card.dataset.videoId = video.id;
    card.dataset.orientation = video.orientation;
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-controls", "video-dialog");

    const poster = el("span", "video-poster");
    const posterUrl = resolvePoster(video.poster);
    const fallback = () => poster.append(el("span", "video-poster-fallback", "AI Cargo Loss Ledger"));
    if (posterUrl) {
      const img = el("img");
      img.src = posterUrl;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => { img.remove(); fallback(); }, { once: true });
      poster.append(img);
    } else {
      fallback();
    }
    const play = el("span", "video-play");
    play.setAttribute("aria-hidden", "true");
    play.append(playIcon());
    poster.append(play);
    if (video.duration) {
      const duration = el("span", "video-duration");
      duration.append(el("span", "sr-only", c.duration + " "), document.createTextNode(String(video.duration)));
      poster.append(duration);
    }

    const body = el("span", "video-card-body");
    const meta = el("span", "video-meta");
    meta.append(el("span", "tag video-category", c[video.category]), dateNode(video));
    const title = el("span", "video-card-title", text(video, "title"));
    const summary = el("span", "video-summary", text(video, "summary"));
    const action = el("span", "video-action");
    action.setAttribute("aria-hidden", "true");
    action.append(el("span", "", c.play), el("span", "video-action-arrow", "→"));
    body.append(meta, title, summary, action);
    card.append(poster, body);
    card.addEventListener("click", () => openVideo(video, card));
    item.append(card);
    return item;
  }

  function updateDialogText() {
    if (!active) return;
    const c = copy();
    $("video-dialog-title").textContent = text(active, "title");
    $("video-dialog-summary").textContent = text(active, "summary");
    $("video-dialog-meta").replaceChildren(el("span", "tag video-category", c[active.category]), dateNode(active));
    const refs = Array.isArray(active.references) ? active.references.filter((ref) => ref && httpsUrl(ref.url) && typeof ref.label === "string" && ref.label.trim()) : [];
    const referenceBox = $("video-dialog-references");
    referenceBox.replaceChildren();
    referenceBox.hidden = refs.length === 0;
    if (refs.length) {
      const list = el("ul");
      for (const ref of refs) {
        const li = el("li");
        const a = el("a", "", ref.label);
        a.href = httpsUrl(ref.url).href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.append(a);
        list.append(li);
      }
      referenceBox.append(el("p", "video-references-title", c.references), list);
    }
    const close = $("video-dialog-close");
    close.setAttribute("aria-label", c.close);
    close.title = c.close;
    $("video-dialog-error").textContent = c.playbackError;
    const player = $("video-stage").firstElementChild;
    if (player) player.setAttribute(player.tagName === "IFRAME" ? "title" : "aria-label", text(active, "title"));
  }

  function render() {
    const c = copy();
    $("h-videos").textContent = c.title;
    $("video-intro").textContent = c.intro;
    const filters = $("video-filters");
    filters.setAttribute("aria-label", c.filter);
    for (const button of filters.querySelectorAll("button")) {
      const key = button.dataset.videoFilter;
      button.textContent = c[key];
      const selected = key === filter;
      button.classList.toggle("is-on", selected);
      button.setAttribute("aria-pressed", String(selected));
    }

    const matching = filter === "all" ? videos : videos.filter((video) => video.category === filter);
    const shown = matching.slice(0, visible);
    const grid = $("video-grid");
    const focusedId = grid.contains(document.activeElement) ? document.activeElement.dataset.videoId : null;
    grid.replaceChildren(...shown.map(makeCard));
    grid.hidden = shown.length === 0;
    grid.classList.toggle("is-single", shown.length === 1);
    if (focusedId) {
      const replacement = [...grid.querySelectorAll(".video-card")].find((card) => card.dataset.videoId === focusedId);
      if (replacement) replacement.focus({ preventScroll: true });
    }

    const message = $("video-status");
    let content = "";
    if (status === "loading") content = c.loading;
    else if (status === "error") content = c.error;
    else if (!videos.length) content = c.empty;
    else if (!matching.length) content = c.emptyCategory;
    message.textContent = content;
    message.hidden = !content;
    $("video-retry").textContent = c.retry;
    $("video-retry").hidden = status !== "error";
    $("video-count").textContent = status === "ready" && videos.length ? c.count(matching.length) : "";
    const more = $("video-more");
    more.textContent = c.more;
    more.hidden = matching.length <= visible;
    section.setAttribute("aria-busy", String(status === "loading"));
    updateDialogText();
  }

  function stopPlayback() {
    const stage = $("video-stage");
    for (const player of stage.querySelectorAll("video")) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
    for (const frame of stage.querySelectorAll("iframe")) frame.src = "about:blank";
    stage.replaceChildren();
    active = null;
    if (savedOverflow) {
      document.documentElement.style.overflow = savedOverflow.html;
      document.body.style.overflow = savedOverflow.body;
      savedOverflow = null;
    }
  }

  function finishClose() {
    if (!active && !savedOverflow && !opener) return;
    stopPlayback();
    const previous = opener;
    opener = null;
    if (previous) {
      const current = previous.isConnected ? previous :
        [...$("video-grid").querySelectorAll(".video-card")].find((card) => card.dataset.videoId === previous.dataset.videoId);
      (current || $("h-videos")).focus({ preventScroll: true });
    }
  }

  function closeVideo() {
    if (dialog.open) dialog.close();
    finishClose();
  }

  function openVideo(video, card) {
    if (dialog.open) return;
    const source = resolveSource(video.source);
    if (!source) return;
    active = video;
    opener = card;
    dialog.dataset.orientation = video.orientation;
    $("video-dialog-error").hidden = true;
    const stage = $("video-stage");
    let player;
    if (source.type === "mp4") {
      player = el("video");
      player.controls = true;
      player.autoplay = false;
      player.playsInline = true;
      player.setAttribute("playsinline", "");
      player.setAttribute("webkit-playsinline", "");
      player.preload = "metadata";
      const poster = resolvePoster(video.poster);
      if (poster) player.poster = poster;
      player.addEventListener("error", () => {
        if (active === video && player.isConnected) $("video-dialog-error").hidden = false;
      });
    } else {
      player = el("iframe");
      player.loading = "lazy";
      player.setAttribute("allow", "encrypted-media; fullscreen; picture-in-picture");
      player.setAttribute("allowfullscreen", "");
      player.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    }
    player.src = source.url;
    stage.replaceChildren(player);
    updateDialogText();
    savedOverflow = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    };
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    dialog.scrollTop = 0;
    $("video-dialog-close").focus({ preventScroll: true });
  }

  async function load() {
    status = "loading";
    render();
    try {
      const response = await fetch("data/videos.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Video data unavailable");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid video data");
      const seen = new Set();
      videos = data.filter((video) => {
        if (!video || typeof video.id !== "string" || seen.has(video.id)) return false;
        if (!CATEGORIES.includes(video.category) || !resolveSource(video.source)) return false;
        seen.add(video.id);
        return true;
      }).map((video, index) => ({ video, index }))
        .sort((a, b) => String(b.video.date || "").localeCompare(String(a.video.date || "")) || a.index - b.index)
        .map(({ video }) => video);
      status = "ready";
    } catch {
      videos = [];
      status = "error";
    }
    render();
    if (location.hash === "#sec-videos" && !section.hidden && !dialog.open) {
      section.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  $("video-filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-video-filter]");
    if (!button) return;
    filter = button.dataset.videoFilter;
    visible = pageSize();
    render();
    $("video-grid").scrollLeft = 0;
  });
  $("video-more").addEventListener("click", () => {
    const firstNew = visible;
    visible += pageSize();
    render();
    const next = $("video-grid").querySelectorAll(".video-card")[firstNew];
    if (next) next.focus({ preventScroll: true });
  });
  $("video-retry").addEventListener("click", load);
  $("video-dialog-close").addEventListener("click", closeVideo);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeVideo();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeVideo();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...dialog.querySelectorAll("button, video[controls], iframe, a[href], [tabindex]:not([tabindex='-1'])")]
      .filter((node) => !node.disabled && node.getClientRects().length);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener("pointerdown", (event) => { pointerOnBackdrop = event.target === dialog; });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && pointerOnBackdrop) closeVideo();
    pointerOnBackdrop = false;
  });
  dialog.addEventListener("close", () => { if (!dialog.open) finishClose(); });
  window.addEventListener("pagehide", () => { if (dialog.open) closeVideo(); });
  window.addEventListener("beforeprint", () => { if (dialog.open) closeVideo(); });

  mobileVideos.addEventListener("change", () => {
    visible = pageSize();
    render();
  });

  let currentLanguage = language();
  new MutationObserver(() => {
    if (currentLanguage !== language()) {
      currentLanguage = language();
      render();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  function syncVisibility() {
    section.hidden = main.hidden;
  }
  new MutationObserver(syncVisibility).observe(main, { attributes: true, attributeFilter: ["hidden"] });
  syncVisibility();
  load();
})();
