(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var windows = Array.prototype.slice.call(document.querySelectorAll(".window"));
  var dockApps = Array.prototype.slice.call(document.querySelectorAll(".dock-app[data-open]"));
  var triggerEls = Array.prototype.slice.call(document.querySelectorAll("[data-open]"));
  var titleEl = document.getElementById("mb-title");
  var zTop = 30;
  var lastWin = null;
  var desktopQuery = window.matchMedia("(min-width: 861px)");

  /* Boot */
  var boot = document.getElementById("boot");
  function dismissBoot() {
    if (boot) boot.classList.add("done");
  }
  if (boot) {
    boot.addEventListener("click", dismissBoot);
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || window.location.search.indexOf("noboot") !== -1) {
      dismissBoot();
    } else {
      window.setTimeout(dismissBoot, 1500);
    }
  }

  /* Clock and date */
  var clockEl = document.getElementById("mb-clock");
  var dateEl = document.getElementById("mb-date");
  function setClock() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    if (clockEl) clockEl.textContent = hh + ":" + mm;
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short"
      });
    }
  }
  setClock();
  window.setInterval(setClock, 30000);

  function winById(id) {
    return document.getElementById(id);
  }

  function updateIndicators() {
    dockApps.forEach(function (app) {
      var win = winById(app.getAttribute("data-open"));
      if (win) app.classList.toggle("running", win.classList.contains("open"));
    });
  }

  function fitWindow(win) {
    if (!desktopQuery.matches || win.classList.contains("zoom")) return;
    var sRect = stage.getBoundingClientRect();
    var wRect = win.getBoundingClientRect();
    var margin = 12;
    var left = win.offsetLeft;
    var top = win.offsetTop;
    if (left + win.offsetWidth > sRect.width - margin) {
      left = Math.max(margin, sRect.width - win.offsetWidth - margin);
    }
    if (left < margin) left = margin;
    if (top + Math.min(win.offsetHeight, sRect.height - margin) > sRect.height - margin) {
      top = Math.max(margin, sRect.height - Math.min(win.offsetHeight, sRect.height - 2 * margin) - margin);
    }
    if (top < margin) top = margin;
    win.style.left = left + "px";
    win.style.top = top + "px";
  }

  function focusWin(win) {
    if (!win) return;
    zTop += 1;
    win.style.zIndex = zTop;
    lastWin = win;
    var heading = win.querySelector(".wtitle");
    if (titleEl && heading) titleEl.textContent = heading.textContent;
  }

  function openWin(id) {
    var win = winById(id);
    if (!win) return;
    win.classList.add("open");
    focusWin(win);
    fitWindow(win);
    updateIndicators();
    win.focus({ preventScroll: true });
  }

  function closeWin(win) {
    if (!win) return;
    win.classList.remove("open");
    win.classList.remove("zoom");
    win.style.zIndex = "";
    if (lastWin === win) lastWin = null;
    updateIndicators();
  }

  /* Open triggers */
  triggerEls.forEach(function (el) {
    el.addEventListener("click", function () {
      var id = el.getAttribute("data-open");
      openWin(id);
    });
  });

  /* Window controls */
  windows.forEach(function (win) {
    win.addEventListener("pointerdown", function () {
      focusWin(win);
    });

    var closeBtn = win.querySelector("[data-close]");
    var minBtn = win.querySelector("[data-min]");
    var zoomBtn = win.querySelector("[data-zoom]");

    if (closeBtn) closeBtn.addEventListener("click", function (e) { e.stopPropagation(); closeWin(win); });
    if (minBtn) minBtn.addEventListener("click", function (e) { e.stopPropagation(); closeWin(win); });
    if (zoomBtn) {
      zoomBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        win.classList.toggle("zoom");
        if (!win.classList.contains("zoom")) {
          win.style.left = "";
          win.style.top = "";
        }
        focusWin(win);
      });
    }
  });

  /* Drag */
  windows.forEach(function (win) {
    var bar = win.querySelector("[data-drag]");
    if (!bar) return;

    bar.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      if (!desktopQuery.matches) return;
      if (win.classList.contains("zoom")) return;

      focusWin(win);

      var sRect = stage.getBoundingClientRect();
      var wRect = win.getBoundingClientRect();
      var offsetX = e.clientX - wRect.left;
      var offsetY = e.clientY - wRect.top;

      win.style.left = (wRect.left - sRect.left) + "px";
      win.style.top = (wRect.top - sRect.top) + "px";

      try { bar.setPointerCapture(e.pointerId); } catch (err) {}

      function onMove(ev) {
        var x = ev.clientX - sRect.left - offsetX;
        var y = ev.clientY - sRect.top - offsetY;
        var maxX = sRect.width - Math.min(win.offsetWidth, sRect.width) - 8;
        var maxY = sRect.height - 48;
        x = Math.max(8 - win.offsetWidth + 120, Math.min(x, Math.max(8, maxX)));
        y = Math.max(0, Math.min(y, maxY));
        win.style.left = x + "px";
        win.style.top = y + "px";
      }

      function onUp() {
        bar.removeEventListener("pointermove", onMove);
        bar.removeEventListener("pointerup", onUp);
        bar.removeEventListener("pointercancel", onUp);
        try { bar.releasePointerCapture(e.pointerId); } catch (err) {}
      }

      bar.addEventListener("pointermove", onMove);
      bar.addEventListener("pointerup", onUp);
      bar.addEventListener("pointercancel", onUp);
    });
  });

  /* Keyboard */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lastWin && lastWin.classList.contains("open")) {
        closeWin(lastWin);
      }
    }
  });

  /* Keep windows on stage when desktop resizes */
  window.addEventListener("resize", function () {
    windows.forEach(function (win) {
      if (win.classList.contains("open")) fitWindow(win);
    });
  });

  updateIndicators();
})();
