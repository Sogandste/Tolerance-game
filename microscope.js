(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = {
    fa: {
      fiction: 'مهاجم کارتونی', tolNote: 'مهاجم خاردار شخصیت خیالی بازی است. در این سناریوها، هدف مهار واکنش سلول‌های خودواکنش‌گر به بافت خودی است.', cellNote: 'مهاجم خاردار مانع خیالی بازی است. ماکروفاژها سلول‌های ایمنی‌اند و می‌توانند ذرات را در محیط سلولی ببلعند.',
      reset: 'بازنشانی نما (۱۰۰٪)', elapsed: 'زمان بازی', speed: 'پاداش سرعت',       researchers: 'لیگ', league: 'لیگ',
      leagueYou: 'رتبهٔ تو', leagueNext: 'تا رتبهٔ بعد', leagueTop: 'بالاترین رتبهٔ لیگ',
      leagueSaved: 'با هر رکورد تازه در لیگ بالا می‌روی. رتبه‌ات در همین مرورگر می‌ماند.',
      benchmark: 'امتیازهای هدف خیالی‌اند. بهترین امتیاز تو در همین مرورگر ذخیره می‌شود.',
      you: 'تو', pasteur: 'پاستور', jenner: 'جنر', metchnikoff: 'مچنیکوف', retry: 'انتقام و تلاش مجدد', laugh: 'هاهاها!',
      mutation: 'جهش مهاجم', advance: 'میدان گسترش یافت. برای دیدن مسیرهای تازه، نما را بکش یا کوچک کن.',
      arena: 'مقصدها در همهٔ جهت‌ها پراکنده‌اند. برای پیدا کردنشان، نما را بکش یا کوچک کن.',
      virus: 'مهاجم وارد میدان شد. مسیر ارسال را از آن دور نگه دار.',
      combo: 'زنجیرهٔ موفق', close: 'بستن', rank: 'رتبه', score: 'امتیاز', name: 'پژوهشگر',
      waveRule: 'هرچه موج را زودتر پاک کنی، امتیاز اضافهٔ بیشتری می‌گیری. امتیازی کم نمی‌شود.',
      cellRule: 'سه تحویل موفق را زودتر انجام بده تا در پایان فاز امتیاز اضافه بگیری. امتیازی کم نمی‌شود.',
    },
    en: {
      fiction: 'The cartoon invader', tolNote: 'The spiky invader is fictional. These scenarios model self-reactive immune cells attacking the body’s own tissue.', cellNote: 'The spiky invader is a fictional obstacle. Macrophages are immune cells that can engulf particles in their surroundings.',
      reset: 'Reset view (100%)', elapsed: 'Elapsed time', speed: 'Speed bonus',       researchers: 'League', league: 'League',
      leagueYou: 'Your division', leagueNext: 'Points to the next division', leagueTop: 'Top division',
      leagueSaved: 'A new record moves you up the league. Your division stays on this browser.',
      benchmark: 'The named scores are fictional benchmarks. Your best score is saved in this browser.',
      you: 'You', pasteur: 'Pasteur', jenner: 'Jenner', metchnikoff: 'Metchnikoff', retry: 'Revenge & Retry', laugh: 'HA-HA-HA!',
      mutation: 'Invader mutation', advance: 'The field has expanded. Drag or zoom out to find the new vessel branches.',
      arena: 'Targets are waiting in every direction. Drag or zoom out to find them.',
      virus: 'An invader entered the field. Route deliveries away from it.',
      combo: 'Streak bonus', close: 'Close', rank: 'Rank', score: 'Score', name: 'Researcher',
      waveRule: 'Clear a wave faster to earn extra points. Your score never goes down for taking longer.',
      cellRule: 'Make three successful deliveries sooner to earn extra points at the end of the phase. Your score never goes down for taking longer.',
    },
    fr: {
      fiction: 'L’intrus du jeu', tolNote: 'L’intrus à pointes est fictif. Ces scénarios modélisent l’attaque des tissus de l’organisme par des cellules immunitaires autoréactives.', cellNote: 'L’intrus à pointes est un obstacle fictif. Les macrophages sont des cellules immunitaires capables d’engloutir des particules alentour.',
      reset: 'Réinitialiser la vue (100 %)', elapsed: 'Temps écoulé', speed: 'Bonus de rapidité',       researchers: 'Ligue', league: 'Ligue',
      leagueYou: 'Ta division', leagueNext: 'Points avant la division suivante', leagueTop: 'Division la plus haute',
      leagueSaved: 'Un nouveau record te fait monter. Ta division reste dans ce navigateur.',
      benchmark: 'Les scores de référence sont fictifs. Ton meilleur score est enregistré dans ce navigateur.',
      you: 'Toi', pasteur: 'Pasteur', jenner: 'Jenner', metchnikoff: 'Metchnikoff', retry: 'Prendre sa revanche', laugh: 'NIARK NIARK!',
      mutation: 'Mutation de l’intrus', advance: 'Le terrain s’agrandit. Déplace la vue ou dézoome pour trouver les nouvelles branches.',
      arena: 'Des cellules attendent dans toutes les directions. Déplace la vue ou dézoome pour les trouver.',
      virus: 'Un intrus est entré sur le terrain. Fais passer les livraisons à distance.',
      combo: 'Bonus de série', close: 'Fermer', rank: 'Rang', score: 'Score', name: 'Chercheur',
      waveRule: 'Repousse la vague plus vite pour gagner des points. Prendre plus de temps ne retire aucun point.',
      cellRule: 'Réussis vite trois livraisons pour gagner des points à la fin de la phase. Prendre plus de temps ne retire aucun point.',
    },
  };
  const labels = (locale = document.documentElement.lang) => copy[locale] ?? copy.en;

  class Camera {
    constructor(canvas, { hit, tap, hover, change, enabled = () => true }) {
      this.canvas = canvas;
      this.width = 1;
      this.height = 1;
      this.extent = 1;
      this.view = { x: 0, y: 0, zoom: 1 };
      this.target = { ...this.view };
      this.contacts = new Map();
      const listeners = new AbortController();
      this.listeners = listeners;
      const { signal } = listeners;
      const point = (event) => {
        const rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
      };
      canvas.addEventListener('wheel', (event) => {
        if (!enabled()) return;
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.height : 1;
        this.zoomAt(point(event), this.target.zoom * Math.exp(-event.deltaY * unit * .0016));
        change();
      }, { passive: false, signal });
      canvas.addEventListener('keydown', (event) => {
        if (!enabled() || !['+', '=', '-', '0'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === '0') this.reset();
        else this.zoomAt({ x: this.width / 2, y: this.height / 2 }, this.target.zoom * (event.key === '-' ? 1 / 1.18 : 1.18));
        change();
      }, { signal });
      canvas.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || !enabled()) return;
        const p = point(event);
        this.contacts.set(event.pointerId, { ...p, start: p });
        canvas.setPointerCapture?.(event.pointerId);
        if (this.contacts.size === 1) this.dragged = false;
        else {
          this.dragged = true;
          this.target = { ...this.view };
        }
      }, { signal });
      canvas.addEventListener('pointermove', (event) => {
        if (!enabled()) return;
        const p = point(event);
        const old = this.contacts.get(event.pointerId);
        if (!old) {
          hover?.(this.inverse(p));
          return;
        }
        const second = [...this.contacts.entries()].find(([id]) => id !== event.pointerId)?.[1];
        this.contacts.set(event.pointerId, { ...p, start: old.start });
        if (second) {
          const previous = Math.hypot(old.x - second.x, old.y - second.y);
          const next = Math.hypot(p.x - second.x, p.y - second.y);
          if (previous > 1) this.zoomAt(
            { x: (old.x + second.x) / 2, y: (old.y + second.y) / 2 },
            this.target.zoom * next / previous,
            { x: (p.x + second.x) / 2, y: (p.y + second.y) / 2 }
          );
        } else {
          if (!this.dragged && Math.hypot(p.x - old.start.x, p.y - old.start.y) < 6) return;
          if (!this.dragged) this.target = { ...this.view };
          const previous = this.dragged ? old : old.start;
          this.dragged = true;
          this.target.x += p.x - previous.x;
          this.target.y += p.y - previous.y;
          this.limit(this.target);
        }
        hover?.(null);
        this.lastEmptyTap = null;
        change();
      }, { signal });
      canvas.addEventListener('pointerup', (event) => {
        const contact = this.contacts.get(event.pointerId);
        this.contacts.delete(event.pointerId);
        if (!contact || this.dragged || !enabled()) return;
        const p = point(event);
        if (Math.hypot(p.x - contact.start.x, p.y - contact.start.y) >= 6) return;
        const world = this.inverse(p);
        if (!hit(world)) {
          const now = performance.now();
          const last = this.lastEmptyTap;
          if (last && now - last.time <= 350 && Math.hypot(p.x - last.x, p.y - last.y) < 30) {
            this.lastEmptyTap = null;
            this.reset();
            change();
            return;
          }
          this.lastEmptyTap = { ...p, time: now };
        } else this.lastEmptyTap = null;
        tap(world);
      }, { signal });
      const cancel = (event) => {
        if (this.contacts.delete(event.pointerId)) this.dragged = true;
      };
      canvas.addEventListener('pointercancel', cancel, { signal });
      canvas.addEventListener('lostpointercapture', cancel, { signal });
      canvas.addEventListener('pointerleave', () => hover?.(null), { signal });
    }

    resize(width, height) {
      this.view.x *= width / this.width;
      this.view.y *= height / this.height;
      this.target.x *= width / this.width;
      this.target.y *= height / this.height;
      this.width = width;
      this.height = height;
      this.limit(this.view);
      this.limit(this.target);
    }

    expand() {
      this.extent = 1.8;
      this.target = { x: 0, y: 0, zoom: .75 };
    }

    limit(view) {
      const room = view.zoom * this.extent - 1;
      const maxX = Math.max(24, this.width * room / 2);
      const maxY = Math.max(24, this.height * room / 2);
      view.x = clamp(view.x, -maxX, maxX);
      view.y = clamp(view.y, -maxY, maxY);
    }

    zoomAt(from, zoom, to = from) {
      const anchor = this.inverse(from, this.target);
      this.target.zoom = clamp(zoom, .75, 2.2);
      this.target.x = to.x - this.width / 2 - (anchor.x - this.width / 2) * this.target.zoom;
      this.target.y = to.y - this.height / 2 - (anchor.y - this.height / 2) * this.target.zoom;
      this.limit(this.target);
    }

    reset() { this.target = { x: 0, y: 0, zoom: 1 }; }

    step(dt) {
      const mix = reducedMotion.matches ? 1 : 1 - Math.exp(-Math.min(.08, dt) * 22);
      let changed = false;
      for (const key of ['x', 'y', 'zoom']) {
        const delta = this.target[key] - this.view[key];
        if (!delta) continue;
        this.view[key] = Math.abs(delta) < .001 ? this.target[key] : this.view[key] + delta * mix;
        changed = true;
      }
      return changed;
    }

    inverse(point, view = this.view) {
      return {
        x: this.width / 2 + (point.x - this.width / 2 - view.x) / view.zoom,
        y: this.height / 2 + (point.y - this.height / 2 - view.y) / view.zoom,
      };
    }

    reveal(point) {
      const current = this.target;
      const x = this.width / 2 + current.x + (point.x - this.width / 2) * current.zoom;
      const y = this.height / 2 + current.y + (point.y - this.height / 2) * current.zoom;
      current.x += clamp(x, 32, this.width - 32) - x;
      current.y += clamp(y, 32, this.height - 32) - y;
      this.limit(current);
    }

    apply(ctx) {
      const { x, y, zoom } = this.view;
      ctx.translate(this.width / 2 + x, this.height / 2 + y);
      ctx.scale(zoom, zoom);
      ctx.translate(-this.width / 2, -this.height / 2);
    }

    destroy() { this.listeners.abort(); }
  }

  const resetPath = 'M3 11a9 9 0 1 1 1.9 6.5M3 5v6h6m3-2v6m-3-3h6';
  const resetIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${resetPath}"/></svg>`;

  function time(seconds) {
    const total = Math.floor(Math.max(0, seconds));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  const membrane = 'M0-29 8-24 18-31 20-20 32-19 27-9 37-3 29 5 35 15 24 17 24 29 13 25 6 36-2 29-12 34-16 25-28 27-26 16-36 11-29 2-36-7-26-12-29-24-17-23-11-33-4-26Z';
  const eyes = 'M-19-9Q-13-3-5-7Q-8 3-14 3Q-19 1-19-9ZM19-9Q13-3 5-7Q8 3 14 3Q19 1 19-9Z';
  const brow = 'M-21-13-7-7M21-13 7-7';
  const grin = 'M-14 12Q2 19 16 7Q10 25-2 23Q-10 21-14 12Z';
  const grimace = 'M-15 18Q-1 5 14 14Q6 17 2 22Q-7 19-15 18Z';
  const membranePath = new Path2D(membrane);
  const eyesPath = new Path2D(eyes);
  const browPath = new Path2D(brow);
  const grinPath = new Path2D(grin);
  const grimacePath = new Path2D(grimace);

  function drawInvader(ctx, x, y, radius, phase, tense, time) {
    ctx.save();
    ctx.translate(x, y);
    const scale = radius / 37;
    ctx.scale(scale, scale);
    if (!reducedMotion.matches) ctx.rotate(Math.sin(time * 2) * .12);
    ctx.fillStyle = phase >= 3 ? '#813647' : '#604455';
    ctx.fill(membranePath);
    ctx.strokeStyle = '#eba29a';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke(membranePath);
    ctx.fillStyle = tense ? '#f6c3a3' : '#ffe5ae';
    if (!reducedMotion.matches) { ctx.shadowBlur = 7; ctx.shadowColor = '#ffc074'; }
    ctx.fill(eyesPath);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#2c1c23';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke(browPath);
    ctx.fillStyle = '#2c1c23';
    ctx.fill(tense ? grimacePath : grinPath);
    ctx.restore();
  }

  function defeatArt(locale) {
    return `<div class="game-invader-defeat"><svg viewBox="-45 -45 90 90" aria-hidden="true">
      <g class="game-invader-bob"><path d="${membrane}" fill="#813647" stroke="#eba29a" stroke-width="2" stroke-linejoin="round"/>
      <path d="${eyes}" fill="#ffe5ae"/><path d="${brow}" fill="none" stroke="#2c1c23" stroke-width="3" stroke-linecap="round"/>
      <path class="game-invader-mouth" d="${grin}" fill="#2c1c23"/></g></svg><strong>${labels(locale).laugh}</strong></div>`;
  }


  function animateBanner(element) {
    if (reducedMotion.matches || !element.closest('.game-messages')?.dataset.tone) return;
    element.getAnimations().forEach((animation) => animation.cancel());
    element.animate([{ translate: '0 -4px', opacity: .65 }, { translate: '0 0', opacity: 1 }],
      { duration: 230, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }

  function showResearchers({ locale, key, legacyScore = 0, ranks }) {
    const strings = labels(locale);
    let best = legacyScore;
    try { best = Math.max(best, Number(localStorage.getItem(key)) || 0); } catch {}
    const panel = document.createElement('div');
    panel.className = 'game-league';
    const format = new Intl.NumberFormat(locale === 'fa' ? 'fa' : locale);
    const ordered = (ranks || []).slice().sort((a, b) => a.min - b.min);
    let index = 0;
    ordered.forEach((rank, i) => { if (best >= rank.min) index = i; });
    const current = ordered[index];
    const next = ordered[index + 1];
    const standing = document.createElement('p');
    standing.className = 'game-league-standing';
    if (current) {
      const score = document.createElement('bdi');
      score.dir = 'ltr';
      score.textContent = next
        ? format.format(Math.max(0, next.min - best))
        : format.format(best);
      standing.textContent = next
        ? `${strings.leagueYou}: ${current.label} · ${strings.leagueNext} `
        : `${strings.leagueYou}: ${current.label} · ${strings.leagueTop}`;
      if (next) standing.append(score);
    }
    const table = document.createElement('table');
    const body = table.createTBody();
    ordered.slice().reverse().forEach((rank) => {
      const row = body.insertRow();
      if (rank === current) row.className = 'game-league-you';
      row.insertCell().textContent = rank.label;
      const score = document.createElement('bdi');
      score.dir = 'ltr';
      score.textContent = format.format(rank.min);
      row.insertCell().append(score);
    });
    const note = document.createElement('p');
    note.textContent = strings.leagueSaved;
    panel.append(standing, table, note);
    return GameUI.showPanel({ title: strings.league, closeLabel: strings.close, content: panel });
  }

  function saveScore(key, score) {
    if (!Number.isFinite(score) || score <= 0) return;
    try {
      if (score > (Number(localStorage.getItem(key)) || 0)) localStorage.setItem(key, String(Math.floor(score)));
    } catch {}
  }

  window.Microscope = { Camera, labels, resetIcon, time, drawInvader, defeatArt, showResearchers, saveScore, animateBanner };
})();
