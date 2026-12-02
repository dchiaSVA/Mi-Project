/* ── Work dropdown (top nav) ──
   Turns the nav's "Work" link into link + chevron toggle + case study panel.
   "Work" still goes to the home page's Featured Work section.
   Opens on hover (pointer devices), on chevron click/tap, and by keyboard. */

(function () {
  var GROUPS = [
    { label: 'PRACTICE', items: [
      { slug: 'greenthumb', href: './greenthumb.html', title: 'GreenThumb: Scaling Belonging Across NYC Gardens', type: 'Service Design Case Study', accent: '#2d6a4f' },
      { slug: 'edily',      href: './edily.html',      title: 'Edily Gamification',                                type: 'Product Design',            accent: '#1145C0' }
    ]},
    { label: 'EXPLORATION', items: [
      { slug: 'cooking',    href: './cooking.html',    title: 'Reframing Healthy Cooking Habits',                  type: 'Speculative Design',        accent: '#c1622f' }
    ]}
  ];

  var links = document.querySelector('.site-header__links');
  if (!links) return;
  var workLink = Array.prototype.find.call(links.querySelectorAll('a'), function (a) {
    return /#featured-work$/.test(a.getAttribute('href') || '');
  });
  if (!workLink) return;

  // Netlify serves /greenthumb, locally it's /greenthumb.html
  var current = location.pathname.split('/').pop().replace(/\.html$/, '');

  var panelHTML = GROUPS.map(function (g) {
    var items = g.items.map(function (it) {
      var cur = it.slug === current ? ' aria-current="page"' : '';
      return (
        '<li><a class="work-menu__item" href="' + it.href + '"' + cur + ' style="--accent:' + it.accent + '">' +
          '<span class="work-menu__bar" aria-hidden="true"></span>' +
          '<span class="work-menu__text">' +
            '<span class="work-menu__title">' + it.title + '</span>' +
            '<span class="work-menu__type">' + it.type + '</span>' +
          '</span>' +
        '</a></li>'
      );
    }).join('');
    return (
      '<div class="work-menu__group">' +
        '<p class="work-menu__label">' + g.label + '</p>' +
        '<ul class="work-menu__list">' + items + '</ul>' +
      '</div>'
    );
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
    '<div class="work-menu__panel" id="work-menu-panel">' + panelHTML + '</div>'
  );

  var toggle = menu.querySelector('.work-menu__toggle');
  var closeTimer = null;

  function setOpen(open) {
    clearTimeout(closeTimer);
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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
