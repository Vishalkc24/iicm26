(function () {
  "use strict";
  var D = window.IICM;
  var HOUR_START = 9, HOUR_END = 21, COLS = HOUR_END - HOUR_START;
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  var state = { day: D.days[0].id, cat: null, q: "", reh: true, view: "agenda" };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parts(h) { return { n: (h % 12 === 0 ? 12 : h % 12), ap: h < 12 ? "AM" : "PM" }; }
  function fmt(h) { var p = parts(h); return p.n + ":00 " + p.ap; }
  function range(e) { return fmt(e.s) + " – " + fmt(e.e); }
  function dayById(id) { return D.days.filter(function (d) { return d.id === id; })[0]; }
  function dateParts(iso) { var a = iso.split("-"); return { y: +a[0], m: +a[1], d: +a[2] }; }
  function longDate(d) { var p = dateParts(d.date); return d.dow + ", " + p.d + " " + MONTHS[p.m - 1]; }
  function icon(name) { return '<i data-lucide="' + name + '"></i>'; }
  function cat(e) { return D.categories[e.cat] || D.categories.other; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  /* Current date in IST (UTC+5:30), independent of the visitor's timezone */
  function istToday() {
    var t = new Date(Date.now() + 5.5 * 3600 * 1000);
    return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  }
  function dayStamp(d) { var p = dateParts(d.date); return Date.UTC(p.y, p.m - 1, p.d); }

  function matches(e) {
    if (!state.reh && e.type === "rehearsal") return false;
    if (state.cat && e.cat !== state.cat) return false;
    if (state.q) {
      var hay = (e.title + " " + (e.venue || "") + " " + cat(e).label).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
    }
    return true;
  }
  function sorted(list) {
    return list.slice().sort(function (a, b) { return a.s - b.s || a.e - b.e || a.title.localeCompare(b.title); });
  }

  /* ---------- Rendering ---------- */
  function eventCard(e) {
    var c = cat(e), tags = "";
    tags += '<span class="tag tag--cat">' + esc(c.label) + "</span>";
    if (e.type === "rehearsal") tags += '<span class="tag tag--reh">Rehearsal</span>';
    if (e.allDay) tags += '<span class="tag tag--all">All day</span>';
    if (e.flags && e.flags.indexOf("tbc") > -1) tags += '<span class="tag tag--tbc">Venue TBC</span>';
    if (e.flags && e.flags.indexOf("confirm") > -1) tags += '<span class="tag tag--confirm">To be confirmed</span>';
    var venue = e.venue && !/tbc/i.test(e.venue) ? '<span>' + icon("map-pin") + esc(e.venue) + "</span>" : "";
    return '<article class="ev' + (e.type === "rehearsal" ? " ev--reh" : "") + '" style="--c:' + c.color + '">' +
      '<div class="ev__ic">' + icon(e.icon || c.icon) + "</div>" +
      '<h4 class="ev__title">' + esc(e.title) + "</h4>" +
      '<div class="ev__meta"><span>' + icon("clock") + range(e) + "</span>" + venue + "</div>" +
      '<div class="ev__tags">' + tags + "</div></article>";
  }

  function agenda(list) {
    var groups = {};
    list.forEach(function (e) { (groups[e.s] = groups[e.s] || []).push(e); });
    return Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).map(function (h) {
      var p = parts(h);
      return '<section class="slot"><div class="slot__time">' + p.n + ":00<small>" + p.ap + "</small></div>" +
        '<div class="slot__list">' + groups[h].map(eventCard).join("") + "</div></section>";
    }).join("");
  }

  function timeline(list) {
    var head = '<div class="tl__corner">Event</div>';
    for (var h = HOUR_START; h < HOUR_END; h++) { var p = parts(h); head += '<div class="tl__h">' + p.n + " " + p.ap + "</div>"; }
    var rows = list.map(function (e) {
      var c = cat(e), reh = e.type === "rehearsal";
      var sub = e.venue && !/tbc/i.test(e.venue) ? "<small>" + esc(e.venue) + "</small>" : (e.flags && e.flags.indexOf("tbc") > -1 ? "<small>Venue TBC</small>" : "");
      return '<div class="tl__name" style="--c:' + c.color + '">' + icon(e.icon || c.icon) + "<div>" + esc(e.title) + sub + "</div></div>" +
        '<div class="tl__lane"><div class="tl__bar' + (reh ? " tl__bar--reh" : "") + '" style="--c:' + c.color + ";grid-column:" +
        (e.s - HOUR_START + 1) + "/" + (e.e - HOUR_START + 1) + '" title="' + esc(e.title + " · " + range(e)) + '">' +
        esc(fmt(e.s).replace(":00", "")) + " – " + esc(fmt(e.e).replace(":00", "")) + "</div></div>";
    }).join("");
    return '<p class="tl__hint">' + icon("move-horizontal") + "Swipe sideways to see the full day</p>" +
      '<div class="tl"><div class="tl__grid" style="--cols:' + COLS + '">' + head + rows + "</div></div>";
  }

  function empty(msg) {
    return '<div class="empty">' + icon("search-x") + "<p>" + msg + "</p></div>";
  }

  function render() {
    var view = $("#view"), head = $("#dayHead"), html = "";
    if (state.q) {
      var total = 0;
      D.days.forEach(function (d) {
        var list = sorted(D.events.filter(function (e) { return e.day === d.id && matches(e); }));
        if (!list.length) return;
        total += list.length;
        html += '<div class="dayhead"><h3>' + longDate(d) + "</h3><p>" + plural(list.length, "session") + "</p></div>" + agenda(list);
      });
      head.innerHTML = '<h3>Search results</h3><p>' + plural(total, "session") + ' for “' + esc(state.q) + "”</p>";
      head.hidden = false;
      view.innerHTML = total ? html : empty("No events match your search. Try a different keyword.");
    } else {
      var d = dayById(state.day);
      var list = sorted(D.events.filter(function (e) { return e.day === d.id && matches(e); }));
      head.innerHTML = "<h3>" + longDate(d) + (d.note ? " · " + esc(d.note) : "") + "</h3><p>" + plural(list.length, "session") + "</p>";
      head.hidden = false;
      view.innerHTML = list.length ? (state.view === "timeline" ? timeline(list) : agenda(list)) : empty("No sessions for this selection.");
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderTabs() {
    var today = istToday();
    $("#dayTabs").innerHTML = D.days.map(function (d) {
      var p = dateParts(d.date), live = dayStamp(d) === today;
      return '<button class="daytab" role="tab" id="tab-' + d.id + '" data-day="' + d.id + '" aria-selected="' + (d.id === state.day) + '">' +
        (live ? '<i class="dot" title="Today"></i>' : "") +
        "<small>" + d.label + "</small><strong>" + p.d + " Dec</strong><span>" + d.dow.slice(0, 3) + (d.note ? "" : "") + "</span></button>";
    }).join("");
  }

  function renderChips() {
    var html = '<button class="chip" data-cat="" aria-pressed="' + (!state.cat) + '">' + icon("layout-grid") + "All</button>";
    Object.keys(D.categories).forEach(function (k) {
      var c = D.categories[k];
      if (!D.events.some(function (e) { return e.cat === k; })) return;
      html += '<button class="chip" data-cat="' + k + '" style="--c:' + c.color + '" aria-pressed="' + (state.cat === k) + '">' + icon(c.icon) + esc(c.label) + "</button>";
    });
    $("#chips").innerHTML = html;
  }

  function renderMulti() {
    $("#multiCards").innerHTML = D.multiDay.map(function (m) {
      var c = D.categories[m.cat];
      return '<article class="mcard" style="--c:' + c.color + '"><div class="ev__ic">' + icon(m.icon) + "</div><div>" +
        "<h3>" + esc(m.title) + "</h3><p>" + icon("calendar-days") + esc(m.when) + "</p>" +
        (m.venue ? "<p>" + icon("map-pin") + esc(m.venue) + "</p>" : "") + "</div></article>";
    }).join("");
  }

  function renderVenues() {
    var map = {};
    D.events.forEach(function (e) {
      var v = e.venue;
      if (!v || /tbc/i.test(v) || v.indexOf("/") > -1) return;
      var o = map[v] = map[v] || { n: 0, days: {} };
      o.n++; o.days[e.day] = 1;
    });
    $("#venueList").innerHTML = Object.keys(map).sort(function (a, b) { return map[b].n - map[a].n; }).map(function (v) {
      var days = Object.keys(map[v].days).length;
      return '<button class="venue" data-venue="' + esc(v) + '">' + icon("map-pin") + "<strong>" + esc(v) + "</strong><span>" +
        plural(map[v].n, "session") + " · " + plural(days, "day") + "</span></button>";
    }).join("");
  }

  /* Countdown to the opening of Day 1 (9:00 AM IST) */
  var START = Date.parse("2026-12-20T09:00:00+05:30");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function unit(v, l, k) { return '<div class="cd__u"><span class="cd__n" data-k="' + k + '">' + v + '</span><small>' + l + "</small></div>"; }

  function renderCountdown() {
    var el = $("#countdown"), built = false, timer;
    function tick() {
      var diff = START - Date.now();
      if (diff <= 0) {
        clearInterval(timer);
        var today = istToday(), d = D.days.filter(function (x) { return dayStamp(x) === today; })[0];
        if (d) { el.className = "countdown countdown--live"; el.innerHTML = icon("radio") + "<span>Happening now · <b>" + d.label + "</b></span>"; el.hidden = false; if (window.lucide) window.lucide.createIcons(); }
        else el.hidden = true;
        return;
      }
      var t = Math.floor(diff / 1000), vals = {
        d: pad(Math.floor(t / 86400)), h: pad(Math.floor(t % 86400 / 3600)), m: pad(Math.floor(t % 3600 / 60)), s: pad(t % 60)
      };
      if (!built) {
        el.className = "countdown";
        el.innerHTML = '<p class="cd__t">' + icon("hourglass") + "Event begins in</p>" +
          '<div class="cd__row">' + unit(vals.d, "Days", "d") + '<span class="cd__sep">:</span>' + unit(vals.h, "Hours", "h") +
          '<span class="cd__sep">:</span>' + unit(vals.m, "Minutes", "m") + '<span class="cd__sep">:</span>' + unit(vals.s, "Seconds", "s") + "</div>";
        el.hidden = false; built = true;
        if (window.lucide) window.lucide.createIcons();
      } else {
        for (var k in vals) { var n = el.querySelector('[data-k="' + k + '"]'); if (n && n.textContent !== vals[k]) n.textContent = vals[k]; }
      }
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ---------- Events ---------- */
  function setDay(id) {
    state.day = id;
    $$(".daytab").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.day === id); });
    render();
  }

  function bind() {
    $("#dayTabs").addEventListener("click", function (ev) {
      var b = ev.target.closest(".daytab"); if (!b) return;
      if (state.q) { state.q = ""; $("#q").value = ""; }
      setDay(b.dataset.day);
    });
    $("#dayTabs").addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      var tabs = $$(".daytab"), i = tabs.findIndex(function (t) { return t.dataset.day === state.day; });
      i = (i + (ev.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      setDay(tabs[i].dataset.day); tabs[i].focus();
    });
    $("#chips").addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip"); if (!b) return;
      state.cat = b.dataset.cat || null;
      $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", (c.dataset.cat || null) === state.cat); });
      render();
    });
    var t;
    $("#q").addEventListener("input", function (ev) {
      clearTimeout(t); var v = ev.target.value.trim();
      t = setTimeout(function () { state.q = v; render(); }, 120);
    });
    $("#showReh").addEventListener("change", function (ev) { state.reh = ev.target.checked; render(); });
    $$(".seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.view = b.dataset.view;
        $$(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        render();
      });
    });
    $("#venueList").addEventListener("click", function (ev) {
      var b = ev.target.closest(".venue"); if (!b) return;
      state.q = b.dataset.venue; $("#q").value = state.q; render();
      $("#schedule").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ---------- Clean URL routing (no #) ---------- */
  var ROUTES = { about: "about", schedule: "schedule", "multi-day": "multiday", venues: "venues", register: "register" };
  var SLUG_RE = /(about|schedule|multi-day|venues|register)\/?$/;
  var BASE = location.pathname.replace(SLUG_RE, "");
  function slugOf(id) { for (var k in ROUTES) if (ROUTES[k] === id) return k; return ""; }
  function goTo(slug, push) {
    var url = BASE + slug;
    if (push && location.pathname !== url) history.pushState({ slug: slug }, "", url);
    var el = slug ? document.getElementById(ROUTES[slug]) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function initRouter() {
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest("a[href]");
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
      var h = a.getAttribute("href");
      if (h === "./") { ev.preventDefault(); goTo("", true); }
      else if (ROUTES.hasOwnProperty(h)) { ev.preventDefault(); goTo(h, true); }
      else if (h === "#top") { ev.preventDefault(); goTo("", true); }
    });
    window.addEventListener("popstate", function () {
      var m = location.pathname.match(SLUG_RE); goTo(m ? m[1] : "", false);
    });
    /* Arrived via 404.html redirect, or a direct load of /about etc. */
    var slug = null;
    try { slug = sessionStorage.getItem("iicm_slug"); sessionStorage.removeItem("iicm_slug"); } catch (e) {}
    if (slug && ROUTES.hasOwnProperty(slug)) {
      history.replaceState({ slug: slug }, "", BASE + slug);
      setTimeout(function () { var el = document.getElementById(ROUTES[slug]); if (el) el.scrollIntoView({ block: "start" }); }, 60);
    }
    /* Keep the address bar in sync while scrolling */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var sl = slugOf(en.target.id), url = BASE + sl;
          if (location.pathname !== url) history.replaceState({ slug: sl }, "", url);
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      ["about", "schedule", "multiday", "venues", "register"].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
  }

  /* ---------- Init ---------- */
  function init() {
    var today = istToday();
    var live = D.days.filter(function (d) { return dayStamp(d) === today; })[0];
    if (live) state.day = live.id;

    var total = D.events.length + D.multiDay.length;
    $("#evCount").textContent = total;
    var cats = {}; D.events.forEach(function (e) { cats[e.cat] = 1; });
    $("#catCount").textContent = Object.keys(cats).length;

    renderTabs(); renderChips(); renderMulti(); renderVenues(); renderCountdown(); bind(); render(); initRouter();
    if (window.lucide) window.lucide.createIcons();
  }
  init();
})();
