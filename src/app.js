"use strict";
const $=s=>document.querySelector(s);
const icons={
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
 eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 eyeOff:'<path d="M2 2l20 20M4 6q-1 1-2 6 6 10 15 6M8 5q9-4 14 7l-2 3"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20"/>',
 phone:'<path d="M6.3 2.5h-2A2.2 2.2 0 0 0 2 5C3 14 10 21 19 22a2.2 2.2 0 0 0 2.5-2.3v-2.2a2 2 0 0 0-1.4-1.9l-3.5-1.1a2 2 0 0 0-2 .5L13 16.5a16.8 16.8 0 0 1-5.5-5.6l1.6-1.5a2 2 0 0 0 .5-2L8.2 3.8A2 2 0 0 0 6.3 2.5Z"/>',
 lock:'<rect x="4.8" y="10" width="14.4" height="11" rx="2.4"/><path d="M7.6 10V7a4.4 4.4 0 1 1 8.8 0v3M12 14.4v2.2"/>',
 leave:'<path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M15.5 6.5 21 12l-5.5 5.5M8.5 12H21"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 heart:'<path d="M12 21C6 16 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-4 8-10 13Z"/>'
};
function svg(body,size=24,stroke=1.9){
 return '<svg aria-hidden="true" viewBox="0 0 '+size+' '+size+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="'+stroke+'">'+body+'</svg>';
}
const icon=n=>'<i>'+svg(icons[n])+'</i>';
const art={
 heart:'<path fill="var(--fill)" d="M32 34C25 28 17 23 17 15a8.2 8.2 0 0 1 15-4 8.2 8.2 0 0 1 15 4c0 8-8 13-15 19Z"/><path fill="white" d="M12 42c4-3 9-6 14-4l6 2h9c5 0 6 7 0 8H28h13l13-8c6-3 10 4 4 8L41 59c-3 2-8 2-12 1l-17-5Z"/><rect x="3" y="38" width="10" height="21" rx="3" fill="var(--fill)"/>',
 shield:'<path fill="var(--fill)" d="M32 4C23 10 17 11 8 13v13c0 17 10 28 24 34 14-6 24-17 24-34V13C47 11 41 10 32 4Z"/><path fill="white" d="M32 13c5 3 10 5 16 6v7c0 12-6 20-16 26-10-6-16-14-16-26v-7c6-1 11-3 16-6Z"/><path d="m24 31 5 5 11-12" stroke-width="4"/>',
 chat:'<path d="M20 33c0-11 8-18 20-18s21 8 21 19c0 5-2 9-5 13l2 10-11-5c-15 4-27-5-27-19Z" fill="var(--fill)"/><path fill="white" d="M49 25c0 12-10 20-23 20l-7-1L6 50l3-12a18 18 0 0 1-6-13C3 13 13 5 26 5s23 8 23 20Z"/><path d="M26 15v11m0 7v.2" stroke-width="4.2"/>',
 scale:'<path d="M32 6v48M17 56h30M6 18l26-6 26 6M13 16 3 37m10-21 10 21m28-21L41 37m10-21 10 21"/><path fill="var(--fill)" d="M3 37a10 10 0 0 0 20 0ZM41 37a10 10 0 0 0 20 0Z"/><circle cx="32" cy="12" r="5" fill="white"/>',
 lock:'<path d="M16 26v-6a16 16 0 0 1 32 0v6"/><rect x="9" y="26" width="46" height="33" rx="7" fill="var(--fill)"/><circle cx="32" cy="40" r="4" fill="white"/><path d="M32 44v6"/>',
 home:'<path fill="var(--fill)" d="M8 29 32 7l24 22v27H8Z"/><path d="m3 32 29-27 29 27"/><path fill="white" d="M32 47C27 42 21 39 21 34c0-6 7-9 11-4 4-5 11-2 11 4 0 5-6 8-11 13Z"/>',
 screen:'<rect x="14" y="3" width="36" height="58" rx="7" fill="var(--fill)"/><path fill="white" d="M14 12h36v38H14Z"/><path d="M29 55h6M24 31l6 5 10-12"/>',
 people:'<circle cx="43" cy="21" r="11" fill="white"/><path d="M27 55v-6a16 16 0 1 1 32 0v6Z" fill="white"/><circle cx="23" cy="18" r="12" fill="var(--fill)"/><path d="M4 55v-4a19 19 0 0 1 38 0v4Z" fill="var(--fill)"/>'
};
const illustration=n=>'<span class="art-icon">'+svg(art[n],64,3.1)+'</span>';
const aliases={US:'usa united states amerique',GB:'uk angleterre grande bretagne royaume uni ecosse pays de galles',CD:'republique democratique du congo kinshasa rdc',CG:'republique du congo',CA:'quebec montreal',FR:'paris hexagone france metropolitaine',NL:'hollande',AE:'dubai eau',ZA:'afrique du sud',CH:'suisse',CI:'cote ivoire cote divoire abidjan',CZ:'republique tcheque',CM:'cameroun yaounde douala',BE:'belgique bruxelles',MA:'maroc',SN:'senegal dakar',SZ:'swaziland',CV:'cap vert',MM:'birmanie'};
const {regions,local,rules}=DB;
const panel=$('#panel'), body=$('#panelbody');
const langNames={fr:'Français',en:'English',es:'Español'};
const locales=Object.keys(langNames);
const dNames=Object.fromEntries(locales.map(l=>[l,new Intl.DisplayNames([l],{type:'region'})]));
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[’'().,-]/g,' ').replace(/\s+/g,' ').trim();
const words=Object.fromEntries(Object.keys(regions).map(c=>[c,norm(locales.map(l=>dNames[l].of(c)).join(' ')+' '+(aliases[c]||''))]));
let lang=locales.find(l=>navigator.language?.startsWith(l))||'fr', t, ui, ordered;
let country='', trail=[], checked=new Set(), expanded=false, phrase=1, cardLang=lang, opener;
let pendingInstall, busy=false, exited=false;
const pick=(key)=>ui[key]||key;
const nameOf=c=>dNames[lang].of(c);
const openButton=(id,label,style='textlink')=>`<button class="${style}" data-open="${id}">${label}</button>`;
const next=(id,label,ico)=>openButton(id,icon(ico)+label+icon('right'),'rowaction');
const rightsBtn=()=>openButton('rights',icon('globe')+ui.mine,'btn primary');
const urgentBtn=()=>openButton('urgent',icon('phone')+ui.urgent,'btn urgent');
const helpBtn=()=>openButton('help',icon('heart')+ui.help,'btn primary');
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>';
const url=(label,href)=>`<a class="textlink source" rel="noreferrer noopener" href="${href.replaceAll('&','&amp;')}">${label}</a>`;
const source=k=>url(t.sources[k],t.urls[k]);
const refs=keys=>'<div class="refs">'+keys.map(source).join('')+'</div>';
const detail=([name,p],keys)=>`<details><summary>${name}</summary><div><p>${p}</p>${refs(keys)}</div></details>`;
const title=str=>`<h2 tabindex="-1" id="panelTitle">${str}</h2>`;
const section=(label,copy)=>`<h3>${label}</h3><p>${copy}</p>`;
const note=(text,style='')=>`<div class="note ${style}">${text}</div>`;
const small=text=>`<p class="meta">${text}</p>`;
const leaveBtn=(header=false)=>`<button class="leave" data-exit>${icon('leave')}${ui.exit}${header?'<kbd>'+ui.escape+'</kbd>':''}</button>`;
function languages(selected=lang,card=false){
 return `<label class="langs">${card?'':icon('globe')}<select aria-label="${ui.language}" ${card?'id="target-language"':'data-lang'}>${locales.map(l=>`<option lang="${l}" value="${l}" ${selected===l?'selected':''}>${langNames[l]}</option>`).join('')}</select>${card?'':'<b>'+selected.toUpperCase()+'</b>'}${icon('right')}</label>`;
}
const brand=()=>`<a href="#top" class="brand" aria-label="Prisme, ${ui.home}"><img src="assets/prisme.svg" alt="">Prisme</a>`;
function render(){
 t=DB.lang[lang];ui=t.ui;
 ordered=Object.keys(regions).sort((a,b)=>nameOf(a).localeCompare(nameOf(b),lang));
 document.title=ui.title;document.documentElement.lang=lang;
 $('#root').innerHTML=`<a class="skip" href="#top">${ui.skip}</a>
 <header><div class="wrap bar">${brand()}
  <nav id="mainnav" aria-label="${ui.menu}">
   <a href="#top" class="active">${ui.home}</a>
   ${openButton('rights',ui.rights,'navItem')}<a href="#guides">${ui.guides}</a>
   ${openButton('help',ui.help,'navItem')}
   ${accountButton(true)}
  </nav>
  <div class="rightbar">${languages()}${accountButton()}${leaveBtn(true)}<button id="menu" class="iconbtn" aria-label="${ui.menu}" aria-controls="mainnav" aria-expanded="false">${icon('menu')}</button></div>
 </div></header>
 <main id="top" tabindex="-1">
 <section class="hero">
 <img class="heroart" fetchpriority="high" src="assets/ensemble.webp" width="1536" height="1024" alt="${ui.alt}">
 <div class="wrap"><div class="intro"><h1>${ui.headline}<br><span>${ui.accent}</span></h1>
 <p>${ui.intro}</p>${actions(rightsBtn(),urgentBtn())}
 <div class="reassure">${icon('lock')}${ui.noAccount} <span>·</span> ${ui.noGeo}</div></div></div></section>
 <section class="wrap guides" id="guides" tabindex="-1">
 <div class="section-title"><h2>${ui.situation}</h2><button class="link guides-toggle" aria-controls="cardgrid" aria-expanded="${expanded}">${icon('grid')}${expanded?ui.less:ui.all}</button></div>
 <div class="find" id="guide-find" ${expanded?'':'hidden'}>${icon('search')}<input id="query" type="search" autocomplete="off" spellcheck="false" aria-label="${ui.searchGuide}" placeholder="${ui.searchGuide}" maxlength="75"></div>
 <div class="cardgrid" id="cardgrid"></div>
 </section>
 <section class="wrap toolbox"><h2>${ui.tools}</h2><div class="tools">
 ${next('plan',ui.plan,'lock')}${next('cards',ui.cards,'chatIcon')}${next('offline',ui.deviceTools,'screenIcon')}</div></section>
 <section class="laws" id="texts"><div class="wrap split"><div><div class="section-icon">${icon('book')}</div><h2>${ui.laws}</h2><p>${ui.lawP}</p>${openButton('rights',icon('globe')+ui.choose,'btn primary')}</div>
 <div class="accordions">${t.texts.map((v,i)=>detail(v,rules.texts[i])).join('')}</div></div></section>
 <section class="wrap faq"><h2>${ui.faq}</h2><div class="accordions">${t.faq.map((v,i)=>detail(v,rules.faq[i])).join('')}</div></section>
 </main>
 <footer><div class="wrap"><div class="footlinks">${brand()}${['about','privacy','install','help','urgent'].map(k=>openButton(k==='install'?'offline':k,(k==='urgent'?icon('phone'):'')+ui[k],'footerlink')).join('')}</div><p>${ui.disclaimer}</p></div></footer>`;
 renderGuides();activeNav();
 if(panel.open)draw(true);
}
function renderGuides(){
 const q=norm($('#query').value);
 $('#cardgrid').innerHTML=t.guides.map(([title,desc],i)=>{
  if((!expanded&&i>=4)||(q&&!locales.some(l=>norm(DB.lang[l].guides[i].flat(3).join(' ')).includes(q))))return '';
  const g=rules.guides[i];
  return openButton('guide'+i,illustration(g.icon)+'<span class="chev">'+icon('right')+'</span><strong>'+title+'</strong><span class="desc">'+desc+'</span>','card '+g.theme);
 }).join('')||'<p role="status">'+ui.noGuide+'</p>';
}
function menu(on){
 $('#mainnav').classList.toggle('show',on);$('#menu').setAttribute('aria-expanded',String(on));$('#menu').innerHTML=icon(on?'close':'menu');
}
function activeNav(){
 if(exited)return;
 const current=$('#guides').getBoundingClientRect().top>$('header').offsetHeight+30?'top':$('#texts').getBoundingClientRect().top>100?'guides':'';
 document.querySelectorAll('nav a').forEach(el=>{
 const active=el.hash==='#'+current;el.classList.toggle('active',active);
 if(active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
 });
}
function choices(){
 return `<div class="find">${icon('search')}<input id="search" aria-label="${ui.search}" type="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="70" placeholder="${ui.search}"></div><div class="countrylist" id="results" aria-label="${ui.choose}"></div>`;
}
function updateChoices(raw=''){
 const q=norm(raw);
 const matches=ordered.filter(c=>words[c].includes(q)||c.toLowerCase()===q);
 function score(c){return c.toLowerCase()===q?3:norm(nameOf(c)).startsWith(q)?2:0}
 if(q)matches.sort((a,b)=>score(b)-score(a));
 $('#results').innerHTML=matches.map(c=>`<button data-select="${c}">${nameOf(c)}${icon('right')}</button>`).join('')||'<p role="status">'+ui.empty+'</p>'+refs(['help','ilga']);
 $('#results').scrollTop=0;
}
const change=()=>openButton('pick',icon('globe')+'<span>'+nameOf(country)+'</span><span>'+ui.change+'</span>','change');
function caution(c){
 const r=regions[c], risk=t.risks[c];
 if(!r.hdt&&!risk)return '';
 const law=r.article?' '+ui.lawRef+' '+r.article.replace(' et ',lang==='es'?' y ':lang==='en'?' and ':' et ')+'.':'';
 const src=r.hdt?url(ui.riskSource,'https://www.humandignitytrust.org/country-profile/'+r.hdt+'/'):source(rules.risks[c]);
 return note('<strong>'+ui.alert+'</strong><p>'+(risk||((r.men?ui.banMen:ui.ban)+law))+'</p><p>'+ui.risk+'</p>'+src,'warn');
}
function phoneLinks(pairs){
 return '<div class="phones">'+pairs.map(([label,num])=>`<a class="phone" href="tel:${num.replaceAll(' ','')}"><span>${pick(label)}</span><b>${icon('phone')}${num}</b></a>`).join('')+'</div>';
}
function aid(c){
 const res=local[c];
 return (res?'<h3>'+ui.support+'</h3>'+(res.calls?phoneLinks(res.calls)+small(ui.supportP):'')+refs(res.links):'')+
 section(ui.other,ui.ask)+'<div class="refs">'+(regions[c].helpline?url(ui.helplines+' • '+nameOf(c),t.urls.help+'/countries/'+c.toLowerCase()):source('help'))+source('children')+(regions[c].hdt||t.risks[c]?source('rainbow'):'')+'</div>';
}
function numbers(c){
 const r=regions[c];
 const k={FR:'frurg',CH:'ch',GB:'gburg'}[c]||(r.eu?'eu112':'');
 const src=k?source(k):r.uk?url(ui.gov,'https://www.gov.uk/foreign-travel-advice/'+r.uk+'/getting-help'):'';
 return '<h3>'+ui.here+'</h3>'+(r.numbers?phoneLinks(r.numbers):'<p>'+ui.noNumber+'</p>')+(c==='FR'?'<p>'+ui.sms+' <a class="textlink" href="sms:114">114</a>.</p>':'')+(r.limited?small(ui.limited):'')+src;
}
function rights(c){
 const r=regions[c];
 const ref=url(ui.ilga,r.ilga?'https://database.ilga.org/'+r.ilga+'-lgbti':t.urls.ilga);
 const articles=(t.laws[c]||[]).map(([head,p],i)=>`<div class="item"><h4>${head}</h4><p>${p}</p>${refs(rules.laws[c][i])}</div>`).join('');
 const items=[...(r.eu?[4]:[]),...(r.eu&&c!=='DK'?[3]:[]),...(r.af?[2]:[]),...(r.un?[1]:[]),0];
 return title(ui.myRights)+change()+caution(c)+articles+
 `<div class="paper"><h4>${ui.local}</h4><p>${ui.localP}</p>${ref}</div><h3>${ui.intl}</h3>${r.un?'<p>'+ui.party+'</p>':''}<div class="accordions">${items.map(i=>detail(t.texts[i],rules.texts[i])).join('')}</div>`+small(ui.partial)+actions(urgentBtn(),helpBtn())+openButton('about',ui.about,'textlink minor');
}
function urgent(c){
 const warning=note('<strong>'+ui.danger+'</strong><p>'+ui.dangerP+'</p>','danger');
 return title(ui.urgent)+warning+(!c?'<h3>'+ui.where+'</h3>'+choices()+small(ui.eun+' <a class="textlink" href="tel:112">112</a>. '+source('eu112')):small(ui.confirm)+change()+caution(c)+numbers(c))+
 next('guide0',ui.after,'heart')+next('cards',ui.cards,'chatIcon')+(!c?refs(['help','children']):aid(c))+small(ui.trace);
}
function view(key){
 if(key==="account")return accountView();
 if(key.startsWith('guide')){
  const i=Number(key.slice(5)),g=rules.guides[i],[head,,intro,steps]=t.guides[i];
  return '<div class="'+g.theme+'">'+'<div class="guide-head">'+illustration(g.icon)+bookmarkButton(i)+'</div>'+title(head)+'<p>'+intro+'</p>'+urgentBtn()+steps.map(x=>section(...x)).join('')+actions(rightsBtn(),helpBtn())+next('plan',ui.plan,'lock')+'<h3>'+ui.more+'</h3>'+refs(g.refs)+'</div>';
 }
 switch(key){
 case 'pick':return title(ui.changeTitle)+choices();
 case 'rights':return country?rights(country):title(ui.rights)+'<p>'+ui.countryIntro+'</p>'+choices()+small(ui.countryInfo);
 case 'urgent':return urgent(country);
 case 'help':return title(ui.help)+(country?change()+caution(country)+urgentBtn()+aid(country)+actions(rightsBtn()):'<p>'+ui.countryHelp+'</p>'+urgentBtn()+choices()+refs(['help','children','rainbow']))+next('cards',ui.cards,'chatIcon');
 case 'plan':return title(ui.plan)+'<p>'+ui.planP+'</p>'+urgentBtn()+
 `<div class="checklist">${[1,2,3,4,5,6].map(i=>`<label><input type="checkbox" autocomplete="off" data-step="${i}" ${checked.has(i)?'checked':''}>${ui['step'+i]}</label>`).join('')}</div>
 <div class="progress"><output id="progress">${checked.size} / 6</output><button class="textlink" id="reset">${ui.reset}</button></div>`+small(ui.privacyP)+next('cards',ui.cards,'chatIcon');
 case 'cards':return title(ui.cards)+'<p>'+ui.cardsP+'</p><div class="phrases">'+[1,2,3,4,5].map(i=>`<button data-phrase="${i}" aria-pressed="${i===phrase}">${ui['phrase'+i]}</button>`).join('')+
 '</div><div class="cardlanguage">'+languages(cardLang,true)+'</div><div id="message" lang="'+cardLang+'" aria-live="polite">'+DB.lang[cardLang].ui['phrase'+phrase]+'</div>';
 case 'offline':return title(ui.deviceTools)+note(ui.device,'warn')+(matchMedia('(display-mode: standalone)').matches?'<p>'+ui.installed+'</p>':section(ui.install,ui.installHow)+(pendingInstall?'<button class="btn primary" id="install">'+ui.install+'</button>':''))+
 section(ui.offline,ui.offlineP)+'<div id="offline-control" aria-live="polite"></div>'+small(ui.date);
 case 'about':return title(ui.about)+'<p>'+ui.aboutP+'</p>'+note(ui.date)+section(ui.laws,ui.aboutLaw)+refs(['ilga','hdt','sogi','treaty','africa','europe','job'])+section(ui.support,ui.aboutHelp)+refs(['gov','eu112','help','children'])+'<h3>'+ui.medical+'</h3>'+refs(['post','contracept','nhs'])+small('© Crown copyright · '+url('Open Government Licence v3.0','https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/')+'.')+openButton('privacy',ui.privacy);
 case 'privacy':return title(ui.privacy)+'<p>'+ui.privacyP+'</p>'+section(ui.account,ui.accountPrivacy)+'<p>'+ui.sessionPrivacy+'</p>'+section(ui.exit,t.faq[3][1])+section(ui.shared,ui.sharedP)+section(ui.third,ui.thirdP)+next('offline',ui.offline,'screenIcon')+next('guide6',t.guides[6][0],'lock');
 }
}
function draw(restore=false){
 const current=trail.at(-1);
 $('.panelbar').innerHTML=(trail.length>1?`<button id="back" aria-label="${ui.back}">${icon('left')}<span>${ui.back}</span></button>`:'')+languages()+leaveBtn()+`<button class="iconbtn" aria-label="${ui.close}" id="close">${icon('close')}</button>`;
 body.innerHTML=(navigator.onLine===false?note(ui.disconnected,'warn'):'')+view(current.key);
 if(!panel.open)panel.showModal();
 if($('#search')){
  const field=$('#search');field.value=current.filter||'';updateChoices(field.value);
  field.oninput=()=>{current.filter=field.value;updateChoices(field.value)};
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results button')?.click()};
 }
 if($('#offline-control'))offlineUI();
 body.scrollTop=restore?(current.scroll||0):0;
 const focusSearch=$('#search')&&innerWidth>760&&!['urgent','help'].includes(current.key);
 (focusSearch?$('#search'):$('#panelTitle')).focus({preventScroll:true});
}
function present(key,el){
 if(!panel.open){trail=[];opener=el}
 if(trail.length)trail.at(-1).scroll=body.scrollTop;
 trail.push({key});draw();
}
function leave(){
 exited=true;signOut();body.replaceChildren();document.title='◷';
 document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(el=>el.remove());
 if(panel.open)panel.close();
 trail=[];country='';phrase=1;checked.clear();opener=null;
 const clock=document.createElement('div');clock.className='clock';
 document.body.replaceChildren(clock);
 function tick(){clock.textContent=new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'});}
 tick();setInterval(tick,15000);
}
function syncMessage(){
 const msg=$('#message');msg.lang=cardLang;msg.textContent=DB.lang[cardLang].ui['phrase'+phrase];
}
document.addEventListener('input',e=>{if(e.target.id==='query')renderGuides()});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.hasAttribute('data-lang')&&locales.includes(el.value)){
  lang=el.value;if(panel.open)trail.at(-1).scroll=body.scrollTop;render();
  if(!panel.open)$('header select').focus({preventScroll:true});
 }
 if(el.dataset.step){
  const n=Number(el.dataset.step);if(el.checked)checked.add(n);else checked.delete(n);
  $('#progress').textContent=checked.size+' / 6';
 }
 if(el.id==='target-language'){cardLang=el.value;syncMessage()}
});
document.addEventListener('click',async e=>{
 if(exited)return;
 const el=e.target.closest('button,a');
 if(!e.target.closest('#menu')&&$('#mainnav').classList.contains('show'))menu(false);
 if(!el)return;
 if(el.hasAttribute('data-exit'))return leave();
 if(el.id==='menu')return menu(!$('#mainnav').classList.contains('show'));
 if(el.matches('a[href^="#"]')){
  e.preventDefault();const target=$(el.hash);target.scrollIntoView();target.focus({preventScroll:true});return;
 }
 if(el.classList.contains('guides-toggle')){
  expanded=!expanded;
  $('#guide-find').hidden=!expanded;$('#query').value='';el.innerHTML=icon('grid')+(expanded?ui.less:ui.all);
  el.setAttribute('aria-expanded',String(expanded));renderGuides();
  if(expanded)$('#query').focus();else $('#guides').scrollIntoView();
 }
 if(el.dataset.open==='account')return openAccount(el);
 if(el.dataset.open)present(el.dataset.open,el);
 if(el.dataset.select){
  country=el.dataset.select;const entry=trail.at(-1);
  if(entry.key==='pick')trail.pop();
  else{entry.scroll=body.scrollTop;entry.picker=true;trail.push({key:entry.key})}
  draw();
 }
 if(el.id==='back'){
  trail.pop();const entry=trail.at(-1);
  if(entry.picker){country='';delete entry.picker}
  draw(true);
 }
 if(el.id==='close')panel.close();
 if(el.id==='reset'){checked.clear();document.querySelectorAll('[data-step]').forEach(c=>c.checked=false);$('#progress').textContent='0 / 6'}
 if(el.dataset.phrase){
  phrase=Number(el.dataset.phrase);document.querySelectorAll('[data-phrase]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
  syncMessage();$('#message').scrollIntoView({block:'nearest'});
 }
 if(el.id==='offline-toggle')toggleOffline(el.dataset.mode);
 if(el.id==='install'&&pendingInstall){const prompt=pendingInstall;pendingInstall=null;el.hidden=true;await prompt.prompt()}
});
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)panel.close();
});
panel.addEventListener('close',()=>{
 if(exited||panel.open)return;
 resetAccountView();body.replaceChildren();trail=[];
 (opener?.offsetWidth?opener:$('#menu').offsetWidth?$('#menu'):$('header select')).focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{if(!exited&&e.key==='Escape'){e.preventDefault();leave()}},true);
window.addEventListener('scroll',activeNav,{passive:true});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;if(!exited&&$('#offline-control'))draw(true)});
window.addEventListener('appinstalled',()=>{pendingInstall=null;if(!exited)$('#install')?.remove()});
const ourWorker='/sw.js';
const ours=r=>[r.active,r.waiting,r.installing].some(w=>w&&new URL(w.scriptURL).pathname===ourWorker);
async function offlineUI(status=''){
 const el=$('#offline-control');if(!el)return;
 try{
  if(busy){el.textContent=ui.wait;return}
  const reg=await navigator.serviceWorker.getRegistration('./');
  if(reg&&!ours(reg))throw Error();
  const exists=reg||(await caches.keys()).some(k=>k.startsWith('prisme-'));
  el.innerHTML=(status?small(status):exists?small(ui.ready):'')+`<button class="btn primary" data-mode="${exists?'off':'on'}" id="offline-toggle">${exists?ui.remove:ui.save}</button>`;
 }catch{el.textContent=ui.unavailable}
}
async function toggleOffline(mode){
 if(busy)return;busy=true;offlineUI();let msg;
 try{
  if(mode==='off'){
   const reg=await navigator.serviceWorker.getRegistration('./');
   if(reg&&ours(reg))await reg.unregister();
   for(const key of await caches.keys())if(key.startsWith('prisme-'))await caches.delete(key);
   msg=ui.removed;
  }else{
   const reg=await navigator.serviceWorker.register(ourWorker,{scope:'./',updateViaCache:'none'});
   const sw=reg.installing||reg.waiting||reg.active;
   await new Promise((resolve,reject)=>{
    if(!sw)return reject();
    const timer=setTimeout(reject,30000);
    function check(){
     if(sw.state==='activated'||sw.state==='redundant'){
      clearTimeout(timer);sw.removeEventListener('statechange',check);
      if(sw.state==='activated')resolve();else reject();
     }
    }
    sw.addEventListener('statechange',check);check();
   });
   msg=ui.ready;
  }
 }catch{msg=ui.failed}
 finally{busy=false;if(!exited)offlineUI(msg)}
}
icons.chatIcon='<path d="M5 18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H10l-5 4v-4ZM7 8h10M7 13h6"/>';
icons.screenIcon='<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18h2"/>';
render();
startAccount();
