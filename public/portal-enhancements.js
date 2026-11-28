(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const previews = [
    {id:'folio-home',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · REIMAGINED',title:'Reimagined homepage',description:'The homepage from fleedfolio-reimagined.html. A dark green canvas, layered portfolio artwork and the original visual direction.',image:'/previews/gallery/folio-reimagined-home.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-story',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · REIMAGINED',title:'Project story',description:'The story view from the original interactive prototype. It presents the example project as a narrative rather than a grid of generic cards.',image:'/previews/gallery/folio-reimagined-story.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-system',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · REIMAGINED',title:'System view',description:'The prototype’s engineering view, with a simple input, model and output composition.',image:'/previews/gallery/folio-reimagined-system.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-visual',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · REIMAGINED',title:'Visual presentation',description:'The visual lens from the same prototype, showing how one piece of work can be presented in a graphic format.',image:'/previews/gallery/folio-reimagined-visual.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-simple',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · WORKTABLE',title:'Simple editor',description:'The Simple editing mode from the reimagined worktable prototype, shown with its original example content.',image:'/previews/gallery/folio-reimagined-simple.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-studio',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · WORKTABLE',title:'Studio editor',description:'The Studio editing mode from the same prototype. Blocks, ordering and visual-language controls sit alongside the page preview.',image:'/previews/gallery/folio-reimagined-studio.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'folio-live',project:'Fleedfolio',eyebrow:'FLEEDFOLIO · LIVE PRODUCT',title:'Live editor',description:'A current capture of the deployed Folio editor at folio.fleed.app.',image:'/previews/gallery/folio-live-editor.webp',link:'https://folio.fleed.app',linkLabel:'Open live Folio'},
    {id:'studeed',project:'Studeed',eyebrow:'STUDEED · LIVE PRODUCT',title:'Subjects and progress',description:'A capture from the live Studeed interface, showing its subject cards and progress panel.',image:'/previews/gallery/studeed-subjects.webp',link:'https://studeed.fleed.workers.dev',linkLabel:'Open Studeed'},
    {id:'fleedai',project:'FleedAI',eyebrow:'FLEEDAI · LOCAL BUILD',title:'AI workspace',description:'A capture of the running local FleedAI interface. Its public hostname is not connected.',image:'/previews/gallery/fleedai-workspace.webp',link:'https://github.com/fl33d/fleedai',linkLabel:'View source'},
    {id:'fleed',project:'Fleed',eyebrow:'FLEED · CURRENT SITE',title:'Project gallery',description:'The current Fleed project gallery, including its preview viewer and project cards.',image:'/previews/gallery/fleed-portal.webp',link:'https://github.com/fl33d/fleed',linkLabel:'View source'}
  ];

  const projects = [
    {id:'folio',name:'Fleedfolio',status:'live',search:'portfolio builder personal website editor skills work publish',description:'Build, edit and publish a personal portfolio. The reimagined prototype explores different ways to present the same work, with a simple editor and a deeper Studio view.',features:['In-page editing','Live preview','Publishing'],href:'https://folio.fleed.app',source:'https://github.com/fl33d/fleedfolio'},
    {id:'studeed',name:'Studeed',status:'live',search:'subjects learning practice flashcards progress browser',description:'A browser-based space for practice, flashcards and progress. Pick a subject, work through a session and return to where you left off.',features:['Flashcards','Practice','Progress'],href:'https://studeed.fleed.workers.dev',source:'https://github.com/fl33d/studeed'},
    {id:'fleedai',name:'FleedAI',status:'building',search:'ai local first model routing chat workspaces folders knowledge',description:'A local-first AI workspace with chat, model routing, folders and knowledge tools. The app currently runs on the development machine.',features:['Chat','Model routing','Workspaces'],href:null,source:'https://github.com/fl33d/fleedai'},
    {id:'fleed',name:'Fleed',status:'building',search:'project portal gallery ecosystem source current website',description:'The home for the projects and their previews, with direct links to the products and their source code.',features:['Gallery','Preview viewer','Source links'],href:null,source:'https://github.com/fl33d/fleed'}
  ];

  const icons = {
    folio:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/></svg>',
    studeed:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    fleedai:'<svg viewBox="0 0 24 24"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4z"/><path d="M9 9h6m-6 4h4"/></svg>',
    fleed:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>'
  };

  // Continuous gallery movement eases to a stop while the pointer is over it.
  const gallery = $('#gallery-mask');
  const track = $('#gallery-track');
  const sequence = $('#gallery-sequence');
  let railX = 0;
  let speed = 23;
  let targetSpeed = 23;
  let sequenceWidth = 0;
  let previousFrame = 0;
  let pointerOverGallery = false;
  let animationFrame = 0;

  function measureGallery() {
    sequenceWidth = sequence ? sequence.getBoundingClientRect().width : 0;
    if (sequenceWidth) railX %= sequenceWidth;
  }

  function duplicateGallery() {
    if (!sequence || track.dataset.duplicated) return;
    const clone = sequence.cloneNode(true);
    clone.removeAttribute('id');
    clone.setAttribute('aria-hidden','true');
    clone.querySelectorAll('button').forEach(button => button.tabIndex = -1);
    track.append(clone);
    track.dataset.duplicated = 'true';
    measureGallery();
  }

  function animateGallery(time) {
    if (!gallery || !track || !sequence) return;
    if (!previousFrame) previousFrame = time;
    const dt = Math.min((time - previousFrame) / 1000, .045);
    previousFrame = time;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = reducedMotion || document.hidden ? 0 : targetSpeed;
    speed += (target - speed) * (1 - Math.exp(-dt / .62));
    if (sequenceWidth > 0 && speed > .05) {
      railX += speed * dt;
      if (railX >= sequenceWidth) railX -= sequenceWidth;
      track.style.transform = 'translate3d(' + (-railX) + 'px,0,0)';
    }
    animationFrame = requestAnimationFrame(animateGallery);
  }

  duplicateGallery();
  if (gallery) {
    gallery.addEventListener('pointerenter', () => { pointerOverGallery = true; targetSpeed = 0; });
    gallery.addEventListener('pointerleave', () => { pointerOverGallery = false; targetSpeed = 23; });
    gallery.addEventListener('focusin', () => { targetSpeed = 0; });
    gallery.addEventListener('focusout', () => { if (!pointerOverGallery) targetSpeed = 23; });
    window.addEventListener('resize', measureGallery, {passive:true});
    document.addEventListener('visibilitychange', () => { previousFrame = 0; });
    animationFrame = requestAnimationFrame(animateGallery);
  }

  function nudgeGallery(direction) {
    if (!sequenceWidth || !gallery) return;
    railX += direction * Math.min(360, gallery.clientWidth * .62);
    if (railX < 0) railX += sequenceWidth;
    if (railX >= sequenceWidth) railX -= sequenceWidth;
    track.style.transform = 'translate3d(' + (-railX) + 'px,0,0)';
  }
  $('#rail-back')?.addEventListener('click', () => nudgeGallery(-1));
  $('#rail-forward')?.addEventListener('click', () => nudgeGallery(1));

  // Preview viewer navigation.
  const viewer = $('#preview-viewer');
  const viewerImage = $('#viewer-image');
  const viewerStage = $('#viewer-stage');
  const viewerProject = $('#viewer-project');
  const viewerEyebrow = $('#viewer-eyebrow');
  const viewerTitle = $('#viewer-title');
  const viewerDescription = $('#viewer-description');
  const viewerVisit = $('#viewer-visit');
  const viewerPosition = $('#viewer-position');
  const viewerProgress = $('#viewer-progress');
  let activePreview = 0;
  let imageChangeTimer = 0;

  function renderViewer(index, direction) {
    const total = previews.length;
    activePreview = (index + total) % total;
    const item = previews[activePreview];
    viewerImage.classList.add('is-changing');
    clearTimeout(imageChangeTimer);
    imageChangeTimer = window.setTimeout(() => {
      viewerImage.onload = () => viewerImage.classList.remove('is-changing');
      viewerImage.src = item.image;
      viewerImage.alt = item.project + ' — ' + item.title;
      viewerProject.textContent = item.project;
      viewerEyebrow.textContent = item.eyebrow;
      viewerTitle.textContent = item.title;
      viewerDescription.textContent = item.description;
      viewerVisit.href = item.link;
      viewerVisit.innerHTML = item.linkLabel + ' <span>↗</span>';
      viewerPosition.textContent = String(activePreview + 1).padStart(2,'0') + ' / ' + String(total).padStart(2,'0');
      viewerProgress.innerHTML = previews.map((_,i) => '<span class="' + (i === activePreview ? 'active' : '') + '"></span>').join('');
      if (viewerImage.complete) viewerImage.classList.remove('is-changing');
    }, 145);
    viewerStage.dataset.direction = direction < 0 ? 'back' : 'forward';
  }

  function openViewer(id) {
    const index = previews.findIndex(item => item.id === id);
    if (index < 0) return;
    targetSpeed = 0;
    renderViewer(index, 1);
    if (!viewer.open) viewer.showModal();
  }

  function closeViewer() {
    if (viewer.open) viewer.close();
    if (!pointerOverGallery) targetSpeed = 23;
  }

  function stepViewer(delta) {
    renderViewer(activePreview + delta, delta);
  }

  gallery?.addEventListener('click', event => {
    const card = event.target.closest('[data-preview]');
    if (card) openViewer(card.dataset.preview);
  });
  $$('[data-open-preview]').forEach(button => button.addEventListener('click', () => openViewer(button.dataset.openPreview)));
  $('#viewer-back')?.addEventListener('click', closeViewer);
  $('#viewer-close')?.addEventListener('click', closeViewer);
  $('#viewer-prev')?.addEventListener('click', () => stepViewer(-1));
  $('#viewer-next')?.addEventListener('click', () => stepViewer(1));
  $('#viewer-detail-prev')?.addEventListener('click', () => stepViewer(-1));
  $('#viewer-detail-next')?.addEventListener('click', () => stepViewer(1));
  viewer?.addEventListener('click', event => { if (event.target === viewer) closeViewer(); });
  viewer?.addEventListener('close', () => {
    viewerImage.classList.remove('is-changing');
    if (!pointerOverGallery) targetSpeed = 23;
  });
  document.addEventListener('keydown', event => {
    if (!viewer?.open) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); stepViewer(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); stepViewer(-1); }
  });

  // Live / in-development filter.
  const projectCards = $$('.project-card');
  const filterButtons = $$('.filter-button');
  const noResults = $('#no-results');
  let activeFilter = 'all';
  function applyFilter() {
    let visible = 0;
    projectCards.forEach(card => {
      const matches = activeFilter === 'all' || card.dataset.status === activeFilter;
      card.hidden = !matches;
      if (matches) visible++;
    });
    noResults.hidden = visible > 0;
  }
  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    applyFilter();
  }));

  // Soft pointer lighting stays inside each card; no tilt or layout jump.
  projectCards.forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--px', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--py', (event.clientY - rect.top) + 'px');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--px','50%');
      card.style.setProperty('--py','50%');
    });
  });

  // Reveal cards with a short blur, then leave them still.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), {threshold:.08, rootMargin:'0px 0px -25px 0px'});
    projectCards.forEach(card => observer.observe(card));
  } else {
    projectCards.forEach(card => card.classList.add('is-visible'));
  }

  // Search palette.
  const searchDialog = $('#search-dialog');
  const searchInput = $('#search-input');
  const searchResults = $('#search-results');
  const searchOpen = $('#search-open');
  const searchEntries = projects.map(project => ({
    id:project.id,
    title:project.name,
    detail:project.status === 'live' ? 'Live product' : project.id === 'fleedai' ? 'Local development' : 'In development',
    haystack:[project.name,project.search,project.description,project.features.join(' ')].join(' ').toLowerCase()
  }));
  let selectedSearch = 0;

  function renderSearch(query) {
    const term = query.trim().toLowerCase();
    const matches = searchEntries.filter(item => !term || item.haystack.includes(term));
    selectedSearch = 0;
    searchResults.innerHTML = matches.length ? matches.map((item,index) =>
      '<button type="button" class="search-result ' + (index === 0 ? 'is-active' : '') + '" data-search-id="' + item.id + '">' +
        '<span class="result-icon">' + icons[item.id] + '</span>' +
        '<span class="result-copy"><strong>' + item.title + '</strong><small>' + item.detail + '</small></span><span>↗</span></button>'
    ).join('') : '<div class="search-empty">No matching projects.</div>';

    $$('[data-search-id]',searchResults).forEach(button => button.addEventListener('click', () => {
      searchDialog.close();
      $('#project-' + button.dataset.searchId)?.scrollIntoView({behavior:'smooth',block:'center'});
    }));
  }

  function openSearch() {
    searchInput.value = '';
    renderSearch('');
    searchDialog.showModal();
    window.setTimeout(() => searchInput.focus(), 30);
  }

  searchOpen?.addEventListener('click', openSearch);
  searchInput?.addEventListener('input', () => renderSearch(searchInput.value));
  searchInput?.addEventListener('keydown', event => {
    const items = $$('[data-search-id]',searchResults);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!items.length) return;
      selectedSearch = (selectedSearch + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((item,index) => item.classList.toggle('is-active', index === selectedSearch));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      items[selectedSearch]?.click();
    }
  });
  document.addEventListener('keydown', event => {
    const target = event.target;
    const typing = target && target.matches('input,textarea,select,[contenteditable=true]');
    if ((event.key === '/' && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      if (!searchDialog.open) openSearch();
    }
  });

  // Compact mobile navigation.
  const topbar = $('.topbar');
  const mobileButton = $('#mobile-menu-button');
  mobileButton?.addEventListener('click', () => {
    const open = topbar.classList.toggle('menu-open');
    mobileButton.setAttribute('aria-expanded', String(open));
  });
  $$('.main-nav a').forEach(link => link.addEventListener('click', () => {
    topbar.classList.remove('menu-open');
    mobileButton?.setAttribute('aria-expanded','false');
  }));

  // Small floating circle replaces a large footer call-to-action.
  const topButton = $('#back-to-top');
  const updateTopButton = () => topButton?.classList.toggle('is-visible', window.scrollY > 520);
  window.addEventListener('scroll', updateTopButton, {passive:true});
  updateTopButton();
  topButton?.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));

  applyFilter();
})();
