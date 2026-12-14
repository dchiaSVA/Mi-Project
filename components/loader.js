/* ── Lenis smooth scroll ── */

(function () {
  // Reduce motion: keep the browser's normal scrolling
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js';
  script.onload = function () {
    document.documentElement.style.scrollBehavior = 'auto';
    var lenis = new Lenis({ lerp: 0.15 });
    window.__lenis = lenis;   // arrow-nav.js scrolls through it so the glide matches
    if (window.gsap) {
      // Run Lenis on GSAP's clock so scroll-linked animations never lag behind the scroll
      if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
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


/* ── Arrow-key reading (components/arrow-nav.js) ── */

(function () {
  var s = document.createElement('script');
  s.src = './components/arrow-nav.js';
  document.head.appendChild(s);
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


/* ── Top nav: hides while scrolling down, comes back on any scroll up ──
   Stays put near the top of the page, while the Work menu is open, and
   whenever keyboard focus is inside it. */

(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var lastY = window.scrollY;
  var ticking = false;

  function show() { header.classList.remove('is-hidden'); }

  function update() {
    ticking = false;
    var y = window.scrollY;
    var delta = y - lastY;
    if (Math.abs(delta) < 6) return;          // ignore tiny jitters
    lastY = y;
    header.classList.add('nav-autohide');      // from here on, our transition owns the header
    var menuOpen = header.querySelector('.work-menu.is-open');
    var hasFocus = header.contains(document.activeElement);
    if (y < header.offsetHeight + 40 || delta < 0 || menuOpen || hasFocus) show();
    else header.classList.add('is-hidden');
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  header.addEventListener('focusin', show);
})();
