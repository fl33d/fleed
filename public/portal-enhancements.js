(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const projects = [
    {id:"folio",name:"Fleedfolio",category:"Portfolio builder",status:"Live",description:"Write directly into your page, shape the layout, preview it as a visitor and publish without a complicated setup.",image:"/previews/gallery/folio-live-editor.webp",alt:"Fleedfolio portfolio editor",stack:"React TypeScript TanStack Start Cloudflare Workers",url:"https://folio.fleed.app",source:"https://github.com/fl33d/fleedfolio"},
    {id:"studeed",name:"StudeeD",category:"Learning platform",status:"Live",description:"Focused GCSE practice, worked explanations and progress that stays in the browser.",image:"/previews/gallery/studeed-subjects-wide.webp",alt:"StudeeD subject selection interface",stack:"TypeScript HTML CSS Cloudflare Workers",url:"https://study.fleed.app",source:"https://github.com/fl33d/studeed"},
    {id:"code",name:"Code",category:"AI development environment",status:"In development",description:"A local-first environment for multi-model collaboration, project context and the path from idea to shipped software.",image:"/previews/gallery/code-workspace.webp",alt:"Code development workspace",stack:"Python TypeScript React FastAPI LangGraph Docker",url:null,source:"https://github.com/fl33d/fleedai"}
  ];
  const cards = $$(".project-card");
  const filters = $$(".filter");
  filters.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {const active=item===button;item.classList.toggle("is-active",active);item.setAttribute("aria-pressed",String(active));});
    let visible=0;
    cards.forEach(card => {const show=filter==="all"||card.dataset.status===filter;card.hidden=!show;if(show)visible++;});
    $("#empty-state").hidden=visible!==0;
  }));

  const dialog=$("#preview-dialog"), previewImage=$("#preview-image");
  function openPreview(id){
    const project=projects.find(item=>item.id===id);if(!project)return;
    previewImage.src=project.image;previewImage.alt=project.alt;
    $("#preview-name").textContent=project.name;
    $("#preview-count").textContent=String(projects.indexOf(project)+1).padStart(2,"0")+" / 03";
    $("#preview-description").textContent=project.description;
    const link=$("#preview-link");link.href=project.url||project.source;link.textContent=project.url?"Open project ↗":"View source ↗";
    dialog.showModal();
  }
  $$("[data-preview]").forEach(button=>button.addEventListener("click",()=>openPreview(button.dataset.preview)));
  $("#preview-close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});

  const searchDialog=$("#search-dialog"),input=$("#search-input"),results=$("#search-results");
  let active=0,matches=[];
  function renderSearch(){
    const q=input.value.trim().toLowerCase();
    matches=projects.filter(p=>[p.name,p.category,p.status,p.description,p.stack].join(" ").toLowerCase().includes(q));
    active=0;
    results.innerHTML=matches.length?matches.map((p,i)=>'<button class="search-result '+(i===0?'is-active':'')+'" data-id="'+p.id+'" type="button"><span class="result-no">'+String(projects.indexOf(p)+1).padStart(2,"0")+'</span><span><strong>'+p.name+'</strong><small>'+p.category+' · '+p.status+'</small></span></button>').join(""):'<div class="search-empty">No matching projects.</div>';
    $$("[data-id]",results).forEach(button=>button.addEventListener("click",()=>{const card=$('[data-project="'+button.dataset.id+'"]');searchDialog.close();card.hidden=false;card.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});}));
  }
  function showSearch(){input.value="";renderSearch();searchDialog.showModal();requestAnimationFrame(()=>input.focus());}
  $("#search-open").addEventListener("click",showSearch);
  input.addEventListener("input",renderSearch);
  input.addEventListener("keydown",event=>{
    const items=$$(".search-result",results);
    if(event.key==="Escape"){event.preventDefault();searchDialog.close();}
    if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();if(!items.length)return;active=(active+(event.key==="ArrowDown"?1:-1)+items.length)%items.length;items.forEach((el,i)=>el.classList.toggle("is-active",i===active));items[active].scrollIntoView({block:"nearest"});}
    if(event.key==="Enter"){event.preventDefault();items[active]?.click();}
  });
  document.addEventListener("keydown",event=>{
    const target=event.target,typing=target instanceof Element&&target.matches("input,textarea,select,[contenteditable=true]");
    if(!searchDialog.open&&!dialog.open&&!typing&&((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"||event.key==="/")){event.preventDefault();showSearch();}
  });
})();