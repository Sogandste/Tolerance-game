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

  window.GameUI = { showPanel, glossary, confirmAction };
})();
