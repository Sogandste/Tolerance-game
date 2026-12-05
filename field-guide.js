/* Authored, static histology plate. The menu does not need an animation loop. */
(() => {
  const coverCopy = {
    fa: { subject: 'دفاع از بافت', start: 'ورود به نبرد', plate: 'رگ محیطی و بافت پیرامون آن', local: 'رکوردهای همین مرورگر', nav: 'حالت‌ها و آموزش' },
    en: { subject: 'Tissue defense', start: 'Enter the battle', plate: 'A peripheral vessel and the tissue around it', local: 'Records in this browser', nav: 'Game modes and learning' },
    fr: { subject: 'Défense des tissus', start: 'Entrer dans la bataille', plate: 'Vaisseau périphérique et tissu environnant', local: 'Records de ce navigateur', nav: 'Modes et apprentissage' },
  };

  function drawPlate(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const wash = ctx.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, '#9a5967');
    wash.addColorStop(.52, '#773641');
    wash.addColorStop(1, '#4d2633');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    const contours = new Path2D('M-80 68C32 19 123 30 180 89S195 171 292 160S412 21 531 61S611 139 765 108M-56 397C35 413 67 482 176 435S270 324 390 381S557 516 760 437M167 -41C225 45 259 48 334 17M550 510C523 432 562 390 621 370S696 352 746 277');
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = '#e6a99b73';
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(i * -7, i * 7);
      ctx.stroke(contours);
      ctx.restore();
    }

    function oval(x, y, rx, ry, angle, fill, ink) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (ink) { ctx.strokeStyle = ink; ctx.stroke(); }
    }
    for (let i = 0; i < 150; i++) {
      const x = (i * 193.389 + i * i * .013) % w;
      const y = (i * 293.731 + i * i * .023) % h;
      oval(x, y, 4 + i % 11, 2.5 + i % 6, i % 7, '#c1807c42', '#e4a59942');
    }
    for (let i = 0; i < 4700; i++) {
      const x = (i * 273.489 + i * i * .017) % w;
      const y = (i * 341.781 + i * i * .029) % h;
      ctx.fillStyle = i % 4 === 0 ? '#f2c6ac48' : '#2b192244';
      ctx.fillRect(x, y, i % 3 + .5, i % 4 === 0 ? 2 : 1);
    }

    const river = new Path2D('M-51 334C32 361 76 327 152 243S265 184 327 245S423 362 493 284S567 143 728 171');
    const branch = new Path2D('M401 306C470 318 489 381 572 403S668 427 758 384');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [main, side, color] of [[121, 62, '#bc746f'], [99, 48, '#e1a58d'], [87, 36, '#5c2935'], [69, 25, '#3f2830']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = side;
      ctx.stroke(branch);
      ctx.lineWidth = main;
      ctx.stroke(river);
    }
    ctx.lineWidth = 1.2;
    const bloodCells = [[60, 321], [101, 287], [154, 233], [208, 211], [270, 218], [312, 247], [358, 296], [426, 320], [481, 287], [523, 239], [581, 188], [648, 178], [512, 386], [580, 403], [665, 415]];
    bloodCells.forEach(([x, y], i) => {
      oval(x, y, 16 + i % 5, 9 + i % 3, (i % 7 - 3) * .28, '#a35158', '#e1a28e');
      oval(x, y, 8.5, 4, (i % 7 - 3) * .28, '#622d39', null);
    });
    const tissue = [[581, 255], [612, 258], [641, 245], [594, 285], [622, 282], [650, 276], [631, 308], [600, 316]];
    tissue.forEach(([x, y], i) => {
      oval(x, y, 14 + i % 4, 12, i * .67, '#b9b895', '#f3c9a8');
      oval(x - 3, y + 1, 5, 3.8, i * .67, '#637a64', null);
    });
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#edc0aa97';
    ctx.strokeRect(16.5, 16.5, w - 33, h - 33);
  }

  window.renderToleranceCover = (h, props) => {
    const { locale, labels, organ, onStart, navigation, tools } = props;
    const copy = coverCopy[locale];
    return h('main', { className: 'tol-cover' },
      h('div', { className: 'tol-cover-inner' },
        h('header', { className: 'tol-cover-header' },
          h('span', null, copy.subject), h('div', { className: 'tol-cover-tools' }, ...tools)),
        h('div', { className: 'tol-cover-hero' },
          h('div', null,
            h('h1', { className: 'tol-cover-title' }, labels.title),
            locale === 'fa' && h('span', { className: 'tol-cover-latin', dir: 'ltr' }, labels.latin),
            h('p', { className: 'tol-cover-lead' }, labels.tagline),
            h('button', { type: 'button', className: 'tol-cover-start', onClick: onStart },
              copy.start, h('small', null, organ))),
          h('figure', { className: 'tol-cover-plate' },
            h('canvas', { width: 720, height: 534, ref: (node) => { if (node) drawPlate(node); }, 'aria-hidden': true }),
            h('figcaption', null, copy.plate))),
        h('nav', { className: 'tol-cover-nav', 'aria-label': copy.nav }, ...navigation.map((item) =>
          h('button', { type: 'button', key: item.key, onClick: item.go },
            item.label, h('small', null, item.key === 'board' ? copy.local : item.description)))),
        h('footer', { className: 'tol-cover-credit' }, labels.credit)));
  };
})();
