(() => {
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const projects = {
    folio:{name:'Fleedfolio',category:'Portfolio builder',availability:'Live',status:'live',stack:['React','TypeScript','TanStack Start','Cloudflare Workers'],image:'/previews/gallery/folio-live-editor.webp',description:'Build, edit and publish a personal portfolio. Shape your sections, bring your work together and make a site that feels like yours.',open:'https://folio.fleed.app',openLabel:'Open Folio',source:'https://github.com/fl33d/fleedfolio',sourceLabel:'Source code',repo:'fl33d/fleedfolio'},
    studeed:{name:'StudeeD',category:'Learning platform',availability:'Live',status:'live',stack:['HTML','CSS','JavaScript'],image:'/previews/gallery/studeed-subjects-wide.webp',description:'A browser-based learning space for subjects, active recall and practice. Progress stays available when you return.',open:'https://studeed.fleed.workers.dev',openLabel:'Open Studeed',source:'https://github.com/fl33d/studeed',sourceLabel:'Source code',repo:'fl33d/studeed'},
    fleedai:{name:'FleedAI',category:'AI workspace',availability:'Local only',status:'local',stack:['Python','React','Docker','LangGraph'],image:'/previews/gallery/fleedai-overview-wide.webp',description:'A local-first AI workspace with chat, model routing, folders and knowledge tools. It currently runs on the development machine.',open:'https://github.com/fl33d/fleedai',openLabel:'View source',source:'https://github.com/fl33d/fleedai',sourceLabel:'GitHub',repo:'fl33d/fleedai'}
  };
  const order=['folio','studeed','fleedai'];
  const previews=order.map(id=>projects[id]);
  let selected='folio',viewerIndex=0,railX=0,railSpeed=32,targetSpeed=32,lastFrame=0,cycle=0,pointer=false,viewerTimer=0;
  const tabs=$$('.project-tab'), feature=$('.feature-visual'), image=$('#feature-image');
  let projectSwapTimer=0;
  function renderProject(id,immediate=false){
    const p=projects[id]; if(!p)return; selected=id;
    tabs.forEach(tab=>{const active=tab.dataset.project===id;tab.classList.toggle('is-selected',active);tab.setAttribute('aria-pressed',String(active));});
    $('.rail-card').forEach(card=>card.classList.toggle('is-selected',card.dataset.project===id));
    feature.classList.remove('folio','studeed','fleedai');feature.classList.add(id);
    const copy=$('#feature-copy-main');
    const apply=()=>{
      image.src=p.image;
      image.alt=p.name+' interface';
      $('#feature-category').textContent=p.category;
      $('#feature-status').className='feature-status feature-status-'+p.status;
      $('#feature-status').textContent=p.availability;
      $('#feature-title').textContent=p.name;
      $('#feature-description').textContent=p.description;
      $('#feature-stack').textContent=p.stack.join(' · ');
      const openLink=$('#feature-open-link');
      const sourceLink=$('#feature-source-link');
      openLink.href=p.open;
      openLink.innerHTML=p.openLabel+' <span>↗</span>';
      sourceLink.href=p.source;
      sourceLink.textContent=p.sourceLabel;
      sourceLink.hidden=p.source===p.open;
      image.classList.remove('is-changing');
      copy.classList.remove('is-changing');
    };
    window.clearTimeout(projectSwapTimer);
    if(immediate){apply();return;}
    image.classList.add('is-changing');
    copy.classList.add('is-changing');
    projectSwapTimer=window.setTimeout(apply,140);
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>renderProject(tab.dataset.project)));

  const mask=$('#rail-mask'),track=$('#rail-track'),seq=$('#rail-sequence');
  for(let i=0;i<2;i++){const clone=seq.cloneNode(true);clone.removeAttribute('id');clone.setAttribute('aria-hidden','true');clone.querySelectorAll('button').forEach(b=>b.tabIndex=-1);track.append(clone);}
  function measure(){cycle=seq.getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0);if(cycle)railX%=cycle;}
  measure();
  function tick(t){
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
  function nudge(d){if(!cycle)return;railX=(railX+d*Math.min(340,mask.clientWidth*.65)%cycle+cycle)%cycle;track.style.transform='translate3d('+(-railX)+'px,0,0)';}
  requestAnimationFrame(tick);
  // Full-size viewer for the real application captures.
  const viewer=$('#preview-viewer'),viewerImage=$('#viewer-image'),viewerAmbient=$('#viewer-ambient');
  let touchX=null;
  function renderViewer(index){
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
    $('#viewer-count').textContent=String(viewerIndex+1)+' of '+previews.length;
    viewerAmbient.style.backgroundImage='url("'+p.image+'")';
    if(viewerImage.complete)viewerImage.classList.remove('is-changing');
  }
  function openViewer(index){
    if(index<0)return;
    renderViewer(index);
    if(!viewer.open)viewer.showModal();
    targetSpeed=0;
  }
  function closeViewer(){
    if(viewer.open)viewer.close();
    targetSpeed=pointer?0:32;
  }
  function stepViewer(direction){renderViewer(viewerIndex+direction);}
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
  const searchDialog=$('#search-dialog');
  const searchInput=$('#search-input');
  const searchList=$('#search-list');
  const icons={
    folio:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/></svg>',
    studeed:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    fleedai:'<svg viewBox="0 0 24 24"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4z"/></svg>'
  };
  let searchIndex=0;
  function drawSearch(query){
    const term=query.trim().toLowerCase();
    const matches=order.filter(id=>!term||[projects[id].name,projects[id].category,projects[id].availability,projects[id].description,...projects[id].stack].join(' ').toLowerCase().includes(term));
    searchIndex=0;
    searchList.innerHTML=matches.length?matches.map((id,i)=>
      '<button type="button" class="search-item '+(i===0?'active':'')+'" data-search-project="'+id+'">'+
      '<span class="search-item-icon">'+icons[id]+'</span>'+
      '<span class="search-item-copy"><b>'+projects[id].name+'</b><small>'+projects[id].category+' · '+projects[id].availability+'</small></span><span>↗</span></button>'
    ).join(''):'<div class="search-empty">No matching projects.</div>';
    $$('[data-search-project]',searchList).forEach(button=>button.addEventListener('click',()=>{
      renderProject(button.dataset.searchProject);
      searchDialog.close();
      $('#projects').scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }
  function showSearch(){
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
    const typing=event.target&&event.target.matches('input,textarea,select,[contenteditable=true]');
    if(((event.key==='/'&&!typing)||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'))&&!searchDialog.open){
      event.preventDefault();
      showSearch();
    }
  });
  // Dedicated project details: compact, tabbed project pages inspired by clear product workspaces.
  const detailsDialog=$('#project-details');
  const detailsContent=$('#details-content');
  let detailsProject='folio';
  const activityCache=new Map();
  function setDetailsTab(tab){
    $$('[data-details-tab]',detailsDialog).forEach(button=>button.setAttribute('aria-selected',String(button.dataset.detailsTab===tab)));
    const p=projects[detailsProject];
    detailsContent.replaceChildren();
    if(tab==='overview'){
      const wrap=document.createElement('div');wrap.className='details-overview';
      const copy=document.createElement('div');copy.className='details-overview-copy';
      const label=document.createElement('span');label.className='details-label';label.textContent='ABOUT THIS PROJECT';
      const text=document.createElement('p');text.textContent=p.description;
      const status=document.createElement('div');status.className='details-meta';status.textContent='Availability · '+p.availability;
      copy.append(label,text,status);
      const visual=document.createElement('button');visual.className='details-preview-card';visual.type='button';visual.setAttribute('aria-label','Open full-size project preview');
      const img=document.createElement('img');img.src=p.image;img.alt=p.name+' interface preview';
      const caption=document.createElement('span');caption.textContent='View interface preview ↗';visual.append(img,caption);visual.addEventListener('click',()=>openViewer(order.indexOf(detailsProject)));
      wrap.append(copy,visual);detailsContent.append(wrap);
    }else if(tab==='preview'){
      const wrap=document.createElement('div');wrap.className='details-preview';
      const button=document.createElement('button');button.type='button';button.className='details-preview-card';button.setAttribute('aria-label','Open full-size project preview');
      const img=document.createElement('img');img.src=p.image;img.alt=p.name+' interface preview';
      const caption=document.createElement('span');caption.textContent='Open full-size preview ↗';button.append(img,caption);button.addEventListener('click',()=>openViewer(order.indexOf(detailsProject)));wrap.append(button);detailsContent.append(wrap);
    }else if(tab==='stack'){
      const wrap=document.createElement('div');wrap.className='details-stack';
      const label=document.createElement('span');label.className='details-label';label.textContent='BUILT WITH';wrap.append(label);
      const tags=document.createElement('div');tags.className='details-tags';p.stack.forEach(item=>{const tag=document.createElement('span');tag.textContent=item;tags.append(tag);});wrap.append(tags);
      const links=document.createElement('div');links.className='details-links';
      const source=document.createElement('a');source.href=p.source;source.target='_blank';source.rel='noreferrer';source.textContent='Source repository ↗';links.append(source);
      if(p.status==='live'&&p.open){const live=document.createElement('a');live.href=p.open;live.target='_blank';live.rel='noreferrer';live.textContent='Open live project ↗';links.append(live);}
      if(p.status==='local'){const local=document.createElement('p');local.className='details-local-note';local.textContent='This project runs locally and is not presented as a public service.';links.append(local);}
      wrap.append(links);detailsContent.append(wrap);
    }else if(tab==='activity'){
      const loading=document.createElement('div');loading.className='details-loading';loading.textContent='Loading repository activity…';detailsContent.append(loading);
      const projectId=detailsProject;
      const cached=activityCache.get(p.repo);
      if(cached&&Date.now()-cached.time<900000){renderActivity(cached.items);return;}
      fetch('https://api.github.com/repos/'+p.repo+'/commits?per_page=6',{headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}})
        .then(response=>{if(!response.ok)throw new Error('Activity unavailable');return response.json();})
        .then(items=>{activityCache.set(p.repo,{time:Date.now(),items});if(detailsProject===projectId&&detailsDialog.open&&$$('[data-details-tab]',detailsDialog).find(b=>b.getAttribute('aria-selected')==='true')?.dataset.detailsTab==='activity')renderActivity(items);})
        .catch(()=>{if(detailsProject===projectId&&detailsDialog.open&&$$('[data-details-tab]',detailsDialog).find(b=>b.getAttribute('aria-selected')==='true')?.dataset.detailsTab==='activity'){const note=document.createElement('p');note.className='details-empty';note.textContent='Repository activity is unavailable right now. The source repository is still available in Stack & links.';detailsContent.replaceChildren(note);}});
      function renderActivity(items){
        const list=document.createElement('div');list.className='details-activity';
        (Array.isArray(items)?items:[]).forEach(item=>{
          const row=document.createElement('a');row.className='activity-item';
          const url=item&&item.html_url; if(typeof url!=='string'||!/^https:\/\/github\.com\/fl33d\/[a-z0-9._-]+\/commit\/[a-f0-9]+$/i.test(url))return;
          row.href=url;row.target='_blank';row.rel='noreferrer';
          const message=document.createElement('b');message.textContent=String(item.commit?.message||'Repository update').split('\n')[0].slice(0,140);
          const meta=document.createElement('span');const date=new Date(item.commit?.author?.date||'');meta.textContent=(item.author?.login?'@'+item.author.login:'Commit')+' · '+(Number.isNaN(date.getTime())?'Recent':date.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}));
          const arrow=document.createElement('i');arrow.textContent='↗';row.append(message,meta,arrow);list.append(row);
        });
        if(!list.children.length){const empty=document.createElement('p');empty.className='details-empty';empty.textContent='No recent public commits found.';detailsContent.replaceChildren(empty);}else detailsContent.replaceChildren(list);
      }
    }
  }
  function openDetails(id,syncHash=true){
    if(!projects[id])return;detailsProject=id;const p=projects[id];
    renderProject(id,true);
    if(syncHash&&location.hash!=='#project/'+id)history.replaceState(null,'','#project/'+id);
    $('#details-kicker').textContent='PROJECT / '+p.name.toUpperCase();
    $('#details-title').textContent=p.name;
    $('#details-description').textContent=p.description;
    $('#details-state').textContent=p.availability;
    $('#details-state').className='details-state'+(p.status==='local'?' is-local':'');
    setDetailsTab('overview');
    if(!detailsDialog.open)detailsDialog.showModal();
  }
  $('#feature-details').addEventListener('click',()=>openDetails(selected));
  $$('[data-details-tab]',detailsDialog).forEach(button=>button.addEventListener('click',()=>setDetailsTab(button.dataset.detailsTab)));
  $('#details-close').addEventListener('click',()=>detailsDialog.close());
  $('#details-back').addEventListener('click',()=>detailsDialog.close());
  detailsDialog.addEventListener('click',event=>{if(event.target===detailsDialog)detailsDialog.close();});
  detailsDialog.addEventListener('close',()=>{if(location.hash.startsWith('#project/'))history.replaceState(null,'','#projects');});
  window.addEventListener('hashchange',()=>{
    const match=location.hash.match(/^#project\/(folio|studeed|fleedai)$/);
    if(match)openDetails(match[1],false);
    else if(detailsDialog.open)detailsDialog.close();
  });

  // Public idea wall: public issues can be read by anyone; new ideas go through GitHub.
  const ideaWall=$('#idea-wall');
  const ideaCompose=$('#idea-compose');
  const ideaFeed=$('#idea-wall-feed');
  const issueApi='https://api.github.com/repos/fl33d/fleed/issues?state=open&labels=idea-wall&per_page=30&sort=created&direction=desc';
  const createIssue='https://github.com/fl33d/fleed/issues/new?template=idea-wall.md';

  function safeMarkdownText(value){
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

  function ideaCard(issue){
    const title=escapeHTML(issue.title||'Untitled idea');
    const raw=safeMarkdownText(issue.body);
    const body=escapeHTML(raw.slice(0,210));
    const author=escapeHTML(issue.user&&issue.user.login||'visitor');
    const date=new Date(issue.created_at);
    const dateLabel=Number.isNaN(date.getTime())?'':date.toLocaleDateString(undefined,{day:'numeric',month:'short'});
    const href=/^https:\/\/github\.com\/fl33d\/fleed\/issues\/\d+$/.test(issue.html_url||'')
      ?issue.html_url:'https://github.com/fl33d/fleed/issues';
    return '<article class="idea-post"><h3>'+title+'</h3>'+
      (body?'<p>'+body+(raw.length>210?'…':'')+'</p>':'')+
      '<div class="idea-post-meta"><span>@'+author+(dateLabel?' · '+dateLabel:'')+'</span>'+
      '<a href="'+href+'" target="_blank" rel="noreferrer">'+(issue.comments?issue.comments+' replies ↗':'Open ↗')+'</a></div></article>';
  }

  async function loadIdeaWall(){
    ideaFeed.innerHTML='<div class="idea-loading"><span></span>Finding the notes…</div>';
    try{
      const response=await fetch(issueApi,{
        headers:{'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
      });
      if(!response.ok)throw new Error('Could not load the public board');
      const data=await response.json();
      const issues=Array.isArray(data)?data.filter(issue=>!issue.pull_request):[];
      ideaFeed.innerHTML=issues.length
        ?issues.map(ideaCard).join('')
        :'<div class="idea-empty"><b>Nothing here yet.</b><span>Leave the first thought.</span></div>';
    }catch{
      ideaFeed.innerHTML='<div class="idea-error">The wall is taking a little break.<a href="https://github.com/fl33d/fleed/issues?q=is%3Aissue+is%3Aopen+label%3Aidea-wall" target="_blank" rel="noreferrer">See the wall on GitHub ↗</a></div>';
    }
  }

  $('#ideas-open').addEventListener('click',()=>{ideaWall.showModal();loadIdeaWall();topbar.classList.remove('menu-open');mobileMenu.setAttribute('aria-expanded','false');});
  $('#idea-wall-open').addEventListener('click',()=>{
    ideaWall.showModal();
    loadIdeaWall();
  });
  $('#idea-wall-close').addEventListener('click',()=>ideaWall.close());
  ideaWall.addEventListener('click',event=>{if(event.target===ideaWall)ideaWall.close();});
  $('#idea-compose-open').addEventListener('click',()=>ideaCompose.showModal());
  $('#idea-compose-close').addEventListener('click',()=>ideaCompose.close());
  ideaCompose.addEventListener('click',event=>{if(event.target===ideaCompose)ideaCompose.close();});
  $('#idea-compose-form').addEventListener('submit',event=>{
    event.preventDefault();
    const title=$('#public-idea-title').value.trim().slice(0,100);
    const body=$('#public-idea-body').value.trim().slice(0,1200);
    if(!title)return;
    const params=new URLSearchParams();
    params.set('title','[Idea] '+title);
    if(body)params.set('body',body);
    params.set('labels','idea-wall');
    window.open(createIssue+'&'+params.toString(),'_blank','noopener,noreferrer');
    ideaCompose.close();
    event.currentTarget.reset();
  });

  // Compact mobile navigation and footer-centred return-to-top control.
  const topbar=$('.topbar');
  const mobileMenu=$('#mobile-menu');
  mobileMenu.addEventListener('click',()=>{
    const open=topbar.classList.toggle('menu-open');
    mobileMenu.setAttribute('aria-expanded',String(open));
  });
  $$('.main-nav a, .main-nav button').forEach(link=>link.addEventListener('click',()=>{
    topbar.classList.remove('menu-open');
    mobileMenu.setAttribute('aria-expanded','false');
  }));
  $('#back-to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

  const initialProjectRoute=location.hash.match(/^#project\/(folio|studeed|fleedai)$/);
  if(initialProjectRoute)openDetails(initialProjectRoute[1],false);
  else renderProject('folio',true);
})();