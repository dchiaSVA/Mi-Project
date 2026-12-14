/* ── Arrow keys: read through the page ──
   Down moves to the next stop, Up to the previous one. Stops are headings,
   paragraphs, list items, stats, described images, and every link or button,
   in reading order. Text stops get tabindex="-1" only while they have focus,
   so Tab still goes link to link.

   Left alone (arrows do their normal thing): typing in a field, any modifier
   key, and the fixed site chrome (top nav, sidebar), which stays on Tab.
   Screen readers take the arrows for their own reading mode before the page
   sees them, so nothing changes there. */

(function () {
  var TEXT = [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'blockquote', 'figcaption',
    'dt', 'dd', 'dl > div',
    'img[alt]:not([alt=""])',
    // A stat read as one sr-only phrase, shown as separate hidden-from-AT pieces
    ':has(> .sr-only + [aria-hidden="true"])'
  ].join(',');
  var INTERACTIVE = [
    'a[href]', 'button:not([disabled])', 'summary',
    'input:not([type="hidden"])', 'select', 'textarea',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');
  var CHROME = '.site-header, #sidebar-nav, .skip-link, .scroll-top';
  var TOP_LINE = 96;              // clear of the top nav
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function visible(el) {
    if (el.closest('[aria-hidden="true"], [inert], [hidden]')) return false;
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;     // sr-only text is 1px
  }

  function isInteractive(el) { return el.matches(INTERACTIVE); }

  function stops() {
    var all = Array.prototype.slice.call(document.querySelectorAll(TEXT + ',' + INTERACTIVE));
    return all.filter(function (el) {
      if (el.closest(CHROME)) return false;
      if (isInteractive(el) && el.getAttribute('tabindex') === '-1') return false;   // switched off on purpose
      if (!visible(el)) return false;
      if (isInteractive(el)) return true;

      // Text stops from here on
      var parent = el.parentElement;
      if (parent && parent.closest(INTERACTIVE)) return false;        // card title inside its link
      if (parent && parent.closest(TEXT)) {
        // The stat wrapper or meta column already covers this piece
        if (parent.closest('dl > div, :has(> .sr-only + [aria-hidden="true"])')) return false;
      }
      if (el.tagName !== 'IMG') {
        if (!el.textContent.trim()) return false;
        // Keep the innermost block: an <li> holding a <p> becomes the <p>
        if (el.querySelector('p, li, h1, h2, h3, h4, h5, h6, blockquote, dl')) return false;
        // A block that is only one link: the link is the stop
        var inner = el.querySelectorAll(INTERACTIVE);
        if (inner.length === 1 && inner[0].textContent.trim() === el.textContent.trim()) return false;
      }
      return true;
    });
  }

  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > TOP_LINE && r.top < window.innerHeight;
  }

  // Where to start: the focused stop if it's on screen, otherwise the first
  // stop at the top of the screen (the next press lands there)
  // The stop the arrows last moved to. Trusted even mid-glide (it may still be
  // off screen while the scroll catches up) until the reader scrolls by hand.
  var lastStop = null;
  ['wheel', 'touchstart', 'mousedown'].forEach(function (type) {
    window.addEventListener(type, function () { lastStop = null; }, { passive: true });
  });
  document.addEventListener('keydown', function (e) {
    if (/^(PageUp|PageDown|Home|End| )$/.test(e.key)) lastStop = null;
  });

  function startIndex(list, dir) {
    var i = list.indexOf(document.activeElement);
    if (i !== -1 && (document.activeElement === lastStop || onScreen(list[i]))) return i;
    for (var j = 0; j < list.length; j++) {
      if (list[j].getBoundingClientRect().top >= TOP_LINE - 8) return dir > 0 ? j - 1 : j + 1;
    }
    return dir > 0 ? list.length - 1 : list.length;
  }

  function scrollToY(y) {
    y = Math.max(0, y);
    if (window.__lenis && !reduce.matches) window.__lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
  }

  // Only scroll when the stop isn't comfortably in view; then set it on a
  // reading line about a third of the way down
  function bringIntoView(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    if (r.top >= TOP_LINE && r.bottom <= vh - 48) return;
    var line = Math.max(TOP_LINE, vh * 0.3);
    if (r.height > vh - line - 48) line = TOP_LINE;      // tall block: start at its top
    scrollToY(window.scrollY + r.top - line);
  }

  function focusStop(el) {
    if (!isInteractive(el)) {
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '-1');
        el.setAttribute('data-kb-temp', '');
      }
      // Elements that already use ::before (or aren't in normal flow) get the flat
      // wash. Checked before our own attribute goes on, since that adds a ::before.
      var cs = getComputedStyle(el);
      var before = getComputedStyle(el, '::before').content;
      var flat = el.tagName === 'IMG' ||
        (before && before !== 'none' && before !== 'normal') ||
        (cs.position !== 'static' && cs.position !== 'relative');
      el.toggleAttribute('data-kb-flat', flat);
      el.setAttribute('data-kb-reading', '');
      el.addEventListener('blur', clear, { once: true });
    }
    el.focus({ preventScroll: true });
    lastStop = el;
    bringIntoView(el);
  }

  function clear(e) {
    var el = e.target;
    el.removeAttribute('data-kb-reading');
    el.removeAttribute('data-kb-flat');
    if (el.hasAttribute('data-kb-temp')) {
      el.removeAttribute('tabindex');
      el.removeAttribute('data-kb-temp');
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="menu"], [role="slider"]')) return;

    var list = stops();
    if (!list.length) return;
    var dir = e.key === 'ArrowDown' ? 1 : -1;
    var next = startIndex(list, dir) + dir;
    e.preventDefault();
    if (next < 0 || next >= list.length) return;   // ends of the page: stay put
    focusStop(list[next]);
  });
})();
