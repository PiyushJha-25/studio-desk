import {morningQueue,modules,clients,records,accessible,visibleRecords,actionRecords,clientRecords} from './data.mjs';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 Home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 Projects:'M2 6V4h8l2 3h10v13H2Z M2 10h20',
 Clients:'M15 21v-2a6 6 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 7 M18 14q4 1 4 7',
 Finance:'M3 7h18v14H3V5l15-3v5 M21 12h-6v4h6',
 Hiring:'M3 7h18v14H3Z M9 7V3h6v4 M3 12q9 4 18 0 M12 12v4',
 Sales:'M3 18l6-7 4 4 8-10 M14 5h7v7',
 'Design system':'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z'
};
const icons=Object.fromEntries(Object.entries(paths).map(([name,path])=>[name,
  '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>']));
const read=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
const save=(key,v)=>{try{localStorage.setItem(key,v)}catch{}};
let role=read('desk-role','manager')==='editor'?'editor':'manager',waitFilter='all',moduleFilter='all',moduleSearch='',dsTab='First';
$('role').value=role;
function setTheme(t){document.documentElement.dataset.theme=t;save('desk-theme',t);$('theme').textContent=t==='dark'?'☀':'☾';$('theme').setAttribute('aria-label','Switch to '+(t==='dark'?'light':'dark')+' theme')}
setTheme(read('desk-theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
const clientBy=id=>clients.find(c=>c.id===id);
const tag=(label,tone='green')=>'<span class="tag '+tone+'"><span class="tag-dot" aria-hidden="true"></span>'+esc(label)+'</span>';
const waitTag=r=>r.wait==='client'?tag('Waiting on client','amber'):r.wait==='us'?tag('Waiting on us','blue'):tag('No pending action','green');
const statusTag=r=>tag(r.status,r.status==='Overdue'?'red':r.wait==='client'?'amber':r.wait==='us'?'blue':'green');
const button=(text,href,primary=false)=>'<a class="button '+(primary?'primary':'')+'" href="'+href+'">'+esc(text)+'</a>';
const avatar=c=>'<span class="client-avatar '+c.color+'">'+c.initials+'</span>';
const empty=(title,body)=>'<div class="empty"><span class="empty-icon">✓</span><h3>'+esc(title)+'</h3><p class="small">'+esc(body)+'</p></div>';
const tabs=(options,selected,attr)=>'<div class="tabs" role="tablist">'+options.map(([k,l])=>'<button role="tab" class="tab" aria-selected="'+(selected===k)+'" data-'+attr+'="'+esc(k)+'">'+esc(l)+'</button>').join('')+'</div>';
function nav(page){$('nav').innerHTML='<p class="nav-label">Overview</p>'+navLink('Home',page)+'<p class="nav-label">Apps</p>'+accessible(role).map(n=>navLink(n,page)).join('')+'<p class="nav-label">Resources</p>'+navLink('Design system',page)}
function navLink(n,page){const href=n.toLowerCase().replace(' ','-');return '<a href="#'+href+'" class="nav-link '+(page===href?'active':'')+'" '+(page===href?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+icons[n]+'</span>'+n+'</a>'}
function route(){const [key='',id]=location.hash.slice(1).split('/');const allowed=['home','design-system',...accessible(role).map(n=>n.toLowerCase())];if(!allowed.includes(key)){if(key)location.hash='home';return {key:'home'}}return {key,id}}
function render(){
  const user=document.querySelector('.user-avatar');
  user.textContent=role==='editor'?'SD':'RM';
  user.title=role==='editor'?'Sana Dutt':'Riya Menon';
  const {key,id}=route();nav(key);$('crumb').textContent='Workspace / '+(key==='design-system'?'Design system':key[0].toUpperCase()+key.slice(1))+(id&&clientBy(id)?' / '+clientBy(id).name:'');if(key==='home')home();else if(key==='clients'&&id&&clientBy(id))clientPage(clientBy(id));else if(key==='clients')clientList();else if(key==='design-system')designSystem();else modulePage(modules.find(n=>n.toLowerCase()===key))}
function table(rows){if(!rows.length)return empty('Nothing matches','Adjust your filters to see more work.');return '<div class="table-head"><span>Item / owner</span><span>App</span><span>Dependency</span><span>Due</span><span></span></div>'+rows.map(r=>'<article class="record '+(r.status==='Overdue'?'past-due':'')+'"><div><span class="record-title">'+esc(r.title)+'</span><span class="record-meta">'+esc(clientBy(r.client).name)+' · '+esc(r.owner)+'</span></div><div><span class="small muted">'+icons[r.module]+' '+esc(r.module)+'</span></div><div>'+waitTag(r)+'</div><div><span class="deadline '+(r.status==='Overdue'?'late':'')+'">'+esc(r.due)+'</span><span class="record-meta">'+esc(r.status)+'</span></div><button class="detail" data-record="'+r.id+'" aria-label="View '+esc(r.title)+'">›</button></article>').join('')}
let layout='list', query='';
function queueContent(){
  const all=morningQueue(role);
  const filtered=all.filter(r=>
    (waitFilter==='all'||r.wait===waitFilter)&&
    (moduleFilter==='all'||r.module===moduleFilter)&&
    [r.title,r.module,r.owner,clientBy(r.client).name,r.status].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );
  $('total').textContent=filtered.length+' of '+all.length+' items · Earliest deadlines first';
  $('queue').innerHTML=layout==='list'?table(filtered):
    '<div class="lanes">'+['us','client'].filter(k=>waitFilter==='all'||waitFilter===k).map(k=>{
      const rows=filtered.filter(r=>r.wait===k);
      return '<section class="card wait-card"><h3>'+waitTag({wait:k})+' '+rows.length+'</h3>'+
        (rows.length?rows.map(r=>waitRow(r).replace(esc(r.module)+' · ',esc(clientBy(r.client).name)+' · '+r.module+' · ')).join(''):empty('No items here','Try a different filter.'))+'</section>';
    }).join('')+'</div>';
}
function home(){
  const all=morningQueue(role);
  const call=clientRecords('sunrise',role).filter(r=>r.wait!=='none');
  const counts=[['all','Needs attention',all.length,'All apps','green'],['us','Waiting on us',all.filter(r=>r.wait==='us').length,'Internal next steps','blue'],['client','Waiting on client',all.filter(r=>r.wait==='client').length,'External follow-ups','amber']];
  $('page').innerHTML=`
    <div class="page-head welcome"><div><p class="eyebrow">Friday, 20 November · 10:00 AM</p>
    <h1>Good morning, ${role==='editor'?'Sana':'Riya'}.</h1></div>
    <label class="finder"><input id="find" aria-label="Search today's queue" type="search" placeholder="Search today’s work" value="${esc(query)}"><kbd>/</kbd></label></div>
    <section class="hero alert">
      <div class="ribbon" aria-hidden="true">${Array.from({length:24},(_,i)=>'<i style="--n:'+i+'"></i>').join('')}</div>
      <div class="hero-text"><p class="eyebrow"><span class="pulse"></span> CALL IN 10 MINUTES</p>
      <h2>Sunrise Foods — launch alignment</h2><p class="small muted">10:10 AM · Ananya Rao · ${call.length} open follow-ups</p></div>
      ${button('Prepare for call ↗','#clients/sunrise',true)}
    </section>
    <section class="metrics" aria-label="Filter by responsibility">${counts.map(([k,l,n,d,t])=>
      `<button class="card metric ${t}" data-wait="${k}" aria-pressed="${waitFilter===k}">
      <span class="label">${l}</span><strong class="tone">${n}</strong>
      <span class="meter" aria-hidden="true">${all.map((_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('')}</span></button>`).join('')}</section>
    <section class="card table-card"><div class="section-head"><div><h2>Today’s attention queue</h2><p id="total" class="small muted" aria-live="polite"></p></div>
    <div class="switch"><button id="clear-home">Reset</button>${['list','board'].map(v=>'<button data-layout="'+v+'" aria-pressed="'+(layout===v)+'">'+(v==='list'?'List':'Board')+'</button>').join('')}</div></div>
    ${tabs([['all','All apps'],...accessible(role).map(m=>[m,m])],moduleFilter,'module')}
    <div id="queue"></div></section>`;
  $('find').oninput=e=>{query=e.target.value;queueContent()};
  queueContent();
}
function prepPanel(c,rows){
  const pending=rows.filter(r=>r.wait!=='none');
  if(!pending.length)return '';
  const reviewed=pending.filter(r=>read('review-'+role+'-'+r.id,'')==='yes').length;
  return `<details class="card prep"><summary>Call checklist <progress max="${pending.length}" value="${reviewed}"></progress><span id="reviewCount" aria-live="polite">${reviewed} of ${pending.length} reviewed</span></summary>
  <p class="muted small">Mark each talking point as reviewed. Your selections stay in this browser and leave job statuses unchanged.</p>
  ${pending.map(r=>`<label><input type="checkbox" data-review="${r.id}" ${read('review-'+role+'-'+r.id,'')==='yes'?'checked':''}><span>${esc(r.title)}</span>${waitTag(r)}</label>`).join('')}</details>`;
}
document.addEventListener('change',e=>{
  if(!e.target.dataset.review)return;
  save('review-'+role+'-'+e.target.dataset.review,e.target.checked?'yes':'');
  const panel=e.target.closest('details'), n=panel.querySelectorAll('input:checked').length;
  const bar=panel.querySelector('progress');
  bar.value=n;
  $('reviewCount').textContent=n+' of '+bar.max+' reviewed';
});
document.addEventListener('keydown',e=>{
  if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !$('dialog').open && $('find') && !e.target.matches('input,select,textarea')){
    e.preventDefault();$('find').focus();
  }
});
document.addEventListener('click',e=>{
  const toggle=e.target.closest('[data-layout]');
  if(toggle){
    layout=toggle.dataset.layout;
    document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b===toggle)));
    queueContent();
  }
  const row=e.target.closest('.record');
  if(row&&!e.target.closest('button')&&!window.getSelection()?.toString())detail(row.querySelector('[data-record]').dataset.record);
});
function clientList(){let list=clients;$('page').innerHTML='<div class="page-head"><div><p class="eyebrow">Relationships</p><h1>Clients</h1><p class="muted">Client communication, dependencies and meeting context.</p></div></div><div class="client-grid">'+list.map(c=>'<section class="card client-card"><div class="client-top">'+avatar(c)+'<div><h3>'+esc(c.name)+'</h3><p class="small muted">'+esc(c.contact)+'</p></div></div>'+tag(c.health,c.health==='Needs attention'?'amber':'green')+'<p class="small muted">Next call: '+c.call+'</p><p class="small">'+clientRecords(c.id,role).filter(r=>r.wait!=='none').length+' open follow-ups</p>'+button('Open client brief','#clients/'+c.id)+'</section>').join('')+'</div>'}
function waitRow(r){return '<div class="wait-row"><button data-record="'+r.id+'"><span class="record-title">'+esc(r.title)+'</span><span class="record-meta">'+esc(r.module)+' · '+esc(r.owner)+' · '+esc(r.due)+'</span></button>'+statusTag(r)+'</div>'}
function clientPage(c){const list=clientRecords(c.id,role),us=list.filter(r=>r.wait==='us'),client=list.filter(r=>r.wait==='client');$('page').innerHTML='<div class="page-head"><div><a class="small muted" href="#clients">‹ All clients</a><div class="client-banner">'+avatar(c)+'<div><h1>'+esc(c.name)+'</h1><p class="muted small">'+esc(c.contact)+' · '+esc(c.role)+' · Next call '+esc(c.call)+'</p></div></div></div>'+tag(c.health,c.health==='Needs attention'?'amber':'green')+'</div><section class="card message" aria-label="Latest client message"><div class="message-top"><strong>Latest client message</strong><span>'+esc(c.when)+'</span></div><blockquote>“'+esc(c.message)+'”</blockquote><div class="sender">'+esc(c.contact)+' · '+esc(c.role)+'</div></section>'+prepPanel(c,list)+'<div class="columns"><section class="card wait-card"><h3>'+tag('Waiting on us','blue')+' <span>'+us.length+' items</span></h3>'+(us.length?us.map(waitRow).join(''):empty('All caught up','No internal follow-ups.'))+'</section><section class="card wait-card"><h3>'+tag('Waiting on client','amber')+' <span>'+client.length+' items</span></h3>'+(client.length?client.map(waitRow).join(''):empty('No pending requests','Nothing awaiting client action.'))+'</section></div><div class="page-head"><div><h2>Across the workspace</h2><p class="muted small">Relevant context from your '+accessible(role).length+' available apps.</p></div></div><div class="module-grid">'+accessible(role).map(m=>{const rows=list.filter(r=>r.module===m);return '<section class="card module-card"><div class="section-head"><h3>'+icons[m]+' '+m+'</h3>'+button('View app','#'+m.toLowerCase())+'</div>'+(rows.length?rows.map(waitRow).join(''):empty('No related items','Nothing recorded for this client.'))+'</section>'}).join('')+'</div><p class="footer-note">Client message and records are fictional demo content. Editor view excludes finance, hiring and sales records.</p>'}
function modulePage(m){const all=visibleRecords(role).filter(r=>r.module===m);$('page').innerHTML='<div class="page-head"><div><p class="eyebrow">Workspace app</p><h1>'+m+'</h1><p class="muted">Manage '+m.toLowerCase()+' across studio clients.</p></div>'+tag(all.length+' records')+'</div><section class="card table-card"><div class="section-head"><h2>'+m+' overview</h2></div><div class="search-block"><input id="module-search" type="search" placeholder="Search '+m.toLowerCase()+'…" aria-label="Search '+m.toLowerCase()+'" value="'+esc(moduleSearch)+'"><select id="module-wait" aria-label="Filter by dependency"><option value="all">All dependencies</option><option value="us">Waiting on us</option><option value="client">Waiting on client</option><option value="none">No pending action</option></select></div><div id="module-results"></div></section>';$('module-wait').value=waitFilter;function update(){let q=moduleSearch.toLowerCase();$('module-results').innerHTML=table(all.filter(r=>(waitFilter==='all'||r.wait===waitFilter)&&[r.title,r.owner,clientBy(r.client).name,r.status,r.detail].join(' ').toLowerCase().includes(q)))}$('module-search').oninput=e=>{moduleSearch=e.target.value;update()};$('module-wait').onchange=e=>{waitFilter=e.target.value;update()};update()}
function designSystem(){const colors=[['Background','--bg'],['Surface','--panel'],['Text','--text'],['Accent','--accent'],['Danger','--red'],['Warning','--amber'],['Info','--blue'],['Border','--line']];$('page').innerHTML='<div class="page-head"><div><p class="eyebrow">Foundation</p><h1>Design system</h1><p class="muted">Shared tokens and eight components used throughout Studio Desk.</p></div></div><div class="ds-grid"><section class="card"><h3>Colours</h3><div class="swatches">'+colors.map(([l,c])=>'<div class="swatch"><div style="background:var('+c+')"></div>'+l+'</div>').join('')+'</div></section><section class="card"><h3>Type scale</h3><div style="font-size:var(--h1);line-height:1.1">Heading 32</div><div style="font-size:var(--h2)">Section 22</div><div style="font-size:var(--h3)">Card title 18</div><div>Body 14</div><div class="small muted">Supporting text 12</div></section><section class="card"><h3>Spacing</h3><div class="space-demo">'+[4,8,12,16,24,32].map(v=>'<span><i style="width:'+v+'px"></i>'+v+'px</span>').join('')+'</div></section><section class="card"><h3>Buttons</h3><div>'+button('Primary · Home','#home',true)+' '+button('Secondary · Clients','#clients')+'</div></section><section class="card"><h3>Input</h3><label class="label" for="example-input">Search items</label><input id="example-input" type="search" placeholder="Search by title"><p id="input-demo" class="small muted">Type to preview a search query.</p></section><section class="card"><h3>Status tag</h3><div>'+tag('Waiting on us','blue')+' '+tag('Waiting on client','amber')+' '+tag('Overdue','red')+' '+tag('Done','green')+'</div></section><section class="card"><h3>Card</h3><div class="card"><p class="label">Needs attention</p><h2>3 items</h2><p class="small muted">Summary card example</p></div></section><section class="card"><h3>Tabs</h3>'+tabs([['First','Overview'],['Second','Activity']],dsTab,'ds')+'<p class="small muted">'+(dsTab==='First'?'Overview selected':'Activity selected')+'</p></section><section class="card"><h3>Table row</h3><div class="wait-row"><div><span class="record-title">Storyboard approval</span><span class="record-meta">Projects · Riya Menon</span></div>'+tag('Waiting on client','amber')+'</div></section><section class="card"><h3>Empty state</h3>'+empty('No matching items','Try another filter.')+'</section><section class="card"><h3>Alert</h3><div class="alert amber">ⓘ Client approval is required before the shoot.</div></section></div>';$('example-input').oninput=e=>$('input-demo').textContent=e.target.value?'Search query: '+e.target.value:'Type to preview a search query.'}
function detail(id){const r=visibleRecords(role).find(j=>j.id===id);if(!r)return;$('dialog-body').innerHTML='<p class="eyebrow">'+esc(r.module)+' · '+esc(r.id)+'</p><h2>'+esc(r.title)+'</h2><p>'+esc(r.detail)+'</p><dl><dt>Client</dt><dd>'+esc(clientBy(r.client).name)+'</dd><dt>Owner</dt><dd>'+esc(r.owner)+'</dd><dt>Due</dt><dd>'+esc(r.due)+'</dd><dt>Status</dt><dd>'+statusTag(r)+'</dd><dt>Dependency</dt><dd>'+waitTag(r)+'</dd></dl>'+button('Open client brief','#clients/'+r.client);$('dialog').showModal()}
$('close').onclick=()=>$('dialog').close();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b){
if(b.id==='clear-home'||b.dataset.wait||b.dataset.module||b.dataset.ds){
  queueMicrotask(()=>document.querySelector(b.id?'#clear-home':'[data-'+Object.keys(b.dataset)[0]+'="'+Object.values(b.dataset)[0]+'"]')?.focus({preventScroll:true}));
}if(b.dataset.wait){waitFilter=b.dataset.wait;render()}if(b.dataset.module){moduleFilter=b.dataset.module;render()}if(b.dataset.record)detail(b.dataset.record);if(b.dataset.ds){dsTab=b.dataset.ds;render()}if(b.id==='clear-home'){query='';waitFilter='all';moduleFilter='all';render()}}if(e.target.closest('a[href^="#"]')){if($('dialog').open)$('dialog').close();document.querySelector('.sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
$('close-menu').onclick=()=>{document.querySelector('.sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false')};
$('menu').onclick=()=>{const open=document.querySelector('.sidebar').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open))};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
$('role').onchange=e=>{role=e.target.value;save('desk-role',role);waitFilter='all';moduleFilter='all';moduleSearch='';query='';render();document.querySelector('.sidebar').classList.remove('open');$('menu').setAttribute('aria-expanded','false')};
window.addEventListener('hashchange',()=>{waitFilter='all';moduleFilter='all';moduleSearch='';query='';render();window.scrollTo(0,0)});render();
