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

  class SoundFX {
    constructor(volume = 0.6) {
      this.ctx = null;
      this.output = null;
      this.volume = volume;
      this._muted = false;
    }

    get muted() { return this._muted; }

    set muted(value) {
      this._muted = Boolean(value);
      if (this.output) this.output.gain.setTargetAtTime(this._muted ? 0 : this.volume, this.ctx.currentTime, .02);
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
        return this.ctx;
      } catch {
        return null;
      }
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

  window.GameUI = { showPanel, glossary, confirmAction, SoundFX, shakeCost };
})();
