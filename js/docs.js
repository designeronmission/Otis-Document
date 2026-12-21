/* Otis screens documentation: theme, nav groups, scroll-spy, search, lightbox */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme (top-right switch) */
  var tg = $("#themeToggle"), tl = $("#themeLabel");
  function theme(t) {
    if (t === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    tg.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    if (tl) tl.textContent = t === "dark" ? "Light Theme" : "Dark Theme";
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "dark" ? "#061430" : "#07285e");
    swapShots(t);
  }
  /* screens that have a dark-theme capture swap their image with the theme */
  function swapShots(t) {
    $$("img[data-dark]").forEach(function (im) {
      if (!im.hasAttribute("data-light")) im.setAttribute("data-light", im.getAttribute("src"));
      var want = t === "dark" ? im.getAttribute("data-dark") : im.getAttribute("data-light");
      if (im.getAttribute("src") !== want) im.setAttribute("src", want);
    });
  }
  function isDark() { return root.getAttribute("data-theme") === "dark"; }
  theme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  tg.addEventListener("click", function () {
    var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    theme(n); store("otis-docs-theme", n);
  });

  /* nav groups */
  var groups = $$(".nav-group");
  function openGroup(g, only) {
    groups.forEach(function (x) { if (x === g) x.classList.add("is-open"); else if (only && !$("#navSearch").value) x.classList.remove("is-open"); });
  }
  $$(".nav-main .caret").forEach(function (c) {
    c.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); c.closest(".nav-group").classList.toggle("is-open"); });
  });
  var off = $("#docSidebar");
  $$(".doc-nav a").forEach(function (a) {
    a.addEventListener("click", function () {
      var oc = window.bootstrap && off ? bootstrap.Offcanvas.getInstance(off) : null;
      if (oc && getComputedStyle($(".mobile-bar")).display !== "none") oc.hide();
    });
  });

  /* scroll-spy + crumb + progress */
  var spies = $$("[data-spy]"), cur = null;
  var crumbS = $("#crumbSection"), crumbB = $("#crumbBlock"), crumbSep = $("#crumbSep");
  var bar = $("#readingProgress"), fab = $("#fabTop");
  function spy() {
    var y = window.scrollY + 150, sec = spies[0], blk = null;
    spies.forEach(function (s) {
      var top = s.getBoundingClientRect().top + window.scrollY;
      if (top > y) return;
      if (s.hasAttribute("data-block")) blk = s; else sec = s;
    });
    var key = sec.id + "|" + (blk ? blk.id : "");
    if (key !== cur) {
      cur = key;
      var gid = sec.getAttribute("data-section");
      groups.forEach(function (g) { g.classList.toggle("is-active", g.getAttribute("data-group") === gid); });
      var g = $('.nav-group[data-group="' + gid + '"]'); if (g) openGroup(g, true);
      $$(".nav-sub a.active").forEach(function (a) { a.classList.remove("active"); });
      if (blk) {
        var a = $('.nav-sub a[href="#' + blk.id + '"]');
        if (a) {
          a.classList.add("active");
          var nav = $("#docNav"), r = a.getBoundingClientRect(), nr = nav.getBoundingClientRect();
          if (r.top < nr.top + 20 || r.bottom > nr.bottom - 20) nav.scrollTop += r.top - nr.top - nr.height / 2;
        }
      }
      crumbS.textContent = sec.getAttribute("data-section-title") || sec.getAttribute("data-title");
      var bt = blk ? blk.getAttribute("data-title") : "";
      crumbB.textContent = bt; crumbSep.style.display = bt ? "" : "none";
    }
    var h = root.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + "%";
    fab.classList.toggle("show", window.scrollY > 600);
  }
  var tick = false;
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; spy(); }); } }, { passive: true });
  window.addEventListener("load", spy); spy();
  fab.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* reveal */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (r) { io.observe(r); });
  } else $$(".reveal").forEach(function (r) { r.classList.add("in"); });

  /* flash target on jump */
  window.addEventListener("hashchange", function () {
    var t = d.getElementById(location.hash.slice(1));
    if (t && t.classList.contains("shot")) { t.classList.add("flash"); setTimeout(function () { t.classList.remove("flash"); }, 1600); }
  });
  $$(".anchor").forEach(function (a) {
    a.addEventListener("click", function () {
      try { navigator.clipboard.writeText(location.href.split("#")[0] + a.getAttribute("href")); } catch (e) { /* ignore */ }
    });
  });

  /* sidebar search */
  var q = $("#navSearch"), empty = $("#navEmpty");
  q.addEventListener("input", function () {
    var v = q.value.trim().toLowerCase(), any = false;
    groups.forEach(function (g) {
      var name = $(".nm", g).textContent.toLowerCase(), hit = 0;
      $$(".nav-sub li", g).forEach(function (li) {
        var ok = !v || name.indexOf(v) > -1 || li.textContent.toLowerCase().indexOf(v) > -1;
        li.hidden = !ok; if (ok) hit++;
      });
      g.hidden = !!v && !hit;
      if (v && hit) { g.classList.add("is-open"); any = true; }
    });
    empty.style.display = v && !any ? "block" : "none";
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/input|textarea/i.test(e.target.tagName) && !d.body.classList.contains("modal-open")) { e.preventDefault(); q.focus(); }
    if (e.key === "Escape" && d.activeElement === q) { q.value = ""; q.dispatchEvent(new Event("input")); q.blur(); }
  });

  /* lightbox */
  var shots = $$(".shot[data-full]"), idx = 0, lbEl = $("#lightbox");
  var modal = lbEl && window.bootstrap ? new bootstrap.Modal(lbEl) : null;
  function show(i) {
    idx = (i + shots.length) % shots.length;
    var s = shots[idx], img = $("#lbImg");
    img.src = (isDark() && s.getAttribute("data-full-dark")) || s.getAttribute("data-full"); img.alt = s.getAttribute("data-title");
    $("#lbTitle").textContent = s.getAttribute("data-title");
    $("#lbSection").textContent = s.getAttribute("data-section");
    $("#lbCount").textContent = "Screen " + (idx + 1) + " of " + shots.length;
    $("#lbDesc").textContent = s.getAttribute("data-desc");
    $("#lbPhone").scrollTop = 0;
  }
  function open(s) { if (!modal) return; show(shots.indexOf(s)); modal.show(); }
  shots.forEach(function (s) {
    s.addEventListener("click", function () { open(s); });
    s.setAttribute("tabindex", "0"); s.setAttribute("role", "button");
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(s); } });
  });
  $("#lbPrev").addEventListener("click", function () { show(idx - 1); });
  $("#lbNext").addEventListener("click", function () { show(idx + 1); });
  d.addEventListener("keydown", function (e) {
    if (!lbEl.classList.contains("show")) return;
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
  var x0 = null;
  lbEl.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lbEl.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 70) show(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
