(function () {
  "use strict";

  var DESIGNS = [
    { slug: "swiss", name: "Swiss", note: "Grid / one red accent", colors: ["#f1efe9", "#111110", "#e30613"] },
    { slug: "minimal", name: "Minimal", note: "Quiet / serif / whitespace", colors: ["#fbfaf7", "#151412", "#9c3a2b"] },
    { slug: "maximal", name: "Maximal", note: "Collage / acid / loud", colors: ["#120c18", "#ff3f8e", "#ffd23f", "#35e7ff"] },
    { slug: "brutal", name: "Brutal", note: "Raw / borders / default web", colors: ["#f1f0ec", "#000000", "#e8ff00", "#0000ee"] },
    { slug: "cyber", name: "Cyberpunk", note: "HUD / neon / terminal", colors: ["#05060a", "#00f0ff", "#ff2e97", "#c6ff00"] },
    { slug: "retro", name: "Retro", note: "1970s print / warm paper", colors: ["#f2e4c9", "#cf4a21", "#e3a72f", "#6d7749"] },
    { slug: "liquid", name: "Liquid", note: "Glass / gradient mesh", colors: ["#eef1fb", "#7c5cff", "#00b8f0", "#ff6ea8"] },
    { slug: "os", name: "Madhav OS", note: "A desktop, not a website", colors: ["#0a0f22", "#7b5cff", "#35e0ff", "#ff6ea8"] }
  ];

  var script = document.currentScript;
  if (!script) {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (/switcher\.js(\?|$)/.test(scripts[i].src)) { script = scripts[i]; break; }
    }
  }
  var base = location.href.replace(/[^/]*$/, "");
  if (script && script.src) {
    try { base = new URL(".", script.src).href; } catch (err) {}
  }

  var current = null;
  var parts = location.pathname.split("/");
  for (var p = parts.length - 1; p >= 0; p--) {
    if (parts[p] === "redesign") {
      var seg = parts[p + 1];
      if (seg && seg.indexOf(".") === -1) current = seg;
      break;
    }
  }
  if (!DESIGNS.some(function (d) { return d.slug === current; })) current = null;
  if (current) {
    try { localStorage.setItem("mk-design", current); } catch (err) {}
  }

  /* Preserve the site's existing Google Analytics property. */
  if (location.protocol !== "file:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !window.gtag) {
    var gaId = "G-ND8K0HX9NS";
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + gaId;
    document.head.appendChild(ga);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", gaId);
  }

  function boot() {
    if (document.getElementById("mk-sw-tab")) return;

    var tab = document.createElement("button");
    tab.type = "button";
    tab.id = "mk-sw-tab";
    tab.className = "mk-sw-tab";
    tab.setAttribute("aria-label", "Switch design");
    tab.title = "Switch design";
    tab.setAttribute("aria-expanded", "false");
    tab.setAttribute("aria-controls", "mk-sw-panel");
    tab.setAttribute("aria-haspopup", "dialog");
    tab.textContent = "Designs";

    var overlay = document.createElement("div");
    overlay.className = "mk-sw-overlay";
    overlay.hidden = true;

    var panel = document.createElement("aside");
    panel.id = "mk-sw-panel";
    panel.className = "mk-sw-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Choose a design");
    panel.hidden = true;

    var items = DESIGNS.map(function (d, idx) {
      var isCurrent = d.slug === current;
      var dots = d.colors.map(function (c) {
        return '<i style="background:' + c + '"></i>';
      }).join("");
      return '<a class="mk-sw-item' + (isCurrent ? " is-current" : "") + '" href="' + base + d.slug + '/index.html" data-slug="' + d.slug + '"' + (isCurrent ? ' aria-current="page"' : "") + '>' +
        '<span class="mk-sw-num">' + String(idx + 1).padStart(2, "0") + '</span>' +
        '<span class="mk-sw-dots" aria-hidden="true">' + dots + '</span>' +
        '<span class="mk-sw-body"><span class="mk-sw-name">' + d.name + '</span><span class="mk-sw-note">' + d.note + '</span></span>' +
        '</a>';
    }).join("");

    panel.innerHTML =
      '<div class="mk-sw-head">' +
        '<div><p class="mk-sw-kicker">Portfolio directions</p><h2 class="mk-sw-title">Pick a design</h2></div>' +
        '<button type="button" class="mk-sw-close" aria-label="Close design menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>' +
      '</div>' +
      '<nav class="mk-sw-list" aria-label="Designs">' + items + '</nav>' +
      '<div class="mk-sw-foot">' +
        '<a class="mk-sw-overview" href="' + base + 'index.html"><span>All directions</span><span aria-hidden="true">↗</span></a>' +
        '<div class="mk-sw-cycle">' +
          '<button type="button" class="mk-sw-prev">← Previous</button>' +
          '<button type="button" class="mk-sw-next">Next →</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(tab);
    document.body.appendChild(overlay);
    document.body.appendChild(panel);

    var closeBtn = panel.querySelector(".mk-sw-close");
    var panelOpen = false;
    var closeTimer = null;

    function openPanel() {
      if (panelOpen) return;
      panelOpen = true;
      window.clearTimeout(closeTimer);
      panel.hidden = false;
      overlay.hidden = false;
      tab.setAttribute("aria-expanded", "true");
      tab.tabIndex = -1;
      document.body.classList.add("mk-sw-lock");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          document.body.classList.add("mk-sw-open");
        });
      });
      closeBtn.focus();
    }

    function closePanel() {
      if (!panelOpen) return;
      panelOpen = false;
      document.body.classList.remove("mk-sw-open");
      document.body.classList.remove("mk-sw-lock");
      tab.setAttribute("aria-expanded", "false");
      tab.tabIndex = 0;
      closeTimer = window.setTimeout(function () {
        panel.hidden = true;
        overlay.hidden = true;
      }, 300);
      tab.focus();
    }

    function step(dir) {
      var at = -1;
      for (var j = 0; j < DESIGNS.length; j++) {
        if (DESIGNS[j].slug === current) { at = j; break; }
      }
      var next = at === -1 ? (dir > 0 ? 0 : DESIGNS.length - 1) : (at + dir + DESIGNS.length) % DESIGNS.length;
      window.location.href = base + DESIGNS[next].slug + "/index.html";
    }

    tab.addEventListener("click", openPanel);
    overlay.addEventListener("click", closePanel);
    closeBtn.addEventListener("click", closePanel);
    panel.querySelector(".mk-sw-prev").addEventListener("click", function () { step(-1); });
    panel.querySelector(".mk-sw-next").addEventListener("click", function () { step(1); });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panelOpen) {
        e.preventDefault();
        closePanel();
      }
    });

    panel.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !panelOpen) return;
      var focusable = panel.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
