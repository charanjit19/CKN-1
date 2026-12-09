(() => {
  "use strict";

  const DATA = window.ROBOFIESTA_DATA;
  const LOCAL_DB_KEY = "robofiesta_local_registrations_v1";
  const SHORTLIST_KEY = "robofiesta_shortlist_v1";
  const THEME_KEY = "robofiesta_theme_v1";

  const state = {
    route: "home", // home | events | event-detail | schedule | register | sponsors | organizer
    activeEventId: null,
    category: "all",
    search: "",
    sort: "featured",
    mode: "competitions", // competitions | pro
    activeDay: "day1",
    shortlist: new Set(JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]")),
    selectedForReg: new Set(["robowars-15kg"]),
    serverOnline: false,
    slotCounts: {}, // { eventId: registeredTeamsCount }
    organizerAuth: { loggedIn: false, username: "", passkey: "" },
    organizerRecords: [],
    lastConfirmation: null,
    rayGreeted: false
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveAssetUrl(path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    const clean = path.replace(/^\/+/, "");
    return window.location.protocol === "file:" ? clean : `/${clean}`;
  }

  function makeFallbackSvg(label = "ROBOFIESTA") {
    const safe = String(label || "ROBOFIESTA").slice(0, 22).replace(/[<>&"']/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b1026"/><stop offset="55%" stop-color="#1e293b"/><stop offset="100%" stop-color="#3b0d38"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="200" cy="210" r="88" fill="none" stroke="#22d3ee" stroke-width="3" stroke-opacity="0.6"/><rect x="132" y="146" width="136" height="106" rx="18" fill="#0f172a" stroke="#22d3ee" stroke-width="4"/><circle cx="174" cy="196" r="14" fill="#ff2e63"/><circle cx="226" cy="196" r="14" fill="#22d3ee"/><path d="M200 116v30M152 280h96" stroke="#ff2e63" stroke-width="5" stroke-linecap="round"/><text x="200" y="345" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="700">${safe}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  let imageErrorListenerBound = false;
  function applyImageResilience(root = document) {
    if (!imageErrorListenerBound) {
      imageErrorListenerBound = true;
      document.addEventListener("error", (e) => {
        const img = e.target;
        if (!img || img.tagName !== "IMG" || img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        console.warn("[RoboFiesta] Image failed to load:", img.src, "— using original vector fallback. Ensure the assets/ folder is deployed alongside index.html.");
        img.src = makeFallbackSvg(img.alt || "ROBOFIESTA");
      }, true);
    }
    root.querySelectorAll("img").forEach((img) => {
      const rawSrc = img.getAttribute("src");
      if (rawSrc && !rawSrc.startsWith("data:") && !rawSrc.startsWith("http")) {
        const resolved = resolveAssetUrl(rawSrc);
        if (img.getAttribute("src") !== resolved) {
          img.setAttribute("src", resolved);
        }
      }
      if (img.complete && img.naturalWidth === 0 && !img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = "1";
        img.src = makeFallbackSvg(img.alt || "ROBOFIESTA");
      }
    });
  }

  function getEventById(id) {
    return DATA.events.find((e) => e.id === id) || null;
  }

  function parsePrizeNumber(prizeStr) {
    const digits = String(prizeStr || "").replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  function parseDayOrder(dayStr) {
    if (dayStr.includes("Day 1")) return 1;
    if (dayStr.includes("Day 2")) return 2;
    if (dayStr.includes("Day 3")) return 3;
    return 9;
  }

  // ==========================================================================
  // LIVE SLOT AVAILABILITY CALCULATIONS
  // ==========================================================================
  function getSlotInfo(ev) {
    const total = Number(ev.maxSlots || 30);
    const used = Number(state.slotCounts[ev.id] || 0);
    const remaining = Math.max(0, total - used);
    const pct = Math.min(100, Math.round((used / total) * 100));
    return { total, used, remaining, pct };
  }

  async function refreshSlotStats() {
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      if (!res.ok) throw new Error("Stats offline");
      const data = await res.json();
      state.slotCounts = data.byEvent || {};
    } catch {
      const local = getLocalRegistrations();
      const counts = {};
      local.forEach((r) => {
        if (r.status === "Cancelled") return;
        (r.events || []).forEach((id) => {
          counts[id] = (counts[id] || 0) + 1;
        });
      });
      state.slotCounts = counts;
    }

    renderHomeSpotlightPreview();
    renderEventsPageGrid();
    renderRegistrationChecklist();
    if (state.route === "event-detail" && state.activeEventId) {
      renderEventDetailPage(state.activeEventId);
    }
  }

  // ==========================================================================
  // MULTI-PAGE HASH ROUTING
  // ==========================================================================
  function navigateTo(route, eventId = null, updateHash = true) {
    closeAllMenus();

    const validRoutes = ["home", "events", "event-detail", "schedule", "register", "sponsors", "organizer"];
    if (!validRoutes.includes(route)) route = "home";

    if (route === "event-detail") {
      const ev = getEventById(eventId);
      if (!ev) {
        route = "events";
      } else {
        state.activeEventId = ev.id;
      }
    }

    state.route = route;

    $$(".app-page").forEach((pageEl) => {
      pageEl.hidden = pageEl.dataset.page !== route;
    });

    $$(".nav-route-link").forEach((a) => {
      const target = a.dataset.route;
      const isAct = target === route || (route === "event-detail" && target === "events");
      a.classList.toggle("active", isAct);
    });

    if (updateHash) {
      const nextHash = route === "event-detail" && state.activeEventId
        ? `#event/${state.activeEventId}`
        : `#${route}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, "", nextHash);
      }
    }

    if (route === "events") {
      renderFilterPills();
      renderEventsPageGrid();
    } else if (route === "event-detail" && state.activeEventId) {
      renderEventDetailPage(state.activeEventId);
    } else if (route === "schedule") {
      renderSchedule(state.activeDay);
    } else if (route === "register") {
      renderRegistrationChecklist();
    } else if (route === "organizer") {
      renderOrganizerViewState();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleHashChange() {
    const raw = (window.location.hash || "#home").replace(/^#/, "");
    if (raw.startsWith("event/")) {
      const id = raw.slice("event/".length);
      navigateTo("event-detail", id, false);
      return;
    }
    const route = raw || "home";
    navigateTo(route, null, false);
  }

  // ==========================================================================
  // THEME & COUNTDOWN
  // ==========================================================================
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    const btn = $("#theme-toggle");
    const label = $("#theme-label");
    if (btn) btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    if (label) label.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") applyTheme(saved);
    else applyTheme("light");

    $("#theme-toggle")?.addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(curr === "dark" ? "light" : "dark");
    });
  }

  function updateCountdown() {
    const target = new Date(DATA.fest.openingIso).getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, "0");

    if ($("#cd-days")) $("#cd-days").textContent = pad(days);
    if ($("#cd-hours")) $("#cd-hours").textContent = pad(hours);
    if ($("#cd-mins")) $("#cd-mins").textContent = pad(mins);
    if ($("#cd-secs")) $("#cd-secs").textContent = pad(secs);
    if ($("#utility-countdown")) {
      $("#utility-countdown").textContent = diff > 0
        ? `Opening in ${days}d ${pad(hours)}h ${pad(mins)}m`
        : "Fest Live Now!";
    }
  }

  // ==========================================================================
  // RENDER: HOME PAGE SECTIONS & EVENT CARDS WITH LIVE SLOTS
  // ==========================================================================
  function buildEventCardHtml(ev) {
    const isSaved = state.shortlist.has(ev.id);
    const slots = getSlotInfo(ev);
    const slotClass = slots.remaining === 0 ? "full" : slots.remaining <= 5 ? "low" : "";
    const slotText = slots.remaining === 0 ? "Full" : `${slots.remaining} slots left`;

    return `
      <article class="spotlight-card" data-event-id="${escHtml(ev.id)}">
        <div class="spotlight-media">
          <img src="${escHtml(resolveAssetUrl(ev.image))}" alt="${escHtml(ev.title)}" />
          <span class="spotlight-cat-chip">${escHtml(ev.category)}</span>
          <button type="button"
                  class="card-shortlist-btn ${isSaved ? "saved" : ""}"
                  data-shortlist="${escHtml(ev.id)}"
                  aria-label="${isSaved ? "Remove from shortlist" : "Save to shortlist"}: ${escHtml(ev.title)}"
                  aria-pressed="${isSaved}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <span class="card-slots-chip ${slotClass}">${escHtml(slotText)}</span>
          <div class="spotlight-scrim" role="button" tabindex="0" data-open-event="${escHtml(ev.id)}" aria-label="View details and slots for ${escHtml(ev.title)}">
            <span class="spotlight-brand-mark">${escHtml(ev.brandMark)}</span>
          </div>
        </div>
        <div class="spotlight-meta" role="button" tabindex="0" data-open-event="${escHtml(ev.id)}">
          <p class="spotlight-prize">${escHtml(ev.prizeHeadline)}</p>
          <p class="spotlight-name">${escHtml(ev.title)} &bull; ${escHtml(ev.teamLabel)}</p>
        </div>
      </article>
    `;
  }

  function wireCardClicks(container) {
    if (!container) return;
    container.querySelectorAll("[data-open-event]").forEach((el) => {
      el.addEventListener("click", () => navigateTo("event-detail", el.dataset.openEvent));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigateTo("event-detail", el.dataset.openEvent);
        }
      });
    });
    container.querySelectorAll("[data-shortlist]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleShortlist(btn.dataset.shortlist);
      });
    });
  }

  function renderTrackStrip() {
    const container = $("#track-strip");
    if (!container) return;
    container.innerHTML = DATA.tracks.map((tr) => `
      <button type="button" class="track-card ${state.category === tr.id ? "active" : ""}" data-track="${escHtml(tr.id)}">
        <img class="track-card-img" src="${escHtml(resolveAssetUrl(tr.image))}" alt="${escHtml(tr.label)}" />
        <span class="track-card-ribbon" style="--ribbon-color:${escHtml(tr.color)}">${escHtml(tr.label)}</span>
      </button>
    `).join("");

    container.querySelectorAll(".track-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.track;
        state.mode = "competitions";
        navigateTo("events");
      });
    });
  }

  function renderHomeSpotlightPreview() {
    const grid = $("#home-spotlight-preview");
    if (!grid) return;
    const comps = DATA.events.filter((e) => e.kind === "competition").slice(0, 5);
    grid.innerHTML = comps.map(buildEventCardHtml).join("");
    wireCardClicks(grid);
  }

  function renderWorkshops() {
    const row = $("#workshops-row");
    if (!row) return;
    const workshops = DATA.events.filter((e) => e.kind === "workshop");
    row.innerHTML = workshops.map((ws) => {
      const slots = getSlotInfo(ws);
      return `
        <button type="button" class="scrapbook-card" data-open-event="${escHtml(ws.id)}">
          <div class="scrapbook-board">
            <div class="scrapbook-top">
              <div class="polaroid-pin"><img src="${escHtml(resolveAssetUrl(ws.image))}" alt="" /></div>
              <h3 class="scrapbook-serif-title">${escHtml(ws.title)}</h3>
            </div>
            <img class="scrapbook-cutout" src="${escHtml(resolveAssetUrl(ws.image))}" alt="${escHtml(ws.title)}" />
          </div>
          <p class="scrapbook-offer">${escHtml(ws.prizeHeadline)} &bull; ${slots.remaining} seats left</p>
          <p class="scrapbook-sub">${escHtml(ws.shortTag)} &bull; ${escHtml(ws.day)}</p>
        </button>
      `;
    }).join("");
    row.querySelectorAll("[data-open-event]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("event-detail", btn.dataset.openEvent));
    });
  }

  function renderHighlights() {
    const row = $("#highlights-row");
    if (!row) return;
    row.innerHTML = DATA.highlights.map((hl) => `
      <button type="button" class="highlight-card" data-open-event="${escHtml(hl.eventId)}">
        <img src="${escHtml(resolveAssetUrl(hl.image))}" alt="${escHtml(hl.titleLine1)} ${escHtml(hl.titleLine2)}" />
        <div class="highlight-overlay">
          <h3 class="highlight-title">
            ${escHtml(hl.titleLine1)}<br/>
            <span class="highlight-underline" style="--hl-color:${escHtml(hl.underlineColor)}">${escHtml(hl.titleLine2)}</span>
          </h3>
          <p class="highlight-tagline">${escHtml(hl.tagline)}</p>
        </div>
      </button>
    `).join("");
    row.querySelectorAll("[data-open-event]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("event-detail", btn.dataset.openEvent));
    });
  }

  function renderProArena() {
    const grid = $("#pro-subcards-grid");
    if (!grid) return;
    const pros = DATA.events.filter((e) => e.proArena).slice(0, 4);
    grid.innerHTML = pros.map((ev) => `
      <button type="button" class="pro-subcard" data-open-event="${escHtml(ev.id)}">
        <div class="pro-subcard-media">
          <img src="${escHtml(resolveAssetUrl(ev.image))}" alt="${escHtml(ev.title)}" />
        </div>
        <span class="pro-subcard-title">${escHtml(ev.title)}</span>
      </button>
    `).join("");
    grid.querySelectorAll("[data-open-event]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("event-detail", btn.dataset.openEvent));
    });
  }

  function renderExploreCircles() {
    const row = $("#explore-circles-row");
    if (!row) return;
    const items = [
      { label: "All Events", route: "events", image: "assets/event-robowars.jpg" },
      { label: "Schedule", route: "schedule", image: "assets/event-linefollower.jpg" },
      { label: "Register", route: "register", image: "assets/event-arm.jpg" },
      { label: "Workshops", category: "Workshops", image: "assets/kit-arduino.jpg" },
      { label: "Sponsors", route: "sponsors", image: "assets/event-rover.jpg" },
      { label: "FAQ & Help", route: "sponsors", image: "assets/event-aivision.jpg" },
      { label: "Organizer", route: "organizer", image: "assets/event-drone.jpg" }
    ];
    row.innerHTML = items.map((item) => `
      <button type="button"
              class="explore-circle-item"
              data-route="${escHtml(item.route || "events")}"
              data-cat="${escHtml(item.category || "")}">
        <img src="${escHtml(resolveAssetUrl(item.image))}" alt="" />
        <span>${escHtml(item.label)}</span>
      </button>
    `).join("");
    row.querySelectorAll(".explore-circle-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.cat) state.category = btn.dataset.cat;
        navigateTo(btn.dataset.route || "events");
      });
    });
  }

  // ==========================================================================
  // PAGE 2: EVENTS PAGE FILTERING & RENDERING
  // ==========================================================================
  function renderFilterPills() {
    const container = $("#category-filter-pills");
    if (!container) return;
    const cats = ["all", "Combat", "Autonomous", "Aerial", "AI & Software", "Sports", "CAD & Arm", "Workshops"];
    container.innerHTML = cats.map((cat) => `
      <button type="button" class="filter-pill ${state.category === cat ? "active" : ""}" data-cat="${escHtml(cat)}">
        ${cat === "all" ? "All Events" : escHtml(cat)}
      </button>
    `).join("");

    container.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        renderFilterPills();
        renderEventsPageGrid();
      });
    });
  }

  function getFilteredEvents() {
    let list = DATA.events.filter((ev) => {
      if (state.mode === "pro" && !ev.proArena) return false;
      if (state.category !== "all" && ev.category !== state.category) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        const hay = `${ev.title} ${ev.category} ${ev.shortTag} ${ev.summary} ${ev.prizeHeadline} ${ev.day}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === "slots-desc") {
      list = [...list].sort((a, b) => getSlotInfo(b).remaining - getSlotInfo(a).remaining);
    } else if (state.sort === "prize-desc") {
      list = [...list].sort((a, b) => parsePrizeNumber(b.prizeHeadline) - parsePrizeNumber(a.prizeHeadline));
    } else if (state.sort === "team-asc") {
      list = [...list].sort((a, b) => a.teamMin - b.teamMin);
    } else if (state.sort === "day-asc") {
      list = [...list].sort((a, b) => parseDayOrder(a.day) - parseDayOrder(b.day));
    }
    return list;
  }

  function renderEventsPageGrid() {
    const grid = $("#events-page-grid");
    const emptyState = $("#events-empty-state");
    const filterBar = $("#active-filter-bar");
    const statusText = $("#filter-status-text");
    if (!grid) return;

    const list = getFilteredEvents();
    const isFiltered = state.category !== "all" || state.search !== "" || state.mode === "pro";

    if (filterBar && statusText) {
      filterBar.hidden = !isFiltered;
      if (isFiltered) {
        const parts = [];
        if (state.mode === "pro") parts.push("Pro Arena Flagships");
        if (state.category !== "all") parts.push(`Track: ${state.category}`);
        if (state.search) parts.push(`Search: "${state.search}"`);
        statusText.textContent = `Showing ${list.length} event(s) (${parts.join(" • ")})`;
      }
    }

    if (list.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }
    if (emptyState) emptyState.hidden = true;

    grid.innerHTML = list.map(buildEventCardHtml).join("");
    wireCardClicks(grid);
  }

  // ==========================================================================
  // PAGE 3: EVENT DETAIL PAGE (All Info + Live Available Slots + Register)
  // ==========================================================================
  function renderEventDetailPage(eventId) {
    const ev = getEventById(eventId);
    if (!ev) return;

    const slots = getSlotInfo(ev);
    $("#detail-breadcrumb-name").textContent = ev.title;
    $("#detail-img").src = resolveAssetUrl(ev.image);
    $("#detail-img").alt = ev.title;
    $("#detail-category").textContent = ev.category;
    $("#detail-brand").textContent = ev.brandMark;
    $("#detail-title").textContent = ev.title;
    $("#detail-summary").textContent = ev.summary;
    $("#detail-prize").textContent = ev.prizeHeadline;
    $("#detail-team").textContent = ev.teamLabel;
    $("#detail-day").textContent = ev.day;
    $("#detail-venue").textContent = ev.venue;
    $("#detail-fee").textContent = ev.entryFee;
    $("#detail-track").textContent = ev.category;

    $("#detail-prize-list").innerHTML = ev.prizeBreakdown.map((p) => `<li>${escHtml(p)}</li>`).join("");
    $("#detail-rules-list").innerHTML = ev.rules.map((r) => `<li>${escHtml(r)}</li>`).join("");
    $("#detail-contact-info").textContent = `${ev.contactName} • ${ev.contactPhone} • ${ev.contactEmail}`;

    // Live slots panel
    $("#detail-slots-remaining").textContent = String(slots.remaining);
    $("#detail-slots-total").textContent = String(slots.total);
    $("#detail-slots-bar").style.width = `${slots.pct}%`;
    $("#detail-slots-registered").textContent = `${slots.used} team(s) registered • ${slots.remaining} slot(s) remaining`;
    const badge = $("#detail-slots-badge");
    badge.textContent = slots.remaining === 0 ? "Event Full" : slots.remaining <= 5 ? "Filling Fast" : "Open";
    badge.classList.toggle("full", slots.remaining === 0);

    const regBtn = $("#detail-register-btn");
    if (regBtn) {
      if (slots.remaining === 0) {
        regBtn.disabled = true;
        regBtn.textContent = "Registration Full (0 slots left)";
      } else {
        regBtn.disabled = false;
        regBtn.textContent = `Register for This Event (${slots.remaining} slots left) \u2192`;
      }
    }

    const slBtn = $("#detail-shortlist-btn");
    if (slBtn) {
      slBtn.textContent = state.shortlist.has(ev.id) ? "Saved in Shortlist" : "Save to Shortlist";
    }
  }

  // ==========================================================================
  // PAGE 4 & 6: SCHEDULE, SPONSORS, FAQ
  // ==========================================================================
  function renderSchedule(dayKey) {
    state.activeDay = dayKey;
    const dayObj = DATA.schedule[dayKey];
    const timeline = $("#schedule-timeline");
    const sub = $("#schedule-day-subtitle");
    if (!dayObj || !timeline) return;

    if (sub) sub.textContent = dayObj.subtitle;
    $$(".day-tab").forEach((tab) => {
      const isAct = tab.dataset.day === dayKey;
      tab.classList.toggle("active", isAct);
      tab.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    timeline.innerHTML = dayObj.items.map((item) => `
      <div class="schedule-item">
        <span class="sched-time">${escHtml(item.time)}</span>
        <div class="sched-main">
          <h3>${escHtml(item.title)}</h3>
          <p>${escHtml(item.venue)}</p>
        </div>
        <span class="sched-badge">${escHtml(item.round)}</span>
        ${item.eventId ? `<button type="button" class="sched-detail-btn" data-open-event="${escHtml(item.eventId)}">Details &amp; Slots</button>` : ""}
      </div>
    `).join("");

    timeline.querySelectorAll("[data-open-event]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo("event-detail", btn.dataset.openEvent));
    });
  }

  function renderSponsors() {
    const grid = $("#sponsors-grid");
    if (!grid) return;
    grid.innerHTML = DATA.sponsors.map((sp) => `
      <article class="sponsor-card">
        <div class="sponsor-monogram" style="background:${escHtml(sp.color)}" aria-hidden="true">${escHtml(sp.code)}</div>
        <div>
          <span class="sponsor-tier">${escHtml(sp.tier)}</span>
          <h3>${escHtml(sp.name)}</h3>
          <p>${escHtml(sp.role)}</p>
        </div>
      </article>
    `).join("");
  }

  function renderFaq() {
    const list = $("#faq-list");
    if (!list) return;
    list.innerHTML = DATA.faqs.map((item, idx) => `
      <div class="faq-item">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}" aria-controls="faq-panel-${idx}">
          <span>${escHtml(item.q)}</span>
          <span aria-hidden="true">${idx === 0 ? "−" : "+"}</span>
        </button>
        <div class="faq-panel" id="faq-panel-${idx}" ${idx === 0 ? "" : "hidden"}>
          <p>${escHtml(item.a)}</p>
        </div>
      </div>
    `).join("");

    list.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const panel = document.getElementById(btn.getAttribute("aria-controls"));
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        btn.querySelector("span:last-child").textContent = expanded ? "+" : "−";
        if (panel) panel.hidden = expanded;
      });
    });
  }

  // ==========================================================================
  // SHORTLIST & REGISTRATION FORM
  // ==========================================================================
  function toggleShortlist(eventId) {
    if (state.shortlist.has(eventId)) state.shortlist.delete(eventId);
    else state.shortlist.add(eventId);
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify([...state.shortlist]));
    updateBadges();
    renderHomeSpotlightPreview();
    renderEventsPageGrid();
    if (state.route === "event-detail" && state.activeEventId === eventId) {
      renderEventDetailPage(eventId);
    }
  }

  function updateBadges() {
    if ($("#shortlist-count")) $("#shortlist-count").textContent = String(state.shortlist.size);
    const selCount = state.selectedForReg.size;
    if ($("#selected-events-count")) $("#selected-events-count").textContent = String(selCount);
    if ($("#form-selected-count")) $("#form-selected-count").textContent = String(selCount);
  }

  function renderRegistrationChecklist() {
    const container = $("#form-events-checklist");
    if (!container) return;

    container.innerHTML = DATA.events.map((ev) => {
      const slots = getSlotInfo(ev);
      const checked = state.selectedForReg.has(ev.id) && slots.remaining > 0;
      if (slots.remaining === 0) state.selectedForReg.delete(ev.id);
      return `
        <label class="check-option">
          <input type="checkbox" value="${escHtml(ev.id)}" ${checked ? "checked" : ""} ${slots.remaining === 0 ? "disabled" : ""} />
          <span>
            <strong>${escHtml(ev.title)}</strong>
            <small>${escHtml(ev.teamLabel)} &bull; ${slots.remaining} slots left</small>
          </span>
        </label>
      `;
    }).join("");

    container.querySelectorAll("input[type='checkbox']").forEach((cb) => {
      cb.addEventListener("change", () => {
        if (cb.checked) state.selectedForReg.add(cb.value);
        else state.selectedForReg.delete(cb.value);
        syncSelectedEventsUI();
      });
    });

    syncSelectedEventsUI();
  }

  function syncSelectedEventsUI() {
    updateBadges();
    const chipsWrap = $("#selected-events-chips");
    const ruleHint = $("#team-rule-hint");
    const sizeInput = $("#reg-teamsize");
    const selected = [...state.selectedForReg].map(getEventById).filter(Boolean);

    if (chipsWrap) {
      chipsWrap.innerHTML = selected.length === 0
        ? `<span class="muted-hint">Select at least 1 event from the checkboxes &rarr;</span>`
        : selected.map((ev) => `<span class="sel-chip">${escHtml(ev.title)}</span>`).join("");
    }

    if (selected.length > 0 && ruleHint && sizeInput) {
      const minAllowed = Math.max(...selected.map((e) => e.teamMin));
      const maxAllowed = Math.min(...selected.map((e) => e.teamMax));
      if (minAllowed > maxAllowed) {
        ruleHint.textContent = `Note: Selected events have differing team limits (min ${minAllowed}, max ${maxAllowed}).`;
      } else {
        ruleHint.textContent = `Allowed team size for selected event(s): ${minAllowed} to ${maxAllowed} member(s).`;
        sizeInput.min = String(minAllowed);
        sizeInput.max = String(maxAllowed);
        if (Number(sizeInput.value) < minAllowed) sizeInput.value = String(minAllowed);
        if (Number(sizeInput.value) > maxAllowed) sizeInput.value = String(maxAllowed);
      }
    }
    toggleTeammatesInput();
  }

  function toggleTeammatesInput() {
    const sizeVal = Number($("#reg-teamsize")?.value || 1);
    const wrap = $("#teammates-container");
    const teamReqMark = $("#teamname-req-mark");
    if (wrap) wrap.hidden = sizeVal <= 1;
    if (teamReqMark) teamReqMark.style.display = sizeVal > 1 ? "inline" : "none";
  }

  function getLocalRegistrations() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_DB_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveLocalRegistration(record) {
    const rows = getLocalRegistrations();
    rows.push(record);
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(rows));
  }

  async function checkDatabaseStatus() {
    const dot = $("#db-dot");
    const title = $("#db-status-title");
    const desc = $("#db-status-desc");
    const orgPill = $("#org-db-mode-pill");
    try {
      const resp = await fetch("/api/health", { cache: "no-store" });
      if (!resp.ok) throw new Error("API unavailable");
      const info = await resp.json();
      state.serverOnline = true;
      if (dot) dot.classList.add("online");
      if (title) title.textContent = `Connected to Live Database (${info.count} saved)`;
      if (desc) desc.textContent = `Persisted on disk at ${info.database}. Live slot counts synced.`;
      if (orgPill) orgPill.textContent = "Live Server DB (db/registrations.json)";
    } catch {
      state.serverOnline = false;
      const localCount = getLocalRegistrations().length;
      if (dot) dot.classList.remove("online");
      if (title) title.textContent = `Browser Storage Mode (${localCount} saved locally)`;
      if (desc) desc.textContent = `Run start.bat (or server.ps1) to persist to db/registrations.json.`;
      if (orgPill) orgPill.textContent = "Browser LocalStorage Fallback";
    }
    await refreshSlotStats();
  }

  function clearFieldErrors() {
    $$(".field-error").forEach((el) => { el.textContent = ""; });
    $$("#registration-form input").forEach((inp) => inp.classList.remove("invalid"));
    const banner = $("#form-error-summary");
    if (banner) {
      banner.hidden = true;
      banner.textContent = "";
    }
  }

  function setFieldError(inputId, errId, msg) {
    document.getElementById(inputId)?.classList.add("invalid");
    const err = document.getElementById(errId);
    if (err) err.textContent = msg;
  }

  async function handleRegistrationSubmit(e) {
    e.preventDefault();
    clearFieldErrors();

    const fullName = $("#reg-fullname").value.trim();
    const email = $("#reg-email").value.trim();
    const phoneDigits = $("#reg-phone").value.replace(/\D/g, "");
    const college = $("#reg-college").value.trim();
    const city = $("#reg-city").value.trim();
    const teamName = $("#reg-teamname").value.trim();
    const teamSize = parseInt($("#reg-teamsize").value || "1", 10);
    const hardwareNote = $("#reg-hardware").value.trim();
    const teammatesRaw = $("#reg-teammates").value.trim();
    const agree = $("#reg-agree").checked;
    const events = [...state.selectedForReg];

    const errors = [];
    if (fullName.length < 2) { setFieldError("reg-fullname", "err-fullname", "Enter full name."); errors.push("Full name"); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setFieldError("reg-email", "err-email", "Enter a valid email."); errors.push("Email"); }
    if (phoneDigits.length < 10 || phoneDigits.length > 13) { setFieldError("reg-phone", "err-phone", "Enter a 10-digit mobile number."); errors.push("Phone"); }
    if (college.length < 2) { setFieldError("reg-college", "err-college", "Enter college or organization."); errors.push("College"); }
    if (events.length === 0) { $("#err-events").textContent = "Choose at least one event."; errors.push("Events"); }
    if (teamSize > 1 && teamName.length < 2) { setFieldError("reg-teamname", "err-teamname", "Team name required for teams."); errors.push("Team name"); }

    const selectedObjs = events.map(getEventById).filter(Boolean);
    if (selectedObjs.length > 0) {
      const minReq = Math.max(...selectedObjs.map((ev) => ev.teamMin));
      const maxReq = Math.min(...selectedObjs.map((ev) => ev.teamMax));
      if (teamSize < minReq || (maxReq >= minReq && teamSize > maxReq)) {
        setFieldError("reg-teamsize", "err-teamsize", `Team size must be ${minReq}–${maxReq} for selected events.`);
        errors.push("Team size");
      }
      const fullEv = selectedObjs.find((ev) => getSlotInfo(ev).remaining <= 0);
      if (fullEv) {
        $("#err-events").textContent = `${fullEv.title} currently has 0 slots left.`;
        errors.push("Slot availability");
      }
    }
    if (!agree) { $("#err-agree").textContent = "Accept safety & fest rules to continue."; errors.push("Rules"); }

    if (errors.length > 0) {
      const banner = $("#form-error-summary");
      banner.hidden = false;
      banner.textContent = `Please fix ${errors.length} field(s): ${errors.join(", ")}.`;
      return;
    }

    const teammates = teammatesRaw ? teammatesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const payload = { fullName, email, phone: phoneDigits, college, city, teamName: teamName || "Solo Entry", teamSize, teammates, events, hardwareNote };

    const submitBtn = $("#submit-reg-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving Registration...";

    let savedRecord = null;
    try {
      if (state.serverOnline) {
        const res = await fetch("/api/registrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          const banner = $("#form-error-summary");
          banner.hidden = false;
          banner.textContent = data.error || "Registration failed.";
          return;
        }
        savedRecord = data.registration;
      } else {
        throw new Error("Offline");
      }
    } catch {
      savedRecord = {
        ...payload,
        id: `RF26-${Math.floor(1000 + Math.random() * 9000)}`,
        status: "Confirmed (Local)",
        createdAt: new Date().toISOString()
      };
      saveLocalRegistration(savedRecord);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Complete Registration \u2192";
    }

    showRegistrationConfirmation(savedRecord);
    await checkDatabaseStatus();
  }

  function showRegistrationConfirmation(rec) {
    state.lastConfirmation = rec;
    $("#registration-form").hidden = true;
    $("#registration-confirmation").hidden = false;
    $("#confirm-reg-id").textContent = rec.id;
    const eventNames = (rec.events || []).map((id) => getEventById(id)?.title || id).join(", ");
    $("#confirm-details-body").innerHTML = `
      <p><strong>Lead:</strong> ${escHtml(rec.fullName)} (${escHtml(rec.email)})</p>
      <p><strong>College:</strong> ${escHtml(rec.college)}</p>
      <p><strong>Team:</strong> ${escHtml(rec.teamName)} (Size: ${escHtml(rec.teamSize)})</p>
      <p><strong>Events:</strong> ${escHtml(eventNames)}</p>
      <p><strong>Venue:</strong> ${escHtml(DATA.fest.venueName)} &bull; ${escHtml(DATA.fest.datesDisplay)}</p>
    `;
  }

  // ==========================================================================
  // PAGE 7: PRIVATE ORGANIZER DASHBOARD (Preset Demo Login)
  // ==========================================================================
  function renderOrganizerViewState() {
    $("#organizer-auth-card").hidden = state.organizerAuth.loggedIn;
    $("#organizer-dashboard").hidden = !state.organizerAuth.loggedIn;
    if (state.organizerAuth.loggedIn) {
      loadOrganizerData();
    }
  }

  async function handleOrganizerLogin(e) {
    e.preventDefault();
    const user = $("#org-username").value.trim();
    const pass = $("#org-passkey").value.trim();
    const errEl = $("#org-auth-error");
    errEl.textContent = "";

    if (state.serverOnline) {
      const res = await fetch("/api/organizer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, passkey: pass })
      });
      if (!res.ok) {
        errEl.textContent = "Invalid organizer username or passkey. Try demo: admin@robofiesta / robo2026.";
        return;
      }
    } else {
      const uOk = user.toLowerCase() === "admin@robofiesta" || user.toLowerCase() === "organizer";
      if (!uOk || pass !== "robo2026") {
        errEl.textContent = "Invalid demo login. Use admin@robofiesta / robo2026.";
        return;
      }
    }

    state.organizerAuth = { loggedIn: true, username: user, passkey: pass };
    renderOrganizerViewState();
  }

  async function loadOrganizerData() {
    if (state.serverOnline) {
      const res = await fetch("/api/registrations", {
        headers: { "X-Organizer-Key": state.organizerAuth.passkey },
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        state.organizerRecords = data.registrations || [];
      }
    } else {
      state.organizerRecords = getLocalRegistrations();
    }
    await refreshSlotStats();
    renderOrganizerDashboard();
  }

  function renderOrganizerDashboard() {
    const tbody = $("#org-table-body");
    const stats = $("#org-stats-strip");
    const slotsGrid = $("#org-slots-grid");
    const q = ($("#org-search")?.value || "").trim().toLowerCase();

    const rows = state.organizerRecords.filter((r) => {
      if (!q) return true;
      const hay = `${r.id} ${r.fullName} ${r.college} ${r.teamName} ${(r.events || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    const checkedIn = state.organizerRecords.filter((r) => r.status === "Checked In").length;
    stats.innerHTML = `
      <span class="org-stat-chip">Total Registrations: ${state.organizerRecords.length}</span>
      <span class="org-stat-chip">Checked In: ${checkedIn}</span>
      <span class="org-stat-chip">Showing: ${rows.length}</span>
    `;

    slotsGrid.innerHTML = DATA.events.slice(0, 8).map((ev) => {
      const s = getSlotInfo(ev);
      return `
        <div class="org-slot-mini">
          <strong>${escHtml(ev.title)}</strong>
          <span>${s.used} registered &bull; ${s.remaining} / ${s.total} left</span>
        </div>
      `;
    }).join("");

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7">No registration records matched.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((r) => {
      const evNames = (r.events || []).map((id) => getEventById(id)?.title || id).join(", ");
      return `
        <tr>
          <td><strong>${escHtml(r.id)}</strong></td>
          <td>${escHtml(r.fullName)}<br/><small>${escHtml(r.email)} &bull; ${escHtml(r.phone)}</small></td>
          <td>${escHtml(r.college)}</td>
          <td>${escHtml(r.teamName)} (${escHtml(r.teamSize)})</td>
          <td>${escHtml(evNames)}</td>
          <td><strong>${escHtml(r.status || "Confirmed")}</strong></td>
          <td>
            <button type="button" class="btn-outline" data-checkin-id="${escHtml(r.id)}">Check In</button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("[data-checkin-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.checkinId;
        if (state.serverOnline) {
          await fetch("/api/registrations", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              "X-Organizer-Key": state.organizerAuth.passkey
            },
            body: JSON.stringify({ id, status: "Checked In" })
          });
          await loadOrganizerData();
        } else {
          const all = getLocalRegistrations().map((x) => (x.id === id ? { ...x, status: "Checked In" } : x));
          localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(all));
          state.organizerRecords = all;
          renderOrganizerDashboard();
        }
      });
    });
  }

  // ==========================================================================
  // RAY AI CHATBOT (Appears on ALL Pages)
  // ==========================================================================
  function appendRayMessage(sender, text, actions = []) {
    const box = $("#ray-messages");
    if (!box) return;

    const msgDiv = document.createElement("div");
    msgDiv.className = `ray-msg ${sender}`;
    msgDiv.innerHTML = `<div>${escHtml(text).replace(/\n/g, "<br/>")}</div>`;

    if (actions.length > 0) {
      const actRow = document.createElement("div");
      actRow.className = "ray-msg-actions";
      actions.forEach((act) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ray-action-btn";
        b.textContent = act.label;
        b.addEventListener("click", () => {
          if (act.eventId) navigateTo("event-detail", act.eventId);
          else if (act.route) navigateTo(act.route);
        });
        actRow.appendChild(b);
      });
      msgDiv.appendChild(actRow);
    }

    box.appendChild(msgDiv);
    box.scrollTop = box.scrollHeight;
  }

  function generateRayReply(queryRaw) {
    const q = queryRaw.trim().toLowerCase();

    // Check specific event match
    const matchedEvent = DATA.events.find((ev) => {
      const titleTokens = ev.title.toLowerCase().split(/\s+/);
      return q.includes(ev.id.toLowerCase()) ||
        q.includes(ev.title.toLowerCase()) ||
        (q.includes("robowar") && ev.id === "robowars-15kg") ||
        (q.includes("drone") && ev.id === "drone-prix") ||
        (q.includes("line") && ev.id === "line-follower-pro") ||
        (q.includes("vision") && ev.id === "ai-vision-quest") ||
        (q.includes("soccer") && ev.id === "robosoccer-cup") ||
        (q.includes("sumo") && ev.id === "sumo-autonomous") ||
        (q.includes("rover") && ev.id === "mars-rover-trial") ||
        (q.includes("arm") && ev.id === "arm-kinematics") ||
        (q.includes("mouse") && ev.id === "maze-micromouse") ||
        (q.includes("hack") && ev.id === "robo-hackathon") ||
        (q.includes("ros2") && ev.id === "ws-ros2") ||
        titleTokens.some((t) => t.length > 4 && q.includes(t));
    });

    if (matchedEvent) {
      const slots = getSlotInfo(matchedEvent);
      return {
        text: `${matchedEvent.title} (${matchedEvent.category}): ${matchedEvent.prizeHeadline}, ${matchedEvent.teamLabel}, runs ${matchedEvent.day} at ${matchedEvent.venue}. Currently ${slots.remaining} of ${slots.total} slots are available! Top rule: ${matchedEvent.rules[0]}`,
        actions: [
          { label: `Open ${matchedEvent.title}`, eventId: matchedEvent.id },
          { label: "Go to Register", route: "register" }
        ]
      };
    }

    if (q.includes("slot") || q.includes("seat") || q.includes("avail") || q.includes("left") || q.includes("full")) {
      const top3 = DATA.events.slice(0, 4).map((e) => {
        const s = getSlotInfo(e);
        return `• ${e.title}: ${s.remaining}/${s.total} left`;
      }).join("\n");
      return {
        text: `Here are live available slots right now:\n${top3}\nTap Events to inspect every event's live slot meter.`,
        actions: [{ label: "Browse Events & Slots", route: "events" }]
      };
    }

    if (q.includes("beginner") || q.includes("workshop") || q.includes("lab") || q.includes("kit") || q.includes("start")) {
      return {
        text: "For beginners, check out 'Build Your 1st 2WD Bot' (take-home kit) or 'Velocity Line Follower' and 'Autonomous Sumo Dohyo'. You can view rules and reserve a seat in under a minute!",
        actions: [
          { label: "2WD Bot Workshop", eventId: "ws-bot-kit" },
          { label: "All Events", route: "events" }
        ]
      };
    }

    if (q.includes("schedule") || q.includes("day 1") || q.includes("day 2") || q.includes("day 3") || q.includes("when") || q.includes("date") || q.includes("time")) {
      return {
        text: `RoboFiesta '26 runs ${DATA.fest.datesDisplay} [TBC] at ${DATA.fest.venueName}. Day 1 hosts Line Follower, Sumo & Buildathon kickoff; Day 2 has RoboWars Prelims, Drone Prix & VisionBot; Day 3 has Terrain Rover & Grand Finals!`,
        actions: [{ label: "Open Schedule Page", route: "schedule" }]
      };
    }

    if (q.includes("register") || q.includes("sign up") || q.includes("join") || q.includes("fee")) {
      return {
        text: "Registration takes under 60 seconds! Pick your event(s), enter your team details (auto-validated against team size limits and live slots), and receive an instant RF26 Pass ID.",
        actions: [{ label: "Open Registration Form", route: "register" }]
      };
    }

    if (q.includes("organizer") || q.includes("admin") || q.includes("login") || q.includes("database")) {
      return {
        text: "Organizers can access saved registrations in the Private Organizer Dashboard via the 3-lines/3-dots menu. Demo login: admin@robofiesta / passkey robo2026.",
        actions: [{ label: "Organizer Dashboard", route: "organizer" }]
      };
    }

    if (q.includes("venue") || q.includes("where") || q.includes("contact") || q.includes("help") || q.includes("sponsor")) {
      return {
        text: `Venue: ${DATA.fest.venueName} [Placeholder]. Helpline: ${DATA.fest.helplinePhone} or ${DATA.fest.email}.`,
        actions: [{ label: "Sponsors & FAQ", route: "sponsors" }]
      };
    }

    return {
      text: "I'm Ray, your RoboFiesta '26 assistant! Ask me about any competition (RoboWars, Drone Prix, Line Follower, AI Vision), live available slots, Day 1–3 schedule, or registration.",
      actions: [
        { label: "View All Events", route: "events" },
        { label: "Register Now", route: "register" }
      ]
    };
  }

  function openRayChat() {
    const panel = $("#ray-panel");
    const launcher = $("#ray-launcher");
    if (!panel || !launcher) return;
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    if (!state.rayGreeted) {
      state.rayGreeted = true;
      appendRayMessage("bot", "Hi! I'm Ray, your RoboFiesta '26 AI guide. I stay right here across every page — ask me about event rules, live available slots, schedule, or registration!", [
        { label: "Explore Events", route: "events" }
      ]);
    }
    $("#ray-input")?.focus();
  }

  function closeRayChat() {
    const panel = $("#ray-panel");
    const launcher = $("#ray-launcher");
    if (panel) panel.hidden = true;
    if (launcher) launcher.setAttribute("aria-expanded", "false");
  }

  // ==========================================================================
  // MENUS (3-LINES DRAWER, 3-DOTS DROPDOWN, SHORTLIST MODAL)
  // ==========================================================================
  function closeAllMenus() {
    $("#drawer-backdrop").hidden = true;
    $("#mobile-drawer").classList.remove("open");
    $("#mobile-drawer").setAttribute("aria-hidden", "true");
    $("#mobile-menu-btn")?.setAttribute("aria-expanded", "false");

    const dots = $("#dots-dropdown");
    if (dots) dots.hidden = true;
    $("#three-dots-btn")?.setAttribute("aria-expanded", "false");

    $("#shortlist-modal-backdrop").hidden = true;
  }

  function openShortlistModal() {
    const wrap = $("#shortlist-items-container");
    const items = [...state.shortlist].map(getEventById).filter(Boolean);
    wrap.innerHTML = items.length === 0
      ? `<p class="muted-hint">No events saved yet. Tap the heart icon on any event card.</p>`
      : items.map((ev) => `
          <div class="shortlist-row">
            <div>
              <strong>${escHtml(ev.title)}</strong>
              <div class="muted-hint">${escHtml(ev.prizeHeadline)} &bull; ${getSlotInfo(ev).remaining} slots left</div>
            </div>
            <button type="button" class="btn-outline" data-remove-sl="${escHtml(ev.id)}">Remove</button>
          </div>
        `).join("");
    wrap.querySelectorAll("[data-remove-sl]").forEach((b) => {
      b.addEventListener("click", () => {
        toggleShortlist(b.dataset.removeSl);
        openShortlistModal();
      });
    });
    $("#shortlist-modal-backdrop").hidden = false;
    $("#close-shortlist-modal").focus();
  }

  // ==========================================================================
  // EVENT BINDINGS & INIT
  // ==========================================================================
  function bindEvents() {
    // Route links everywhere
    document.addEventListener("click", (e) => {
      const routeEl = e.target.closest("[data-route]");
      if (routeEl) {
        e.preventDefault();
        navigateTo(routeEl.dataset.route);
        return;
      }
      const evLink = e.target.closest("[data-event-link]");
      if (evLink) {
        e.preventDefault();
        navigateTo("event-detail", evLink.dataset.eventLink);
        return;
      }
      // Close 3-dots dropdown when clicking outside
      if (!e.target.closest(".dots-menu-wrap")) {
        const dots = $("#dots-dropdown");
        if (dots && !dots.hidden) {
          dots.hidden = true;
          $("#three-dots-btn")?.setAttribute("aria-expanded", "false");
        }
      }
    });

    window.addEventListener("hashchange", handleHashChange);

    // Search input jumps to Events page cleanly when typing
    const searchInput = $("#global-search");
    const clearBtn = $("#clear-search-btn");
    searchInput?.addEventListener("input", () => {
      state.search = searchInput.value.trim();
      if (clearBtn) clearBtn.hidden = !state.search;
      if (state.search && state.route !== "events") {
        navigateTo("events");
      } else {
        renderEventsPageGrid();
      }
    });
    clearBtn?.addEventListener("click", () => {
      searchInput.value = "";
      state.search = "";
      clearBtn.hidden = true;
      renderEventsPageGrid();
    });

    // Mode pill toggle
    $$(".mode-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        $$(".mode-pill").forEach((b) => b.classList.toggle("active", b.dataset.mode === state.mode));
        if (state.route !== "events") navigateTo("events");
        else renderEventsPageGrid();
      });
    });

    $("#sort-events")?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderEventsPageGrid();
    });

    const resetFilters = () => {
      state.category = "all";
      state.search = "";
      state.mode = "competitions";
      if (searchInput) searchInput.value = "";
      if (clearBtn) clearBtn.hidden = true;
      $$(".mode-pill").forEach((b) => b.classList.toggle("active", b.dataset.mode === "competitions"));
      renderFilterPills();
      renderEventsPageGrid();
    };
    $("#reset-filters-btn")?.addEventListener("click", resetFilters);
    $("#empty-reset-btn")?.addEventListener("click", resetFilters);

    // Carousel arrows
    $("#track-next-btn")?.addEventListener("click", () => $("#track-strip")?.scrollBy({ left: 260, behavior: "smooth" }));
    $("#workshops-next-btn")?.addEventListener("click", () => $("#workshops-row")?.scrollBy({ left: 280, behavior: "smooth" }));
    $("#highlights-next-btn")?.addEventListener("click", () => $("#highlights-row")?.scrollBy({ left: 260, behavior: "smooth" }));

    // Detail Page Actions
    $("#detail-register-btn")?.addEventListener("click", () => {
      if (state.activeEventId) state.selectedForReg.add(state.activeEventId);
      navigateTo("register");
    });
    $("#detail-shortlist-btn")?.addEventListener("click", () => {
      if (state.activeEventId) toggleShortlist(state.activeEventId);
    });

    // Schedule day tabs
    $$(".day-tab").forEach((tab) => {
      tab.addEventListener("click", () => renderSchedule(tab.dataset.day));
    });

    // Registration form
    $("#reg-teamsize")?.addEventListener("input", toggleTeammatesInput);
    $("#registration-form")?.addEventListener("submit", handleRegistrationSubmit);
    $("#register-another-btn")?.addEventListener("click", () => {
      $("#registration-form").reset();
      $("#registration-form").hidden = false;
      $("#registration-confirmation").hidden = true;
      renderRegistrationChecklist();
    });
    $("#download-pass-btn")?.addEventListener("click", () => {
      const rec = state.lastConfirmation;
      if (!rec) return;
      const evNames = (rec.events || []).map((id) => getEventById(id)?.title || id).join(", ");
      const txt = [
        "ROBOFIESTA '26 — OFFICIAL PARTICIPANT PASS",
        "=========================================",
        `Pass ID     : ${rec.id}`,
        `Participant : ${rec.fullName}`,
        `College     : ${rec.college}`,
        `Team        : ${rec.teamName} (Size: ${rec.teamSize})`,
        `Events      : ${evNames}`,
        `Dates       : ${DATA.fest.datesDisplay}`,
        `Venue       : ${DATA.fest.venueName}`,
        `Status      : ${rec.status}`
      ].join("\n");
      const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${rec.id}-RoboFiesta-Pass.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Three-lines drawer & Three-dots dropdown
    $("#mobile-menu-btn")?.addEventListener("click", () => {
      $("#drawer-backdrop").hidden = false;
      $("#mobile-drawer").classList.add("open");
      $("#mobile-drawer").setAttribute("aria-hidden", "false");
      $("#mobile-menu-btn").setAttribute("aria-expanded", "true");
    });
    $("#close-drawer-btn")?.addEventListener("click", closeAllMenus);
    $("#drawer-backdrop")?.addEventListener("click", closeAllMenus);

    $("#three-dots-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const dd = $("#dots-dropdown");
      const open = dd.hidden;
      dd.hidden = !open;
      $("#three-dots-btn").setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Shortlist modal
    $("#open-shortlist-btn")?.addEventListener("click", openShortlistModal);
    $("#close-shortlist-modal")?.addEventListener("click", () => { $("#shortlist-modal-backdrop").hidden = true; });
    $("#shortlist-to-register-btn")?.addEventListener("click", () => {
      state.shortlist.forEach((id) => state.selectedForReg.add(id));
      $("#shortlist-modal-backdrop").hidden = true;
      navigateTo("register");
    });
    $("#shortlist-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "shortlist-modal-backdrop") $("#shortlist-modal-backdrop").hidden = true;
    });

    // Organizer Login & Dashboard
    $("#fill-demo-login-btn")?.addEventListener("click", () => {
      $("#org-username").value = DATA.fest.organizerDemoUser;
      $("#org-passkey").value = DATA.fest.organizerDemoPass;
    });
    $("#organizer-login-form")?.addEventListener("submit", handleOrganizerLogin);
    $("#org-search")?.addEventListener("input", renderOrganizerDashboard);
    $("#org-refresh-btn")?.addEventListener("click", loadOrganizerData);
    $("#org-logout-btn")?.addEventListener("click", () => {
      state.organizerAuth = { loggedIn: false, username: "", passkey: "" };
      renderOrganizerViewState();
    });
    $("#org-export-csv-btn")?.addEventListener("click", () => {
      if (state.serverOnline) {
        window.location.href = `/api/registrations/export?key=${encodeURIComponent(state.organizerAuth.passkey)}`;
      } else {
        const rows = getLocalRegistrations();
        const csvLines = ["ID,FullName,Email,Phone,College,TeamName,TeamSize,Events,Status"];
        rows.forEach((r) => {
          csvLines.push(`"${r.id}","${r.fullName}","${r.email}","${r.phone}","${r.college}","${r.teamName}",${r.teamSize},"${(r.events || []).join("; ")}","${r.status}"`);
        });
        const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "robofiesta-local-registrations.csv";
        a.click();
        URL.revokeObjectURL(url);
      }
    });

    // Ray AI Chatbot
    $("#ray-launcher")?.addEventListener("click", () => {
      const panel = $("#ray-panel");
      if (panel.hidden) openRayChat();
      else closeRayChat();
    });
    $("#ray-close-btn")?.addEventListener("click", closeRayChat);
    $("#ray-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = $("#ray-input");
      const text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      appendRayMessage("user", text);
      const reply = generateRayReply(text);
      setTimeout(() => appendRayMessage("bot", reply.text, reply.actions), 180);
    });
    $$(".ray-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.rayAsk;
        if ($("#ray-panel").hidden) openRayChat();
        appendRayMessage("user", q);
        const reply = generateRayReply(q);
        setTimeout(() => appendRayMessage("bot", reply.text, reply.actions), 150);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllMenus();
        closeRayChat();
      }
    });
  }

  function initPwaAndInstall() {
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    let deferredPrompt = null;
    const topInstall = $("#install-app-btn");
    const drawerInstall = $("#drawer-install-btn");

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (topInstall) topInstall.hidden = false;
      if (drawerInstall) drawerInstall.hidden = false;
    });

    const triggerInstall = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => null);
      deferredPrompt = null;
      if (topInstall) topInstall.hidden = true;
      if (drawerInstall) drawerInstall.hidden = true;
    };

    topInstall?.addEventListener("click", triggerInstall);
    drawerInstall?.addEventListener("click", () => {
      closeAllMenus();
      triggerInstall();
    });
  }

  function init() {
    applyImageResilience(document);
    initPwaAndInstall();
    initTheme();
    updateCountdown();
    setInterval(updateCountdown, 1000);

    renderTrackStrip();
    renderHomeSpotlightPreview();
    renderWorkshops();
    renderHighlights();
    renderProArena();
    renderExploreCircles();
    renderFilterPills();
    renderEventsPageGrid();
    renderSchedule("day1");
    renderRegistrationChecklist();
    renderSponsors();
    renderFaq();
    updateBadges();

    bindEvents();
    handleHashChange();
    applyImageResilience(document);
    checkDatabaseStatus();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
