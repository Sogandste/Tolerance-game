(() => {
  function showPanel({ title, closeLabel, content, onClose }) {
    const trigger = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'game-dialog';
    dialog.setAttribute('aria-label', title);

    const head = document.createElement('header');
    head.className = 'game-dialog__head';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'game-action game-dialog__close';
    close.textContent = closeLabel;
    close.onclick = () => dialog.close();
    head.append(heading, close);

    const body = document.createElement('div');
    body.className = 'game-dialog__body';
    body.append(content);
    dialog.append(head, body);
    dialog.addEventListener('close', () => {
      dialog.remove();
      onClose?.();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }

  function glossary(rows) {
    const entries = document.createElement('div');
    entries.className = 'game-glossary';
    rows.forEach(([term, definition], index) => {
      const entry = document.createElement('details');
      entry.name = 'game-glossary';
      entry.open = index === 0;
      const name = document.createElement('summary');
      const text = document.createElement('p');
      name.textContent = term;
      text.textContent = definition;
      entry.append(name, text);
      entries.append(entry);
    });
    return entries;
  }

  function confirmAction({ title, message, closeLabel, actionLabel, onConfirm }) {
    const body = document.createElement('div');
    body.className = 'game-confirm';
    const prompt = document.createElement('p');
    prompt.textContent = message;
    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'game-action game-action--primary';
    confirm.textContent = actionLabel;
    confirm.onclick = () => {
      dialog.close();
      onConfirm();
    };
    body.append(prompt, confirm);
    const dialog = showPanel({ title, closeLabel, content: body });
    return dialog;
  }

  function counterDigitParts(value, renderDigit) {
    return value.split(/([۰-۹])/).map((part, index) => index % 2 ? renderDigit(part, index) : part);
  }

  const creatorCredit = {
    fa: 'طراحی و توسعه: سوگند شایسته',
    en: 'Game Design & Development: Sogand Shayesteh',
    fr: 'Conception et développement : Sogand Shayesteh',
  };

  class SoundFX {
    constructor(volume = 0.6) {
      this.ctx = null;
      this.output = null;
      this.volume = volume;
      this._muted = false;
      this.ambienceFrequency = 0;
      this.ambience = null;
    }

    get muted() { return this._muted; }

    set muted(value) {
      this._muted = Boolean(value);
      if (this.output) this.output.gain.setTargetAtTime(this._muted ? 0 : this.volume, this.ctx.currentTime, .02);
      this.updateAmbience();
    }

    unlock() {
      if (this._muted) return null;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return null;
      try {
        if (!this.ctx) {
          this.ctx = new Context();
          this.output = this.ctx.createGain();
          this.output.gain.value = this.volume;
          this.output.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        this.updateAmbience();
        return this.ctx;
      } catch {
        return null;
      }
    }

    setAmbience(frequency = 0) {
      this.ambienceFrequency = frequency;
      this.updateAmbience();
    }

    updateAmbience() {
      if (!this.ctx) return;
      const frequency = this.muted ? 0 : this.ambienceFrequency;
      if (this.ambience?.frequency === frequency) return;

      const ctx = this.ctx;
      const time = ctx.currentTime;
      if (this.ambience) {
        const { hum, tide, depth, pulse, envelope } = this.ambience;
        envelope.gain.setTargetAtTime(0, time, .26);
        tide.stop(time + 1.4);
        hum.stop(time + 1.4);
        hum.onended = () => {
          for (const node of [hum, tide, depth, pulse, envelope]) node.disconnect();
        };
        this.ambience = null;
      }
      if (!frequency) return;

      const hum = ctx.createOscillator();
      const tide = ctx.createOscillator();
      const depth = ctx.createGain();
      const pulse = ctx.createGain();
      const envelope = ctx.createGain();
      hum.type = 'triangle';
      hum.frequency.value = frequency;
      tide.frequency.value = .17;
      depth.gain.value = .2;
      pulse.gain.value = .7;
      envelope.gain.value = 0;
      hum.connect(pulse).connect(envelope).connect(this.output);
      tide.connect(depth).connect(pulse.gain);
      envelope.gain.setTargetAtTime(.034, time, .7);
      hum.start(time);
      tide.start(time);
      this.ambience = { frequency, hum, tide, depth, pulse, envelope };
    }

    tone(frequency, duration, type = 'sine', gain = .1, delay = 0, slideTo) {
      if (this.muted || !this.ctx) return;
      const time = this.ctx.currentTime + delay;
      const oscillator = this.ctx.createOscillator();
      const envelope = this.ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, time);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(28, slideTo), time + duration);
      envelope.gain.setValueAtTime(.0001, time);
      envelope.gain.exponentialRampToValueAtTime(gain, time + Math.min(.012, duration / 3));
      envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
      oscillator.connect(envelope).connect(this.output);
      oscillator.start(time);
      oscillator.stop(time + duration);
    }

    noise(duration, gain = .06, delay = 0, frequency = 800) {
      if (this.muted || !this.ctx) return;
      const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const envelope = this.ctx.createGain();
      source.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.value = frequency;
      envelope.gain.value = gain;
      source.connect(filter).connect(envelope).connect(this.output);
      source.start(this.ctx.currentTime + delay);
    }

    pickup() {
      this.tone(470, .15, 'sine', .085, 0, 840);
      this.tone(940, .19, 'triangle', .05, .06, 1100);
    }

    pulse() {
      this.tone(220, .36, 'triangle', .12, 0, 56);
      this.noise(.26, .035, .02, 620);
    }

    villainLaugh() {
      if (this.muted || !this.ctx || document.hidden) return;
      [156, 148, 138, 108].forEach((pitch, beat) => {
        const delay = .24 + beat * .17;
        this.tone(pitch, .15, 'square', .035, delay, pitch * .72);
        this.tone(pitch * 2.7, .12, 'triangle', .043, delay, pitch * 1.5);
        this.noise(.06, .016, delay, 380);
      });
    }

    select() {
      this.tone(470, .11, 'sine', .06, 0, 660);
      this.tone(784, .07, 'triangle', .025, .02);
    }
  }

  function shakeCost(button) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cost = button.querySelector('.game-unit-cost');
    if (!cost) return;
    cost.getAnimations().forEach((animation) => animation.cancel());
    cost.animate(
      [0, -3, 3, -2, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 230, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    );
  }

  function canvasResolution(width, height, requested = window.devicePixelRatio || 1) {
    // Limit the backing store to a size current mobile browsers can allocate.
    const maxSide = 4096;
    const ratio = Math.min(requested, maxSide / Math.max(width, height));
    const pixelsWide = Math.max(1, Math.round(width * ratio));
    const pixelsHigh = Math.max(1, Math.round(height * ratio));
    return { ratio, pixelsWide, pixelsHigh, scaleX: pixelsWide / width, scaleY: pixelsHigh / height };
  }

  function watchPixelRatio(update) {
    let query;
    let ratio = window.devicePixelRatio || 1;
    let timer;
    function observe() {
      query?.removeEventListener('change', check);
      query = window.matchMedia(`(resolution: ${ratio}dppx)`);
      query.addEventListener('change', check);
    }
    function check() {
      const current = window.devicePixelRatio || 1;
      if (current === ratio) return;
      ratio = current;
      observe();
      update();
    }
    function watchVisibility() {
      clearInterval(timer);
      if (document.hidden) return;
      check();
      // Some browser engines skip resolution events when the viewport size stays fixed.
      timer = setInterval(check, 500);
    }
    observe();
    watchVisibility();
    document.addEventListener('visibilitychange', watchVisibility);
    return () => {
      clearInterval(timer);
      query.removeEventListener('change', check);
      document.removeEventListener('visibilitychange', watchVisibility);
    };
  }

  function bindIllustration(canvas, width, height, paint) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    let lastSize;
    function draw() {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      const { pixelsWide, pixelsHigh } = canvasResolution(canvas.clientWidth, canvas.clientHeight);
      if (lastSize?.pixelsWide === pixelsWide && lastSize?.pixelsHigh === pixelsHigh) return;
      lastSize = { pixelsWide, pixelsHigh };
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      ctx.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
      paint(ctx, width, height);
    }
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    const stopWatching = watchPixelRatio(draw);
    draw();
    return () => {
      observer.disconnect();
      stopWatching();
    };
  }

  const fullscreenLabels = {
    fa: { enter: 'تمام‌صفحه', exit: 'خروج از تمام‌صفحه', unavailable: 'تمام‌صفحه در این مرورگر یا پیش‌نمایش در دسترس نیست.' },
    en: { enter: 'Enter fullscreen', exit: 'Exit fullscreen', unavailable: 'Fullscreen is unavailable in this browser or preview.' },
    fr: { enter: 'Passer en plein écran', exit: 'Quitter le plein écran', unavailable: 'Le plein écran est indisponible dans ce navigateur ou cet aperçu.' },
  };

  function bindFullscreen(button, { onError, clickSound } = {}) {
    const target = document.documentElement;
    const labels = fullscreenLabels[target.lang] ?? fullscreenLabels.en;
    const expand = 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5';
    const compress = 'M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5';
    let pending = false;
    let disposed = false;

    function sync() {
      if (disposed) return;
      const active = Boolean(document.fullscreenElement);
      const supported = document.fullscreenEnabled && typeof target.requestFullscreen === 'function';
      const label = active ? labels.exit : supported ? labels.enter : labels.unavailable;
      button.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="${active ? compress : expand}"/></svg>`;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-disabled', String(!active && !supported));
      button.title = label;
    }

    async function toggle() {
      if (pending) return;
      if (button.getAttribute('aria-disabled') === 'true') {
        onError?.();
        return;
      }
      pending = true;
      clickSound?.();
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await target.requestFullscreen();
      } catch {
        if (!disposed) onError?.();
      } finally {
        pending = false;
        sync();
      }
    }

    sync();
    button.addEventListener('click', toggle);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      disposed = true;
      button.removeEventListener('click', toggle);
      document.removeEventListener('fullscreenchange', sync);
    };
  }

  window.GameUI = {
    showPanel, glossary, confirmAction, SoundFX, shakeCost,
    canvasResolution, watchPixelRatio, bindIllustration, bindFullscreen, fullscreenLabels, creatorCredit, counterDigitParts,
  };
})();
