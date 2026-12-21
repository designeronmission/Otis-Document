/* Otis screens gallery — theme, module filter, full-size viewer */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }

  /* ---------- theme (page chrome) ---------- */
  var themeBtn = $("#themeBtn");
  function applyTheme(t) {
    if (t === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    if (themeBtn) {
      var light = t === "light";
      themeBtn.querySelector("i").className = "bi " + (light ? "bi-moon-stars-fill" : "bi-sun-fill");
      themeBtn.querySelector("span").textContent = light ? "Dark Theme" : "Light Theme";
      themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
    }
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#f5f8fd" : "#041334");
  }
  applyTheme(store("otis-screens-theme") === "light" ? "light" : "dark");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next); store("otis-screens-theme", next);
  });

  /* ---------- module filter ---------- */
  var chips = $$(".chip[data-module]");
  var modules = $$(".module");
  function setFilter(id, scroll) {
    chips.forEach(function (c) {
      var on = c.getAttribute("data-module") === id;
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    modules.forEach(function (m) { m.hidden = !(id === "all" || m.id === id); });
    if (scroll) {
      var top = $("#gallery").getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: "smooth" });
    }
    try { history.replaceState(null, "", id === "all" ? location.pathname : "#" + id); } catch (e) { /* file:// */ }
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () { setFilter(c.getAttribute("data-module"), true); });
  });
  var hash = (location.hash || "").slice(1);
  if (hash && doc.getElementById(hash) && doc.getElementById(hash).classList.contains("module")) setFilter(hash, false);

  /* ---------- viewer ---------- */
  var el = $("#viewer");
  var modal = el && window.bootstrap ? new bootstrap.Modal(el) : null;
  var list = [], idx = 0;

  function visibleScreens() {
    return $$(".screen").filter(function (s) { return !s.closest(".module").hidden; });
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    var s = list[idx];
    var img = $("#vImg");
    img.src = s.getAttribute("data-full");
    img.alt = s.getAttribute("data-name");
    $("#vName").textContent = s.getAttribute("data-name");
    $("#vMod").textContent = s.getAttribute("data-mod");
    var n = String(idx + 1), t = String(list.length);
    $("#vNum").textContent = n;
    $("#vTot").textContent = t;
    $("#vSmall").textContent = s.getAttribute("data-name") + " · " + n + " / " + t;
    $("#vPhone").scrollTop = 0;
  }
  function open(screen) {
    if (!modal) return;
    list = visibleScreens();
    show(list.indexOf(screen));
    modal.show();
  }
  $$(".screen .open").forEach(function (b) {
    b.addEventListener("click", function () { open(b.closest(".screen")); });
  });
  if (el) {
    $("#vPrev").addEventListener("click", function () { show(idx - 1); });
    $("#vNext").addEventListener("click", function () { show(idx + 1); });
    doc.addEventListener("keydown", function (e) {
      if (!el.classList.contains("show")) return;
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
    /* touch swipe */
    var x0 = null;
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 70) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    /* click on backdrop area (outside phone/controls) closes */
    el.addEventListener("click", function (e) {
      if (e.target.classList.contains("vbody") || e.target.classList.contains("modal-dialog") || e.target === el) modal.hide();
    });
  }

  var up = $("#toTop");
  if (up) up.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
})();
