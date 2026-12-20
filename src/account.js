"use strict";
// The server only releases the directory after verifying membership. No country, query, page history or plan in these requests.
const accountSite='https://prisme-droits.vercel.app';
const accountKey='prisme.tab';
let profile=null, tabKey='', recovery='', authMode='login', authNotice='';
let authEpoch=0, expiryTimer, authPending=false, adminArea=false, restoring=false;
const onAccount=()=>!DB||(panel.open&&trail.at(-1)?.key==='account');
function accountButton(inMenu=false){
 const text=profile?ui.account:ui.login;
 return `<button data-open="account" aria-label="${text}" class="account-btn${inMenu?' in-menu':''}${profile?' connected':''}">${icon('user')}<span>${text}</span></button>`;
}
function updateAccountButtons(){
 if(exited)return;
 document.querySelectorAll('.account-btn').forEach(el=>{
  const text=profile?ui.account:ui.login;
  el.setAttribute('aria-label',text);el.querySelector('span').textContent=text;el.classList.toggle('connected',!!profile);
 });
}
function bookmarkButton(i){
 if(!profile)return '';
 const saved=profile.saved.includes(i);
 return `<div class="save-area"><button class="favorite" data-save="${i}" aria-pressed="${saved}">${icon('bookmark')}${saved?ui.unsaveGuide:ui.saveGuide}</button><span role="alert" id="save-error"></span></div>`;
}
function resetAccountView(){authMode=profile?(profile.rotate?'change':profile.active?'profile':'activate'):'login';authNotice='';recovery=''}
function openAccount(el){
 if(location.origin!==accountSite&&!['localhost','127.0.0.1'].includes(location.hostname)){
  location.assign(accountSite+'/#account-'+lang);return;
 }
 resetAccountView();
 present('account',el);
}
function modeBtn(mode,label,cls='textlink'){
 return `<button type="button" class="${cls}" data-mode-auth="${mode}">${label}</button>`;
}
function passwordInput(id,label,auto,hint=''){
 return `<label for="${id}">${label}</label>
 <div class="secret-input">
 <input required id="${id}" name="${id}" type="password" minlength="15" maxlength="128" autocomplete="${auto}" spellcheck="false" autocapitalize="none" ${hint?'aria-describedby="pass-hint"':''}>
 <button type="button" data-reveal="${id}" aria-label="${ui.showPass}">${icon('eye')}</button>
 </div>${hint?'<p class="meta" id="pass-hint">'+hint+'</p>':''}`;
}
function accountView(){
 const mode=authMode;
 const heading={activate:ui.gateActivate,login:adminArea?ui.gateAdmin:ui.login,register:ui.register,recover:ui.recover,change:profile?.rotate?ui.gateRotate:ui.changePass,delete:ui.deleteAccount,profile:ui.account,code:ui.codeTitle}[mode];
 const intro={activate:ui.gateInactive,login:adminArea?ui.gateAdminP:ui.loginP,register:ui.registerP,recover:ui.recoverP,delete:ui.deleteP,change:profile?.rotate?ui.gateRotate:ui.changeP}[mode];
 let html=`<div class="auth"><div class="section-icon">${icon(mode==='profile'||mode==='register'?'user':'lock')}</div>${title(heading)}`;
 if(authNotice)html+=`<div class="note" role="status">${ui[authNotice]}</div>`;
 // profile and code are validated against strict ASCII allowlists before rendering.
 if(mode==='code'){
  return html+`<p>${ui.codeP}</p><div class="note"><b>${profile.name}</b><code id="recovery-key">${recovery}</code></div>`+
   modeBtn(profile.active?'profile':'activate',ui.codeDone,'btn primary')+'</div>';
 }
 if(mode==='activate'){
  return html+'<p>'+intro+'</p><form id="account-form" method="post" data-action="activate">'+invitationField()+
    '<div role="alert" id="auth-error"></div><button type="submit" class="btn primary">'+heading+'</button></form>'+
    '<div class="login-links"><button id="signout" class="textlink">'+ui.logout+'</button>'+modeBtn('delete',ui.deleteAccount,'textlink remove-account')+'</div></div>';
 }
 if(mode==='profile'){
  return html+`<div class="who"><strong>${profile.name}</strong><button class="textlink" id="signout">${icon('leave')}${ui.logout}</button></div>`+
   small(ui.sessionP)+(profile.admin?adminTools():'')+`<h3>${ui.savedGuides}</h3>`+
   (profile.saved.length?profile.saved.map(i=>next('guide'+i,t.guides[i][0],'bookmark')).join(''):'<p>'+ui.noSaved+'</p>')+
   `<a class="textlink" id="browse-guides" href="#guides">${ui.browseGuides}</a>
   <div class="account-settings">${modeBtn('change',ui.changePass)}${profile.admin?'':modeBtn('delete',ui.deleteAccount,'textlink remove-account')}</div>`+
   small(ui.accountPrivacy)+'</div>';
 }
 const create=mode==='register', recover=mode==='recover', change=mode==='change', remove=mode==='delete';
 const newPass=create||recover||change;
 html+=`<p>${intro}</p><form id="account-form" method="post" data-action="${mode}">`;
 if(!profile){
  html+=`<label for="username">${ui.username}</label>
   <input required type="text" id="username" name="username" autocomplete="username" spellcheck="false" autocapitalize="none" minlength="3" maxlength="30" aria-describedby="name-hint">
   <p id="name-hint" class="meta" ${create?'':'hidden'}>${ui.nameHint}</p>`;
 }else html+=`<input type="hidden" autocomplete="username" name="username" value="${profile.name}">`;
 if(adminArea&&!profile)html=html.replace('id="username"', 'id="username" value="admin" readonly');
 if(create)html+=invitationField();
 if(recover)html+=`<label for="recovery">${ui.codeTitle}</label><input type="password" required id="recovery" name="recovery" maxlength="43" autocomplete="off" spellcheck="false">`;
 if(change)html+=passwordInput('current',ui.oldPass,'current-password');
 html+=passwordInput('password',recover||change?ui.newPass:ui.password,newPass?'new-password':'current-password',newPass?ui.passHint:'');
 if(newPass)html+=passwordInput('confirm',ui.retype,'new-password');
 if(!navigator.onLine)html+=note(ui.authOffline,'warn');
 html+=`<div role="alert" id="auth-error"></div>
  <button class="btn ${remove?'danger':'primary'}" type="submit" ${authPending?'disabled':''}>${mode==='login'?ui.signIn:heading}</button></form>`;
 if(mode==='login')html+=`<div class="login-links">${adminArea?'':modeBtn('register',ui.gateJoin)}${modeBtn('recover',ui.forgot)}</div>`;
 else if(profile?.rotate)html+='<button class="textlink alternate" id="signout">'+ui.logout+'</button>';
 else html+=modeBtn(profile?(profile.active?'profile':'activate'):'login',profile?ui.cancel:ui.signIn,'textlink alternate');
 if(create)html+=small(ui.accountPrivacy);
 if(!profile)html+=`<div class="auth-help">${icon('lock')}<div>${small(ui.sessionP)}<details><summary>${ui.privacy}</summary><p>${ui.accountPrivacy}</p><p>${ui.sessionPrivacy}</p></details></div></div>`;
 return html+'</div>';
}

