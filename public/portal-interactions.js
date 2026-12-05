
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

    if (event.key === '?') {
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


(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // A single soft glass capsule follows the hovered navigation item.
  const nav = $('.main-nav');
  if (nav) {
    const links = $$('.nav-link', nav);
    const activeLink = () => $('.nav-link.is-active', nav) || links[0];

    function movePill(link) {
      if (!link || window.matchMedia('(max-width: 760px)').matches) return;
      nav.style.setProperty('--nav-pill-x', link.offsetLeft + 'px');
      nav.style.setProperty('--nav-pill-w', link.offsetWidth + 'px');
      nav.style.setProperty('--nav-pill-opacity', '1');
    }
    function resetPill() {
      movePill(activeLink());
    }

    links.forEach((link) => {
      link.addEventListener('pointerenter', () => movePill(link));
      link.addEventListener('focus', () => movePill(link));
    });
    nav.addEventListener('pointerleave', resetPill);
    nav.addEventListener('focusout', (event) => {
      if (!nav.contains(event.relatedTarget)) resetPill();
    });
    window.addEventListener('resize', resetPill, { passive: true });
    requestAnimationFrame(resetPill);
  }

  // Contextual cursor notes are intentionally tiny and only follow selected controls.
  const cursorNote = $('#cursor-note');
  const cursorText = $('#cursor-note-text');
  const canShowCursorNotes = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursorNote && cursorText && canShowCursorNotes) {
    $('.project-tab').forEach((tab) => {
    const label = tab.textContent.trim().replace(/\s+/g, ' ');
    tab.setAttribute('data-cursor-note', 'Bring ' + label + ' into focus.');
  });
  $('.rail-card').forEach((card) => {
    const label = card.querySelector('b')?.textContent.trim() || 'this project';
    card.setAttribute('data-cursor-note', 'Select ' + label + '.');
  });

  const targets = $('[data-cursor-note]');
    let currentTarget = null;

    function positionNote(event) {
      const gap = 16;
      const width = cursorNote.offsetWidth || 190;
      const height = cursorNote.offsetHeight || 32;
      const fromLeft = event.clientX + width + gap > window.innerWidth;
      const fromTop = event.clientY + height + gap > window.innerHeight;
      cursorNote.classList.toggle('is-left', fromLeft);
      cursorNote.classList.toggle('is-above', fromTop);
      cursorNote.style.left = Math.max(8, Math.min(event.clientX, window.innerWidth - 8)) + 'px';
      cursorNote.style.top = Math.max(8, Math.min(event.clientY, window.innerHeight - 8)) + 'px';
    }

    targets.forEach((target) => {
      target.addEventListener('pointerenter', (event) => {
        const note = target.getAttribute('data-cursor-note');
        if (!note) return;
        currentTarget = target;
        cursorText.textContent = note;
        cursorNote.classList.add('is-visible');
        positionNote(event);
      });
      target.addEventListener('pointermove', (event) => {
        if (currentTarget === target) positionNote(event);
      }, { passive: true });
      target.addEventListener('pointerleave', () => {
        if (currentTarget !== target) return;
        currentTarget = null;
        cursorNote.classList.remove('is-visible', 'is-left', 'is-above');
      });
      target.addEventListener('focus', () => {
        cursorText.textContent = target.getAttribute('data-cursor-note') || '';
        cursorNote.classList.remove('is-visible');
      });
    });

  }

  // Keep the question blob independent from the larger preview button around it.
  // The click still animates the shape; clicking beside it opens the project detail.
  $$('[data-blob]').forEach((blob) => {
    blob.addEventListener('click', (event) => {
      if (blob.closest('#feature-open')) event.stopPropagation();
    });
  });
})();
