(() => {
  const copyByLocale = {
    fa: {
      start: 'ورود به نبرد', mission: 'مهاجمان در راه‌اند. مدافع‌هایت را کنار رگ مستقر کن.',
      incoming: 'ورود مهاجمان', tissue: 'بافت', position: 'استقرار آغازین CTLA-4',
      sites: ['پیچ اول', 'میانهٔ مسیر'], siteNotes: ['مهار زودتر', 'دفاع در عمق'],
      optional: 'جایگاه را اینجا انتخاب کن یا در میدان بچین.', remaining: 'پس از استقرار', waves: 'موج',
      local: 'رکوردهای همین مرورگر', nav: 'حالت‌ها و آموزش', science: 'پشت بازی',
      plate: 'برش عرضی سرخرگ عضلانی',
    },
    en: {
      start: 'Enter the battle', mission: 'Invaders are on their way. Set your defenders along the vessel.',
      incoming: 'Invader entry', tissue: 'Tissue', position: 'Opening CTLA-4 placement',
      sites: ['First bend', 'Midway'], siteNotes: ['Intercept early', 'Defend deeper'],
      optional: 'Choose a position now or deploy in the field.', remaining: 'After deployment', waves: 'waves',
      local: 'Records in this browser', nav: 'Game modes and learning', science: 'Behind the game',
      plate: 'Cross-section of a muscular artery',
    },
    fr: {
      start: 'Entrer dans la bataille', mission: 'Les intrus approchent. Place tes défenseurs le long du vaisseau.',
      incoming: 'Arrivée des intrus', tissue: 'Tissu', position: 'Placement initial du CTLA-4',
      sites: ['Premier virage', 'Mi-parcours'], siteNotes: ['Intercepter tôt', 'Défendre plus loin'],
      optional: 'Choisis un emplacement ici ou déploie sur le terrain.', remaining: 'Après le déploiement', waves: 'vagues',
      local: 'Records de ce navigateur', nav: 'Modes et apprentissage', science: 'Derrière le jeu',
      plate: 'Coupe transversale d’une artère musculaire',
    },
  };

  function drawMap(canvas, map, selected) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height, path, slots, sites, range } = map;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#21171f';
    ctx.fillRect(0, 0, width, height);
    for (let y = 30; y < height; y += 34) {
      for (let x = 30; x < width; x += 34) {
        ctx.fillStyle = '#49303e';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    const vessel = new Path2D();
    vessel.moveTo(path[0].x, path[0].y);
    for (const point of path) vessel.lineTo(point.x, point.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [size, color] of [[115, '#24151c'], [100, '#6d424a'], [80, '#a66569'], [63, '#44252f']]) {
      ctx.lineWidth = size;
      ctx.strokeStyle = color;
      ctx.stroke(vessel);
    }
    ctx.save();
    ctx.setLineDash([6, 21]);
    ctx.strokeStyle = '#d29082';
    ctx.lineWidth = 3;
    ctx.stroke(vessel);
    ctx.restore();

    function oval(x, y, rx, ry, fill, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    const entry = path[0];
    for (const [dx, dy] of [[0, 0], [24, -18], [26, 13]]) {
      oval(entry.x + dx, entry.y + dy, 12, 9, '#e78d80', -.4);
      oval(entry.x + dx - 2, entry.y + dy, 5, 3.5, '#713b4a', -.4);
    }
    const target = path.at(-1);
    for (const [dx, dy, size] of [[0, 0, 15], [-16, -22, 12], [12, -18, 12], [20, 6, 12], [-9, 23, 12], [-22, 2, 11]]) {
      oval(target.x + dx, target.y + dy, size, size * .85, '#98c6aa', .26);
      oval(target.x + dx + 2, target.y + dy - 1, size * .39, size * .36, '#3c6b59');
    }

    for (const [index, node] of slots.entries()) {
      if (sites.includes(index)) continue;
      oval(node.x, node.y, 13, 13, '#392532');
      oval(node.x, node.y, 3.5, 3.5, '#a7808b');
    }
    if (selected !== null) {
      const point = slots[selected];
      oval(point.x, point.y, range, range, '#b8e4ce18');
      ctx.beginPath();
      ctx.arc(point.x, point.y, range, 0, Math.PI * 2);
      ctx.strokeStyle = '#b8e4ce91';
      ctx.lineWidth = 2;
      ctx.setLineDash([9, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  window.renderToleranceCover = (h, props) => {
    const { locale, labels, organ, onStart, navigation, tools, map, selected, select, number } = props;
    const copy = copyByLocale[locale];
    const ref = (canvas) => { if (canvas) drawMap(canvas, map, selected); };
    const toggle = (slot) => () => select(selected === slot ? null : slot);
    return h('main', { className: 'tol-cover' },
      h('div', { className: 'tol-cover-inner' },
        h('header', { className: 'tol-cover-header' },
          h('h1', { className: 'tol-cover-title' }, labels.title),
          h('div', { className: 'tol-cover-tools' }, ...tools)),
        h('div', { className: 'tol-cover-main' },
          h('div', { className: 'tol-preview', dir: 'ltr' },
            h('div', { className: 'tol-preview-name', dir: locale === 'fa' ? 'rtl' : 'ltr' },
              h('strong', null, organ), h('span', null, number(map.waves), ' ', copy.waves)),
            h('div', { className: 'tol-preview-map' },
              h('canvas', { width: map.width, height: map.height, ref, 'aria-hidden': true }),
              ...map.sites.map((slot, index) => {
                const node = map.slots[slot];
                return h('button', { type: 'button', key: slot, className: 'tol-preview-node', tabIndex: -1,
                  'aria-label': copy.sites[index], 'aria-pressed': selected === slot,
                  style: { left: `${100 * node.x / map.width}%`, top: `${100 * node.y / map.height}%` },
                  onMouseDown: (event) => event.preventDefault(), onClick: toggle(slot),
                }, number(index + 1));
              })),
            h('div', { className: 'tol-preview-legend' }, h('span', null, copy.incoming), h('span', null, copy.tissue))),
          h('section', { className: 'tol-cover-command' },
            h('p', { className: 'tol-cover-mission' }, copy.mission),
            map.sites.length > 0 && h('fieldset', { className: 'tol-site-options' },
              h('legend', null, copy.position, ' · ', h('bdi', null, `${number(map.cost)} IL-2`)),
              h('div', { className: 'tol-cover-sites' }, ...map.sites.map((slot, index) =>
                h('button', { type: 'button', key: slot, 'aria-pressed': selected === slot,
                  'data-site': slot, onClick: toggle(slot) },
                  h('span', { className: 'tol-site-number', 'aria-hidden': true }, number(index + 1)),
                  h('span', null, copy.sites[index], h('small', null, copy.siteNotes[index]))))),
              h('p', { className: 'tol-site-help', 'aria-live': 'polite' },
                selected === null ? copy.optional : [copy.remaining, ' · ', h('bdi', { key: 'budget' }, `${number(map.budget - map.cost)} / ${number(map.budget)} IL-2`)])),
            h('button', { type: 'button', className: 'tol-cover-start', onClick: onStart }, copy.start))),
        h('nav', { className: 'tol-cover-nav', 'aria-label': copy.nav }, ...navigation.map((item) =>
          h('button', { type: 'button', key: item.key, onClick: item.go },
            item.label, item.key === 'board' && h('small', null, copy.local)))),
        h('details', { className: 'tol-cover-science' },
          h('summary', null, copy.science),
          h('p', null, labels.credit),
          h('figure', null,
            h('img', { src: 'artery-micrograph.jpg', alt: copy.plate, width: 960, height: 1280, loading: 'lazy' }),
            h('figcaption', null, copy.plate, ' · ',
              h('a', { href: 'https://commons.wikimedia.org/wiki/File:%D0%A1%D0%BE%D1%81%D1%83%D0%B4.jpg' }, h('bdi', null, 'Anastasia V. Vinogradova')), ' · ',
              h('a', { href: 'https://creativecommons.org/licenses/by/4.0/' }, 'CC BY 4.0'))))));
  };
})();
