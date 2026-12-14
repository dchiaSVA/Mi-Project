/* ── Lenis smooth scroll ── */

(function () {
  // Reduce motion: keep the browser's normal scrolling
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js';
  script.onload = function () {
    document.documentElement.style.scrollBehavior = 'auto';
    var lenis = new Lenis({ lerp: 0.15 });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  };
  document.head.appendChild(script);
})();


/* ── Sidebar labels over the dark problem band ──
   Gray labels nearly vanish on the band (about 1:1 on Cooking's orange,
   2:1 on GreenThumb's green), so they switch to cream while over it. */

(function () {
  var nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  var links = nav.querySelectorAll('a');
  var ticking = false;
  function check() {
    ticking = false;
    var bands = Array.prototype.map.call(document.querySelectorAll('.problem-band'), function (b) {
      return b.getBoundingClientRect();
    });
    Array.prototype.forEach.call(links, function (a) {
      var r = a.getBoundingClientRect();
      var y = r.top + r.height / 2;
      var on = bands.some(function (b) { return y >= b.top && y <= b.bottom; });
      a.classList.toggle('on-band', on);
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  }, { passive: true });
  window.addEventListener('resize', check);
  check();
})();


/* ── Fetched components ── */

(function () {
  var navEl = document.getElementById('nav-placeholder');
  if (navEl) {
    fetch('./components/nav.html')
      .then(function (r) { return r.text(); })
      .then(function (html) { navEl.outerHTML = html; })
      .catch(function (err) { console.error('Nav load failed:', err); });
  }

  var footerEl = document.getElementById('footer-placeholder');
  if (footerEl) {
    fetch('./components/footer.html')
      .then(function (r) { return r.text(); })
      .then(function (html) { footerEl.outerHTML = html; })
      .catch(function (err) { console.error('Footer load failed:', err); });
  }
})();
