(function () {
  "use strict";
  var form = document.getElementById("regForm");
  if (!form) return;

  var D = window.IICM || { events: [], multiDay: [] };
  var CFG = window.IICM_CONFIG || {};
  var MAX_STU = 84, MAX_MGR = 6, TOTAL_STEPS = 4, DRAFT_KEY = "iicm26_reg_draft_v1";
  var step = 1;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function icons() { if (window.lucide) window.lucide.createIcons(); }
  function ic(n) { return '<i data-lucide="' + n + '"></i>'; }

  /* ---- Event list for the "Event participating" picker ---- */
  var EVENTS = (function () {
    var seen = {}, out = [];
    D.events.forEach(function (e) {
      if (e.type === "rehearsal") return;
      var t = e.title.split(" — ")[0];
      if (!seen[t]) { seen[t] = 1; out.push(t); }
    });
    D.multiDay.forEach(function (m) { if (!seen[m.title]) { seen[m.title] = 1; out.push(m.title); } });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  })();

  var GENDER = '<option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>';
  var FOOD = '<option value="">Select</option><option>Veg</option><option>Non-Veg</option>';

  /* ---- Row builders ---- */
  function mgrRow(d) {
    d = d || {};
    var el = document.createElement("div");
    el.className = "row row--mgr";
    el.innerHTML =
      '<label class="f f--name"><span class="f__l">Name *</span><input data-k="name" required maxlength="80" autocomplete="off"></label>' +
      '<label class="f"><span class="f__l">Gender *</span><select data-k="gender" required>' + GENDER + "</select></label>" +
      '<label class="f f--desig"><span class="f__l">Designation *</span><input data-k="desig" required maxlength="80"></label>' +
      '<label class="f"><span class="f__l">Food preference *</span><select data-k="food" required>' + FOOD + "</select></label>" +
      '<button type="button" class="icon-btn" data-remove aria-label="Remove manager" title="Remove">' + ic("trash-2") + "</button>";
    fill(el, d);
    return el;
  }

  function stuRow(d) {
    d = d || {};
    var el = document.createElement("div");
    el.className = "row row--stu";
    var evs = EVENTS.map(function (n) {
      return '<label><input type="checkbox" value="' + esc(n) + '"> ' + esc(n) + "</label>";
    }).join("");
    el.innerHTML =
      '<span class="row__n">1</span>' +
      '<label class="f f--name"><span class="f__l">Name *</span><input data-k="name" required maxlength="80" autocomplete="off"></label>' +
      '<label class="f"><span class="f__l">Gender *</span><select data-k="gender" required>' + GENDER + "</select></label>" +
      '<div class="f f--ev"><span class="f__l">Event(s) participating *</span><details class="ms"><summary><span class="ms__t">Select events</span>' + ic("chevron-down") +
      '</summary><div class="ms__list">' + evs + "</div></details></div>" +
      '<label class="f"><span class="f__l">Food preference *</span><select data-k="food" required>' + FOOD + "</select></label>" +
      '<button type="button" class="icon-btn" data-remove aria-label="Remove student" title="Remove">' + ic("trash-2") + "</button>";
    fill(el, d);
    if (d.events) {
      var set = {}; d.events.forEach(function (x) { set[x] = 1; });
      $$('.ms__list input', el).forEach(function (c) { c.checked = !!set[c.value]; });
      msLabel($(".ms", el));
    }
    return el;
  }

  function fill(el, d) {
    ["name", "gender", "desig", "food"].forEach(function (k) {
      var f = $('[data-k="' + k + '"]', el);
      if (f && d[k] != null) f.value = d[k];
    });
  }

  function msLabel(ms) {
    var vals = $$(".ms__list input:checked", ms).map(function (c) { return c.value; });
    var t = $(".ms__t", ms), s = $("summary", ms);
    if (!vals.length) { t.textContent = "Select events"; s.classList.remove("has-val"); return; }
    t.textContent = vals.length <= 2 ? vals.join(", ") : vals.slice(0, 2).join(", ") + " +" + (vals.length - 2);
    s.classList.add("has-val");
  }

  var mgrWrap = $("#mgrRows"), stuWrap = $("#stuRows");

  function renumber() {
    $$(".row__n", stuWrap).forEach(function (n, i) { n.textContent = i + 1; });
    var m = mgrWrap.children.length, s = stuWrap.children.length;
    $("#sizeMgr").textContent = m; $("#sizeStu").textContent = s; $("#sizeTotal").textContent = m + s;
    $("#stuCount").textContent = s + " / " + MAX_STU;
    $("#addStu").disabled = s >= MAX_STU; $("#addStu5").disabled = s >= MAX_STU;
    $("#addMgr").disabled = m >= MAX_MGR;
    $$("[data-remove]", mgrWrap).forEach(function (b) { b.hidden = m <= 1; });
    $$("[data-remove]", stuWrap).forEach(function (b) { b.hidden = s <= 1; });
  }

  function addMgr(d) { if (mgrWrap.children.length >= MAX_MGR) return; mgrWrap.appendChild(mgrRow(d)); renumber(); icons(); }
  function addStu(d, quiet) {
    if (stuWrap.children.length >= MAX_STU) return;
    var r = stuRow(d); stuWrap.appendChild(r); renumber(); icons();
    if (!quiet) { var i = $("input", r); if (i) i.focus({ preventScroll: false }); }
  }


  /* ---- Phone: +91 and ten single-digit boxes (Indian mobile numbers) ---- */
  function initPhone(box) {
    var hid = document.createElement("input"); hid.type = "hidden"; hid.name = box.dataset.name; box.appendChild(hid);
    var cc = document.createElement("span"); cc.className = "phone__cc"; cc.textContent = "+91"; box.appendChild(cc);
    var wrap = document.createElement("div"); wrap.className = "phone__boxes"; box.appendChild(wrap);
    var cells = [];
    for (var i = 0; i < 10; i++) {
      var c = document.createElement("input");
      c.type = "text"; c.inputMode = "numeric"; c.maxLength = 1; c.required = true; c.autocomplete = "off";
      c.pattern = i === 0 ? "[6-9]" : "[0-9]"; c.setAttribute("aria-label", "Digit " + (i + 1) + " of 10");
      wrap.appendChild(c); cells.push(c);
    }
    function sync() { hid.value = cells.map(function (x) { return x.value; }).join(""); }
    function fill(s, from) {
      s = String(s || "").replace(/\D/g, "");
      if (s.length > 10 && from === 0) s = s.slice(-10);
      for (var k = 0; k < s.length && from + k < 10; k++) cells[from + k].value = s.charAt(k);
      sync();
      var nx = Math.min(from + s.length, 9); cells[nx].focus();
    }
    cells.forEach(function (c, i) {
      c.addEventListener("input", function () {
        var d = c.value.replace(/\D/g, "");
        if (d.length > 1) { c.value = ""; fill(d, i); } else { c.value = d; sync(); if (d && i < 9) cells[i + 1].focus(); }
        c.classList.remove("is-invalid");
      });
      c.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !c.value && i > 0) { cells[i - 1].value = ""; cells[i - 1].focus(); sync(); e.preventDefault(); }
        else if (e.key === "ArrowLeft" && i > 0) { cells[i - 1].focus(); e.preventDefault(); }
        else if (e.key === "ArrowRight" && i < 9) { cells[i + 1].focus(); e.preventDefault(); }
      });
      c.addEventListener("paste", function (e) {
        var t = (e.clipboardData || window.clipboardData).getData("text");
        e.preventDefault(); fill(t, 0);
        cells[9].dispatchEvent(new Event("input", { bubbles: true }));
      });
      c.addEventListener("focus", function () { c.select(); });
    });
    box.setPhone = function (v) {
      var s = String(v || "").replace(/\D/g, "").slice(-10);
      cells.forEach(function (x, i) { x.value = s.charAt(i) || ""; }); sync();
    };
  }
  $$(".phone").forEach(initPhone);
  function setPhone(name, v) { var b = $('.phone[data-name="' + name + '"]'); if (b) b.setPhone(v); }

  /* ---- Collect / restore ---- */
  function val(n) { var f = form.elements[n]; return f ? f.value.trim() : ""; }
  function collect() {
    return {
      institute: val("institute"),
      head: { name: val("hName"), desig: val("hDesig"), phone: val("hPhone"), email: val("hEmail") },
      coord: { name: val("cName"), desig: val("cDesig"), phone: val("cPhone"), email: val("cEmail") },
      arrival: { dt: val("aDt"), train: val("aTrain"), station: val("aStation") },
      departure: { dt: val("dDt"), train: val("dTrain"), station: val("dStation") },
      managers: $$(".row", mgrWrap).map(function (r) {
        return { name: gv(r, "name"), gender: gv(r, "gender"), desig: gv(r, "desig"), food: gv(r, "food") };
      }),
      students: $$(".row", stuWrap).map(function (r) {
        return { name: gv(r, "name"), gender: gv(r, "gender"), food: gv(r, "food"),
          events: $$(".ms__list input:checked", r).map(function (c) { return c.value; }) };
      })
    };
  }
  function gv(r, k) { var f = $('[data-k="' + k + '"]', r); return f ? f.value.trim() : ""; }

  function restore(d) {
    if (!d) return;
    var map = { institute: d.institute, hName: d.head && d.head.name, hDesig: d.head && d.head.desig, hPhone: d.head && d.head.phone, hEmail: d.head && d.head.email,
      cName: d.coord && d.coord.name, cDesig: d.coord && d.coord.desig, cPhone: d.coord && d.coord.phone, cEmail: d.coord && d.coord.email,
      aDt: d.arrival && d.arrival.dt, aTrain: d.arrival && d.arrival.train, aStation: d.arrival && d.arrival.station,
      dDt: d.departure && d.departure.dt, dTrain: d.departure && d.departure.train, dStation: d.departure && d.departure.station };
    Object.keys(map).forEach(function (k) { if (form.elements[k] && map[k]) form.elements[k].value = map[k]; });
    setPhone("hPhone", map.hPhone); setPhone("cPhone", map.cPhone);
    mgrWrap.innerHTML = ""; stuWrap.innerHTML = "";
    (d.managers && d.managers.length ? d.managers : [{}]).forEach(function (m) { mgrWrap.appendChild(mgrRow(m)); });
    (d.students && d.students.length ? d.students : [{}]).forEach(function (s) { stuWrap.appendChild(stuRow(s)); });
    renumber(); icons();
  }

  /* ---- Draft autosave (browser only, per device) ---- */
  var saveT;
  function saveDraft() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(collect()));
        $("#draftNote").textContent = "Draft saved on this device";
      } catch (e) {}
    }, 500);
  }
  function loadDraft() {
    try { var raw = localStorage.getItem(DRAFT_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} $("#draftNote").textContent = ""; }

  /* ---- Validation ---- */
  function showErr(msg) { var e = $("#formErr"); e.textContent = msg; e.hidden = !msg; }
  function markInvalid(el, bad) { el.classList.toggle("is-invalid", !!bad); }

  function validateStep(n) {
    showErr("");
    var sec = $('.step[data-step="' + n + '"]');
    var firstBad = null;
    $$("input[required]:not([type=checkbox]), select[required]", sec).forEach(function (f) {
      var bad = !f.checkValidity();
      markInvalid(f, bad);
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) {
      showErr(firstBad.closest(".phone") ? "Please enter a valid 10-digit mobile number (starting with 6, 7, 8 or 9)." :
              firstBad.validity.patternMismatch ? "Please check the highlighted field." :
              firstBad.validity.typeMismatch ? "Please enter a valid email address." : "Please fill in all the required fields.");
      firstBad.focus();
      return false;
    }
    if (n === 2) {
      var a = form.elements.aDt.value, d = form.elements.dDt.value;
      if (a && d && d <= a) { markInvalid(form.elements.dDt, true); showErr("Departure must be after the arrival date and time."); form.elements.dDt.focus(); return false; }
    }
    if (n === 3) {
      var bad = null;
      $$(".row--stu", stuWrap).forEach(function (r) {
        var ms = $(".ms", r), none = !$(".ms__list input:checked", r);
        ms.classList.toggle("is-invalid", none);
        if (none && !bad) bad = ms;
      });
      if (bad) { showErr("Select at least one event for every student."); $("summary", bad).focus(); return false; }
    }
    if (n === 4 && !$("#agree").checked) { showErr("Please accept the undertaking to submit."); $("#agree").focus(); return false; }
    return true;
  }

  /* ---- Steps ---- */
  function goStep(n, scroll) {
    step = n;
    $$(".step").forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    $$("#progress li").forEach(function (li) {
      var i = +li.dataset.step;
      li.classList.toggle("is-active", i === n);
      li.classList.toggle("is-done", i < n);
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    $("#btnBack").style.visibility = n === 1 ? "hidden" : "visible";
    $("#btnNext").hidden = n === TOTAL_STEPS;
    $("#btnSubmit").hidden = n !== TOTAL_STEPS;
    showErr("");
    if (n === TOTAL_STEPS) renderReview();
    if (scroll !== false) { var c = $("#regCard"); c.scrollIntoView({ behavior: "smooth", block: "start" }); }
    icons();
  }

  /* ---- Review ---- */
  function fdt(v) {
    if (!v) return "—";
    var d = new Date(v);
    return isNaN(d) ? v : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
  }
  function dl(pairs) { return "<dl>" + pairs.map(function (p) { return "<div><dt>" + esc(p[0]) + "</dt><dd>" + esc(p[1] || "—") + "</dd></div>"; }).join("") + "</dl>"; }
  function renderReview() {
    var d = collect(), tot = d.managers.length + d.students.length;
    $("#review").innerHTML =
      '<div class="rv"><h4>' + ic("building-2") + " Institute &amp; contacts</h4>" +
      dl([["Institute", d.institute], ["Head of contingent", d.head.name + " · " + d.head.desig], ["Head phone", d.head.phone], ["Head email", d.head.email],
        ["Cultural coordinator", d.coord.name + " · " + d.coord.desig], ["Coordinator phone", d.coord.phone], ["Coordinator email", d.coord.email]]) + "</div>" +
      '<div class="rv"><h4>' + ic("train-front") + " Travel</h4>" +
      dl([["Arrival", fdt(d.arrival.dt)], ["Arrival train", d.arrival.train], ["Arrival station", d.arrival.station],
        ["Departure", fdt(d.departure.dt)], ["Departure train", d.departure.train], ["Departure station", d.departure.station]]) + "</div>" +
      '<div class="rv"><h4>' + ic("users") + " Contingent · " + tot + " people</h4><div class=\"tbl\"><table><thead><tr><th>Role</th><th>#</th><th>Name</th><th>Gender</th><th>Designation / Events</th><th>Food</th></tr></thead><tbody>" +
      d.managers.map(function (m, i) { return "<tr><td>Manager</td><td>" + (i + 1) + "</td><td>" + esc(m.name) + "</td><td>" + esc(m.gender) + "</td><td>" + esc(m.desig) + "</td><td>" + esc(m.food) + "</td></tr>"; }).join("") +
      d.students.map(function (s, i) { return "<tr><td>Student</td><td>" + (i + 1) + "</td><td>" + esc(s.name) + "</td><td>" + esc(s.gender) + "</td><td>" + esc(s.events.join(", ")) + "</td><td>" + esc(s.food) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>";
  }

  /* ---- Payload, CSV, submit ---- */
  function makeId() {
    return "IICM26-" + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }
  function buildPayload(d) {
    return {
      id: makeId(),
      submittedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }),
      institute: d.institute,
      head: d.head, coord: d.coord,
      arrival: { dt: fdt(d.arrival.dt), train: d.arrival.train, station: d.arrival.station },
      departure: { dt: fdt(d.departure.dt), train: d.departure.train, station: d.departure.station },
      contingentSize: d.managers.length + d.students.length,
      managers: d.managers,
      students: d.students.map(function (s) { return { name: s.name, gender: s.gender, food: s.food, events: s.events.join("; ") }; })
    };
  }

  var CSV_HEAD = ["Submission ID", "Submitted at (IST)", "Institute", "Head name", "Head designation", "Head phone", "Head email",
    "Coordinator name", "Coordinator designation", "Coordinator phone", "Coordinator email",
    "Arrival date & time", "Arrival train", "Arrival station", "Departure date & time", "Departure train", "Departure station",
    "Contingent size", "Role", "Sl no", "Name", "Gender", "Designation", "Events", "Food preference"];
  function csvRows(p) {
    var team = [p.id, p.submittedAt, p.institute, p.head.name, p.head.desig, p.head.phone, p.head.email,
      p.coord.name, p.coord.desig, p.coord.phone, p.coord.email, p.arrival.dt, p.arrival.train, p.arrival.station,
      p.departure.dt, p.departure.train, p.departure.station, p.contingentSize];
    var rows = [];
    p.managers.forEach(function (m, i) { rows.push(team.concat(["Manager", i + 1, m.name, m.gender, m.desig, "", m.food])); });
    p.students.forEach(function (s, i) { rows.push(team.concat(["Student", i + 1, s.name, s.gender, "", s.events, s.food])); });
    return rows;
  }
  function toCSV(p) {
    var q = function (v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    return "﻿" + [CSV_HEAD].concat(csvRows(p)).map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n\r\n";
  }
  function download(name, text) {
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  var lastPayload = null;

  function send(p) {
    if (!CFG.registrationEndpoint) return Promise.reject(new Error("no-endpoint"));
    /* text/plain + no-cors = "simple request": works with Power Automate's HTTP trigger without CORS setup */
    return fetch(CFG.registrationEndpoint, {
      method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p)
    });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    for (var i = 1; i <= TOTAL_STEPS; i++) {
      if (!validateStep(i)) { if (i !== step) goStep(i); validateStep(i); return; }
    }
    if (form.elements.website.value) { return finish({ id: makeId() }, true); } /* honeypot: bots */
    var btn = $("#btnSubmit"); btn.disabled = true; btn.querySelector("span").textContent = "Submitting…";
    var p = buildPayload(collect()); lastPayload = p;
    send(p).then(function () { finish(p, true); })
      .catch(function (err) {
        btn.disabled = false; btn.querySelector("span").textContent = "Submit registration";
        if (err && err.message === "no-endpoint") {
          download("IICM26-registration-" + p.id + ".csv", toCSV(p));
          finish(p, false);
        } else {
          showErr("We couldn’t send your registration — please check your internet connection and try again. Your details are still here.");
        }
      });
  });

  function finish(p, online) {
    clearDraft();
    $("#refId").textContent = p.id;
    $("#doneMsg").textContent = online
      ? "Thank you. Your contingent has been registered. Please bring the signed hard copy of the form on arrival."
      : "Online submission isn’t switched on yet, so your registration was saved as a file and downloaded. Please email that file to the organisers.";
    form.hidden = true; $("#progress").hidden = true; $("#done").hidden = false;
    $("#regCard").scrollIntoView({ behavior: "smooth", block: "start" });
    icons();
  }

  /* ---- Wiring ---- */
  $("#btnNext").addEventListener("click", function () { if (validateStep(step)) goStep(step + 1); });
  $("#btnBack").addEventListener("click", function () { if (step > 1) goStep(step - 1); });
  $("#addMgr").addEventListener("click", function () { addMgr(); });
  $("#addStu").addEventListener("click", function () { addStu(); });
  $("#addStu5").addEventListener("click", function () { for (var i = 0; i < 5; i++) addStu(null, true); });
  $("#btnClear").addEventListener("click", function () {
    if (!confirm("Clear everything you have entered?")) return;
    form.reset(); restore({}); clearDraft(); goStep(1);
  });
  $("#btnReceipt").addEventListener("click", function () { if (lastPayload) download("IICM26-registration-" + lastPayload.id + ".csv", toCSV(lastPayload)); });
  $("#btnAnother").addEventListener("click", function () {
    form.reset(); restore({}); form.hidden = false; $("#progress").hidden = false; $("#done").hidden = true; lastPayload = null; goStep(1);
  });

  form.addEventListener("click", function (ev) {
    var rm = ev.target.closest("[data-remove]");
    if (rm) {
      var row = rm.closest(".row"), wrap = row.parentNode;
      if (wrap.children.length > 1) { row.remove(); renumber(); saveDraft(); }
    }
  });
  form.addEventListener("change", function (ev) {
    var ms = ev.target.closest(".ms");
    if (ms) { msLabel(ms); ms.classList.remove("is-invalid"); }
    if (ev.target.classList) ev.target.classList.remove("is-invalid");
    saveDraft();
  });
  form.addEventListener("input", function (ev) { if (ev.target.classList) ev.target.classList.remove("is-invalid"); saveDraft(); });

  /* Only one event dropdown open at a time; close on outside click / Esc */
  document.addEventListener("click", function (ev) {
    var open = ev.target.closest("details.ms");
    $$("details.ms[open]").forEach(function (d) { if (d !== open) d.removeAttribute("open"); });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") $$("details.ms[open]").forEach(function (d) { d.removeAttribute("open"); });
  });
  form.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && ev.target.tagName === "INPUT" && ev.target.type !== "checkbox") {
      ev.preventDefault();
      if (step < TOTAL_STEPS) $("#btnNext").click();
    }
  });

  /* ---- Init ---- */
  var draft = loadDraft();
  if (draft && (draft.institute || (draft.students && draft.students[0] && draft.students[0].name))) {
    restore(draft); $("#draftNote").textContent = "Restored your saved draft";
  } else {
    mgrWrap.appendChild(mgrRow()); stuWrap.appendChild(stuRow()); renumber();
  }
  goStep(1, false);
})();
