/* ── Work dropdown (top nav) ──
   Turns the nav's "Work" link into link + chevron toggle + a simple list of case studies.
   "Work" still goes to the home page's Featured Work section.
   Opens on hover (pointer devices), on chevron click/tap, and by keyboard. */

(function () {
  var ITEMS = [
    { slug: 'greenthumb', href: './greenthumb.html', title: 'GreenThumb Case Study' },
    { slug: 'edily',      href: './edily.html',      title: 'Edily Gamification Case Study' },
    { slug: 'cooking',    href: './cooking.html',    title: 'Reframing Healthy Cooking Habits Case Study' }
  ];

  var links = document.querySelector('.site-header__links');
  if (!links) return;
  var workLink = Array.prototype.find.call(links.querySelectorAll('a'), function (a) {
    return /#featured-work$/.test(a.getAttribute('href') || '');
  });
  if (!workLink) return;

  // Netlify serves /greenthumb, locally it's /greenthumb.html
  var current = location.pathname.split('/').pop().replace(/\.html$/, '');

  var listHTML = ITEMS.map(function (it) {
    var cur = it.slug === current ? ' aria-current="page"' : '';
    return '<li><a class="work-menu__item" href="' + it.href + '"' + cur + '>' + it.title + '</a></li>';
  }).join('');

  var menu = document.createElement('div');
  menu.className = 'work-menu';
  workLink.parentNode.insertBefore(menu, workLink);
  workLink.classList.add('work-menu__link');
  menu.appendChild(workLink);
  menu.insertAdjacentHTML('beforeend',
    '<button class="work-menu__toggle" type="button" aria-expanded="false" aria-controls="work-menu-panel" aria-label="Show case studies">' +
      '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>' +
    '</button>' +
    '<ul class="work-menu__panel" id="work-menu-panel">' + listHTML + '</ul>'
  );

  var toggle = menu.querySelector('.work-menu__toggle');
  var closeTimer = null;

  var panel = menu.querySelector('.work-menu__panel');

  // Left-aligned under "Work" when it fits; otherwise slide left so it stays on screen.
  // Measures the panel's resting layout box (offsetLeft/offsetWidth), not getBoundingClientRect,
  // which includes the open/close animation's scale and slide and made the panel jump around.
  function fitPanel() {
    panel.style.left = '';
    var parent = panel.offsetParent;
    if (!parent) return;
    var left = parent.getBoundingClientRect().left + panel.offsetLeft;
    var right = left + panel.offsetWidth;
    var limit = document.documentElement.clientWidth - 16;
    if (right > limit) {
      var start = panel.offsetLeft;
      panel.style.left = Math.max(start - (right - limit), -left + 16 + start) + 'px';
    }
  }

  function setOpen(open) {
    clearTimeout(closeTimer);
    if (open) fitPanel();
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function isOpen() { return menu.classList.contains('is-open'); }

  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  // If hover already opened it, a click on the chevron shouldn't snap it shut.
  toggle.addEventListener('click', function (e) {
    var hovered = canHover.matches && e.detail > 0 && menu.matches(':hover');
    setOpen(hovered ? true : !isOpen());
  });

  menu.addEventListener('mouseenter', function () { if (canHover.matches) setOpen(true); });
  menu.addEventListener('mouseleave', function () {
    if (!canHover.matches) return;
    closeTimer = setTimeout(function () { setOpen(false); }, 150);
  });

  document.addEventListener('click', function (e) {
    if (isOpen() && !menu.contains(e.target)) setOpen(false);
  });
  menu.addEventListener('focusout', function (e) {
    if (isOpen() && !menu.contains(e.relatedTarget)) setOpen(false);
  });
  window.addEventListener('resize', function () { if (isOpen()) fitPanel(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) {
      // Only pull focus back when it was inside the menu (a hover-opened menu shouldn't steal it)
      var hadFocus = menu.contains(document.activeElement);
      setOpen(false);
      if (hadFocus) toggle.focus();
    }
  });
})();
