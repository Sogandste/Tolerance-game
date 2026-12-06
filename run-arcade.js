(() => {
  const TAU = Math.PI * 2;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const text = {
    fa: {
      pickupHint: 'برای جمع‌کردن، روی آن بزن.',
      tolPulse: 'موج سرکوب ایمنی', cellPulse: 'پالس پیام‌رسانی انبوه', tolDrop: 'قطرهٔ IL-2', cellDrop: 'کپسول ATP',
      boss: 'ابر‌مهاجم جهش‌یافته', shield: 'سپر', exposed: 'سپر شکسته', lab: 'ارتقای آزمایشگاه',
      choose: 'یکی را انتخاب کن. اثرش تا پایان این اجرا می‌ماند.',
      tolClue: 'با T تنظیمی مهاجم را کند کن، سپس با CTLA-4 به سپر بزن.',
      cellClue: 'باس را انتخاب کن. اول اگزوزوم، بعد میکرووزیکل بفرست.',
      tolExposed: 'سپر شکسته است. مدافعان حالا به مهاجم آسیب می‌زنند.',
      cellExposed: 'سپر شکسته است. ارسال وزیکول را ادامه بده.',
      cellMapped: 'سپر شناسایی شد. حالا میکرووزیکل بفرست.',
      combo: 'ضریب زنجیره', cooldown: 'شارژ',
      shieldNote: 'سپر و ترتیب واحدها قواعد این بازی‌اند. در بدن، سلول‌های T تنظیمی به محدود کردن پاسخ ایمنی کمک می‌کنند.',
      packetNote: 'ترتیب شکستن سپر یک قاعدهٔ بازی است. وزیکول‌های واقعی می‌توانند پیام منتقل کنند.',
      regen: ['بازیابی منابع', 'سرعت بازیابی منابع ۲۰٪ بیشتر می‌شود.'],
      reach: ['بهینه‌سازی واحدها', 'برد مدافعان یا سرعت وزیکول‌ها ۱۵٪ بیشتر می‌شود.'],
      charge: ['شارژ سریع', 'سرعت شارژ توانایی ویژه ۲۵٪ بیشتر می‌شود.'],
      sustain: ['ترمیم بافت', 'پس از پایان هر موج یا فاز، ۴ واحد سلامت بازیابی می‌شود.'],
      rhythm: ['فرصت بیشتر', 'مهلت حفظ زنجیره ۲ ثانیه بیشتر می‌شود.'],
    },
    en: {
      pickupHint: 'Tap the orb to collect it.',
      tolPulse: 'Cytokine Pulse', cellPulse: 'Mass Exosome Burst', tolDrop: 'Bio-Catalyst · IL-2 Drop', cellDrop: 'Bio-Catalyst · ATP Capsule',
      boss: 'Mutant Super-Pathogen', shield: 'Shield', exposed: 'Exposed', lab: 'Lab Upgrade',
      choose: 'Choose one upgrade. It lasts for the rest of this run.',
      tolClue: 'Slow it with a regulatory T cell, then strike the shield with CTLA-4.',
      cellClue: 'Pin the boss. Send an exosome, then a microvesicle.',
      tolExposed: 'Shield broken. Defenders can now damage the invader.',
      cellExposed: 'Shield broken. Keep sending vesicles.',
      cellMapped: 'Shield marked. Send a microvesicle next.',
      combo: 'Streak multiplier', cooldown: 'Charge',
      shieldNote: 'The shield and unit sequence are game rules. In the body, regulatory T cells help limit immune responses.',
      packetNote: 'The shield sequence is a game rule. Real vesicles can carry messages between cells.',
      regen: ['Resource recovery', 'Resource regeneration is 20% faster.'],
      reach: ['Unit tuning', 'Defender range or vesicle speed rises by 15%.'],
      charge: ['Fast charge', 'The ultimate recharges 25% faster.'],
      sustain: ['Tissue repair', 'Recover 4 health after each wave or phase.'],
      rhythm: ['Longer streak', 'Keep the streak alive for 2 more seconds.'],
    },
    fr: {
      pickupHint: 'Touche l’orbe pour le récupérer.',
      tolPulse: 'Onde de cytokines', cellPulse: 'Salve d’exosomes', tolDrop: 'Goutte d’IL-2', cellDrop: 'Capsule d’ATP',
      boss: 'Super-pathogène mutant', shield: 'Bouclier', exposed: 'Exposé', lab: 'Amélioration labo',
      choose: 'Choisis une amélioration. Elle dure jusqu’à la fin de la partie.',
      tolClue: 'Ralentis-le avec un T régulateur, puis frappe son bouclier avec CTLA-4.',
      cellClue: 'Cible le boss. Envoie un exosome, puis une microvésicule.',
      tolExposed: 'Bouclier brisé. Les défenseurs peuvent blesser l’intrus.',
      cellExposed: 'Bouclier brisé. Continue d’envoyer des vésicules.',
      cellMapped: 'Bouclier marqué. Envoie une microvésicule.',
      combo: 'Multiplicateur de série', cooldown: 'Charge',
      shieldNote: 'Le bouclier et la combinaison sont des règles du jeu. Les T régulateurs aident à limiter la réponse immunitaire dans l’organisme.',
      packetNote: 'La séquence du bouclier est une règle du jeu. Les vésicules peuvent réellement transmettre des messages entre cellules.',
      regen: ['Recharge des ressources', 'Les ressources se régénèrent 20 % plus vite.'],
      reach: ['Réglage des unités', 'La portée des défenseurs ou la vitesse des vésicules augmente de 15 %.'],
      charge: ['Recharge rapide', 'Le pouvoir se recharge 25 % plus vite.'],
      sustain: ['Réparation des tissus', 'Récupère 4 points de vie après chaque vague ou phase.'],
      rhythm: ['Série prolongée', 'Garde ta série active 2 secondes de plus.'],
    },
  };
  const labels = (locale = document.documentElement.lang) => text[locale] ?? text.en;
  const within = (value, min, max) => Math.min(max, Math.max(min, value));
  const dropInterval = () => 15 + Math.random() * 7;

  class RunArcade {
    constructor() {
      this.drop = null;
      this.nextDrop = dropInterval();
      this.chain = 0;
      this.chainTime = 0;
      this.charge = 1;
      this.freeze = 0;
      this.pulse = null;
      this.bursts = [];
      this.buffs = { regen: 0, reach: 0, charge: 0, sustain: 0, rhythm: 0 };
    }

    tick(dt, dropPosition) {
      this.chainTime = Math.max(0, this.chainTime - dt);
      if (!this.chainTime) this.chain = 0;
      this.charge = Math.min(1, this.charge + dt * (1 + .25 * this.buffs.charge) / 46);
      this.freeze = Math.max(0, this.freeze - dt);
      if (this.pulse) {
        this.pulse.age += dt;
        if (this.pulse.age > .62) this.pulse = null;
      }
      for (const burst of this.bursts) burst.age += dt;
      this.bursts = this.bursts.filter(({ age }) => age < .5);
      if (!dropPosition) {
        this.drop = null;
        return;
      }
      if (this.drop) {
        this.drop.age += dt;
        if (this.drop.age >= 7) this.drop = null;
      }
      this.nextDrop -= dt;
      if (this.nextDrop <= 0) {
        this.drop = { ...dropPosition(), age: 0 };
        this.nextDrop = dropInterval();
      }
    }

    hit(point, tolerance = 24) {
      if (!this.drop || !point) return false;
      const pos = this.dropPoint();
      return Math.hypot(pos.x - point.x, pos.y - point.y) <= tolerance;
    }

    dropPoint() {
      const drop = this.drop;
      const offset = reducedMotion.matches ? 0 : Math.sin(drop.age * 1.65) * 7;
      return { x: drop.x + offset, y: drop.y + (reducedMotion.matches ? 0 : Math.cos(drop.age * 1.25) * 6) };
    }

    collect(point, tolerance, burst) {
      if (!this.hit(point, tolerance)) return false;
      const drop = this.dropPoint();
      this.drop = null;
      this.burst(drop.x, drop.y, '#f8d994');
      burst(drop);
      return true;
    }

    success() {
      this.chain = Math.min(5, this.chain + 1);
      this.chainTime = 7 + 2 * this.buffs.rhythm;
      return this.chain;
    }

    damage() { this.chain = 0; this.chainTime = 0; }

    activate(x, y, radius) {
      if (this.charge < 1) return false;
      this.charge = 0;
      this.freeze = 4;
      this.pulse = { x, y, radius, age: 0 };
      this.burst(x, y, '#a2dfd5');
      return true;
    }

    burst(x, y, color) {
      this.bursts.push({ x, y, color, age: 0 });
      if (this.bursts.length > 9) this.bursts.shift();
    }

    draw(ctx, accent) {
      ctx.save();
      const quiet = reducedMotion.matches;
      if (this.pulse) {
        const { x, y, radius, age } = this.pulse;
        ctx.globalAlpha = .68 * (1 - age / .62);
        ctx.strokeStyle = '#b5e5db';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, quiet ? Math.min(55, radius) : Math.max(1, radius * age / .62), 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (const { x, y, age, color } of this.bursts) {
        ctx.globalAlpha = 1 - age / .5;
        ctx.fillStyle = color;
        for (let i = 0; i < (quiet ? 4 : 12); i++) {
          const angle = i * TAU / (quiet ? 4 : 12);
          const radius = quiet ? 18 : (12 + age * (65 + i * 5));
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, 2.4, 0, TAU);
          ctx.fill();
        }
      }
      if (this.drop) {
        const { x, y } = this.dropPoint();
        const { age } = this.drop;
        const radius = quiet ? 14 : 14 + Math.sin(age * 5) * 2;
        ctx.globalAlpha = Math.min(1, (7 - age) * 2);
        ctx.shadowBlur = quiet ? 0 : 13;
        ctx.shadowColor = accent;
        ctx.strokeStyle = accent;
        ctx.fillStyle = '#243730';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff1cc';
        ctx.beginPath();
        ctx.moveTo(x - 5, y);
        ctx.lineTo(x + 5, y);
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x, y + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    offers() {
      const pool = Object.keys(this.buffs);
      for (let i = pool.length - 1; i > 0; i--) {
        const pick = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[pick]] = [pool[pick], pool[i]];
      }
      return pool.slice(0, 3);
    }

    choose(key, offers) {
      if (!offers?.includes(key)) return false;
      this.buffs[key]++;
      return true;
    }
  }

  const percent = (charge) => Math.floor(within(charge, 0, 1) * 100);
  const maxing = (charge) => charge >= 1;
  function ultimateRing(charge) {
    return `<span class="game-ultimate-ring" style="--game-charge:${percent(charge)}%" aria-hidden="true"><bdi dir="ltr">${percent(charge)}%</bdi></span>`;
  }

  function putUltimate(button, charge, locale) {
    const value = percent(charge);
    if (button.dataset.charge === String(value)) return;
    button.dataset.charge = value;
    button.querySelector('.game-ultimate-ring').style.setProperty('--game-charge', `${value}%`);
    button.querySelector('.game-ultimate-ring bdi').textContent = `${value}%`;
    button.setAttribute('aria-description', `${labels(locale).cooldown} ${value}%`);
    button.setAttribute('aria-disabled', String(!maxing(charge)));
  }

  function bossBar(boss, locale, kind) {
    if (!boss) return '';
    const words = labels(locale);
    const hp = Math.max(0, Math.round(100 * boss.hp / boss.maxHp));
    const clue = kind === 'tol' ? boss.shield ? words.tolClue : words.tolExposed :
      boss.shield ? boss.marked ? words.cellMapped : words.cellClue : words.cellExposed;
    return `<section class="game-boss" aria-label="${words.boss}">
      <div class="game-boss-top"><strong>${words.boss}</strong><span>${boss.shield ? words.shield : words.exposed}</span></div>
      <div class="game-boss-meter" role="progressbar" aria-label="${words.boss}" aria-valuenow="${hp}" aria-valuemin="0" aria-valuemax="100">
        <span style="width:${hp}%"></span></div>
      <p>${clue}</p>
    </section>`;
  }

  function labCards(offers, locale) {
    const words = labels(locale);
    return `<div class="game-lab-picks"><p>${words.choose}</p><div class="game-lab-grid">${offers.map((key) => {
      const [name, detail] = words[key];
      return `<button type="button" class="game-action game-lab-card" data-lab-pick="${key}">
        <strong>${name}</strong><span>${detail}</span></button>`;
    }).join('')}</div></div>`;
  }

  function openLab(offers, locale, onPick) {
    const body = document.createElement('div');
    body.innerHTML = labCards(offers, locale);
    const dialog = GameUI.showPanel({ title: labels(locale).lab, closeLabel: labels(locale).lab, content: body });
    dialog.classList.add('game-lab-dialog');
    dialog.querySelector('.game-dialog__close').hidden = true;
    dialog.addEventListener('cancel', (event) => event.preventDefault());
    for (const card of body.querySelectorAll('[data-lab-pick]')) {
      card.onclick = () => {
        if (onPick(card.dataset.labPick)) dialog.close();
      };
    }
    body.querySelector('button').focus({ preventScroll: true });
    return dialog;
  }

  window.Arcade = { RunArcade, labels, ultimateRing, putUltimate, bossBar, labCards, openLab, percent, maxing };
})();
