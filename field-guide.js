(() => {
  const coverCopy = {
    fa: {
      start: 'ورود به نبرد', mission: 'سر راه مهاجمان مدافع بگذار تا به بافت نرسند.',
      plate: 'برش عرضی سرخرگ عضلانی', alt: 'برش رنگ‌آمیزی‌شدهٔ سرخرگ در میدان گرد میکروسکوپ',
      crop: 'کادربندی برای نمایش', local: 'رکوردهای همین مرورگر', nav: 'حالت‌ها و آموزش',
    },
    en: {
      start: 'Enter the battle', mission: 'Place defenders along the vessel before invaders reach the tissue.',
      plate: 'Cross-section of a muscular artery', alt: 'Stained section of an artery in a circular microscope field',
      crop: 'Framed for display', local: 'Records in this browser', nav: 'Game modes and learning',
    },
    fr: {
      start: 'Entrer dans la bataille', mission: 'Place des défenseurs le long du vaisseau avant que les intrus atteignent le tissu.',
      plate: 'Coupe transversale d’une artère musculaire', alt: 'Coupe colorée d’une artère dans le champ circulaire du microscope',
      crop: 'Recadrage pour l’affichage', local: 'Records de ce navigateur', nav: 'Modes et apprentissage',
    },
  };
  const source = 'https://commons.wikimedia.org/wiki/File:%D0%A1%D0%BE%D1%81%D1%83%D0%B4.jpg';
  const license = 'https://creativecommons.org/licenses/by/4.0/';

  window.renderToleranceCover = (h, props) => {
    const { locale, labels, organ, onStart, navigation, tools } = props;
    const copy = coverCopy[locale];
    return h('main', { className: 'tol-cover' },
      h('div', { className: 'tol-cover-inner' },
        h('div', { className: 'tol-cover-command' },
          h('header', { className: 'tol-cover-header' },
            h('div', { className: 'tol-cover-tools' }, ...tools)),
          h('h1', { className: 'tol-cover-title' }, labels.title),
          h('p', { className: 'tol-cover-mission' }, copy.mission),
          h('button', { type: 'button', className: 'tol-cover-start', onClick: onStart },
            copy.start, h('small', null, organ)),
          h('nav', { className: 'tol-cover-nav', 'aria-label': copy.nav }, ...navigation.map((item) =>
            h('button', { type: 'button', key: item.key, onClick: item.go },
              item.label, item.key === 'board' && h('small', null, copy.local))))),
        h('figure', { className: 'tol-cover-plate' },
          h('img', { src: 'artery-micrograph.jpg', alt: copy.alt, width: 960, height: 1280, fetchPriority: 'high' }),
          h('figcaption', null,
            h('span', null, copy.plate),
            h('small', null,
              h('a', { href: source, target: '_blank', rel: 'noopener noreferrer' }, h('bdi', null, 'Anastasia V. Vinogradova')),
              ' · ', h('a', { href: license, target: '_blank', rel: 'noopener noreferrer' }, 'CC BY 4.0'),
              ' · ', copy.crop))),
        h('footer', { className: 'tol-cover-credit' }, labels.credit)));
  };
})();
