(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const projects = window.FleedProjects;
  const grid = $('#project-grid');
  const constellation = $('#project-constellation');
  const nodeContainer = $('.constellation-nodes', constellation);
  const statusButtons = $$('[data-library-status]');
  const techButtons = $$('[data-library-tech]');
  const viewButtons = $$('[data-library-view]');
  const count = $('#library-result-count');
  const clear = $('#library-clear-filters');
  const featureTabs = $$('.project-tab');
  const order = Object.keys(projects || {});
  const state = { status: 'all', tech: null, view: 'cards' };

  if (!projects || !grid || !nodeContainer) return;

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
  const slug = value => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const statusLabel = project => project.status === 'local' ? 'Local only' : 'Live';

  const icons = {
    folio:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/></svg>',
    studeed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    fleedai:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4z"/></svg>'
  };

  function renderCard(id) {
    const project = projects[id];
    const status = statusLabel(project);
    const local = project.status === 'local';
    const techs = (project.technologies || []).map(slug).join(' ');
    const tags = (project.technologies || []).map(tech =>
      '<span>' + escapeHTML(tech) + '</span>'
    ).join('');
    const primary = local ? '' :
      '<a class="library-primary-link" href="' + escapeHTML(project.open) +
      '" target="_blank" rel="noreferrer">Open ' + escapeHTML(project.name) + ' <b>↗</b></a>';
    const source = '<a href="' + escapeHTML(project.source) +
      '" target="_blank" rel="noreferrer">' + (local ? 'View source' : 'Source code') + '</a>';

    return '<article class="library-card library-card--' + escapeHTML(id) +
      '" data-library-card data-project-id="' + escapeHTML(id) +
      '" data-status="' + escapeHTML(project.status) +
      '" data-tech="' + escapeHTML(techs) + '">' +
      '<button class="library-card-visual" type="button" data-library-open="' +
      escapeHTML(id) + '" aria-label="Select ' + escapeHTML(project.name) + '">' +
      '<img src="' + escapeHTML(project.image) + '" alt="' +
      escapeHTML(project.name) + ' interface" loading="lazy" draggable="false">' +
      '<span class="library-card-overline"><span class="library-status library-status--' +
      escapeHTML(project.status) + '"><i></i>' + status + '</span></span>' +
      '<span class="library-card-cue">Explore project <b>↗</b></span>' +
      '</button><div class="library-card-copy">' +
      '<div class="library-card-title-row"><h3>' + escapeHTML(project.name) + '</h3></div>' +
      '<p>' + escapeHTML(project.description) + '</p>' +
      '<div class="library-card-tags" aria-label="Technologies">' + tags + '</div>' +
      '<div class="library-card-actions">' + primary + source + '</div>' +
      '</div></article>';
  }

  function renderNode(id) {
    const project = projects[id];
    const local = project.status === 'local';
    const techs = (project.technologies || []).map(slug).join(' ');
    return '<button class="constellation-node" type="button" data-library-open="' +
      escapeHTML(id) + '" data-project-id="' + escapeHTML(id) +
      '" data-status="' + escapeHTML(project.status) +
      '" data-tech="' + escapeHTML(techs) + '">' +
      '<span class="constellation-node-icon constellation-node-icon--' +
      escapeHTML(id) + '">' + (icons[id] || icons.folio) + '</span>' +
      '<b>' + escapeHTML(project.name) + '</b>' +
      '<small>' + escapeHTML(project.category) + '</small>' +
      '<span class="constellation-node-state' +
      (local ? ' constellation-node-state--local' : '') + '">' +
      statusLabel(project) + ' <i></i></span></button>';
  }

  grid.innerHTML = order.map(renderCard).join('');
  nodeContainer.innerHTML = order.map(renderNode).join('');

  const cards = $$('[data-library-card]', grid);
  const nodes = $$('.constellation-node', nodeContainer);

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
    count.textContent = visible === cards.length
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
      $('.feature')?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center'
      });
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

  featureTabs.forEach(tab => tab.addEventListener('click', () => {
    const id = tab.dataset.project;
    cards.forEach(card => card.classList.toggle('is-selected', card.dataset.projectId === id));
    nodes.forEach(node => node.classList.toggle('is-selected', node.dataset.projectId === id));
  }));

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

  const initial = $('.project-tab.is-selected')?.dataset.project || 'folio';
  cards.forEach(card => card.classList.toggle('is-selected', card.dataset.projectId === initial));
  nodes.forEach(node => node.classList.toggle('is-selected', node.dataset.projectId === initial));
  applyFilters();
})();