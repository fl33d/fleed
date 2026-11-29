(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const grid = $('#project-grid');
  const constellation = $('#project-constellation');
  const cards = $$('[data-library-card]');
  const nodes = $$('.constellation-node');
  const statusButtons = $$('[data-library-status]');
  const techButtons = $$('[data-library-tech]');
  const viewButtons = $$('[data-library-view]');
  const count = $('#library-result-count');
  const clear = $('#library-clear-filters');
  const featureTabs = $$('.project-tab');
  const state = { status: 'all', tech: null, view: 'cards' };

  function matches(item) {
    const statusOK = state.status === 'all' || item.dataset.status === state.status;
    const technologies = (item.dataset.tech || '').split(/\s+/).filter(Boolean);
    const techOK = !state.tech || technologies.includes(state.tech);
    return statusOK && techOK;
  }

  function applyFilters() {
    let visible = 0;
    cards.forEach(card => {
      const show = matches(card);
      card.hidden = !show;
      if (show) visible += 1;
    });
    nodes.forEach(node => { node.hidden = !matches(node); });
    const total = cards.length;
    count.textContent = visible === total
      ? 'All projects'
      : visible === 0
        ? 'No matching projects'
        : visible + (visible === 1 ? ' project' : ' projects');
    clear.hidden = state.status === 'all' && !state.tech;
    statusButtons.forEach(button => {
      const active = button.dataset.libraryStatus === state.status;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    techButtons.forEach(button => {
      const active = button.dataset.libraryTech === state.tech;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function setView(view) {
    state.view = view;
    grid.hidden = view === 'connections';
    constellation.hidden = view !== 'connections';
    grid.dataset.view = view === 'index' ? 'index' : 'cards';
    viewButtons.forEach(button => {
      const active = button.dataset.libraryView === view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
  }

  function selectProject(id, shouldScroll=true) {
    const tab = featureTabs.find(item => item.dataset.project === id);
    if (!tab) return;
    tab.click();
    cards.forEach(card => card.classList.toggle('is-selected', card.dataset.projectId === id));
    nodes.forEach(node => node.classList.toggle('is-selected', node.dataset.projectId === id));
    if (shouldScroll) {
      const feature = $('.feature');
      feature?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    }
  }

  statusButtons.forEach(button => button.addEventListener('click', () => {
    state.status = button.dataset.libraryStatus;
    applyFilters();
  }));
  techButtons.forEach(button => button.addEventListener('click', () => {
    const next = button.dataset.libraryTech;
    state.tech = state.tech === next ? null : next;
    applyFilters();
  }));
  viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.libraryView)));
  clear.addEventListener('click', () => {
    state.status = 'all';
    state.tech = null;
    applyFilters();
  });

  $$('[data-library-open]').forEach(button => button.addEventListener('click', () => {
    selectProject(button.dataset.libraryOpen);
  }));

  // Keep selection styling in sync when the featured project is changed elsewhere.
  featureTabs.forEach(tab => tab.addEventListener('click', () => {
    const id = tab.dataset.project;
    cards.forEach(card => card.classList.toggle('is-selected', card.dataset.projectId === id));
    nodes.forEach(node => node.classList.toggle('is-selected', node.dataset.projectId === id));
  }));

  // A subtle pointer light gives the cards a responsive surface without fake parallax.
  cards.forEach(card => {
    const visual = $('.library-card-visual', card);
    visual?.addEventListener('pointermove', event => {
      const rect = visual.getBoundingClientRect();
      visual.style.setProperty('--pointer-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
      visual.style.setProperty('--pointer-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
    });
    visual?.addEventListener('pointerleave', () => {
      visual.style.removeProperty('--pointer-x');
      visual.style.removeProperty('--pointer-y');
    });
  });

  applyFilters();
})();