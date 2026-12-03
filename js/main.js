/* Northline Auto Care · interactions (no dependencies) */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollBehavior = () => (reduceMotion.matches ? "auto" : "smooth");

  /* Polite announcer for screen readers */
  const announcer = document.createElement("div");
  announcer.className = "sr-only";
  announcer.setAttribute("aria-live", "polite");
  document.body.appendChild(announcer);
  const announce = (msg) => { announcer.textContent = ""; window.setTimeout(() => { announcer.textContent = msg; }, 60); };

  /* Move focus to a section after in-page navigation, without jumping */
  const focusTarget = (el) => {
    if (!el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header: solid on scroll ---------- */
  const header = $("#site-header");
  const onScroll = () => { header.classList.toggle("is-solid", window.scrollY > 24); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const nav = $("#site-nav");
  const toggle = $(".menu-toggle");
  const toggleLabel = $(".menu-label", toggle);
  const mqMobile = window.matchMedia("(max-width: 960px)");

  const setMenu = (open, { returnFocus = true } = {}) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggleLabel.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) {
      const first = $("a", nav);
      if (first) window.setTimeout(() => first.focus(), 50);
    } else if (returnFocus) {
      toggle.focus();
    }
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false);
  });
  /* Keep focus inside the open menu (menu button + links) */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !nav.classList.contains("is-open")) return;
    const items = [toggle, ...$$("a", nav)];
    const i = items.indexOf(document.activeElement);
    e.preventDefault();
    const next = i === -1 ? items[0] : items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length];
    next.focus();
  });
  mqMobile.addEventListener("change", (e) => { if (!e.matches && nav.classList.contains("is-open")) setMenu(false, { returnFocus: false }); });

  /* ---------- In-page links: close menu, scroll, move focus ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();

    const serviceKey = link.dataset.gotoService;
    if (serviceKey) selectService(serviceKey, { focusTab: false });

    if (nav.classList.contains("is-open")) setMenu(false, { returnFocus: false });
    target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    history.replaceState(null, "", id === "top" ? location.pathname + location.search : "#" + id);
    if (serviceKey) {
      const tab = $(`.svc-tab[data-service="${serviceKey}"]`);
      if (tab) tab.focus({ preventScroll: true });
    } else {
      focusTarget(id === "top" ? $("#hero-title") : target);
    }
  });

  /* ---------- Scrollspy ---------- */
  const navLinks = $$(".nav-link");
  const spySections = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const setActive = (id) => {
    navLinks.forEach((a) => {
      const on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  };
  if ("IntersectionObserver" in window) {
    const visible = new Map();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
      let best = null; let bestRatio = 0;
      spySections.forEach((s) => { const r = visible.get(s.id) || 0; if (r > bestRatio) { best = s.id; bestRatio = r; } });
      setActive(best);
    }, { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] });
    spySections.forEach((s) => spy.observe(s));
  }

  /* ---------- Services explorer (tabs) ---------- */
  const tabs = $$(".svc-tab");
  const panelsWrap = $("#svc-panels");
  const serviceSelect = $("#f-service");

  function selectService(key, { focusTab = true, reveal = false } = {}) {
    const tab = tabs.find((t) => t.dataset.service === key);
    if (!tab) return;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (on) {
        if (panel.hidden) {
          panel.hidden = false;
          panel.classList.remove("is-entering");
          void panel.offsetWidth; // restart the entrance animation
          panel.classList.add("is-entering");
        }
      } else {
        panel.hidden = true;
      }
    });
    if (focusTab) tab.focus();
    if (reveal && mqMobile.matches) {
      const r = panelsWrap.getBoundingClientRect();
      const headerH = header.offsetHeight;
      if (r.top < headerH || r.top > window.innerHeight * 0.6) {
        window.scrollTo({ top: window.scrollY + r.top - headerH - 16, behavior: scrollBehavior() });
      }
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectService(tab.dataset.service, { focusTab: false, reveal: true }));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectService(next.dataset.service); }
    });
  });

  /* "Request this service" → carry the choice into the form */
  const serviceNames = {};
  $$("option", serviceSelect).forEach((o) => { if (o.value) serviceNames[o.value] = o.textContent; });
  $$("[data-request]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.request;
      showForm();
      serviceSelect.value = key;
      const field = serviceSelect.closest(".field");
      validateField(serviceSelect);
      field.classList.remove("is-prefilled");
      void field.offsetWidth;
      field.classList.add("is-prefilled");
      const section = $("#appointment");
      section.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      history.replaceState(null, "", "#appointment");
      focusTarget($("#appt-title"));
      announce(`${serviceNames[key]} selected in the appointment form.`);
    });
  });

  /* ---------- FAQ accordion ---------- */
  const triggers = $$(".acc-trigger");
  const setItem = (btn, open) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", String(open));
    panel.classList.toggle("is-open", open);
  };
  triggers.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      triggers.forEach((other) => { if (other !== btn && other.getAttribute("aria-expanded") === "true") setItem(other, false); });
      setItem(btn, open);
    });
    btn.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowDown") next = triggers[(i + 1) % triggers.length];
      else if (e.key === "ArrowUp") next = triggers[(i - 1 + triggers.length) % triggers.length];
      else if (e.key === "Home") next = triggers[0];
      else if (e.key === "End") next = triggers[triggers.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });
  });

  /* ---------- Appointment form ---------- */
  const form = $("#appt-form");
  const status = $("#form-status");
  const submitBtn = $("#appt-submit");
  const submitLabel = $(".btn-label", submitBtn);
  const success = $("#appt-success");
  const summary = $("#appt-summary");
  const dateInput = $("#f-date");
  const phoneInput = $("#f-phone");
  const message = $("#f-message");
  const counter = $("#f-message-count");

  const pad = (n) => String(n).padStart(2, "0");
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minDate = new Date(today); minDate.setDate(minDate.getDate() + 1);
  const maxDate = new Date(today); maxDate.setDate(maxDate.getDate() + 90);
  dateInput.min = toISO(minDate);
  dateInput.max = toISO(maxDate);

  /* Phone: format as (919) 555-0123 while typing */
  const formatPhone = (value) => {
    let d = value.replace(/\D/g, "");
    if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
    d = d.slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  };
  phoneInput.addEventListener("input", () => {
    const atEnd = phoneInput.selectionStart === phoneInput.value.length;
    phoneInput.value = formatPhone(phoneInput.value);
    if (atEnd) phoneInput.setSelectionRange(phoneInput.value.length, phoneInput.value.length);
  });

  /* Message counter */
  const updateCount = () => {
    const n = message.value.length;
    counter.textContent = `${n} / 500`;
    counter.classList.toggle("is-near", n >= 450);
  };
  message.addEventListener("input", updateCount);

  const rules = {
    name: (v) => (!v ? "Please enter your full name." : v.length < 2 ? "That looks a little short. Please enter your full name." : ""),
    email: (v) => (!v ? "Please enter your email address." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Please enter a valid email, like name@example.com." : ""),
    phone: (v) => (!v ? "Please enter a phone number." : v.replace(/\D/g, "").length !== 10 ? "Please enter a 10-digit US phone number." : ""),
    make: (v) => (!v ? "Please enter your vehicle's make." : ""),
    model: (v) => (!v ? "Please enter your vehicle's model." : ""),
    service: (v) => (!v ? "Please choose a service, or pick “Not sure yet”." : ""),
    date: (v) => {
      if (!v) return "Please choose a preferred date.";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "Please enter a valid date.";
      const d = fromISO(v);
      if (d < minDate) return "Please choose a date from tomorrow onward.";
      if (d > maxDate) return "Please choose a date within the next 90 days.";
      if (d.getDay() === 0) return "The shop is closed on Sundays (demo hours). Please pick another day.";
      return "";
    },
  };
  const fields = Object.keys(rules).map((name) => form.elements[name]);

  function validateField(input) {
    const rule = rules[input.name];
    if (!rule) return true;
    const msg = rule(input.value.trim());
    const field = input.closest(".field");
    const err = document.getElementById(input.id + "-err");
    field.classList.toggle("has-error", !!msg);
    field.classList.toggle("is-valid", !msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    err.textContent = msg;
    err.hidden = !msg;
    return !msg;
  }
  const clearField = (input) => {
    const field = input.closest(".field");
    field.classList.remove("has-error", "is-valid", "is-prefilled");
    input.removeAttribute("aria-invalid");
    const err = document.getElementById(input.id + "-err");
    if (err) { err.textContent = ""; err.hidden = true; }
  };

  fields.forEach((input) => {
    input.addEventListener("blur", () => { if (input.value.trim() || input.closest(".field").classList.contains("has-error")) validateField(input); });
    input.addEventListener(input.tagName === "SELECT" || input.type === "date" ? "change" : "input", () => {
      if (input.closest(".field").classList.contains("has-error") || input.tagName === "SELECT" || input.type === "date") validateField(input);
      if (!status.hidden && fields.every((f) => !f.closest(".field").classList.contains("has-error"))) status.hidden = true;
    });
  });

  let busy = false;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const invalid = fields.filter((input) => !validateField(input));
    if (invalid.length) {
      status.textContent = invalid.length === 1
        ? "One field needs your attention before this request can go through."
        : `${invalid.length} fields need your attention before this request can go through.`;
      status.hidden = false;
      invalid[0].focus();
      return;
    }
    status.hidden = true;
    busy = true;
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.setAttribute("aria-busy", "true");
    submitLabel.textContent = "Checking your request…";
    form.setAttribute("aria-busy", "true");

    /* Demo only: nothing is sent. A short pause makes the state change readable. */
    window.setTimeout(() => {
      const data = new FormData(form);
      const d = fromISO(data.get("date"));
      const rows = [
        ["Name", data.get("name").trim()],
        ["Vehicle", `${data.get("make").trim()} ${data.get("model").trim()}`],
        ["Service", serviceNames[data.get("service")]],
        ["Preferred date", d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })],
        ["Contact", `${data.get("email").trim()} · ${data.get("phone").trim()}`],
      ];
      summary.replaceChildren(...rows.flatMap(([k, v]) => {
        const dt = document.createElement("dt"); dt.textContent = k;
        const dd = document.createElement("dd"); dd.textContent = v;
        return [dt, dd];
      }));
      busy = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitBtn.removeAttribute("aria-busy");
      form.removeAttribute("aria-busy");
      submitLabel.textContent = "Request appointment";
      form.hidden = true;
      success.hidden = false;
      success.classList.remove("is-entering");
      void success.offsetWidth;
      success.classList.add("is-entering");
      $("#success-title").focus({ preventScroll: true });
      const card = $(".appt-card");
      const top = card.getBoundingClientRect().top;
      if (top < header.offsetHeight) window.scrollTo({ top: window.scrollY + top - header.offsetHeight - 16, behavior: scrollBehavior() });
    }, 1100);
  });

  function showForm() {
    if (!form.hidden) return;
    form.reset();
    fields.forEach(clearField);
    updateCount();
    status.hidden = true;
    success.hidden = true;
    form.hidden = false;
  }
  $("#appt-reset").addEventListener("click", () => {
    showForm();
    $("#f-name").focus();
  });

  /* ---------- Today's row in the demo hours ---------- */
  try {
    const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short" }).format(new Date());
    const idx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
    $$("#hours tr").forEach((tr) => {
      if (tr.dataset.days.split(",").map(Number).includes(idx)) {
        tr.classList.add("is-today");
        const th = $("th", tr);
        th.setAttribute("aria-label", `${th.textContent} (today in Raleigh)`);
      }
    });
  } catch (_) { /* Intl time zones unsupported: skip the highlight */ }

  /* ---------- Back to top ---------- */
  $("#to-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    history.replaceState(null, "", location.pathname + location.search);
    focusTarget($("#hero-title"));
  });

  /* ---------- Subtle reveal on scroll ---------- */
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const targets = $$(".section-head, .why-item, .about-copy, .about-collage, .visit-step, .review, .faq-intro, .contact-map");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i % 4) * 60}ms`;
      io.observe(el);
    });
  }

  /* Opening the page with #appointment etc. lands correctly once fonts settle */
  if (location.hash) {
    const t = document.getElementById(location.hash.slice(1));
    if (t) window.addEventListener("load", () => t.scrollIntoView({ block: "start" }), { once: true });
  }
})();
