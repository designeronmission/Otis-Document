/* Otis App Documentation — behaviour
   Requires Bootstrap 5 bundle (Offcanvas + Modal). */
(function () {
  "use strict";

  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- safe storage ---------- */
  function store(k, v) {
    try {
      if (v === undefined) return window.localStorage.getItem(k);
      window.localStorage.setItem(k, v);
    } catch (e) { return null; }
  }

  /* ---------- theme ---------- */
  var root = doc.documentElement;
  var saved = store("otis-docs-theme");
  if (saved === "dark") root.setAttribute("data-theme", "dark");
  var themeBtn = $("#themeToggle");
  function syncTheme() {
    var dark = root.getAttribute("data-theme") === "dark";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      var lbl = $("#themeLabel");
      if (lbl) lbl.textContent = dark ? "Enabled" : "Disabled";
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") === "dark";
      if (dark) root.removeAttribute("data-theme"); else root.setAttribute("data-theme", "dark");
      store("otis-docs-theme", dark ? "light" : "dark");
      syncTheme();
    });
  }
  syncTheme();

  /* ---------- sidebar groups ---------- */
  var groups = $$(".nav-group");
  groups.forEach(function (g) {
    var caret = $(".caret", g);
    if (caret) {
      caret.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        g.classList.toggle("is-open");
      });
    }
  });

  /* close the mobile offcanvas after choosing a link */
  var sidebarEl = $("#docSidebar");
  /* Bootstrap locks page scroll while the drawer is open, so wait until it
     has fully closed before jumping to the chosen section. */
  $$("#docNav a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (window.innerWidth < 992 && sidebarEl && window.bootstrap && sidebarEl.classList.contains("show")) {
        var oc = bootstrap.Offcanvas.getInstance(sidebarEl);
        var href = a.getAttribute("href");
        if (!oc) return;
        e.preventDefault();
        sidebarEl.addEventListener("hidden.bs.offcanvas", function once() {
          sidebarEl.removeEventListener("hidden.bs.offcanvas", once);
          var t = doc.querySelector(href);
          if (t) {
            t.scrollIntoView();
            try { history.replaceState(null, "", href); } catch (err) { /* file:// or sandboxed */ }
          }
        });
        oc.hide();
      }
    });
  });

  /* ---------- sidebar search ---------- */
  var search = $("#navSearch");
  var emptyMsg = $("#navEmpty");
  function filterNav(q) {
    q = (q || "").trim().toLowerCase();
    var any = false;
    groups.forEach(function (g) {
      var main = $(".nm", g).textContent.toLowerCase();
      var subs = $$(".nav-sub li", g);
      var hit = 0;
      subs.forEach(function (li) {
        var m = !q || li.textContent.toLowerCase().indexOf(q) > -1 || main.indexOf(q) > -1;
        li.style.display = m ? "" : "none";
        if (m) hit++;
      });
      var show = !q || main.indexOf(q) > -1 || hit > 0;
      g.style.display = show ? "" : "none";
      if (q && show) g.classList.add("is-open");
      if (show) any = true;
    });
    $$(".nav-label").forEach(function (l) { l.style.display = q ? "none" : ""; });
    if (emptyMsg) emptyMsg.style.display = any ? "none" : "block";
    if (!q) spy(true);
  }
  if (search) {
    search.addEventListener("input", function () { filterNav(search.value); });
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = $$("#docNav .nav-sub li").filter(function (li) { return li.style.display !== "none" && li.offsetParent; })[0];
        var link = first && $("a", first);
        if (link) { link.click(); }
      }
      if (e.key === "Escape") { search.value = ""; filterNav(""); search.blur(); }
    });
  }
  doc.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/input|textarea|select/i.test((doc.activeElement || {}).tagName || "")) {
      e.preventDefault();
      if (window.innerWidth < 992 && sidebarEl && window.bootstrap) bootstrap.Offcanvas.getOrCreateInstance(sidebarEl).show();
      if (search) setTimeout(function () { search.focus(); }, 60);
    }
  });

  /* ---------- scroll spy ---------- */
  var spyTargets = $$("[data-spy]");
  var crumbSec = $("#crumbSection"), crumbBlk = $("#crumbBlock"), crumbSep = $("#crumbSep");
  var navLinks = {};
  $$("#docNav a[href^='#']").forEach(function (a) { navLinks[a.getAttribute("href").slice(1)] = a; });
  var activeId = null, ticking = false;

  function spy(force) {
    var offset = 140, current = null;
    for (var i = 0; i < spyTargets.length; i++) {
      var r = spyTargets[i].getBoundingClientRect();
      if (r.top - offset <= 0) current = spyTargets[i]; else break;
    }
    if (!current) current = spyTargets[0];
    var id = current.id;
    if (id === activeId && !force) return;
    activeId = id;

    $$("#docNav a.active").forEach(function (a) { a.classList.remove("active"); });
    var sec = current.getAttribute("data-section") || id;
    var link = navLinks[id];
    if (link) link.classList.add("active");

    groups.forEach(function (g) {
      var on = g.getAttribute("data-group") === sec;
      g.classList.toggle("is-active", on);
      if (on && !(search && search.value)) g.classList.add("is-open");
      else if (!on && !(search && search.value)) g.classList.remove("is-open");
    });

    var secTitle = current.getAttribute("data-section-title") || current.getAttribute("data-title") || "";
    var blkTitle = current.hasAttribute("data-block") ? current.getAttribute("data-title") : "";
    if (crumbSec) crumbSec.textContent = secTitle;
    if (crumbBlk) crumbBlk.textContent = blkTitle;
    if (crumbSep) crumbSep.style.display = blkTitle ? "" : "none";

    var target = link || (navLinks[sec]);
    var nav = $("#docNav");
    if (target && nav) {
      var tr = target.getBoundingClientRect(), nr = nav.getBoundingClientRect();
      if (tr.top < nr.top + 40 || tr.bottom > nr.bottom - 40) {
        nav.scrollTo({ top: nav.scrollTop + (tr.top - nr.top) - nr.height / 2, behavior: "smooth" });
      }
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () {
        spy(false);
        var h = doc.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
        var bar = $("#readingProgress");
        if (bar) bar.style.width = p + "%";
        var fab = $("#fabTop");
        if (fab) fab.classList.toggle("show", h.scrollTop > 700);
        ticking = false;
      });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  var fabTop = $("#fabTop");
  if (fabTop) fabTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  var topLink = $("#crumbTop");
  if (topLink) topLink.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  spy(true); onScroll();

  /* ---------- reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("in"); });
  }

  /* ---------- lightbox ---------- */
  var shots = $$(".shot[data-full]");
  var lbEl = $("#lightbox");
  var lb = lbEl && window.bootstrap ? new bootstrap.Modal(lbEl) : null;
  var idx = 0;
  function openShot(i) {
    if (!lb) return;
    idx = (i + shots.length) % shots.length;
    var s = shots[idx];
    $("#lbImg").src = s.getAttribute("data-full");
    $("#lbImg").alt = s.getAttribute("data-title") || "";
    $("#lbTitle").textContent = s.getAttribute("data-title") || "";
    $("#lbSection").textContent = s.getAttribute("data-section") || "";
    $("#lbDesc").textContent = s.getAttribute("data-desc") || "";
    $("#lbCount").textContent = "Screen " + (idx + 1) + " of " + shots.length;
    $("#lbPhone").scrollTop = 0;
    lb.show();
  }
  shots.forEach(function (s, i) {
    var target = $(".phone-screen", s);
    target.setAttribute("tabindex", "0");
    target.setAttribute("role", "button");
    target.setAttribute("aria-label", "Open " + (s.getAttribute("data-title") || "screen") + " full size");
    target.addEventListener("click", function () { openShot(i); });
    target.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openShot(i); } });
  });
  if (lbEl) {
    $("#lbPrev").addEventListener("click", function () { openShot(idx - 1); });
    $("#lbNext").addEventListener("click", function () { openShot(idx + 1); });
    lbEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") openShot(idx + 1);
      if (e.key === "ArrowLeft") openShot(idx - 1);
    });
  }

  /* ---------- copy swatches ---------- */
  var toast = $("#copyToast"), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    $("span", toast).textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1700);
  }
  $$("[data-copy]").forEach(function (el) {
    el.addEventListener("click", function () {
      var v = el.getAttribute("data-copy");
      var done = function () { showToast("Copied " + v); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(done, done);
      } else { done(); }
    });
  });

  /* anchor "copy link" buttons on headings */
  $$(".anchor").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var url = location.href.split("#")[0] + a.getAttribute("href");
      history.replaceState(null, "", a.getAttribute("href"));
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(function () {});
      showToast("Link copied");
    });
  });
})();
