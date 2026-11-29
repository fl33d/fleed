interface Project {
  name: string;
  image: string;
  description: string;
  open: string;
  openLabel: string;
  source: string;
  sourceLabel: string;
  stack: string[];
}
type ProjectId = "folio" | "studeed" | "fleedai";
interface GitHubIssue {
  title?: string;
  body?: string | null;
  user?: { login?: string };
  created_at?: string;
  html_url?: string;
  comments?: number;
  pull_request?: unknown;
}

(() => {
  const $ = <T extends HTMLElement = any>(s: string, root: ParentNode = document): T => root.querySelector(s) as T;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(s)];
  const projects: Record<ProjectId, Project> = {
    folio:{name:'Fleedfolio',image:'/previews/gallery/folio-live-editor.webp',description:'Build, edit and publish a personal portfolio. Shape your sections, bring your work together and make a site that feels like yours.',open:'https://folio.fleed.app',openLabel:'Open Folio',source:'https://github.com/fl33d/fleedfolio',sourceLabel:'Source code',stack:['React 19','TypeScript','TanStack Start','Tailwind CSS 4','Vite','Cloudflare Workers','Cloudflare D1']},
    studeed:{name:'Studeed',image:'/previews/gallery/studeed-subjects-wide.webp',description:'A browser-based learning space for subjects, active recall and practice. Progress stays available when you return.',open:'https://study.fleed.app',openLabel:'Open Studeed',source:'https://github.com/fl33d/studeed',sourceLabel:'Source code',stack:['TypeScript','HTML5','CSS3','DOM & Form APIs','Web Storage API','Cloudflare static hosting']},
    fleedai:{name:'FleedAI',image:'/previews/gallery/fleedai-overview-wide.webp',description:'A private, local-first AI workspace for task orchestration, model routing and memory review. Access is protected by Cloudflare Access.',open:'https://ai.fleed.app',openLabel:'Open FleedAI',source:'https://github.com/fl33d/fleedai',sourceLabel:'GitHub',stack:['Python','FastAPI','React','TypeScript','Vite','LangGraph','PostgreSQL','pgvector','Docker Compose','SearXNG · optional']}
  };
  const order: ProjectId[]=['folio','studeed','fleedai'];
  const previews=order.map(id=>projects[id]);
  let selected: ProjectId = 'folio';
  let viewerIndex = 0, railX = 0, railSpeed = 32, targetSpeed = 32, lastFrame = 0, cycle = 0;
  let pointer = false, viewerTimer = 0;
  const tabs=$$<HTMLButtonElement>('.project-tab'), feature=$<HTMLElement>('.feature-visual'), image=$<HTMLImageElement>('#feature-image');
  function renderProject(id: ProjectId, immediate = false): void {
    const p=projects[id]; if(!p)return; selected=id;
    tabs.forEach(tab=>{const active=tab.dataset.project===id;tab.classList.toggle('is-selected',active);tab.setAttribute('aria-pressed',String(active));});
    $$('.rail-card').forEach(card=>card.classList.toggle('is-selected',card.dataset.project===id));
    feature.classList.remove('folio','studeed','fleedai');feature.classList.add(id);
    const apply = (): void => {
      image.src = p.image;
      image.alt = p.name + ' interface';
      $('#feature-title').textContent = p.name;
      $('#feature-description').textContent = p.description;
      const stackList = document.querySelector<HTMLElement>('#feature-stacks');
      if (stackList) {
        stackList.replaceChildren(...p.stack.map((name) => {
          const chip = document.createElement('li');
          chip.textContent = name;
          return chip;
        }));
      }
      $('#feature-open-link').href = p.open;
      $('#feature-open-link').innerHTML = p.openLabel + ' <span>↗</span>';
      $('#feature-source-link').href = p.source;
      $('#feature-source-link').textContent = p.sourceLabel;
      image.classList.remove('is-changing');
    };
    if(immediate)apply();else{image.classList.add('is-changing');window.setTimeout(apply,140);}
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>renderProject(tab.dataset.project as ProjectId)));

  const mask=$('#rail-mask'),track=$('#rail-track'),seq=$('#rail-sequence');
  for(let i=0;i<2;i++){const clone=seq.cloneNode(true);clone.removeAttribute('id');clone.setAttribute('aria-hidden','true');clone.querySelectorAll('button').forEach(b=>b.tabIndex=-1);track.append(clone);}
  function measure(): void {cycle=seq.getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0);if(cycle)railX%=cycle;}
  measure();
  function tick(t: number): void {
    if(!lastFrame)lastFrame=t;
    const dt=Math.min((t-lastFrame)/1000,.05);lastFrame=t;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target=reduced||document.hidden?0:targetSpeed;
    railSpeed+=(target-railSpeed)*(1-Math.exp(-dt/.6));
    if(cycle>0&&railSpeed>.025){railX+=railSpeed*dt;if(railX>=cycle)railX-=cycle;track.style.transform='translate3d('+(-railX)+'px,0,0)';}
    requestAnimationFrame(tick);
  }
  mask.addEventListener('pointerenter',()=>{pointer=true;targetSpeed=0;});
  mask.addEventListener('pointerleave',()=>{pointer=false;targetSpeed=32;});
  mask.addEventListener('focusin',()=>{pointer=true;targetSpeed=0;});
  mask.addEventListener('focusout',()=>{pointer=false;targetSpeed=32;});
  track.addEventListener('click',e=>{const card=e.target.closest('[data-project]');if(card&&!card.closest('[aria-hidden="true"]'))renderProject(card.dataset.project);});
  window.addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',()=>{lastFrame=0;});
  $('#rail-back').addEventListener('click',()=>nudge(-1));
  $('#rail-forward').addEventListener('click',()=>nudge(1));
  function nudge(d: number): void {if(!cycle)return;railX=(railX+d*Math.min(340,mask.clientWidth*.65)%cycle+cycle)%cycle;track.style.transform='translate3d('+(-railX)+'px,0,0)';}
  requestAnimationFrame(tick);
  // Full-size viewer for the real application captures.
  const viewer=$<HTMLDialogElement>('#preview-viewer'),viewerImage=$<HTMLImageElement>('#viewer-image'),viewerAmbient=$<HTMLElement>('#viewer-ambient');
  let touchX: number | null = null;
  function renderViewer(index: number): void {
    viewerIndex=(index+previews.length)%previews.length;
    const p=previews[viewerIndex];
    viewerImage.classList.add('is-changing');
    viewerImage.onload=()=>viewerImage.classList.remove('is-changing');
    viewerImage.onerror=()=>viewerImage.classList.remove('is-changing');
    viewerImage.src=p.image;
    viewerImage.alt=p.name+' interface';
    $('#viewer-title').textContent=p.name;
    $('#viewer-description').textContent=p.description;
    $('#viewer-link').href=p.open;
    $('#viewer-link').textContent=p.openLabel+' ↗';
    $('#viewer-count').textContent=String(viewerIndex+1).padStart(2,'0')+' / '+String(previews.length).padStart(2,'0');
    viewerAmbient.style.backgroundImage='url("'+p.image+'")';
    if(viewerImage.complete)viewerImage.classList.remove('is-changing');
  }
  function openViewer(index: number): void {
    if(index<0)return;
    renderViewer(index);
    if(!viewer.open)viewer.showModal();
    targetSpeed=0;
  }
  function closeViewer(){
    if(viewer.open)viewer.close();
    targetSpeed=pointer?0:32;
  }
  function stepViewer(direction: number): void {renderViewer(viewerIndex+direction);}
  feature.addEventListener('click',()=>openViewer(order.indexOf(selected)));
  $('#viewer-back').addEventListener('click',closeViewer);
  $('#viewer-close').addEventListener('click',closeViewer);
  $('#viewer-prev').addEventListener('click',()=>stepViewer(-1));
  $('#viewer-next').addEventListener('click',()=>stepViewer(1));
  viewer.addEventListener('click',e=>{if(e.target===viewer)closeViewer();});
  viewer.addEventListener('close',()=>{targetSpeed=pointer?0:32;});
  $('.viewer-stage').addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});
  $('.viewer-stage').addEventListener('touchend',e=>{
    if(touchX===null)return;
    const dx=e.changedTouches[0].clientX-touchX;
    if(Math.abs(dx)>55)stepViewer(dx<0?1:-1);
    touchX=null;
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(!viewer.open)return;
    if(e.key==='ArrowRight'){e.preventDefault();stepViewer(1);}
    if(e.key==='ArrowLeft'){e.preventDefault();stepViewer(-1);}
  });
  // Keyboard-first project search.
  const searchDialog=$<HTMLDialogElement>('#search-dialog');
  const searchInput=$<HTMLInputElement>('#search-input');
  const searchList=$<HTMLElement>('#search-list');
  const icons: Record<ProjectId, string> = {
    folio:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/></svg>',
    studeed:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    fleedai:'<svg viewBox="0 0 24 24"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4z"/></svg>'
  };
  let searchIndex = 0;
  function drawSearch(query: string): void {
    const term=query.trim().toLowerCase();
    const matches: ProjectId[] = order.filter(id=>!term||(projects[id].name+' '+projects[id].description).toLowerCase().includes(term));
    searchIndex=0;
    searchList.innerHTML=matches.length?matches.map((id,i)=>
      '<button type="button" class="search-item '+(i===0?'active':'')+'" data-search-project="'+id+'">'+
      '<span class="search-item-icon">'+icons[id]+'</span>'+
      '<span class="search-item-copy"><b>'+projects[id].name+'</b><small>'+(id==='fleedai'?'Private access':'Project')+'</small></span><span>↗</span></button>'
    ).join(''):'<div class="search-empty">No matching projects.</div>';
    $$('[data-search-project]',searchList).forEach(button=>button.addEventListener('click',()=>{
      renderProject(button.dataset.searchProject as ProjectId);
      searchDialog.close();
      $('#projects').scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }
  function showSearch(): void {
    searchInput.value='';
    drawSearch('');
    searchDialog.showModal();
    setTimeout(()=>searchInput.focus(),20);
  }
  $('#search-open').addEventListener('click',showSearch);
  searchInput.addEventListener('input',()=>drawSearch(searchInput.value));
  searchInput.addEventListener('keydown',event=>{
    const items=$$('[data-search-project]',searchList);
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      if(!items.length)return;
      searchIndex=(searchIndex+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;
      items.forEach((item,index)=>item.classList.toggle('active',index===searchIndex));
    }
    if(event.key==='Enter'){event.preventDefault();items[searchIndex]?.click();}
  });
  document.addEventListener('keydown',event=>{
    const typing=!!event.target&&(event.target as Element).matches('input,textarea,select,[contenteditable=true]');
    if(((event.key==='/'&&!typing)||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'))&&!searchDialog.open){
      event.preventDefault();
      showSearch();
    }
  });
  // Public idea wall: public issues can be read by anyone; new ideas go through GitHub.
  const ideaWall=$<HTMLDialogElement>('#idea-wall');
  const ideaCompose=$<HTMLDialogElement>('#idea-compose');
  const ideaFeed=$<HTMLElement>('#idea-wall-feed');
  const issueApi='https://api.github.com/repos/fl33d/fleed/issues?state=open&labels=idea-wall&per_page=30&sort=created&direction=desc';
  const createIssue='https://github.com/fl33d/fleed/issues/new?template=idea-wall.md';

  function safeMarkdownText(value: unknown): string {
    return String(value||'')
      .replace(/!\[[^\]]*\]\([^)]*\)/g,' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
      .replace(/https?:\/\/\S+/g,'')
      .replace(/^\s{0,3}#{1,6}\s+/gm,'')
      .replace(/^\s*[-*+]\s+/gm,'')
      .replace(/[>*_~]/g,'')
      .replace(/\s+/g,' ')
      .trim();
  }

  function escapeHTML(value: unknown): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ideaCard(issue: GitHubIssue): string {
    const title=escapeHTML(issue.title||'Untitled idea');
    const raw=safeMarkdownText(issue.body);
    const body=escapeHTML(raw.slice(0,210));
    const author=escapeHTML(issue.user?.login || 'visitor');
    const date=new Date(issue.created_at || '');
    const dateLabel=Number.isNaN(date.getTime())?'':date.toLocaleDateString(undefined,{day:'numeric',month:'short'});
    const href=/^https:\/\/github\.com\/fl33d\/fleed\/issues\/\d+$/.test(issue.html_url||'')
      ?issue.html_url:'https://github.com/fl33d/fleed/issues';
    return '<article class="idea-post"><h3>'+title+'</h3>'+
      (body?'<p>'+body+(raw.length>210?'…':'')+'</p>':'')+
      '<div class="idea-post-meta"><span>@'+author+(dateLabel?' · '+dateLabel:'')+'</span>'+
      '<a href="'+href+'" target="_blank" rel="noreferrer">'+(issue.comments?issue.comments+' replies ↗':'Open ↗')+'</a></div></article>';
  }

  async function loadIdeaWall(): Promise<void> {
    ideaFeed.innerHTML='<div class="idea-loading"><span></span>Finding the notes…</div>';
    try{
      const response=await fetch(issueApi,{
        headers:{'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
      });
      if(!response.ok)throw new Error('Could not load the public board');
      const data: unknown = await response.json();
      const issues = Array.isArray(data) ? (data as GitHubIssue[]).filter(issue => !issue.pull_request) : [];
      ideaFeed.innerHTML=issues.length
        ?issues.map(ideaCard).join('')
        :'<div class="idea-empty"><b>Nothing here yet.</b><span>Leave the first thought.</span></div>';
    }catch{
      ideaFeed.innerHTML='<div class="idea-error">The wall is taking a little break.<a href="https://github.com/fl33d/fleed/issues?q=is%3Aissue+is%3Aopen+label%3Aidea-wall" target="_blank" rel="noreferrer">See the wall on GitHub ↗</a></div>';
    }
  }

  $('#idea-wall-open').addEventListener('click',()=>{
    ideaWall.showModal();
    loadIdeaWall();
  });
  $('#idea-wall-close').addEventListener('click',()=>ideaWall.close());
  ideaWall.addEventListener('click',event=>{if(event.target===ideaWall)ideaWall.close();});
  $('#idea-compose-open').addEventListener('click',()=>ideaCompose.showModal());
  $('#idea-compose-close').addEventListener('click',()=>ideaCompose.close());
  ideaCompose.addEventListener('click',event=>{if(event.target===ideaCompose)ideaCompose.close();});
  $<HTMLFormElement>('#idea-compose-form').addEventListener('submit',event=>{
    event.preventDefault();
    const title=$<HTMLInputElement>('#public-idea-title').value.trim().slice(0,100);
    const body=$<HTMLTextAreaElement>('#public-idea-body').value.trim().slice(0,1200);
    if(!title)return;
    const params=new URLSearchParams();
    params.set('title','[Idea] '+title);
    if(body)params.set('body',body);
    params.set('labels','idea-wall');
    window.open(createIssue+'&'+params.toString(),'_blank','noopener,noreferrer');
    ideaCompose.close();
    $<HTMLFormElement>('#idea-compose-form').reset();
  });

  // Compact mobile navigation and footer-centred return-to-top control.
  const topbar=$('.topbar');
  const mobileMenu=$('#mobile-menu');
  mobileMenu.addEventListener('click',()=>{
    const open=topbar.classList.toggle('menu-open');
    mobileMenu.setAttribute('aria-expanded',String(open));
  });
  $$('.main-nav a').forEach(link=>link.addEventListener('click',()=>{
    topbar.classList.remove('menu-open');
    mobileMenu.setAttribute('aria-expanded','false');
  }));
  $('#back-to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

  renderProject('folio',true);
})();
