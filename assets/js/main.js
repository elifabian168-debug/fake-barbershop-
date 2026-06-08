/* =============================================================
   MIDNIGHT FADE — interactions
   Vanilla JS, no dependencies.
   ============================================================= */
(function () {
  "use strict";

  /* -----------------------------------------------------------
     ⚙️  BOOKSY CONFIG  —  OWNER: EDIT THESE TWO LINES
     -----------------------------------------------------------
     1. BOOKSY_URL    → your shop's public Booksy booking link.
                        Find it on your Booksy business dashboard
                        (Share → "Copy your Booksy link"), e.g.
                        "https://booksy.com/en-us/123456_midnight-fade_barber-shop_..._los-angeles"
     2. BOOKSY_WIDGET → optional embedded widget snippet. On Booksy:
                        Marketing → Booksy Widget → copy the values.
                        Leave id as "REPLACE_ME" to show the styled
                        fallback card (the buttons still work via URL).

     Until BOOKSY_URL is set to a real link, every "Book" button
     gracefully points customers to call/text instead.
  ----------------------------------------------------------- */
  var BOOKSY_URL = "REPLACE_ME"; // e.g. "https://booksy.com/en-us/XXXXXX_midnight-fade..."
  var BOOKSY_WIDGET = {
    id: "REPLACE_ME",            // numeric business id from the Booksy widget snippet
    src: "https://booksy.com/widget/code.js" // Booksy's widget loader (don't change unless Booksy tells you to)
  };
  var PHONE = "+14243322211";
  var PHONE_DISPLAY = "424-332-2211";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var booksyReady = BOOKSY_URL && BOOKSY_URL !== "REPLACE_ME";

  document.addEventListener("DOMContentLoaded", function () {
    wireBookButtons();
    mountBooksy();
    startClock();
    initReveals();
    initNav();
    initClockTicks();
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  });

  /* ---- Book buttons: point to Booksy if configured, else call ---- */
  function wireBookButtons() {
    var buttons = document.querySelectorAll("[data-book]");
    buttons.forEach(function (b) {
      if (booksyReady) {
        b.setAttribute("href", BOOKSY_URL);
        b.setAttribute("target", "_blank");
        b.setAttribute("rel", "noopener");
      } else {
        // No Booksy link yet → in-page anchors keep scrolling to #visit,
        // but the primary Booksy CTAs become a call so customers aren't stranded.
        if (b.getAttribute("href") === "#" || b.classList.contains("js-book-direct")) {
          b.setAttribute("href", "tel:" + PHONE);
        }
      }
    });
  }

  /* ---- Booksy widget: official embed, or styled fallback card ---- */
  function mountBooksy() {
    var mount = document.getElementById("booksy-widget");
    if (!mount) return;

    if (BOOKSY_WIDGET.id && BOOKSY_WIDGET.id !== "REPLACE_ME") {
      // Load Booksy's official widget. (Markup per Booksy's embed instructions.)
      var holder = document.createElement("div");
      holder.setAttribute("data-booksy-widget", BOOKSY_WIDGET.id);
      mount.appendChild(holder);
      var s = document.createElement("script");
      s.async = true;
      s.src = BOOKSY_WIDGET.src + "?id=" + encodeURIComponent(BOOKSY_WIDGET.id);
      s.onerror = function () { mount.innerHTML = ""; mount.appendChild(fallbackCard()); };
      document.body.appendChild(s);
      return;
    }
    mount.appendChild(fallbackCard());
  }

  function fallbackCard() {
    var wrap = document.createElement("div");
    wrap.className = "booksy-fallback";
    var configured = booksyReady;
    wrap.innerHTML =
      '<span class="badge">◆ ' + (configured ? "Booking via Booksy" : "Booksy — setup pending") + '</span>' +
      '<p>' + (configured
        ? "Tap below to choose your service, barber, and time on Booksy. Confirmed instantly."
        : "Online booking opens here once the Booksy link is connected. In the meantime, lock in your chair the fastest way — call or text us.") +
      '</p>' +
      '<a class="btn btn--lg" href="' + (configured ? BOOKSY_URL : "tel:" + PHONE) + '"' +
        (configured ? ' target="_blank" rel="noopener"' : "") + '>' +
        (configured ? "Open Booksy →" : "Call " + PHONE_DISPLAY) + '</a>' +
      (configured ? "" : '<p class="note">Owner: add your Booksy link in <code>assets/js/main.js</code> (BOOKSY_URL) to embed live booking here.</p>');
    return wrap;
  }

  /* ---- Live LA clock + OPEN/CLOSED (3PM–2AM) ---- */
  var OPEN_HOUR = 15; // 3PM
  var CLOSE_HOUR = 2; // 2AM (next day)

  function laParts() {
    // Get current hour/minute in America/Los_Angeles regardless of viewer TZ.
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "2-digit", minute: "2-digit", weekday: "short", hour12: true, hourCycle: "h12"
    });
    var p = {};
    fmt.formatToParts(new Date()).forEach(function (part) { p[part.type] = part.value; });
    // 24h hour for open/closed logic
    var h24 = parseInt(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", hour: "2-digit", hour12: false, hourCycle: "h23"
    }).format(new Date()), 10);
    return { display: (p.hour || "12") + ":" + (p.minute || "00") + " " + (p.dayPeriod || "").toUpperCase(), h24: h24 };
  }

  function dayToIndex() {
    // helper returns LA weekday index 0=Sun..6=Sat
    var wd = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "long" }).format(new Date());
    var map = { Sunday:0, Monday:1, Tuesday:2, Wednesday:3, Thursday:4, Friday:5, Saturday:6 };
    return map[wd] != null ? map[wd] : 0;
  }

  function isOpen(h24) {
    // Open from 15:00 up to (but not including) 02:00 the next morning.
    return h24 >= OPEN_HOUR || h24 < CLOSE_HOUR;
  }

  function startClock() {
    update();
    if (!prefersReduced) setInterval(update, 30 * 1000);

    function update() {
      var parts = laParts();
      var open = isOpen(parts.h24);

      var timeEl = document.getElementById("laTime");
      if (timeEl) timeEl.textContent = parts.display;

      var line = parts.h24 < OPEN_HOUR && parts.h24 >= CLOSE_HOUR
        ? "Opens 3:00 PM"
        : (open ? "Open now · til 2 AM" : "Closed · opens 3 PM");

      var openLine = document.getElementById("openLine");
      if (openLine) { openLine.textContent = line; openLine.setAttribute("data-open", String(open)); }

      var badge = document.getElementById("statusBadge");
      if (badge) {
        badge.setAttribute("data-open", String(open));
        var label = badge.querySelector(".status-label");
        if (label) label.textContent = open ? "Open till 2 AM" : "Opens 3 PM";
      }

      highlightToday();
    }
  }

  function highlightToday() {
    var idx = dayToIndex();
    document.querySelectorAll("#hoursList li").forEach(function (li) {
      li.classList.toggle("now", parseInt(li.getAttribute("data-day"), 10) === idx);
    });
  }

  /* ---- Decorative clock ticks ---- */
  function initClockTicks() {
    var holder = document.getElementById("clockTicks");
    if (!holder) return;
    for (var i = 0; i < 12; i++) {
      var tick = document.createElement("i");
      tick.style.transform = "rotate(" + (i * 30) + "deg)";
      tick.style.transformOrigin = "50% 0";
      tick.style.left = "50%";
      tick.style.top = "0";
      tick.style.height = "100%";
      tick.style.width = "0";
      // place a short mark via box-shadow trick: use a child
      var mark = document.createElement("span");
      mark.style.cssText = "position:absolute;top:7px;left:-0.75px;width:1.5px;height:10px;background:color-mix(in srgb,var(--gold) 40%,transparent);display:block;";
      tick.appendChild(mark);
      holder.appendChild(tick);
    }
  }

  /* ---- Scroll reveal ---- */
  function initReveals() {
    var items = document.querySelectorAll("[data-reveal]");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Nav: sticky bg + mobile toggle ---- */
  function initNav() {
    var nav = document.getElementById("nav");
    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");

    var onScroll = function () { nav.classList.toggle("is-stuck", window.scrollY > 24); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }
    if (links) {
      links.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          nav.classList.remove("is-open");
          if (toggle) toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }
})();