async function accountRequest(action,fields={},key=tabKey,keepalive=false){
 const response=await fetch('/api/account',{
  method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',keepalive,
  referrerPolicy:'same-origin',referrer:location.origin+'/',signal:AbortSignal.timeout(20000),
  headers:{'Content-Type':'application/json','X-Prisme':'1',...(key?{'X-Prisme-Tab':key}:{})},
  body:JSON.stringify({action,...fields})
 });
 const result=await response.json();
 if(!response.ok)throw new Error(result.error);
 return result;
}
function authError(err){
 const labels={notFound:'gateMissing',badInvite:'gateBadInvite',different:'gateDifferent',badName:'nameHint',badPassword:'passHint',denied:'authDenied',expired:'authExpired',taken:'authTaken',slow:'authSlow',conflict:'authConflict'};
 return navigator.onLine?(Object.hasOwn(labels,err.message)?labels[err.message]:'authError'):'authOffline';
}
function clearProfile(){
 ++authEpoch;clearTimeout(expiryTimer);profile=null;tabKey='';authPending=false;
 try{sessionStorage.removeItem(accountKey)}catch{}
 resetAccountView();restoring=false;
 setDirectory(null);country='';checked.clear();expanded=false;trail=[];phrase=1;opener=null;ordered=[];
 if(panel.open)panel.close();
 body.replaceChildren();
}
function expireAccount(){
 clearProfile();authNotice='authExpired';
 if(exited)return;
 draw();
}
function signOut(){
 const previous=tabKey;clearProfile();
 if(previous)accountRequest('logout',{},previous,true).catch(()=>{});
}
function applyProfile(data){
 const source=data.content||DB;
 if(!/^[a-zA-Z0-9._-]{3,30}$/.test(data.name)||!Array.isArray(data.saved)||
   data.saved.some(i=>!Number.isInteger(i)||!source?.lang[lang].guides[i])||
   !Number.isFinite(data.expires)||(data.recovery&&!/^[\w-]{43}$/.test(data.recovery)))throw Error();
 if(data.tab){
  if(!/^[\w-]{43}$/.test(data.tab))throw Error();
  tabKey=data.tab;
  try{sessionStorage.setItem(accountKey,tabKey)}catch{}
 }
 if(data.active&&!source)throw Error();
 if(data.content&&data.active)setDirectory(data.content);
 profile={name:data.name,saved:data.saved,expires:data.expires,active:data.active,admin:data.admin,rotate:data.rotate};
 adminArea=!!profile.admin;
 clearTimeout(expiryTimer);
 expiryTimer=setTimeout(expireAccount,Math.max(0,Math.min(1800000,profile.expires-Date.now())));
 updateAccountButtons();
}
function enter(data){
 const wasLocked=!DB;
 applyProfile(data);restoring=false;resetAccountView();
 if(data.recovery){recovery=data.recovery;authMode='code'}
 if(wasLocked){
  render();
  if(DB&&(recovery||profile.admin))present('account',$('.rightbar .account-btn'));
 }else if(onAccount())draw();
}
function startAccount(){
 const target=location.hash.match(/^#(account|admin)(?:-(fr|en|es))?$/);
 if(target){
  history.replaceState(null,'',location.pathname);
  if(target[2])lang=target[2];
  adminArea=target[1]==='admin';
 }
 try{tabKey=sessionStorage.getItem(accountKey)||''}catch{}
 restoring=!!tabKey;render();
 if(!tabKey)return;
 const epoch=authEpoch;
 accountRequest('profile').then(data=>{
  if(epoch===authEpoch&&!exited)enter(data);
 }).catch(()=>{if(epoch===authEpoch)expireAccount()});
}

document.addEventListener('submit',async event=>{
 if(event.target.id!=='account-form')return;
 event.preventDefault();
 if(authPending||exited)return;
 const form=event.target,mode=form.dataset.action;
 const err=$('#auth-error'),button=form.querySelector('[type=submit]');
 const field=id=>form.elements.namedItem(id)?.value;
 const name=field('username')?.trim()||profile?.name,pass=field('password');
 if(!/^[a-zA-Z0-9._-]{3,30}$/.test(name)){err.textContent=ui.nameHint;return}
 if(field('confirm')!==undefined&&field('confirm')!==pass){err.textContent=ui.passMismatch;return}
 const data=mode==='change'?{password:field('current'),newPassword:pass}:mode==='delete'?{password:pass}:{name,password:pass};
 if(mode==='recover')data.code=field('recovery').trim();
 if(mode==='activate'||mode==='register')data.invitation=field('invitation').trim();
 if(adminArea)data.area='admin';
 const label=button.textContent;
 const epoch=++authEpoch;
 authPending=true;button.disabled=true;button.textContent=ui.authWait;err.textContent='';
 try{
  const response=await accountRequest(mode,data);
  if(exited||epoch!==authEpoch)return;
  if(mode==='delete'){
   clearProfile();authNotice='deleted';draw();
  }else enter(response);
 }catch(error){
  if(epoch!==authEpoch||exited)return;
  if(error.message==='expired')expireAccount();
  else if(onAccount()&&$('#auth-error'))$('#auth-error').textContent=ui[authError(error)];
 }finally{
  if(epoch===authEpoch){
   authPending=false;button.textContent=label;
   const submit=$('#account-form [type=submit]');if(submit)submit.disabled=false;
  }
 }
});
document.addEventListener('click',async event=>{
 if(exited)return;
 const el=event.target.closest('button,a');if(!el)return;
 if(el.dataset.area&&!authPending){adminArea=el.dataset.area==='admin';resetAccountView();draw();return}
 if(el.id==='issue'){adminAction('issue',el);return}
 if(el.id==='browse-guides'){panel.close();return}
 if(el.id==='signout'){signOut();authNotice='loggedOut';draw();return}
 if(el.dataset.reveal){
  const input=document.getElementById(el.dataset.reveal);
  const show=input.type==='password';
  input.type=show?'text':'password';el.innerHTML=icon(show?'eyeOff':'eye');
  el.setAttribute('aria-label',show?ui.hidePass:ui.showPass);return;
 }
 if(el.dataset.modeAuth&&!authPending){resetAccountView();authMode=el.dataset.modeAuth;draw();return}
 if(el.hasAttribute('data-save')&&profile){
  const guide=Number(el.dataset.save),epoch=authEpoch;
  el.disabled=true;
  try{
   const response=await accountRequest('bookmark',{guide,save:!profile.saved.includes(guide)});
   if(exited||epoch!==authEpoch)return;
   applyProfile(response);
   if(el.isConnected){el.parentElement.outerHTML=bookmarkButton(guide);$('.favorite').focus({preventScroll:true})}
   else if(onAccount())draw(true);
  }catch(error){
   if(exited||epoch!==authEpoch)return;
   if(error.message==='expired')expireAccount();
   else if(el.isConnected){el.disabled=false;$('#save-error').textContent=ui[authError(error)]}
  }
 }
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!exited)location.reload()});
document.addEventListener('visibilitychange',()=>{
 if(!exited&&profile&&!document.hidden&&profile.expires<=Date.now())expireAccount();
});

