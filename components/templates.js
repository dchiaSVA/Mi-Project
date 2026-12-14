/* ── Section template functions ── */

window.Components = {

  /**
   * renderHero(data)
   * data: {
   *   title:    string,
   *   subtitle: string,
   *   meta: [{ label: string, values: string[] }]  (optional; leave out and use renderMeta to place it elsewhere)
   * }
   */
  renderHero: function (data) {
    return (
      '<section class="hero" aria-labelledby="cs-title">' +
        '<a class="hero__back" href="./index.html#featured-work"><span aria-hidden="true">&larr;</span> Back to Work</a>' +
        // hgroup marks the subtitle as part of the title, so checkers stop
        // reading the 28px <p> as a missing heading. hgroup has no default styles.
        '<hgroup class="hero__heading">' +
          '<h1 class="hero__title" id="cs-title">' + data.title + '</h1>' +
          '<p class="hero__subtitle">' + data.subtitle + '</p>' +
        '</hgroup>' +
        (data.meta ? Components.renderMeta({ meta: data.meta }) : '') +
      '</section>'
    );
  },

  /**
   * renderMeta(data)
   * data: {
   *   meta: [{ label: string, values: string[] }],
   *   className: string  (optional extra class)
   * }
   */
  renderMeta: function (data) {
    var metaCols = data.meta.map(function (col) {
      var values = col.values.map(function (v) {
        return '<dd class="hero__meta-value">' + v + '</dd>';
      }).join('');
      return (
        '<div class="hero__meta-col">' +
          '<dt class="hero__meta-label">' + col.label + '</dt>' +
          values +
        '</div>'
      );
    }).join('');

    var cls = 'hero__meta' + (data.className ? ' ' + data.className : '');
    return '<dl class="' + cls + '">' + metaCols + '</dl>';
  },

  /**
   * renderHeroImage(data)
   * data: {
   *   src: string,
   *   alt: string
   * }
   */
  renderHeroImage: function (data) {
    return '<img class="hero__image" src="' + data.src + '" alt="' + data.alt + '">';
  },

  /**
   * renderOverview(data)
   * data: {
   *   lead: string,  (may contain inline HTML)
   *   cols: [{ heading: string, body: string }]
   * }
   */
  renderOverview: function (data) {
    var cols = data.cols.map(function (col) {
      return (
        '<div class="overview__col">' +
          '<h3 class="overview__col-heading">' + col.heading + '</h3>' +
          '<p class="overview__col-body">' + col.body + '</p>' +
        '</div>'
      );
    }).join('');

    var lead = data.lead
      ? '<p class="overview__lead">' + data.lead + '</p>'
      : '';

    var idAttr = data.id ? ' id="' + data.id + '"' : '';

    return (
      '<section class="overview"' + idAttr + ' aria-labelledby="overview-heading">' +
        '<h2 class="sr-only" id="overview-heading">Overview</h2>' +
        '<div class="overview__inner">' +
          lead +
          '<div class="overview__cols">' + cols + '</div>' +
        '</div>' +
      '</section>'
    );
  },

  /**
   * renderPullQuote(data)
   * data: {
   *   text: string
   * }
   */
  renderPullQuote: function (data) {
    return (
      '<div class="pull-quote-band">' +
        '<div class="pull-quote-band__inner">' +
          '<p class="pull-quote-band__text">' + data.text + '</p>' +
        '</div>' +
      '</div>'
    );
  }

};
