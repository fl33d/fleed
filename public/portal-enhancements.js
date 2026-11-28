
(() => {
  const init = () => {
    const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
    const icons = {
      fleed:'<svg viewBox="0 0 24 24"><path d="M5 20V4h14M5 9h11M5 14h8"/></svg>',
      fleedfolio:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/></svg>',
      studeed:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8m-8 4h8"/></svg>',
      fleedai:'<svg viewBox="0 0 24 24"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4z"/><path d="M9 9h6m-6 4h4"/></svg>',
      copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
      external:'<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>',
      star:'<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/></svg>',
      command:'<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="2.5"/><circle cx="15" cy="18" r="2.5"/><path d="M11.5 6H17a2 2 0 0 1 2 2v2.5M12.5 18H7a2 2 0 0 1-2-2v-2.5"/></svg>',theme:'<svg viewBox="0 0 24 24"><path d="M20.4 15.2A8.5 8.5 0 0 1 8.8 3.6 8.6 8.6 0 1 0 20.4 15.2Z"/></svg>',github:'<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.55.1.75-.23.75-.52v-2.05c-3.08.67-3.73-1.3-3.73-1.3-.5-1.28-1.23-1.62-1.23-1.62-1-.69.08-.68.08-.68 1.1.08 1.68 1.12 1.68 1.12.98 1.67 2.57 1.19 3.2.9.1-.71.39-1.2.7-1.47-2.46-.28-5.04-1.23-5.04-5.48 0-1.21.43-2.2 1.12-2.98-.11-.28-.49-1.41.11-2.94 0 0 .91-.29 3 1.14a10.45 10.45 0 0 1 5.46 0c2.08-1.43 2.99-1.14 2.99-1.14.6 1.53.22 2.66.11 2.94.7.78 1.11 1.77 1.11 2.98 0 4.26-2.58 5.2-5.05 5.47.4.35.75 1.02.75 2.06v3.05c0 .29.2.63.76.52A11.1 11.1 0 0 0 12 .9Z"/></svg>',
      activity:'<svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
      bookmark:'<svg viewBox="0 0 24 24"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg>',
      check:'<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>'
    };
    const projects=[
      {id:'fleedfolio',name:'fleedfolio',type:'Portfolio builder',status:'deployed',statusLabel:'Deployed',domain:'folio.fleed.app',previewImage:'/previews/fleedfolio.jpg',description:'In-page portfolio editing, visitor preview and publishing.',purpose:'A portfolio editor built around the finished page. Edit content in place, preview the visitor view, publish, and keep a local backup.',repo:'https://github.com/fl33d/fleedfolio',repoName:'fl33d/fleedfolio',openUrl:'https://folio.fleed.app',previewUrl:'https://folio.fleed.app',stack:['React 19','TypeScript','TanStack Start','Cloudflare Workers','D1'],features:['Edit directly in the page','Switch between edit and visitor preview','Publish to a public portfolio URL','Export and import JSON backups','Generate a printable CV view'],runtime:'Cloudflare Worker · D1',notes:'Published portfolio data is stored in the existing fleed-portfolios D1 database. Drafts and editing credentials remain in the browser that created them.'},
      {id:'studeed',name:'studeed',type:'Learning platform',status:'deployed',statusLabel:'Deployed',domain:'study.fleed.online',previewImage:'/previews/studeed.jpg',description:'Browser-based practice, hints, worked explanations and local progress.',purpose:'A lightweight learning platform with subject navigation, practice sessions, hints and worked explanations. Progress stays in the current browser.',repo:'https://github.com/fl33d/studeed',repoName:'fl33d/studeed',openUrl:'https://study.fleed.online',previewUrl:'https://studeed.fleed.workers.dev',stack:['HTML','CSS','JavaScript','Cloudflare Workers'],features:['Subject navigation','Randomised practice sessions','Hints and worked explanations','Browser-local progress','Responsive single-page interface'],runtime:'Cloudflare Worker · Static site',notes:'The custom hostname is configured in Cloudflare. The Workers.dev address is included as a direct preview fallback.'},
      {id:'fleedai',name:'fleedai',type:'AI platform',status:'local',statusLabel:'Local only',domain:'127.0.0.1:3000',previewImage:'/previews/fleedai.jpg',description:'Private, local-first AI workspace with a multi-model orchestration layer.',purpose:'A local-first AI application designed to plan tasks, assign work to separate model workers, compare outputs and synthesise a result. The interface and API currently run on the local machine.',repo:'https://github.com/fl33d/fleedai',repoName:'fl33d/fleedai',openUrl:null,previewLocal:true,plannedDomain:'ai.fleed.app · planned, not connected',stack:['Python','FastAPI','TypeScript','React','Docker','PostgreSQL'],features:['Quick, normal and deep task modes','Independent worker assignments','Model gateway integration','Local memory review','Optional search connector'],runtime:'Docker Compose · Loopback only',notes:'Not publicly exposed. Authentication and protected remote access must be in place before connecting ai.fleed.app. This link opens localhost on the device being used.'},
      {id:'fleed',name:'fleed',type:'Project workspace',status:'building',statusLabel:'In development',domain:'fleed.app',previewImage:'/previews/fleed.jpg',description:'This project hub, with project discovery and workspace tools.',purpose:'The root-level workspace for the Fleed project ecosystem. It brings project access, repository activity, quick actions and project-specific details into one consistent interface.',repo:'https://github.com/fl33d/fleed',repoName:'fl33d/fleed',openUrl:null,previewSelf:true,stack:['HTML','CSS','JavaScript','Cloudflare Workers'],features:['Search and command palette','Project details and live previews','Pinned projects','Repository activity feed','Light and dark appearance'],runtime:'Static assets · Cloudflare Worker',notes:'The repository exists and the portal is being refined. The root custom domain is not considered deployed until the Worker is published and verified.'}
    ];
    const list=$('#project-list');
    if(!list)return;
    const filter={value:'all'};
    const pinned=new Set();
    try{JSON.parse(localStorage.getItem('fleed-pinned')||'[]').forEach(id=>pinned.add(id));}catch{}
    const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const icon=id=>icons[id]||icons.fleed;
    const get=id=>projects.find(p=>p.id===id);
    const tags=items=>items.map(t=>'<span>'+escapeText(t)+'</span>').join('');
    list.innerHTML=projects.map(p=>{
      const stateClass=p.status==='building'?' building':p.status==='local'?' local':'';
      return '<article class="project-row" data-project="'+p.id+'" data-status="'+p.status+'" data-search="'+escapeText([p.name,p.type,p.description,p.domain,p.repoName,...p.stack].join(' ').toLowerCase())+'">'+
        '<div class="project-main"><img class="project-thumb" src="'+p.previewImage+'" alt="'+p.name+' interface preview" loading="eager" decoding="async" onerror="this.hidden=true"><span><button class="project-title-button" type="button" data-open-project="'+p.id+'">'+p.name+'</button><span class="project-description">'+escapeText(p.description)+'</span></span></div>'+
        '<div class="type-cell"><span class="field-label">Type</span><span class="project-type">'+escapeText(p.type)+'</span></div>'+
        '<div class="status-cell"><span class="field-label">Status</span><span class="status'+stateClass+'"><i class="status-dot"></i>'+p.statusLabel+'</span></div>'+
        '<div class="domain-cell"><span class="field-label">'+(p.status==='local'?'Local address':'Domain')+'</span><span class="domain">'+escapeText(p.domain)+'</span></div>'+
        '<div class="stack-cell"><span class="field-label">Stack</span><span class="stack">'+tags(p.stack.slice(0,3))+'</span></div>'+
        '<div class="row-actions"><button class="row-link details" type="button" data-open-project="'+p.id+'">Details</button>'+
        (p.openUrl?'<a class="row-link" href="'+p.openUrl+'" target="_blank" rel="noreferrer">Open '+icons.external+'</a>':'')+
        '<button class="row-link pin" type="button" data-pin-project="'+p.id+'" aria-label="Save '+p.name+'" title="Save project" aria-pressed="false">'+icons.star+'</button>'+
        '<a class="row-link source" href="'+p.repo+'" target="_blank" rel="noreferrer" aria-label="'+p.name+' source code" title="Source on GitHub">'+icons.github+'</a></div></article>';
    }).join('');
    const metricValues=$$('.metric-value'),metricLabels=$$('.metric-label');
    if(metricValues[0])metricValues[0].textContent='04';
    if(metricValues[1])metricValues[1].textContent='02';
    if(metricValues[2])metricValues[2].textContent='02';
    if(metricLabels[0])metricLabels[0].textContent='Projects';
    if(metricLabels[1])metricLabels[1].textContent='Deployed';
    if(metricLabels[2])metricLabels[2].textContent='In development / local';
    $('.section-count')&&($('.section-count').textContent='4 total');
    const projectsCount=$('.nav-item[href="#projects"] .nav-count');
    if(projectsCount)projectsCount.textContent='04';
    const navGroup=$$('.sidebar .nav-group')[0];
    if(navGroup&&!$('#activity-nav')){
      const a=document.createElement('a');a.className='nav-item';a.id='activity-nav';a.href='#activity';a.innerHTML=icons.activity+'<span>Activity</span>';
      const s=document.createElement('a');s.className='nav-item';s.id='saved-nav';s.href='#saved';s.innerHTML=icons.bookmark+'<span>Saved</span><span class="nav-count" id="saved-count">00</span>';
      navGroup.append(a,s);
    }
    const toolbar=$('.toolbar');
    if(toolbar&&!$('#view-toggle')){
      const extra=document.createElement('div');extra.className='toolbar-extra';
      extra.innerHTML='<div class="view-toggle" id="view-toggle" role="group" aria-label="Project layout"><button type="button" data-view="list" aria-label="List view" aria-pressed="true"><svg viewBox="0 0 24 24"><path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/></svg></button><button type="button" data-view="grid" aria-label="Grid view" aria-pressed="false"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></button></div><select class="sort-select" id="project-sort" aria-label="Sort projects"><option value="default">Default order</option><option value="name">Name A–Z</option><option value="status">Status</option></select>';
      toolbar.append(extra);
    }
    const filterGroup=$('.filter-group');
    if(filterGroup)filterGroup.innerHTML=[['all','All'],['deployed','Deployed'],['building','Building'],['local','Local'],['pinned','Pinned']].map((x,i)=>'<button class="filter-button" type="button" data-filter="'+x[0]+'" aria-pressed="'+(i===0)+'">'+x[1]+'</button>').join('');
    const content=$('.content'),footer=$('.footer');
    if(content&&footer&&!$('#activity')){
      const activity=document.createElement('section');activity.className='workspace-section';activity.id='activity';
      activity.innerHTML='<div class="section-head"><div class="section-title"><h2>Repository activity</h2><span class="section-count">GitHub</span></div><a class="row-link" href="https://github.com/fl33d" target="_blank" rel="noreferrer">All repositories '+icons.external+'</a></div><div class="activity-list" id="activity-list"><div class="activity-state">Open Activity to load the latest public repository updates.</div></div>';
      const saved=document.createElement('section');saved.className='workspace-section';saved.id='saved';
      saved.innerHTML='<div class="section-head"><div class="section-title"><h2>Saved projects</h2><span class="section-count" id="saved-section-count">0 pinned</span></div></div><div class="saved-grid" id="saved-list"><div class="saved-empty">Pin a project to keep it close at hand.</div></div>';
      content.insertBefore(activity,footer);content.insertBefore(saved,footer);
    }
    const topbar=$('.topbar'),themeButton=$('.theme-toggle');
    if(topbar&&themeButton&&!$('#command-trigger')){
      const trigger=document.createElement('button');trigger.type='button';trigger.id='command-trigger';trigger.className='command-trigger';trigger.setAttribute('aria-label','Open command menu');const shortcut=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';trigger.innerHTML='<span>Commands</span><kbd>'+shortcut+'</kbd>';topbar.insertBefore(trigger,themeButton);
    }
    const detail=document.createElement('dialog');detail.className='project-dialog';detail.id='project-dialog';detail.setAttribute('aria-labelledby','detail-title');
    detail.innerHTML='<div class="dialog-shell"><header class="dialog-header"><span class="dialog-project-icon" id="detail-icon"></span><div class="dialog-title-wrap"><h2 class="dialog-title" id="detail-title"></h2><p class="dialog-subtitle" id="detail-subtitle"></p></div><div class="dialog-header-actions"><button class="icon-button" id="detail-pin" type="button" aria-label="Pin project" title="Pin project">'+icons.star+'</button><button class="icon-button" id="detail-close" type="button" aria-label="Close project details" title="Close">×</button></div></header><nav class="dialog-tabs" role="tablist" aria-label="Project details"><button class="dialog-tab" type="button" data-detail-tab="overview" role="tab" aria-selected="true">Overview</button><button class="dialog-tab" type="button" data-detail-tab="preview" role="tab" aria-selected="false">Preview</button><button class="dialog-tab" type="button" data-detail-tab="stack" role="tab" aria-selected="false">Stack & links</button><button class="dialog-tab" type="button" data-detail-tab="activity" role="tab" aria-selected="false">Activity</button></nav><div class="dialog-body" id="detail-body"></div><footer class="dialog-footer"><div class="dialog-footer-left"><span class="status" id="detail-status"></span></div><div class="dialog-footer-right" id="detail-actions"></div></footer></div>';
    document.body.append(detail);
    const command=document.createElement('dialog');command.className='command-dialog';command.id='command-dialog';command.setAttribute('aria-label','Command menu');
    command.innerHTML='<div class="command-input-wrap"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input class="command-input" id="command-input" type="search" placeholder="Search projects or run a command…" autocomplete="off" aria-label="Search commands"></div><div class="command-list" id="command-list"></div><div class="dialog-help">↑ ↓ to navigate · Enter to select · Esc to close</div>';
    document.body.append(command);
    const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);
    let toastTimer;const notify=message=>{toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);};
    const pinnedList=()=>projects.filter(p=>pinned.has(p.id));
    const renderSaved=()=>{
      const saved=$('#saved-list');if(!saved)return;
      const chosen=pinnedList();
      saved.innerHTML=chosen.length?chosen.map(p=>'<article class="saved-card"><img class="project-thumb" src="'+p.previewImage+'" alt="" loading="eager" decoding="async" onerror="this.hidden=true"><span class="saved-card-main"><button class="saved-card-title" type="button" data-open-project="'+p.id+'">'+p.name+'</button><span class="saved-card-description">'+escapeText(p.description)+'</span></span><button class="row-link pin" type="button" data-pin-project="'+p.id+'" aria-pressed="true" aria-label="Remove '+p.name+' from saved">'+icons.star+'</button></article>').join(''):'<div class="saved-empty">Pin a project to keep it close at hand.</div>';
    };
    const updateRows=()=>{
      const query=($('#project-search')?.value||'').trim().toLowerCase();let count=0;
      $$('.project-row',list).forEach(row=>{
        const match=(!query||row.dataset.search.includes(query))&&
          (filter.value==='all'||(filter.value==='pinned'?pinned.has(row.dataset.project):row.dataset.status===filter.value));
        row.hidden=!match;if(match)count++;
      });
      const empty=$('#empty-state');if(empty){empty.classList.toggle('visible',count===0);empty.textContent=filter.value==='pinned'&&!pinned.size?'No saved projects yet. Pin one using the star control.':'No projects match these filters.';}
    };
    const updatePinned=()=>{
      try{localStorage.setItem('fleed-pinned',JSON.stringify([...pinned]));}catch{}
      $$('[data-pin-project]').forEach(button=>{const on=pinned.has(button.dataset.pinProject);button.setAttribute('aria-pressed',String(on));button.title=on?'Remove from saved':'Save project';});
      const count=$('#saved-count'),label=$('#saved-section-count');if(count)count.textContent=String(pinned.size).padStart(2,'0');if(label)label.textContent=pinned.size+' pinned';
      renderSaved();updateRows();
    };
    const copyText=async value=>{try{await navigator.clipboard.writeText(value);notify('Copied to clipboard');}catch{const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();notify(ok?'Copied to clipboard':'Could not copy this value');}};
    const getCommits=async repo=>{
      const key='fleed-activity-v1';
      try{
        const cache=JSON.parse(localStorage.getItem(key)||'{}');
        if(cache[repo]&&Date.now()-cache[repo].at<15*60*1000)return cache[repo].items;
        const response=await fetch('https://api.github.com/repos/fl33d/'+repo+'/commits?per_page=4',{headers:{Accept:'application/vnd.github+json'}});
        if(!response.ok)throw new Error('GitHub '+response.status);
        const data=await response.json();
        const items=data.map(c=>({repo,sha:c.sha,subject:c.commit?.message?.split('\n')[0]||'Commit',author:c.commit?.author?.name||c.author?.login||'Contributor',date:c.commit?.author?.date||c.commit?.committer?.date||new Date().toISOString(),url:c.html_url}));
        cache[repo]={at:Date.now(),items};localStorage.setItem(key,JSON.stringify(cache));return items;
      }catch(error){const cache=JSON.parse(localStorage.getItem(key)||'{}');if(cache[repo])return cache[repo].items;throw error;}
    };
    const ago=date=>{const s=Math.max(0,Math.round((Date.now()-new Date(date).getTime())/1000));if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';if(s<604800)return Math.floor(s/86400)+'d ago';return new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'});};
    let activityLoaded=false;
    const loadActivity=async()=>{
      const box=$('#activity-list');if(!box||activityLoaded)return;activityLoaded=true;box.innerHTML='<div class="activity-state">Loading repository activity…</div>';
      const repos=['fleed','fleedfolio','fleedai','studeed'];
      const results=await Promise.allSettled(repos.map(getCommits));
      const events=results.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>new Date(b.date)-new Date(a.date));
      if(!events.length){box.innerHTML='<div class="activity-state">Could not load repository activity. <a href="https://github.com/fl33d" target="_blank" rel="noreferrer">Open GitHub</a>.</div>';activityLoaded=false;return;}
      box.innerHTML=events.slice(0,12).map(e=>'<article class="activity-item"><span class="activity-mark">'+icons.activity+'</span><span class="activity-copy"><a class="activity-title" href="'+e.url+'" target="_blank" rel="noreferrer">'+escapeText(e.subject)+'</a><span class="activity-meta"><a href="https://github.com/fl33d/'+e.repo+'" target="_blank" rel="noreferrer">'+e.repo+'</a><span>·</span><span>'+escapeText(e.author)+'</span><span>·</span><span>'+e.sha.slice(0,7)+'</span></span></span><time class="activity-time" datetime="'+e.date+'">'+ago(e.date)+'</time></article>').join('');
    };
    const renderDetail=(id,tab='overview')=>{
      const p=get(id);if(!p)return;detail.dataset.project=id;
      $('#detail-icon').innerHTML=icon(id);$('#detail-title').textContent=p.name;$('#detail-subtitle').textContent=p.type+' · '+p.statusLabel;
      $('#detail-status').innerHTML='<i class="status-dot"></i>'+escapeText(p.statusLabel);
      $('#detail-pin').setAttribute('aria-pressed',String(pinned.has(id)));
      $('#detail-actions').innerHTML=(p.openUrl?'<a class="button" href="'+p.openUrl+'" target="_blank" rel="noreferrer">Open project '+icons.external+'</a>':'')+'<a class="button" href="'+p.repo+'" target="_blank" rel="noreferrer">Source code '+icons.external+'</a>';
      $$('.dialog-tab').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.detailTab===tab)));
      const body=$('#detail-body');
      if(tab==='overview'){
        body.innerHTML='<div class="detail-block"><p class="detail-copy">'+escapeText(p.purpose)+'</p></div><div class="detail-block"><h3 class="detail-heading">Project information</h3><div class="detail-facts"><div class="detail-fact"><span>Type</span><strong>'+escapeText(p.type)+'</strong></div><div class="detail-fact"><span>Status</span><strong>'+escapeText(p.statusLabel)+'</strong></div><div class="detail-fact"><span>Domain / environment</span><strong>'+escapeText(p.domain)+'</strong></div><div class="detail-fact"><span>Runtime</span><strong>'+escapeText(p.runtime)+'</strong></div></div></div><div class="detail-block"><h3 class="detail-heading">What it includes</h3><ul class="detail-list">'+p.features.map(f=>'<li>'+icons.check+'<span>'+escapeText(f)+'</span></li>').join('')+'</ul></div><div class="detail-block"><h3 class="detail-heading">Notes</h3><p class="detail-copy">'+escapeText(p.notes)+'</p></div>';
      }else if(tab==='preview'){
        if(p.previewUrl){
          body.innerHTML='<div class="preview-frame"><div class="preview-bar"><span><span class="preview-dots"><i></i><i></i><i></i></span> &nbsp; Interface snapshot</span><a class="row-link" href="'+p.previewUrl+'" target="_blank" rel="noreferrer">Open live project '+icons.external+'</a></div><img class="detail-preview-image" src="'+p.previewImage+'" alt="'+escapeText(p.name)+' interface snapshot" decoding="async"></div><p class="preview-note">A capture of the actual project interface. Open the live project to use the current version.</p>';
        }else if(p.previewLocal){
          body.innerHTML='<div class="local-callout"><svg viewBox="0 0 24 24"><path d="M12 3 21 19H3z"/><path d="M12 9v4m0 3h.01"/></svg><div><strong>Local instance only</strong><p>fleedai runs on the machine where it is installed. This public portal cannot connect to that machine. The local link below only works on the computer running fleedai.</p></div></div><div class="preview-frame" style="margin-top:14px"><div class="preview-bar"><span>Interface snapshot</span><span>Local only</span></div><img class="detail-preview-image" src="'+p.previewImage+'" alt="fleedai local interface snapshot" decoding="async"></div><p class="preview-note">Planned address: '+escapeText(p.plannedDomain)+'</p><p style="margin-top:14px"><a class="button button-primary" href="http://127.0.0.1:3000" target="_blank" rel="noreferrer">Open local instance '+icons.external+'</a></p>';
        }else{
          body.innerHTML='<div class="preview-frame"><div class="preview-bar"><span>Interface snapshot</span><span>In development</span></div><img class="detail-preview-image" src="'+p.previewImage+'" alt="fleed interface snapshot" decoding="async"></div><p class="preview-note">This is a preview of the current workspace. The root domain is not connected to this project yet.</p>';
        }
      }else if(tab==='stack'){
        body.innerHTML='<div class="detail-block"><h3 class="detail-heading">Technology</h3><div class="detail-tags">'+p.stack.map(t=>'<span class="detail-tag">'+escapeText(t)+'</span>').join('')+'</div></div><div class="detail-block"><h3 class="detail-heading">Repository</h3><div class="detail-fact"><span>GitHub</span><strong><a href="'+p.repo+'" target="_blank" rel="noreferrer">'+escapeText(p.repoName)+' '+icons.external+'</a></strong></div></div><div class="detail-block"><h3 class="detail-heading">Runtime</h3><div class="detail-fact"><span>Environment</span><strong>'+escapeText(p.runtime)+'</strong></div></div>'+(p.plannedDomain?'<div class="detail-block"><h3 class="detail-heading">Planned address</h3><p class="detail-copy">'+escapeText(p.plannedDomain)+'</p></div>':'');
      }else{
        body.innerHTML='<div class="activity-list" id="detail-activity"><div class="activity-state">Loading repository activity…</div></div>';
        getCommits(p.repoName.split('/')[1]).then(events=>{const target=$('#detail-activity');if(target)target.innerHTML=events.map(e=>'<article class="activity-item"><span class="activity-mark">'+icons.activity+'</span><span class="activity-copy"><a class="activity-title" href="'+e.url+'" target="_blank" rel="noreferrer">'+escapeText(e.subject)+'</a><span class="activity-meta">'+escapeText(e.author)+' · '+e.sha.slice(0,7)+'</span></span><time class="activity-time">'+ago(e.date)+'</time></article>').join('');}).catch(()=>{const target=$('#detail-activity');if(target)target.innerHTML='<div class="activity-state">Could not load activity. <a href="'+p.repo+'/commits/main" target="_blank" rel="noreferrer">View commits on GitHub</a>.</div>';});
      }
    };
    const openDetail=id=>{renderDetail(id);if(!detail.open)detail.showModal();};
    $('#detail-close').addEventListener('click',()=>detail.close());
    $('#detail-pin').addEventListener('click',()=>{const id=detail.dataset.project;pinned.has(id)?pinned.delete(id):pinned.add(id);updatePinned();$('#detail-pin').setAttribute('aria-pressed',String(pinned.has(id)));});
    $$('.dialog-tab').forEach(b=>b.addEventListener('click',()=>renderDetail(detail.dataset.project,b.dataset.detailTab)));
    detail.addEventListener('click',e=>{if(e.target===detail)detail.close();});
    document.addEventListener('click',e=>{
      const open=e.target.closest('[data-open-project]');if(open){openDetail(open.dataset.openProject);return;}
      const pin=e.target.closest('[data-pin-project]');if(pin){const id=pin.dataset.pinProject;pinned.has(id)?pinned.delete(id):pinned.add(id);updatePinned();notify(pinned.has(id)?'Project saved':'Project removed from saved');return;}
      const copy=e.target.closest('[data-copy]');if(copy)copyText(copy.dataset.copy);
    });
    const updateFilterButtons=()=>$$('.filter-button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter.value)));
    $$('.filter-button').forEach(b=>b.addEventListener('click',()=>{filter.value=b.dataset.filter;updateFilterButtons();updateRows();}));
    $('#project-search')?.addEventListener('input',updateRows);
    $('#project-sort')?.addEventListener('change',e=>{
      const rows=$$('.project-row',list);
      const order={deployed:0,building:1,local:2};
      rows.sort((a,b)=>{
        const pa=get(a.dataset.project),pb=get(b.dataset.project);
        if(e.target.value==='name')return pa.name.localeCompare(pb.name);
        if(e.target.value==='status')return order[pa.status]-order[pb.status];
        return projects.findIndex(p=>p.id===a.dataset.project)-projects.findIndex(p=>p.id===b.dataset.project);
      }).forEach(row=>list.append(row));
      updateRows();
    });
    $('#view-toggle')?.addEventListener('click',e=>{
      const button=e.target.closest('[data-view]');if(!button)return;
      list.classList.toggle('is-grid',button.dataset.view==='grid');
      $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    });

    const commands=[
      {label:'Go to overview',hint:'Workspace',icon:'fleed',run:()=>location.hash='#overview'},
      {label:'Browse projects',hint:'Projects',icon:'fleedfolio',run:()=>location.hash='#projects'},
      {label:'Repository activity',hint:'GitHub',icon:'activity',run:()=>{location.hash='#activity';loadActivity();}},
      {label:'Saved projects',hint:'Pinned',icon:'bookmark',run:()=>location.hash='#saved'},
      {label:'Toggle appearance',hint:'Light / dark theme',icon:'theme',run:()=>$('.theme-toggle').click()},
      {label:'Open GitHub profile',hint:'github.com/fl33d',icon:'command',run:()=>window.open('https://github.com/fl33d','_blank','noopener')}
    ];
    projects.forEach(p=>commands.push({label:'Open '+p.name,hint:p.type+' · '+p.statusLabel,icon:p.id,run:()=>openDetail(p.id)}));
    const cmdInput=$('#command-input'),cmdList=$('#command-list');let cmdIndex=0,filtered=[];
    const renderCommands=()=>{
      const term=cmdInput.value.trim().toLowerCase();
      filtered=commands.filter(c=>(c.label+' '+c.hint).toLowerCase().includes(term));cmdIndex=0;
      if(!filtered.length){cmdList.innerHTML='<div class="command-empty">No matching commands.</div>';return;}
      let prev='';
      cmdList.innerHTML=filtered.map((c,i)=>{
        const group=c.label.startsWith('Open ')?'Projects':'Navigation & workspace';
        const heading=group!==prev?'<div class="command-group-label">'+group+'</div>':'';prev=group;
        return heading+'<button type="button" class="command-item" data-command-index="'+i+'" aria-selected="'+(i===0)+'">'+(icons[c.icon]||icons.command)+'<span class="command-item-copy"><strong>'+escapeText(c.label)+'</strong><small>'+escapeText(c.hint)+'</small></span><kbd>↵</kbd></button>';
      }).join('');
    };
    const openCommand=()=>{cmdInput.value='';renderCommands();command.showModal();cmdInput.focus();};
    $('#command-trigger')?.addEventListener('click',openCommand);
    cmdList.addEventListener('click',e=>{
      const button=e.target.closest('[data-command-index]');if(!button)return;
      const item=filtered[Number(button.dataset.commandIndex)];command.close();item?.run();
    });
    cmdInput.addEventListener('input',renderCommands);
    cmdInput.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cmdIndex=(cmdIndex+(e.key==='ArrowDown'?1:-1)+filtered.length)%filtered.length;$$('[data-command-index]',cmdList).forEach((b,i)=>b.setAttribute('aria-selected',String(i===cmdIndex)));$('[data-command-index="'+cmdIndex+'"]',cmdList)?.scrollIntoView({block:'nearest'});}
      if(e.key==='Enter'&&filtered[cmdIndex]){e.preventDefault();const item=filtered[cmdIndex];command.close();item.run();}
    });
    command.addEventListener('click',e=>{if(e.target===command)command.close();});
    document.addEventListener('keydown',e=>{
      const target=e.target,typing=target&&(target.matches('input,textarea,select,[contenteditable=true]'));
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCommand();}
      else if(e.key==='/'&&!typing){e.preventDefault();$('#project-search')?.focus();}
      else if(e.key==='?'&&!typing){e.preventDefault();openCommand();}
    });
    const navItems=$$('.sidebar .nav-item[href^="#"]');
    const sections=['overview','projects','activity','saved'].map(id=>$('#'+id)).filter(Boolean);
    if('IntersectionObserver'in window){
      const observer=new IntersectionObserver(entries=>{
        const visible=entries.filter(x=>x.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible)return;
        navItems.forEach(item=>item.classList.toggle('active',item.getAttribute('href')==='#'+visible.target.id));
      },{rootMargin:'-18% 0px -68% 0px',threshold:[0,.15,.35,.6]});
      sections.forEach(s=>observer.observe(s));
    }
    $('#activity-nav')?.addEventListener('click',loadActivity);
    $('#saved-nav')?.addEventListener('click',renderSaved);
    navItems.forEach(item=>item.addEventListener('click',()=>document.body.classList.remove('menu-open')));
    if(location.hash==='#activity')loadActivity();
    updatePinned();updateRows();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