function invitationField(){
 return `<label for="invitation">${ui.gateInvite}</label><input name="invitation" id="invitation" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" required maxlength="43">`;
}
function renderGate(){
 t=GATE[lang];ui=t.ui;
 document.title='Prisme — '+ui.login;document.documentElement.lang=lang;
 const remote=location.origin!==accountSite&&!['127.0.0.1','localhost'].includes(location.hostname);
 const tabs=profile?'':`<div class="access-tabs" role="group" aria-label="${ui.login}">
  <button type="button" data-area="member" aria-pressed="${!adminArea}">${icon('user')}${ui.gateMember}</button>
  <button type="button" data-area="admin" aria-pressed="${adminArea}">${icon('lock')}${ui.gateAdmin}</button>
 </div>`;
 const form=remote?`<h2>${ui.gateWelcome}</h2><p>${ui.gateRestricted}</p>
   <a href="${accountSite}/#${adminArea?'admin':'account'}-${lang}" class="btn primary" rel="noreferrer">${ui.gateContinue}${icon('right')}</a>`:accountView();
 $('#root').innerHTML=`<header><div class="wrap bar"><div class="brand"><img alt="" src="assets/prisme.svg">Prisme</div>
 <div class="rightbar">${languages()}${leaveBtn(true)}</div></div></header>
 <main class="gate" id="top">
 <div class="gate-inner">
 <div class="gate-intro"><span>${icon('lock')}${ui.gateRestricted}</span>
 <h1>${ui.gateWelcome}</h1><img src="assets/ensemble.webp" alt="" width="1536" height="1024"></div>
 <div class="gate-panel panelbody">${restoring?'<p role="status">'+ui.authWait+'</p>':tabs+form}</div>
 </div>
 <p class="gate-danger">${ui.gateDanger}</p></main>`;
 if(!restoring)window.scrollTo(0,0);
}
function adminTools(){
 return `<section class="admin-tools"><h3>${ui.gateManage}</h3>${small(ui.gateManageP)}
  <button class="btn primary" id="issue">${ui.gateIssue}</button>
  <div id="issued" role="status"></div>
  <details><summary>${ui.gateSuspend}</summary>${small(ui.gateSuspendP)}
   <form method="post" id="suspend-form">
    <label for="member">${ui.username}</label>
    <input required id="member" name="member" autocomplete="off" autocapitalize="none" spellcheck="false" type="text" minlength="3" maxlength="30">
    <button type="submit" class="btn danger">${ui.gateConfirm}</button>
    <div role="status" id="suspended"></div>
   </form>
  </details>
 </section>`;
}
async function adminAction(action,button){
 if(!profile?.admin||button.disabled)return;
 const epoch=authEpoch;
 const isIssue=action==='issue',result=$(isIssue?'#issued':'#suspended');
 button.disabled=true;result.textContent=ui.authWait;
 try{
  const response=await accountRequest(action,isIssue?{}:{name:$('#member').value.trim()});
  if(epoch!==authEpoch||exited||!result.isConnected)return;
  if(isIssue){
   if(!/^[\w-]{43}$/.test(response.invitation))throw Error();
   result.innerHTML=note(ui.gateIssued+'<code id="invitation-key"></code>');
   $('#invitation-key').textContent=response.invitation;
  }else{result.textContent=ui.gateSuspended;$('#member').value=''}
 }catch(error){
  if(epoch!==authEpoch||exited)return;
  if(error.message==='expired')expireAccount();
  else result.textContent=ui[authError(error)];
 }finally{button.disabled=false}
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='suspend-form')return;
 e.preventDefault();adminAction('suspend',e.target.querySelector('button'));
});
