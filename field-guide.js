(() => {
  const copyByLocale = {
    fa: {
      mission: 'در مسیر رگ دفاع بچین و از بافت محافظت کن.',
      lesson: 'درس سه‌دقیقه‌ای', lessonTime: '۲ موج · حدود ۳ دقیقه',
      more: 'راهنما و گزینه‌ها', science: 'پشت بازی', plate: 'برش عرضی سرخرگ عضلانی',
      ambience: 'صدای محیط', on: 'روشن', off: 'خاموش',
    },
    en: {
      mission: 'Set up defenses along the vessel and protect the tissue.',
      lesson: 'Three-minute lesson', lessonTime: '2 waves · about 3 min',
      more: 'Help and options', science: 'Behind the game', plate: 'Cross-section of a muscular artery',
      ambience: 'Ambient sound', on: 'On', off: 'Off',
    },
    fr: {
      mission: 'Déploie tes défenses le long du vaisseau pour protéger le tissu.',
      lesson: 'Leçon de trois minutes', lessonTime: '2 vagues · environ 3 min',
      more: 'Aide et options', science: 'Derrière le jeu', plate: 'Coupe transversale d’une artère musculaire',
      ambience: 'Ambiance sonore', on: 'Activé', off: 'Désactivé',
    },
  };

  function drawMap(ctx, width, height, path) {
    const xs = path.map(({ x }) => x);
    const ys = path.map(({ y }) => y);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.min(width / (right - left + 156), height / (bottom - top + 156));
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-(left + right) / 2, -(top + bottom) / 2);

    const vessel = new Path2D();
    vessel.moveTo(path[0].x, path[0].y);
    for (const point of path) vessel.lineTo(point.x, point.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [size, color] of [[106, '#68434a'], [89, '#a8696d'], [67, '#452831']]) {
      ctx.lineWidth = size;
      ctx.strokeStyle = color;
      ctx.stroke(vessel);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d29082';
    ctx.setLineDash([6, 21]);
    ctx.stroke(vessel);
    ctx.setLineDash([]);
    ctx.strokeStyle = '#e3a9a548';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(0, -30);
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
      oval(entry.x + dx, entry.y + dy, 13, 9, '#e78d80', -.4);
      oval(entry.x + dx - 2, entry.y + dy, 5, 3.5, '#713b4a', -.4);
    }
    const target = path.at(-1);
    for (const [dx, dy, size] of [[0, 0, 15], [-16, -22, 12], [12, -18, 12], [20, 6, 12], [-9, 23, 12], [-22, 2, 11]]) {
      oval(target.x + dx, target.y + dy, size, size * .85, '#98c6aa', .26);
      oval(target.x + dx + 2, target.y + dy - 1, size * .39, size * .36, '#3c6b59');
    }
    ctx.restore();
  }

  window.renderToleranceCover = (h, props) => {
    const { locale, labels, path, onStart, onLesson, onLeague, league, rank, navigation, language, sound, ambience, operation } = props;
    const copy = copyByLocale[locale];
    let disposePreview;
    const toggle = ({ active, toggle }, label) => h('button', { type: 'button',
      className: 'tol-cover-sound', 'aria-pressed': active, onClick: toggle },
      label, h('span', { 'aria-hidden': true }, active ? copy.on : copy.off));
    return h('main', { className: 'tol-cover' },
      h('div', { className: 'tol-cover-inner' },
        h('div', { className: 'tol-cover-main' },
          h('div', { className: 'tol-cover-tools' }, language),
          h('h1', { className: 'tol-cover-title' }, locale === 'fa' ? 'تحمل' : labels.title),
          h('p', { className: 'tol-cover-mission' }, copy.mission),
          h('canvas', { className: 'tol-preview', width: 1280, height: 465, 'aria-hidden': true,
            ref: (canvas) => {
              disposePreview?.();
              if (canvas) disposePreview = GameUI.bindIllustration(canvas, 1280, 465,
                (ctx, width, height) => drawMap(ctx, width, height, path));
            } }),
          h('div', { className: 'tol-cover-plays' },
            h('button', { type: 'button', className: 'tol-cover-play tol-cover-play--primary bio-cta', onClick: onLesson },
              h('span', null, copy.lesson), h('small', null, copy.lessonTime)),
            h('button', { type: 'button', className: 'tol-cover-play', onClick: onStart },
              h('span', null, operation.start), h('small', null, operation.duration)),
            h('button', { type: 'button', className: 'tol-cover-play tol-cover-play--quiet', onClick: onLeague },
              h('span', null, league), h('small', null, rank))),
          h('details', { className: 'tol-cover-options' },
          h('summary', null, copy.more),
          h('nav', { className: 'tol-cover-nav', 'aria-label': copy.more }, ...navigation.map((item) =>
            h('button', { type: 'button', key: item.key, onClick: item.go }, item.label))),
          toggle(sound, sound.label),
          toggle(ambience, copy.ambience),
          h('details', { className: 'tol-cover-science' },
            h('summary', null, copy.science),
            h('p', null, labels.credit),
            h('figure', null,
              h('img', { src: 'artery-micrograph.jpg', alt: copy.plate, width: 960, height: 1280, loading: 'lazy' }),
              h('figcaption', null, copy.plate, ' · ',
                h('a', { href: 'https://commons.wikimedia.org/wiki/File:%D0%A1%D0%BE%D1%81%D1%83%D0%B4.jpg' }, h('bdi', null, 'Anastasia V. Vinogradova')), ' · ',
                h('a', { href: 'https://creativecommons.org/licenses/by/4.0/' }, 'CC BY 4.0')))),
          h('p', { className: 'game-creator-credit' }, GameUI.creatorCredit[locale])))));
  };
})();
