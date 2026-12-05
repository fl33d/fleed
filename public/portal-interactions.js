
(() => {
  const toast = document.getElementById('secret-toast');
  let toastTimer = 0;
  let typedKeys = '';
  let lastTypedAt = 0;

  function saySomething(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  // The question mark reacts to the pointer like a small piece of soft glass.
  document.querySelectorAll('[data-blob]').forEach((blob) => {
    const mark = blob.querySelector('.question-blob-mark');
    let phase = 0;
    let pressTimer = 0;

    blob.addEventListener('pointermove', (event) => {
      const rect = blob.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      blob.style.setProperty('--tilt-x', (x * 12).toFixed(2) + 'deg');
      blob.style.setProperty('--tilt-y', (-y * 12).toFixed(2) + 'deg');
      blob.style.setProperty('--gloss-x', (50 + x * 30).toFixed(1) + '%');
      blob.style.setProperty('--gloss-y', (32 + y * 24).toFixed(1) + '%');
    }, { passive: true });

    blob.addEventListener('pointerleave', () => {
      blob.style.setProperty('--tilt-x', '0deg');
      blob.style.setProperty('--tilt-y', '0deg');
      blob.style.setProperty('--gloss-x', '50%');
      blob.style.setProperty('--gloss-y', '32%');
    }, { passive: true });

    blob.addEventListener('click', () => {
      phase = (phase + 1) % 3;
      blob.dataset.phase = String(phase);
      blob.classList.add('is-pressed');
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(() => blob.classList.remove('is-pressed'), 520);

      // A rare interaction reveals a small note without changing the main artwork.
      if (phase === 2) saySomething('A good project starts with a better question.');
      if (mark) mark.textContent = '?';
    });
  });

  // A quiet keyboard easter egg: type "fleed" anywhere outside a text field.
  document.addEventListener('keydown', (event) => {
    const typing = event.target && event.target.matches('input,textarea,select,[contenteditable="true"]');
    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = Date.now();
    if (now - lastTypedAt > 1400) typedKeys = '';
    lastTypedAt = now;

    if (event.key === '?' && !event.shiftKey) {
      saySomething('Everything starts with a question.');
      return;
    }

    if (event.key.length === 1) {
      typedKeys = (typedKeys + event.key.toLowerCase()).slice(-5);
      if (typedKeys === 'fleed') {
        saySomething('A small universe of things still being figured out.');
        typedKeys = '';
      }
    }
  });

  // Double-tapping the wordmark gives the page a tiny hidden footnote.
  document.querySelectorAll('.wordmark,.footer-brand').forEach((brand) => {
    brand.addEventListener('dblclick', () => {
      saySomething('No grand plan. Just making things.');
    });
  });
})();
