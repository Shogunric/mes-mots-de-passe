/* Mes mots de passe — coffre local chiffré. Les données ne quittent jamais l'appareil. */
'use strict';
{
const APPV='1.3.1';
/* ================= outils ================= */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const fE=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
const fE0=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const fCmp=new Intl.NumberFormat('fr-FR',{notation:'compact',maximumFractionDigits:1});
const r2=n=>Math.round((+n||0)*100)/100;
const eur=n=>fE.format(r2(n));
const eur0=n=>fE0.format(Math.round(+n||0));
const sgn=n=>(n>0.004?'+':n<-0.004?'−':'')+eur(Math.abs(n));
const sgn0=n=>(n>0.5?'+':n<-0.5?'−':'')+eur0(Math.abs(n));
const fin=n=>String(r2(n)).replace('.',',');
const cls=n=>n>0.004?'pos':n<-0.004?'neg':'';
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dstr(d)};
const ym=d=>String(d).slice(0,7);
const okd=x=>/^\d{4}-\d{2}-\d{2}$/.test(x);
const okm=x=>/^\d{4}-\d{2}$/.test(x);
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const mLabel=m=>MOIS[+m.slice(5,7)-1]+' '+m.slice(0,4);
const addM=(m,k)=>{let y=+m.slice(0,4),mo=+m.slice(5,7)-1+k;y+=Math.floor(mo/12);mo=((mo%12)+12)%12;return y+'-'+pad(mo+1)};
const lastDay=m=>m+'-'+pad(new Date(+m.slice(0,4),+m.slice(5,7),0).getDate());
const frD=d=>d?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'';
const frDs=d=>d?d.slice(8,10)+'/'+d.slice(5,7):'';
const fmtAt=s=>{const d=new Date(s);return isNaN(d)?'':pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' à '+pad(d.getHours())+'h'+pad(d.getMinutes())};
const uid=()=>{const b=crypto.getRandomValues(new Uint8Array(6));return Array.from(b,x=>x.toString(36).padStart(2,'0')).join('').slice(0,9)+Date.now().toString(36).slice(-4)};
const lsGet=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const nl=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
const ICON_E='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const ICON_D='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const ICON_R='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style="vertical-align:-2px"><path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.5-2.5A5.5 5.5 0 0 0 6.5 12M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2.5 2.5A5.5 5.5 0 0 0 17.5 12" fill="currentColor"/></svg>';
const LOGO='<img src="icons/icon-192.png" width="40" height="40" alt="">';
const ICON_MOON='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const ICON_SUN='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>';
const hashN=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);

function parseAmount(s){
  if(s==null)return NaN;s=String(s).trim();if(!s)return NaN;let neg=false;
  if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1)}
  s=s.replace(/EUR/gi,'').replace(/[\s  €$]/g,'').replace(/[−–]/g,'-');
  if(s.endsWith('-')){neg=!neg;s=s.slice(0,-1)}
  if(s.startsWith('+'))s=s.slice(1);
  if(s.startsWith('-')){neg=!neg;s=s.slice(1)}
  const lc=s.lastIndexOf(','),ld=s.lastIndexOf('.');
  if(lc>-1&&ld>-1){s=lc>ld?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'')}
  else if(lc>-1){s=(s.match(/,/g).length>1)?s.replace(/,/g,''):s.replace(',','.')}
  else if(ld>-1&&s.match(/\./g).length>1){s=s.replace(/\./g,'')}
  if(!/^\d*\.?\d+$/.test(s))return NaN;const n=parseFloat(s);return neg?-n:n;
}
const okD=(y,mo,d)=>mo>=1&&mo<=12&&d>=1&&d<=31&&y>1970&&y<2100?y+'-'+pad(mo)+'-'+pad(d):null;
function parseDate(s){
  s=String(s||'').trim();let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return okD(+m[1],+m[2],+m[3]);
  m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);if(m){let y=+m[3];if(y<100)y+=2000;return okD(y,+m[2],+m[1])}return null;
}
function parseCSV(t,sep){
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f.trim()===''){q=true;f=''}
    else if(c===sep){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
    else f+=c}
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.some(c=>c.trim()!=='')).map(r=>r.map(c=>c.trim()));
}
function detectSep(t){const L=t.split(/\r?\n/).slice(0,40);let best=';',bn=-1;for(const s of [';','\t',',','|']){const n=L.filter(l=>l.includes(s)).length;if(n>bn){bn=n;best=s}}return best}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/octet-stream'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}

/* ================= chiffrement ================= */
const te=new TextEncoder(),td=new TextDecoder();
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
function u8b64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function b64u8(s){const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const PW_ITER=600000,RC_ITER=100000;
const aadFor=user=>te.encode('mes-mots-de-passe:v1:'+user);
async function kdf(secret,salt,iter){const base=await crypto.subtle.importKey('raw',te.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function aesEnc(key,bytes,aad){const iv=rand(12);const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,bytes));return{iv:u8b64(iv),ct:u8b64(ct)}}
async function aesDec(key,o,aad){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64u8(o.iv),additionalData:aad},key,b64u8(o.ct)))}
const importDek=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
async function wrapDek(secret,iter,dekRaw,aad){const salt=rand(16);const k=await kdf(secret,salt,iter);return{salt:u8b64(salt),iter,...(await aesEnc(k,dekRaw,aad))}}
async function unwrapDek(secret,w,aad){const k=await kdf(secret,b64u8(w.salt),w.iter);return aesDec(k,w,aad)}
const normUser=u=>String(u||'').trim().toLowerCase();
const normRc=s=>String(s||'').toUpperCase().replace(/[^A-Z2-7]/g,'');

/* ----- code horaire (TOTP, RFC 6238, période 3600 s) ----- */
const PERIOD=3600,B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(u8){let bits=0,val=0,out='';for(const b of u8){val=(val<<8)|b;bits+=8;while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5}val&=(1<<bits)-1}if(bits>0)out+=B32[(val<<(5-bits))&31];return out}
function b32dec(s){s=normRc(s);let bits=0,val=0;const out=[];for(const c of s){val=(val<<5)|B32.indexOf(c);bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}val&=(1<<bits)-1}return new Uint8Array(out)}
async function hotp(secret,counter){const key=await crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-1'},false,['sign']);const buf=new ArrayBuffer(8),dv=new DataView(buf);dv.setUint32(0,Math.floor(counter/2**32));dv.setUint32(4,counter>>>0);const h=new Uint8Array(await crypto.subtle.sign('HMAC',key,buf));const o=h[19]&15;const bin=((h[o]&127)<<24)|(h[o+1]<<16)|(h[o+2]<<8)|h[o+3];return String(bin%1e6).padStart(6,'0')}
async function totpOk(secret,code,per){per=per||PERIOD;code=String(code||'').replace(/\D/g,'');if(code.length!==6)return false;const step=Math.floor(Date.now()/1000/per);for(const d of [0,-1,1])if(await hotp(secret,step+d)===code)return true;return false}
const minsLeft=()=>Math.ceil((PERIOD-(Math.floor(Date.now()/1000)%PERIOD))/60);
const leftTxt=per=>(per||PERIOD)>=120?'Le code actuel change dans '+minsLeft()+' min.':'Le code change toutes les 30 secondes : tapez-le avant qu’il change.';
const appName=per=>(per||PERIOD)>=120?'Aegis':'Microsoft Authenticator';
const AUTH={3600:{t:'Aegis : code toutes les heures',d:'à installer, gratuit (Google Play Store)'},30:{t:'Microsoft Authenticator : code toutes les 30 s',d:'l’appli que vous avez déjà (marche aussi avec Google Authenticator)'}};
const perSeg=(name,per)=>'<div class="seg" role="radiogroup" aria-label="Appli de code">'+[3600,30].map(v=>'<label><input type="radio" name="'+name+'" value="'+v+'"'+(v===per?' checked':'')+'><span class="col">'+AUTH[v].t+'<small>'+AUTH[v].d+'</small></span></label>').join('')+'</div>';
const authSteps=per=>per>=120?'<li>Installez <b>Aegis Authenticator</b> (gratuit, Google Play Store).</li><li>Dans Aegis, touchez <b>+</b> puis <b>Scanner un code QR</b>, et visez le carré ci-dessous.</li><li>Tapez ici le code à 6 chiffres qu’Aegis affiche.</li>':'<li>Ouvrez <b>Microsoft Authenticator</b>.</li><li>Touchez <b>+</b> (Ajouter un compte), puis <b>Autre compte (Google, Facebook, etc.)</b>, et visez le carré ci-dessous.</li><li>Tapez ici le code à 6 chiffres affiché sous « Mes mots de passe ».</li>';
function otpUri(secretB32,user,per){per=per||PERIOD;const lab=encodeURIComponent('Mes mots de passe:'+user);return 'otpauth://totp/'+lab+'?secret='+secretB32+'&issuer='+encodeURIComponent('Mes mots de passe')+'&algorithm=SHA1&digits=6&period='+per}
function qrSvg(text,ecc){try{const q=qrcode(0,ecc||'M');q.addData(text);q.make();return q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){return '<p class="err">QR code indisponible : utilisez la clé ci-dessous.</p>'}}
function fmtRc(s){return s.match(/.{1,4}/g).join('-')}
function pwScore(p,user){let s=0;if(p.length>=10)s++;if(p.length>=14)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;const low=p.toLowerCase();if(['motdepasse','password','azerty','qwerty','123456','soleil','bonjour'].some(w=>low.includes(w))||(user&&low.includes(user)))s=Math.min(s,1);if(/^(.)\1+$/.test(p))s=0;return Math.min(4,s)}
const PW_TXT=['Trop faible','Faible','Moyen','Bon','Excellent'];

/* ----- stockage local (IndexedDB, repli localStorage) ----- */
const Store={db:null,
  async open(){if(this.db)return this.db;this.db=await new Promise((res,rej)=>{const r=indexedDB.open('mes-mots-de-passe',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return this.db},
  async get(k){try{const db=await this.open();return await new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}catch(e){try{const v=localStorage.getItem('mp-'+k);return v?JSON.parse(v):undefined}catch(x){return undefined}}},
  async set(k,v){try{const db=await this.open();await new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}catch(e){localStorage.setItem('mp-'+k,JSON.stringify(v))}},
  async del(k){try{const db=await this.open();await new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}catch(e){}try{localStorage.removeItem('mp-'+k)}catch(e){}}
};
const guard={get(){try{return JSON.parse(localStorage.getItem('mp-guard')||'{}')}catch(e){return{}}},set(g){try{localStorage.setItem('mp-guard',JSON.stringify(g))}catch(e){}},
  fail(){const g=this.get();g.f=(g.f||0)+1;if(g.f>=5)g.u=Date.now()+Math.min(15*60e3,30e3*2**(g.f-5));this.set(g)},ok(){this.set({})},wait(){const g=this.get();return g.u&&g.u>Date.now()?Math.ceil((g.u-Date.now())/1000):0}};

/* ================= coffre chiffré ================= */
async function saveVault(){if(!V)return;V.saved=new Date().toISOString();await Store.set('vault',V)}
async function encData(){return aesEnc(dataKey,te.encode(JSON.stringify(S)),aadFor(V.user))}
function save(){if(!S||!dataKey)return;setStore('Enregistrement…');clearTimeout(pendingSave);pendingSave=setTimeout(()=>{pendingSave=null;flush()},400)}
function flush(){saving=saving.then(async()=>{if(!S||!dataKey)return;try{const ch=stamp();V.data=await encData();await saveVault();saveErr=false;setStore('Chiffré et enregistré sur cet appareil');if(ch)markDirty()}catch(e){saveErr=true;setStore('Échec de l’enregistrement',true)}});return saving}
function inSave(fn){const p=saving.then(fn);saving=p.catch(()=>{});return p}
function setStore(t,warn){document.querySelectorAll('.store').forEach(e=>{e.textContent=t;e.classList.toggle('warn',!!warn)})}
async function createVault(user,pw,secretU8,rcCode,data,per){
  const aad=aadFor(user),dek=rand(32);
  const v={app:'mes-mots-de-passe',v:1,user,kdf:'PBKDF2-SHA256',pw:await wrapDek(pw,PW_ITER,dek,aad),rc:await wrapDek(normRc(rcCode),RC_ITER,dek,aad)};
  const key=await importDek(dek);dek.fill(0);
  v.mfa=await aesEnc(key,secretU8,aad);
  v.data=await aesEnc(key,te.encode(JSON.stringify(data)),aad);
  v.per=per||PERIOD;v.saved=new Date().toISOString();
  return{v,key};
}
function validVault(v){return v&&v.app==='mes-mots-de-passe'&&v.v===1&&v.user&&v.pw&&v.pw.salt&&v.rc&&v.mfa&&v.data}

/* ================= synchronisation entre appareils (GitHub) =================
   Chaque appareil garde son coffre chiffré. Avec la synchro, une COPIE CHIFFRÉE du coffre est rangée dans un
   dépôt GitHub privé de l'utilisateur. Chaque enregistrement (opération, compte…) porte sa date de modification (u) ;
   les suppressions laissent une trace (gone). La fusion garde la version la plus récente de chaque enregistrement. */
const COLS=['items','folders'],SYNC_FILE='mes-mots-de-passe.json',SYNC_LS='mp-sync';
const rid=(c,r)=>r.id,uOf=(c,r)=>r.u||(c==='items'?Date.parse(r.updated)||0:0);
let SNAP=null,PAIR=null,PAIRCFG=null,OTHER=null,PAIRLINK='';
const syncSt={busy:false,again:false,timer:null,gen:0,kind:'',text:''};
function snapOf(st){const m=new Map();COLS.forEach(c=>st[c].forEach(r=>{const {u,...x}=r;m.set(c+':'+rid(c,r),JSON.stringify(x))}));const {u,sync,lastExport,...pr}=st.prefs||{};m.set('prefs',JSON.stringify(pr));return m}
function stamp(){
  if(!S)return false;const now=Date.now(),cur=snapOf(S);let ch=false;if(!S.gone)S.gone={};
  if(SNAP){const idx={};COLS.forEach(c=>{idx[c]=new Map(S[c].map(r=>[c+':'+rid(c,r),r]))});
    cur.forEach((j,k)=>{if(SNAP.get(k)===j)return;ch=true;if(k==='prefs'){S.prefs.u=now;return}const r=idx[k.slice(0,k.indexOf(':'))].get(k);if(r)r.u=now;delete S.gone[k]});
    SNAP.forEach((j,k)=>{if(k!=='prefs'&&!cur.has(k)){S.gone[k]=now;ch=true}})}
  SNAP=cur;return ch;
}
function mergeData(L,R){
  const gone={...(R.gone||{})};Object.entries(L.gone||{}).forEach(([k,t])=>{if(!(gone[k]>=t))gone[k]=t});
  [...(L.deleted||[]),...(R.deleted||[])].forEach(d=>{const t=Date.parse(d.at)||0,k='items:'+d.id;if(t&&!(gone[k]>=t))gone[k]=t});
  const lim=Date.now()-400*864e5;Object.keys(gone).forEach(k=>{if(gone[k]<lim)delete gone[k]});
  const out={v:1,gone};
  COLS.forEach(c=>{const m=new Map();L[c].forEach(r=>m.set(c+':'+r.id,r));R[c].forEach(r=>{const k=c+':'+r.id,ex=m.get(k),a=uOf(c,r),b=ex?uOf(c,ex):0;if(!ex||a>b||(a===b&&JSON.stringify(r)>JSON.stringify(ex)))m.set(k,r)});
    out[c]=[...m].filter(([k,r])=>{const g=gone[k];return !g||uOf(c,r)>g}).map(([,r])=>clone(r))});
  const tomb={};[...(L.deleted||[]),...(R.deleted||[])].forEach(d=>{if(!tomb[d.id]||d.at>tomb[d.id])tomb[d.id]=d.at});out.deleted=Object.entries(tomb).map(([id,at])=>({id,at}));
  const pj=x=>{const {sync,lastExport,...r}=x||{};return JSON.stringify(r)},pu=x=>(x&&x.u)||0;
  out.prefs={...((pu(R.prefs)>pu(L.prefs)||(pu(R.prefs)===pu(L.prefs)&&pj(R.prefs)>pj(L.prefs)))?R.prefs:L.prefs)};const sy=L.prefs.sync||R.prefs.sync;if(sy)out.prefs.sync=sy;else delete out.prefs.sync;out.prefs.lastExport=L.prefs.lastExport||'';
  return out;
}
function canon(st){const o={};COLS.forEach(c=>{o[c]=st[c].map(r=>JSON.stringify(r)).sort()});o.gone=Object.keys(st.gone||{}).sort().map(k=>k+'='+st.gone[k]);o.deleted=(st.deleted||[]).map(d=>d.id+'='+d.at).sort();const {sync,lastExport,...pr}=st.prefs||{};o.prefs=JSON.stringify(pr);return JSON.stringify(o)}
function syncLocal(){try{return JSON.parse(localStorage.getItem(SYNC_LS)||'{}')||{}}catch(e){return{}}}
function syncLocalSet(o){try{localStorage.setItem(SYNC_LS,JSON.stringify({...syncLocal(),...o}))}catch(e){}}
const syncCfg=()=>S&&S.prefs&&S.prefs.sync&&S.prefs.sync.token?S.prefs.sync:null;
const hm=d=>pad(d.getHours())+'h'+pad(d.getMinutes());
const devName=()=>window.matchMedia&&matchMedia('(pointer:coarse)').matches?'téléphone':'ordinateur';
const ghOwnerGuess=()=>/\.github\.io$/.test(location.hostname)?location.hostname.replace(/\.github\.io$/,''):'';
function syncErr(code,st){const e=new Error(code);e.code=code;e.st=st;return e}
function syncMsg(e){const c=e&&e.code||'net';return({net:'Pas de connexion à GitHub pour l’instant : la synchro reprendra toute seule.',auth:'Clé GitHub refusée ou expirée. Réglages → Synchronisation → « Changer la clé ».',perm:'La clé n’a pas le droit d’écrire dans ce dépôt : sur GitHub, donnez-lui l’accès « Contents : Read and write ».',norepo:'Dépôt introuvable : vérifiez votre nom GitHub, le nom du dépôt, et que la clé a bien accès à ce dépôt.',rate:'GitHub limite les demandes : nouvel essai dans quelques minutes.',format:'Le fichier sur GitHub n’est pas un coffre « Mes mots de passe ».',other:'Le coffre sur GitHub ne correspond pas à celui de cet appareil.'})[c]||('Erreur GitHub'+(e.st?' (code '+e.st+')':'')+' : nouvel essai plus tard.')}
async function gh(cfg,method,path,body){
  const sig=typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(25000):undefined;
  const r=await fetch('https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+path,{method,cache:'no-store',headers:Object.assign({'Authorization':'Bearer '+cfg.token,'Accept':'application/vnd.github+json'},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined,signal:sig});
  let j=null;try{j=await r.json()}catch(e){}return{status:r.status,j};
}
async function readRemote(cfg){
  const r=await gh(cfg,'GET','/contents/'+encodeURIComponent(cfg.path));
  if(r.status===404){const q=await gh(cfg,'GET','');if(q.status===200)return{missing:true};if(q.status===401)throw syncErr('auth');throw syncErr('norepo')}
  if(r.status===401)throw syncErr('auth');
  if(r.status===403||r.status===429)throw syncErr(r.status===429||/rate limit/i.test(r.j&&r.j.message||'')?'rate':'perm',r.status);
  if(r.status!==200||!r.j||!r.j.sha)throw syncErr('http',r.status);
  let b64=r.j.encoding==='base64'?r.j.content||'':'';
  if(!b64){const bl=await gh(cfg,'GET','/git/blobs/'+r.j.sha);if(bl.status!==200||!bl.j)throw syncErr('http',bl.status);b64=bl.j.content||''}
  try{return{v:JSON.parse(td.decode(b64u8(b64.replace(/\s/g,'')))),sha:r.j.sha}}catch(e){throw syncErr('format')}
}
async function writeRemote(cfg,v,sha){
  const body={message:'Mes mots de passe : synchro depuis '+devName(),content:u8b64(te.encode(JSON.stringify(v)))};if(sha)body.sha=sha;
  const r=await gh(cfg,'PUT','/contents/'+encodeURIComponent(cfg.path),body);
  if((r.status===200||r.status===201)&&r.j&&r.j.content)return r.j.content.sha;
  if(r.status===409||r.status===422)return null;
  if(r.status===401)throw syncErr('auth');if(r.status===403||r.status===404)throw syncErr('perm',r.status);
  throw syncErr('http',r.status);
}
function setSync(kind,text){syncSt.kind=kind;syncSt.text=text;document.querySelectorAll('.syncst').forEach(e=>{e.textContent=text;e.classList.toggle('warn',kind==='warn'||kind==='other')});if(S&&page()==='reglages'&&kind==='other')render()}
function markDirty(){syncSt.gen++;syncLocalSet({dirty:true});syncSoon(4000)}
function syncSoon(ms){if(!syncCfg())return;clearTimeout(syncSt.timer);syncSt.timer=setTimeout(()=>syncNow(),ms||4000)}
function syncDone(sha,g0){syncLocalSet(Object.assign({sha,at:Date.now()},syncSt.gen===g0?{dirty:false}:{}))}
async function syncNow(){
  const cfg=syncCfg();if(!cfg||!S||!dataKey)return;
  if(syncSt.busy){syncSt.again=true;return}
  syncSt.busy=true;clearTimeout(syncSt.timer);const was=syncSt.kind;let news=false,secNews=false;
  try{
    if(navigator.onLine===false)throw syncErr('net');
    setSync('busy','Synchronisation…');
    for(let i=0;i<4;i++){
      if(pendingSave){clearTimeout(pendingSave);pendingSave=null}
      await flush();if(!S)return;
      const loc=syncLocal(),rem=await readRemote(cfg);if(!S)return;
      if(rem.missing){const g0=syncSt.gen,sha=await writeRemote(cfg,V,null);if(!sha)continue;syncDone(sha,g0);break}
      const rv=rem.v;if(!validVault(rv))throw syncErr('format');
      if(rem.sha===loc.sha){if(!loc.dirty){syncLocalSet({at:Date.now()});break}const g0=syncSt.gen,sha=await writeRemote(cfg,V,rem.sha);if(!sha)continue;syncDone(sha,g0);break}
      if(rv.user!==V.user)throw syncErr('other');
      let R;try{R=norm(JSON.parse(td.decode(await aesDec(dataKey,rv.data,aadFor(V.user)))))}catch(e){throw syncErr('other')}
      let push=false,g0=0;
      await inSave(async()=>{if(!S)return;stamp();const before=canon(S),M=norm(mergeData(S,R)),after=canon(M);
        if((rv.sec||0)>(V.sec||0)){['pw','rc','mfa','per','sec'].forEach(k=>{if(rv[k]!==undefined)V[k]=rv[k]});secNews=true}
        if(after!==before)news=true;
        S=M;SNAP=snapOf(S);if(SEL&&!S.items.some(x=>x.id===SEL))SEL=null;V.data=await encData();await saveVault();
        push=after!==canon(R)||(V.sec||0)>(rv.sec||0);g0=syncSt.gen});
      if(!S)return;
      if(!push){syncDone(rem.sha,g0);break}
      const sha=await writeRemote(cfg,V,rem.sha);if(!sha)continue;syncDone(sha,g0);break;
    }
    setSync('ok','Synchronisé à '+hm(new Date()));
    if(news){render();toast('Mis à jour avec vos autres appareils ✓')}
    if(secNews)setTimeout(()=>toast('Mot de passe ou code changé sur un autre appareil : il servira au prochain déverrouillage.'),news?3500:0);
  }catch(e){const k=e&&e.code==='other'?'other':(!e||!e.code||e.code==='net')?'off':'warn',m=syncMsg(e&&e.code?e:syncErr('net'));setSync(k,m);if(k!=='off'&&was!==k&&S)toast(m)}
  finally{syncSt.busy=false;if(syncSt.again){syncSt.again=false;syncSoon(1500)}}
}
/* lien « ajouter un appareil » : nom du dépôt + clé GitHub chiffrée avec le coffre ; il faut le mot de passe pour s'en servir */
const b64url=x=>x.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64url=x=>{x=String(x).replace(/-/g,'+').replace(/_/g,'/');while(x.length%4)x+='=';return x};
async function pairLink(){const c=syncCfg(),t=await aesEnc(dataKey,te.encode(c.token),aadFor(V.user)),w=V.pw;
  const f=['1',c.owner,c.repo,V.user,b64url(w.salt),String(w.iter),b64url(w.iv),b64url(w.ct),b64url(t.iv),b64url(t.ct)].map(x=>encodeURIComponent(x).replace(/\./g,'%2E'));
  return location.origin+location.pathname.replace(/[^/]*$/,'')+'#lien='+f.join('.');}
function readPair(){const h=location.hash;if(!h.startsWith('#lien='))return null;
  try{const f=h.slice(6).split('.').map(x=>decodeURIComponent(x));if(f[0]!=='1'||f.length!==10)return null;const [,owner,repo,user,salt,iter,iv,ct,tiv,tct]=f;
    return{owner,repo,user:normUser(user),w:{salt:unb64url(salt),iter:+iter||PW_ITER,iv:unb64url(iv),ct:unb64url(ct)},t:{iv:unb64url(tiv),ct:unb64url(tct)}}}catch(e){return null}}
/* cet appareil passe sur le coffre de GitHub ; ses propres données y sont ajoutées (rien n'est perdu) */
async function adoptRemote(cfg,rem,raw){
  const rv=rem.v,aad=aadFor(rv.user),key=await importDek(raw);raw.fill(0);
  const R=norm(JSON.parse(td.decode(await aesDec(key,rv.data,aad))));
  if(S)stamp();const M=norm(mergeData(R,S?clone(S):R));M.prefs.sync=cfg;
  const nv={...rv,data:await aesEnc(key,te.encode(JSON.stringify(M)),aad),saved:new Date().toISOString()};
  const sha=await writeRemote(cfg,nv,rem.sha);if(!sha)return 'Le coffre sur GitHub vient de changer : réessayez.';
  await Store.set('vault',nv);syncLocalSet({sha,dirty:false,at:Date.now()});V=nv;lsSet('mp-lastuser',nv.user);
  clearDom();gLogin('Cet appareil utilise maintenant le coffre synchronisé. Connectez-vous avec l’identifiant, le mot de passe et le code de votre autre appareil.');
}
function afterEnterSync(){
  if(PAIRCFG){const c=PAIRCFG;PAIRCFG=null;if(!S.prefs.sync||S.prefs.sync.token!==c.token){S.prefs.sync=c;save()}setTimeout(()=>toast('Synchronisation activée sur cet appareil ✓'),300)}
  else if(PAIR){const P=PAIR;PAIR=null;pairExisting(P)}
  if(syncCfg())syncSoon(500);
}
async function pairExisting(P){
  let token=null;if(P.user===V.user){try{token=td.decode(await aesDec(dataKey,P.t,aadFor(V.user)))}catch(e){}}
  if(token){S.prefs.sync={owner:P.owner,repo:P.repo,path:SYNC_FILE,token};save();syncLocalSet({sha:'',dirty:true});toast('Synchronisation activée sur cet appareil ✓');if(page()==='reglages')render();syncSoon(300);return}
  openModal('Cet appareil a son propre coffre','<p class="m0">Le lien vient du coffre de votre autre appareil, qui est différent de celui d’ici. Cet appareil peut <b>passer sur le coffre de votre autre appareil</b> : ses mots de passe y seront <b>ajoutés</b>, rien n’est perdu.</p><div class="frow"><label for="f-opw">Mot de passe maître de votre autre appareil</label><input id="f-opw" type="password" autocomplete="current-password"></div><p class="hint m0">Dépôt GitHub du lien : <b>'+esc(P.owner+'/'+P.repo)+'</b>. Ne continuez que si ce QR code vient de <b>votre propre</b> appareil. Ensuite, vous vous connecterez avec l’identifiant, le mot de passe et le code de l’autre appareil.</p>',
    ()=>{asyncOk(async()=>{let raw,cfg;try{raw=await unwrapDek(val('f-opw'),P.w,aadFor(P.user));const k=await importDek(raw);cfg={owner:P.owner,repo:P.repo,path:SYNC_FILE,token:td.decode(await aesDec(k,P.t,aadFor(P.user)))}}catch(e){return 'Mot de passe incorrect.'}
      let rem;try{rem=await readRemote(cfg)}catch(e){raw.fill(0);return syncMsg(e)}if(rem.missing||!validVault(rem.v)){raw.fill(0);return 'Aucun coffre sur GitHub pour l’instant : sur l’autre appareil, touchez « Synchroniser maintenant ».'}
      return adoptRemote(cfg,rem,raw)});return 'busy'},'Passer sur ce coffre');
}
function gPair(){
  const P=PAIR;
  showGate(head('Connecter cet appareil 🔄','Ce lien vient de votre autre appareil. Tapez votre mot de passe maître : vos mots de passe vont être récupérés, puis resteront synchronisés tout seuls.')+
    '<form id="g-form" class="frow" style="gap:12px" novalidate><div class="callout info">Dépôt GitHub : <b>'+esc(P.owner+'/'+P.repo)+'</b>. Ne continuez que si ce QR code vient de <b>votre propre</b> appareil.</div><div class="frow"><label for="g-user">Identifiant</label><input id="g-user" value="'+esc(P.user)+'" readonly></div><div class="frow"><label for="g-pw">Mot de passe maître</label><input id="g-pw" type="password" autocomplete="current-password"></div><p class="err" id="g-err"></p><button class="btn wide" type="submit" id="g-go">Récupérer mon coffre</button></form><div class="gfoot"><button class="lnk" type="button" data-g="welcome">Annuler</button></div>');
  setTimeout(()=>{const x=$('#g-pw');if(x)x.focus()},40);
  G.querySelector('#g-form').onsubmit=async e=>{e.preventDefault();if(guard.wait())return gErr('Trop d’essais : patientez '+guard.wait()+' s.');
    const pw=val('g-pw'),b=$('#g-go'),fail=t=>{b.disabled=false;b.textContent='Récupérer mon coffre';return gErr(t)};if(!pw)return gErr('Tapez votre mot de passe.');
    b.disabled=true;b.textContent='Vérification…';
    let key,cfg;try{const raw=await unwrapDek(pw,P.w,aadFor(P.user));key=await importDek(raw);raw.fill(0);cfg={owner:P.owner,repo:P.repo,path:SYNC_FILE,token:td.decode(await aesDec(key,P.t,aadFor(P.user)))}}catch(x){guard.fail();return fail('Mot de passe incorrect.')}
    guard.ok();b.textContent='Récupération sur GitHub…';
    let rem;try{rem=await readRemote(cfg)}catch(x){return fail(syncMsg(x))}
    if(rem.missing||!validVault(rem.v))return fail('Aucun coffre sur GitHub pour l’instant. Sur l’autre appareil, touchez « Synchroniser maintenant », puis réessayez.');
    let sec;try{sec=await aesDec(key,rem.v.mfa,aadFor(rem.v.user))}catch(x){return fail('Le coffre sur GitHub a changé depuis ce QR code : affichez-en un nouveau sur l’autre appareil.')}
    V=rem.v;await Store.set('vault',V);lsSet('mp-lastuser',V.user);syncLocalSet({sha:rem.sha,dirty:false,at:Date.now()});PAIRCFG=cfg;PAIR=null;LG={key,sec};gMfa()};
}

/* ================= écrans d'accès ================= */
const G=$('#gcard');let SU=null,LG=null,gateTimer=null;
function showGate(html,wide){clearInterval(gateTimer);$('#app').hidden=true;$('#gate').hidden=false;G.className='gcard'+(wide?' w':'');G.innerHTML=html;const f=G.querySelector('input:not([type=checkbox]):not([type=file])');if(f)setTimeout(()=>{const a=document.activeElement;if(!a||a===document.body||!G.contains(a))f.focus()},30)}
const dots=(n,of)=>'<div class="steps-dots" aria-label="Étape '+n+' sur '+of+'">'+Array.from({length:of},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</div>';
const head=(t,sub)=>'<div class="glogo">'+LOGO+'Mes mots de passe</div><h1 class="gtitle">'+t+'</h1>'+(sub?'<p class="hint" style="margin:0">'+sub+'</p>':'');
function gWelcome(){
  showGate(head('Bienvenue 👋','Votre coffre à mots de passe, privé : tout reste chiffré sur cet appareil. Rien n’est envoyé sur internet.')+
    '<button class="btn wide" type="button" data-g="setup">Première fois : créer mon accès</button>'+
    '<label class="btn ghost wide" for="g-vault">J’ai déjà l’appli sur un autre appareil</label><input type="file" id="g-vault" accept=".json,application/json" class="vh">'+
    '<p class="hint" style="margin:0">Deuxième bouton : choisissez le <b>fichier chiffré</b> téléchargé depuis l’autre appareil (Réglages → Télécharger le fichier chiffré), puis connectez-vous avec le même identifiant, le même mot de passe et le même code.</p><p class="err" id="g-err"></p>'+installBtn());
}
function gSetup1(recover){
  showGate((recover?'':dots(1,3))+head(recover?'Nouveau mot de passe':'Créer votre accès',recover?'Votre code de secours est bon. Choisissez un nouveau mot de passe.':'Choisissez un identifiant et un <b>mot de passe maître</b> : ce sera le seul mot de passe à retenir. Il n’existe aucun moyen de le récupérer sans le code de secours que vous recevrez à l’étape 3.')+
    '<form id="g-form" class="frow" style="gap:12px" novalidate>'+(recover?'':'<div class="frow"><label for="g-user">Identifiant</label><input id="g-user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="ex. dieu"></div>')+
    '<div class="frow"><label for="g-pw">Mot de passe maître</label><input id="g-pw" type="password" autocomplete="new-password" maxlength="200"><div class="meter2"><i id="g-meter"></i></div><span class="hint" id="g-pwtxt" style="margin:0">Au moins 12 caractères. Astuce : une phrase facile à retenir, ex. « MonChat-mange-3-croquettes ! »</span></div>'+
    '<div class="frow"><label for="g-pw2">Confirmer le mot de passe</label><input id="g-pw2" type="password" autocomplete="new-password" maxlength="200"></div>'+
    '<label class="chk"><input type="checkbox" id="g-show"> Afficher les mots de passe</label><p class="err" id="g-err"></p>'+
    '<div class="gfoot"><button class="btn ghost" type="button" data-g="'+(recover?'login':'welcome')+'">Retour</button><button class="btn" type="submit">Continuer</button></div></form>');
  G.querySelector('#g-form').onsubmit=e=>{e.preventDefault();
    const user=recover?SU.user:normUser(val('g-user')),pw=val('g-pw'),pw2=val('g-pw2');
    if(!recover&&!/^[a-z0-9._@-]{3,40}$/.test(user))return gErr('Identifiant : 3 à 40 caractères (lettres sans accent, chiffres, . _ - @).');
    if(pw.length<12)return gErr('Le mot de passe maître doit faire au moins 12 caractères.');
    if(pwScore(pw,user)<2)return gErr('Mot de passe trop facile à deviner : ajoutez des mots, des chiffres ou des symboles.');
    if(pw!==pw2)return gErr('Les deux mots de passe ne sont pas identiques.');
    SU=Object.assign(SU||{},{user,pw});
    if(recover)return gSetup2(true);
    gSetup2(false);
  };
}
function gErr(t){const e=$('#g-err');if(e)e.textContent=t;return false}
function gSetup2(recover){
  if(!SU.secret)SU.secret=rand(20);if(!SU.per)SU.per=PERIOD;const b32=b32enc(SU.secret),per=SU.per,an=appName(per),uri=otpUri(b32,SU.user,per);
  showGate((recover?'':dots(2,3))+head(per>=120?'Second code (toutes les heures)':'Second code (toutes les 30 secondes)','À chaque ouverture, en plus du mot de passe, l’appli demandera un code à 6 chiffres affiché par une appli d’authentification sur votre téléphone. Choisissez laquelle :')+
    perSeg('g-per',per)+
    '<div class="callout"><b>Sur votre téléphone Android :</b><ol class="gsteps" style="margin-top:6px">'+authSteps(per)+'</ol></div>'+
    '<div class="qr">'+qrSvg(uri)+'</div>'+
    (per>=120?'<a class="btn ghost wide" href="'+esc(uri)+'">Vous êtes sur le téléphone ? Ajouter directement dans Aegis</a>':'')+
    '<details><summary class="lnk" style="display:inline">Le scan ne marche pas ? Saisie manuelle</summary><p class="hint">Dans '+an+', choisissez la saisie manuelle de la clé, puis recopiez :</p><div class="secret">'+esc(b32.match(/.{1,4}/g).join(' '))+'</div><dl class="params" style="margin-top:8px"><dt>Nom</dt><dd>Mes mots de passe ('+esc(SU.user)+')</dd><dt>Type</dt><dd>TOTP (basé sur l’heure)</dd><dt>Algorithme</dt><dd>SHA1</dd><dt>Chiffres</dt><dd>6</dd><dt>Période</dt><dd>'+per+' secondes</dd></dl></details>'+
    '<form id="g-form" class="frow" style="gap:12px" novalidate><div class="frow"><label for="g-code">Code affiché par '+an+'</label><input id="g-code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000000"></div><p class="hint" style="margin:0" id="g-left"></p><p class="err" id="g-err"></p>'+
    '<div class="gfoot"><button class="btn ghost" type="button" data-g="'+(recover?'login':'setup')+'">Retour</button><button class="btn" type="submit">Vérifier</button></div></form>',true);
  const tick=()=>{const e=$('#g-left');if(e)e.textContent=per>=120?leftTxt(per)+' Si votre appli affiche un code qui change toutes les 30 secondes, elle ne gère pas les codes d’une heure : utilisez Aegis, ou choisissez l’option 30 s.':leftTxt(per)};tick();gateTimer=setInterval(tick,30000);
  G.querySelector('#g-form').onsubmit=async e=>{e.preventDefault();
    if(!(await totpOk(SU.secret,val('g-code'),per)))return gErr('Code incorrect. Vérifiez que vous tapez le code de « Mes mots de passe » dans '+an+', et que l’heure du téléphone et de cet appareil est juste.');
    if(recover)return finishRecover();
    SU.rc=b32enc(rand(20));gSetup3();
  };
}
function gSetup3(){
  showGate(dots(3,3)+head('Votre code de secours','Si vous oubliez votre mot de passe ou perdez votre téléphone, ce code est le <b>seul</b> moyen de rouvrir l’appli.')+
    '<div class="secret big">'+esc(fmtRc(SU.rc))+'</div>'+
    '<div class="callout warn">Recopiez-le <b>sur papier</b> et rangez-le en lieu sûr (pas dans le téléphone). Sans lui, un mot de passe oublié = données perdues.</div>'+
    '<button class="btn sm ghost" type="button" data-g="copy-rc">Copier le code</button>'+
    '<label class="chk"><input type="checkbox" id="g-ok"> J’ai recopié mon code de secours et je l’ai rangé.</label><p class="err" id="g-err"></p>'+
    '<div class="gfoot"><span></span><button class="btn" type="button" data-g="setup4">Créer mon coffre</button></div>',true);
}
async function finishSetup(data){
  showGate(head('Création du coffre…')+'<p class="busy">Chiffrement de vos données (quelques secondes)…</p>');
  try{const {v,key}=await createVault(SU.user,SU.pw,SU.secret,SU.rc,data,SU.per);await Store.set('vault',v);V=v;dataKey=key;USER=v.user;S=norm(data);lsSet('mp-lastuser',SU.user);SU=null;
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    location.hash='#coffre';enterApp(true);toast('Votre coffre est créé. Ajoutez votre premier mot de passe.');
  }catch(e){gSetup3();gErr('Erreur pendant la création : '+(e&&e.message||e))}
}
function gLogin(msg,typed){
  LG=null;const w=guard.wait();
  showGate(head('Bonjour 👋','Ouvrez votre coffre à mots de passe.')+(PAIR?'<div class="callout info">🔄 Lien de synchronisation reçu : connectez-vous pour l’activer sur cet appareil.</div>':'')+
    '<form id="g-form" class="frow" style="gap:12px" novalidate><div class="frow"><label for="g-user">Identifiant</label><input id="g-user" autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(typed||lsGet('mp-lastuser')||'')+'"></div>'+
    '<div class="frow"><label for="g-pw">Mot de passe maître</label><input id="g-pw" type="password" autocomplete="current-password"></div><p class="err" id="g-err">'+esc(msg||'')+'</p>'+
    '<button class="btn wide" type="submit" id="g-go"'+(w?' disabled':'')+'>'+(w?'Patientez '+w+' s':'Continuer')+'</button></form>'+
    '<div class="gfoot"><button class="lnk" type="button" data-g="recover">Mot de passe oublié ou téléphone perdu ?</button>'+installBtn(true)+'</div>');
  if(typed||lsGet('mp-lastuser'))setTimeout(()=>{const p=$('#g-pw');if(p)p.focus()},40);
  if(w){gateTimer=setInterval(()=>{const s=guard.wait(),b=$('#g-go');if(!b)return;if(s){b.textContent='Patientez '+s+' s';b.disabled=true}else{b.textContent='Continuer';b.disabled=false;clearInterval(gateTimer)}},1000)}
  G.querySelector('#g-form').onsubmit=async e=>{e.preventDefault();if(guard.wait())return;
    const user=normUser(val('g-user')),pw=val('g-pw');if(!user||!pw)return gErr('Indiquez votre identifiant et votre mot de passe.');
    $('#g-go').disabled=true;$('#g-go').textContent='Vérification…';
    let key=null;
    try{const raw=await unwrapDek(pw,V.pw,aadFor(V.user));if(user!==V.user){raw.fill(0);throw 0}key=await importDek(raw);raw.fill(0)}catch(x){key=null}
    if(!key){guard.fail();return gLogin('Identifiant ou mot de passe incorrect.'+(guard.get().f>=3?' Après 5 erreurs, l’appli impose une attente.':''),val('g-user'))}
    try{const sec=await aesDec(key,V.mfa,aadFor(V.user));LG={key,sec};lsSet('mp-lastuser',user);gMfa()}catch(x){gLogin('Coffre endommagé. Importez un fichier chiffré de sauvegarde.')}
  };
}
function gMfa(){
  let tries=0;
  showGate(head('Code de sécurité','Ouvrez '+appName(V.per)+' sur votre téléphone et tapez le code de « Mes mots de passe ».')+
    '<form id="g-form" class="frow" style="gap:12px" novalidate><input id="g-code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000000" aria-label="Code à 6 chiffres"><p class="hint" style="margin:0" id="g-left"></p><p class="err" id="g-err"></p>'+
    '<button class="btn wide" type="submit" id="g-go">Ouvrir</button></form><div class="gfoot"><button class="lnk" type="button" data-g="login">Retour</button><button class="lnk" type="button" data-g="recover">Téléphone perdu ?</button></div>');
  const t=()=>{const e=$('#g-left');if(e)e.textContent=leftTxt(V.per)};t();gateTimer=setInterval(t,30000);
  const inp=$('#g-code');inp.addEventListener('input',()=>{if(inp.value.replace(/\D/g,'').length===6)G.querySelector('#g-form').requestSubmit()});
  G.querySelector('#g-form').onsubmit=async e=>{e.preventDefault();if(!LG)return gLogin();
    if(!(await totpOk(LG.sec,inp.value,V.per))){tries++;guard.fail();inp.value='';if(tries>=3||guard.wait())return gLogin('Trop de codes incorrects. Recommencez.');return gErr('Code incorrect. Vérifiez l’heure de votre téléphone.')}
    $('#g-go').disabled=true;$('#g-go').textContent='Ouverture…';
    try{const raw=await aesDec(LG.key,V.data,aadFor(V.user));S=norm(JSON.parse(td.decode(raw)));dataKey=LG.key;USER=V.user;LG.sec.fill(0);LG=null;guard.ok();enterApp()}catch(x){gLogin('Impossible de lire les données. Importez un fichier chiffré de sauvegarde.')}
  };
}
function gRecover(){
  showGate(head('Code de secours','Tapez le code de secours noté lors de la création (8 groupes de 4 caractères). Vous choisirez ensuite un nouveau mot de passe et une nouvelle appli de code.')+
    '<form id="g-form" class="frow" style="gap:12px" novalidate><div class="frow"><label for="g-rc">Code de secours</label><input id="g-rc" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD-EFGH-…" style="font-family:ui-monospace,Menlo,Consolas,monospace"></div><p class="err" id="g-err"></p>'+
    '<div class="gfoot"><button class="btn ghost" type="button" data-g="login">Retour</button><button class="btn" type="submit" id="g-go">Vérifier</button></div></form>');
  G.querySelector('#g-form').onsubmit=async e=>{e.preventDefault();if(guard.wait())return gErr('Trop d’essais : patientez '+guard.wait()+' s.');
    const code=normRc(val('g-rc'));if(code.length<20)return gErr('Ce code est trop court.');
    $('#g-go').disabled=true;$('#g-go').textContent='Vérification…';
    try{const raw=await unwrapDek(code,V.rc,aadFor(V.user));SU={user:V.user,dekRaw:raw,recover:true,per:V.per||PERIOD};guard.ok();gSetup1(true)}catch(x){guard.fail();$('#g-go').disabled=false;$('#g-go').textContent='Vérifier';gErr('Code de secours incorrect.')}
  };
}
async function finishRecover(){
  showGate(head('Mise à jour du coffre…')+'<p class="busy">Chiffrement…</p>');
  const aad=aadFor(V.user),raw=SU.dekRaw,key=await importDek(raw);
  V.pw=await wrapDek(SU.pw,PW_ITER,raw,aad);
  SU.rc=b32enc(rand(20));V.rc=await wrapDek(SU.rc,RC_ITER,raw,aad);raw.fill(0);
  V.mfa=await aesEnc(key,SU.secret,aad);V.per=SU.per||PERIOD;V.sec=Date.now();
  const d=await aesDec(key,V.data,aad);S=norm(JSON.parse(td.decode(d)));dataKey=key;USER=V.user;await saveVault();syncLocalSet({dirty:true});
  const rc=SU.rc;SU=null;
  showGate(head('C’est réparé','Nouveau mot de passe et nouveau code enregistrés. Voici votre <b>nouveau</b> code de secours (l’ancien ne marche plus) :')+'<div class="secret big">'+esc(fmtRc(rc))+'</div><div class="callout warn">Recopiez-le sur papier avant de continuer.</div><button class="btn wide" type="button" data-g="enter">Ouvrir mon coffre</button>',true);
}
async function importVaultFile(file,errSel){
  try{const v=JSON.parse(await file.text());if(!validVault(v))throw 0;return v}catch(e){const el=$(errSel);if(el)el.textContent='Ce fichier n’est pas un fichier chiffré de « Mes mots de passe ».';return null}
}
let deferredInstall=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;document.querySelectorAll('[data-g="install"]').forEach(b=>b.hidden=false);const i=$('#inst');if(i)i.hidden=false});
const installBtn=(sm)=>'<button class="'+(sm?'lnk':'btn ghost wide')+'" type="button" data-g="install"'+(deferredInstall?'':' hidden')+'>Installer l’appli sur cet appareil</button>';
async function doInstall(){if(!deferredInstall)return;deferredInstall.prompt();try{await deferredInstall.userChoice}catch(e){}deferredInstall=null;document.querySelectorAll('[data-g="install"]').forEach(b=>b.hidden=true);const i=$('#inst');if(i)i.hidden=true}

G.addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
  if(g==='setup'){SU={};gSetup1(false)}else if(g==='welcome'){SU=null;PAIR=null;gWelcome()}else if(g==='login'){SU=null;gLogin()}else if(g==='recover')gRecover();
  else if(g==='copy-rc'){try{await navigator.clipboard.writeText(fmtRc(SU.rc));b.textContent='Copié'}catch(x){b.textContent='Copie impossible : recopiez à la main'}}
  else if(g==='setup4'){if(!checked('g-ok'))return gErr('Cochez la case pour confirmer que vous avez noté le code.');finishSetup(blank())}
  else if(g==='enter')enterApp();
  else if(g==='install')doInstall();
});
G.addEventListener('change',async e=>{const el=e.target;
  if(el.name==='g-per'&&SU){SU.per=+el.value;gSetup2(!!SU.recover);return}
  if(el.id==='g-show'){['g-pw','g-pw2'].forEach(id=>{const i=$('#'+id);if(i)i.type=el.checked?'text':'password'})}
  else if(el.id==='g-vault'){const f=el.files[0];el.value='';if(!f)return;const v=await importVaultFile(f,'#g-err');if(!v)return;V=v;await Store.set('vault',v);lsSet('mp-lastuser',v.user);syncLocalSet({sha:'',dirty:true});gLogin()}
});
G.addEventListener('input',e=>{if(e.target.id==='g-pw'&&$('#g-meter')){const sc=pwScore(e.target.value,SU&&SU.user||normUser(val('g-user')));const m=$('#g-meter');m.style.width=(e.target.value?(sc+1)*20:0)+'%';m.style.background=sc>=3?'var(--brand)':sc>=2?'var(--acc-fill)':'var(--neg-fill)';$('#g-pwtxt').textContent=e.target.value?'Solidité : '+PW_TXT[sc]:'Au moins 12 caractères.'}});


/* ================= données ================= */
const TYPES={login:{n:'Identifiant',p:'Identifiants'},card:{n:'Carte bancaire',p:'Cartes bancaires'},note:{n:'Note sécurisée',p:'Notes sécurisées'},wifi:{n:'Wi-Fi',p:'Wi-Fi'}};
const FIELDS=['user','pw','url','holder','number','exp','cvv','ssid','sec','text'];
const DEF_FOLDERS=['Personnel','Banque et finances','Travail','Achats en ligne','Réseaux sociaux','Administratif'].map((name,i)=>({id:'f'+i,name}));
const GEN_DEF={len:20,lower:true,upper:true,digits:true,symbols:true,ambig:true,mode:'pw',words:5};
const nowIso=()=>new Date().toISOString();
const blank=()=>({v:1,items:[],folders:clone(DEF_FOLDERS),deleted:[],prefs:{autolock:3,clip:30,lastExport:'',gen:clone(GEN_DEF)},gone:{}});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Math.round(+n||a)));
function norm(o){
  const b=blank();if(!o||typeof o!=='object')return b;
  const arr=x=>Array.isArray(x)?x:[];const str=x=>typeof x==='string'?x:(x==null?'':String(x));
  const g=Object.assign(clone(GEN_DEF),o.prefs&&o.prefs.gen&&typeof o.prefs.gen==='object'?o.prefs.gen:{});
  const ts=x=>{const v=Math.round(+x);return isFinite(v)&&v>0?v:0},U=x=>ts(x&&x.u)?{u:ts(x.u)}:{};
  const P=o.prefs&&typeof o.prefs==='object'?o.prefs:{},sy=P.sync&&typeof P.sync==='object'&&P.sync.owner&&P.sync.repo&&P.sync.token?P.sync:null;
  const s={v:1,
    items:arr(o.items).filter(x=>x&&x.id).map(x=>{const xf=x.fields&&typeof x.fields==='object'?x.fields:{};const f={};FIELDS.forEach(k=>{if(xf[k]!=null&&xf[k]!=='')f[k]=str(xf[k])});
      const r={id:str(x.id),type:TYPES[x.type]?x.type:'login',title:str(x.title)||'Sans nom',fields:f,notes:str(x.notes),folder:str(x.folder),fav:!!x.fav,created:str(x.created)||nowIso(),updated:str(x.updated)||nowIso(),pwChanged:str(x.pwChanged)||str(x.updated)||nowIso(),history:arr(x.history).filter(h=>h&&h.pw).slice(0,10).map(h=>({pw:str(h.pw),date:str(h.date)}))};
      if(x.breach&&typeof x.breach==='object')r.breach={n:Math.max(0,+x.breach.n||0),at:str(x.breach.at)};if(ts(x.u))r.u=ts(x.u);return r}),
    folders:Array.isArray(o.folders)?o.folders.filter(f=>f&&f.id).map(f=>({id:str(f.id),name:str(f.name)||'Dossier',...U(f)})):clone(DEF_FOLDERS),
    deleted:arr(o.deleted).filter(d=>d&&d.id).map(d=>({id:str(d.id),at:str(d.at)})),
    prefs:{autolock:[1,3,5,15,30].includes(+(o.prefs&&o.prefs.autolock))?+o.prefs.autolock:3,clip:[0,15,30,60].includes(+(o.prefs&&o.prefs.clip))?+o.prefs.clip:30,lastExport:str(o.prefs&&o.prefs.lastExport),
      gen:{len:clamp(g.len,8,64),lower:g.lower!==false,upper:g.upper!==false,digits:g.digits!==false,symbols:g.symbols!==false,ambig:g.ambig!==false,mode:g.mode==='phrase'?'phrase':'pw',words:clamp(g.words,3,10)},...U(P),...(sy?{sync:{owner:str(sy.owner),repo:str(sy.repo),token:str(sy.token),path:str(sy.path)||'mes-mots-de-passe.json'}}:{})},
    gone:Object.fromEntries(Object.entries(o.gone&&typeof o.gone==='object'?o.gone:{}).filter(([k,v])=>k.includes(':')&&ts(v)).map(([k,v])=>[k,ts(v)]))};
  const cut=new Date(Date.now()-365*864e5).toISOString();s.deleted=s.deleted.filter(d=>d.at>cut);
  return s;
}

/* ================= solidité et générateur ================= */
const COMMON=['password','motdepasse','azerty','qwerty','123456','soleil','bonjour','doudou','chouchou','loulou','marseille','iloveyou','admin','welcome','abc123','000000','111111','football','princesse'];
const STR=['Très faible','Faible','Moyen','Bon','Excellent'];
const STRC=['var(--neg-fill)','var(--neg-fill)','var(--acc-fill)','var(--brand)','var(--brand)'];
function strength(pw){
  if(!pw)return{s:0,bits:0};let pool=0;if(/[a-z]/.test(pw))pool+=26;if(/[A-Z]/.test(pw))pool+=26;if(/\d/.test(pw))pool+=10;if(/[^A-Za-z0-9]/.test(pw))pool+=33;
  let bits=pw.length*Math.log2(pool||1);const low=pw.toLowerCase();
  if(COMMON.some(c=>low.includes(c)))bits=Math.min(bits,20);
  if(/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|azer|qwer)/i.test(pw))bits-=10;
  if(new Set(pw).size<pw.length/2)bits*=0.7;if(/^(.)\1+$/.test(pw))bits=Math.min(bits,6);
  bits=Math.max(0,bits);return{s:bits<28?0:bits<40?1:bits<60?2:bits<80?3:4,bits};
}
function crackTime(bits){const sec=Math.pow(2,bits)/1e10/2;if(sec<1)return 'moins d’une seconde';if(sec<3600)return 'quelques minutes';if(sec<86400)return 'quelques heures';if(sec<86400*365)return 'quelques mois';if(sec<86400*365*1000)return 'des siècles';return 'des milliards d’années'}
function rndInt(n){const lim=Math.floor(4294967296/n)*n,a=new Uint32Array(1);let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n}
const WORDS='abeille abricot acier adresse agneau aigle album algue allume ambre ami ananas ancre ange anneau arbre ardoise argent arome astre atelier atlas aube avion azur bagage baie balade balcon baleine ballon bambou banane banc barque bateau baume berger biche bijou bille biscuit blason bleuet bocal bois bonbon bouchon bougie boussole branche brindille brise brume bulle buisson cabane cacao cactus cadeau cadre caillou calme camion canard canot cape carafe caramel carnet carton castor cerf cerise chalet chameau champ chanson chapeau charbon chat chemin cheval chocolat ciel cigale cirque citron clairon clef cloche clown cocon coffre colline comete compas concert coquille corail corde costume coton coussin crabe craie crayon crepe cristal cuivre cygne dauphin delta dessin diamant domino dragon drapeau dune eclair ecorce ecureuil ecume elan email encre enigme epice escale etoile facteur falaise farine fenouil fer feuille ficelle figue flamme fleur flocon flute foret fougere fourmi fraise framboise frisson fromage fusee galet gant garage gateau gazelle geyser girafe givre glace gland globe gorille goutte graine granit grenier grillon guitare hamac hameau harpe herisson hibou hiver horizon hublot igloo ile jardin jasmin jongleur jouet kayak kiwi lac lagon lampe lanterne lapin laurier lavande lezard licorne lierre lilas lion livre loup lumiere lune lutin luxe macaron magie maison manege mangue manteau marbre marche marin marmotte matin melodie menthe meteore miel miroir mouette moulin mousse mouton muguet musique nacre neige nid noisette nuage oasis ocean oeillet olive ombre onde orage orange orchidee orge ours outil paille palmier panda papillon paquet parapluie parfum pastel pelican pepite perle phare piano pigeon pinceau pirate plage plume poire poivre pomme pont potager poule prairie prune puzzle quartz radeau radis raisin rayon recolte renard requin riviere robot rocher roseau rubis ruche sable safran sapin satin saule savon sentier serpent sirene soleil source sucre tambour tapis tasse temple tigre tissu tomate tonnerre torrent toucan tour train trefle tresor tulipe tunnel valise vanille velours vent verger violon volcan voyage wagon yaourt zebre zephyr'.split(' ');
function genPw(o){
  let L='abcdefghijklmnopqrstuvwxyz',U='ABCDEFGHIJKLMNOPQRSTUVWXYZ',D='0123456789',Y='!@#$%&*?-_=+.:;';
  if(o.ambig){L=L.replace(/[lo]/g,'');U=U.replace(/[IO]/g,'');D=D.replace(/[01]/g,'')}
  const sets=[];if(o.lower)sets.push(L);if(o.upper)sets.push(U);if(o.digits)sets.push(D);if(o.symbols)sets.push(Y);if(!sets.length)sets.push(L);
  const all=sets.join(''),len=clamp(o.len,8,64),out=sets.map(x=>x[rndInt(x.length)]);while(out.length<len)out.push(all[rndInt(all.length)]);
  for(let i=out.length-1;i>0;i--){const j=rndInt(i+1);[out[i],out[j]]=[out[j],out[i]]}
  return{pw:out.join(''),bits:len*Math.log2(all.length)};
}
function genPhrase(o){const n=clamp(o.words,3,10),w=[];for(let i=0;i<n;i++)w.push(WORDS[rndInt(WORDS.length)]);const k=rndInt(n);w[k]=w[k][0].toUpperCase()+w[k].slice(1);const num=rndInt(100);return{pw:w.join('-')+'-'+num,bits:n*Math.log2(WORDS.length)+Math.log2(n)+Math.log2(100)}}
const generate=o=>o.mode==='phrase'?genPhrase(o):genPw(o);
const colorPw=pw=>Array.from(pw).map(c=>/\d/.test(c)?'<span class="d">'+esc(c)+'</span>':/[A-Za-z]/.test(c)?esc(c):'<span class="s">'+esc(c)+'</span>').join('');

/* ================= état ================= */
let S=null,V=null,dataKey=null,USER='',lastAct=Date.now(),pendingSave=null,saving=Promise.resolve(),saveErr=false;
let FL='all',Q='',SORT='name',SEL=null,HF='weak',GEN=null,clipT=null;const REVEAL=new Set();
const folderName=id=>(S.folders.find(f=>f.id===id)||{name:''}).name;
const tagHTML=it=>'<span class="tag c'+(hashN(String(it.title).toLowerCase())%4)+'" aria-hidden="true">'+esc((String(it.title).trim()[0]||'?').toUpperCase())+'</span>';
const TYPE_E={login:'🔑',card:'💳',note:'📝',wifi:'📶'};
function updTheme(){const d=!!(window.UI&&UI.dark());document.querySelectorAll('[data-act="theme"]').forEach(b=>{b.innerHTML=d?ICON_SUN:ICON_MOON;const l=d?'Passer en mode clair':'Passer en mode sombre';b.setAttribute('aria-label',l);b.title=l})}
function syncUi(){if(!window.UI)return;const u=UI.get();document.querySelectorAll('[name=ui-theme]').forEach(r=>r.checked=r.value===u.theme);document.querySelectorAll('[name=ui-size]').forEach(r=>r.checked=r.value===u.size)}
const narrow=()=>matchMedia('(max-width:1100px)').matches;
const hostOf=u=>String(u||'').replace(/^[a-z]+:\/\//i,'').replace(/^www\./i,'').split(/[\/?#]/)[0];
const href=u=>{u=String(u||'').trim();if(/^https?:\/\//i.test(u))return u;if(/^[\w-]+(\.[\w-]+)+([\/?#].*)?$/.test(u))return 'https://'+u;return null};
const hasPw=it=>(it.type==='login'||it.type==='wifi')&&!!it.fields.pw;
function subOf(it){const f=it.fields;if(it.type==='login')return f.user||hostOf(f.url)||'';if(it.type==='card')return f.number?'•••• '+f.number.replace(/\D/g,'').slice(-4):(f.holder||'');if(it.type==='wifi')return f.ssid||'Réseau Wi-Fi';return (it.notes||f.text||'').split('\n')[0].slice(0,60)}
function audit(){
  const pwItems=S.items.filter(hasPw),byPw={};pwItems.forEach(it=>{(byPw[it.fields.pw]||(byPw[it.fields.pw]=[])).push(it)});
  const old=new Date(Date.now()-365*864e5).toISOString();
  const weak=pwItems.filter(it=>strength(it.fields.pw).s<2),reused=pwItems.filter(it=>byPw[it.fields.pw].length>1),oldL=pwItems.filter(it=>it.pwChanged<old),breached=pwItems.filter(it=>it.breach&&it.breach.n>0);
  const bad=new Set([...weak,...reused,...breached].map(i=>i.id));
  return{pwItems,weak,reused,old:oldL,breached,bad,score:pwItems.length?Math.round(100*(pwItems.length-bad.size)/pwItems.length):100,checked:pwItems.filter(it=>it.breach).length};
}

/* ================= entrer / verrouiller ================= */
function enterApp(){clearInterval(gateTimer);$('#gate').hidden=true;$('#app').hidden=false;G.innerHTML='';lastAct=Date.now();SNAP=snapOf(S);render();setStore('Chiffré et enregistré sur cet appareil');afterEnterSync()}
async function lock(reason){if(!S)return;if(pendingSave){clearTimeout(pendingSave);pendingSave=null;await flush()}else await saving;
  if(S&&syncCfg()&&syncLocal().dirty&&navigator.onLine!==false){try{await Promise.race([syncNow(),sleep(6000)])}catch(e){}}
  if(!S)return;clearDom();gLogin(reason||'')}
function clearDom(){
  S=null;dataKey=null;SEL=null;GEN=null;REVEAL.clear();SNAP=null;clearTimeout(syncSt.timer);syncSt.kind='';syncSt.text='';closeModal();$('#toast').hidden=true;document.title='Mes mots de passe';
  ['side','chipnav','listcol','detail','page'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=''});$('#detail').classList.remove('open');$('#q').value='';Q='';FL='all';
}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
setInterval(()=>{if(S&&Date.now()-lastAct>(S.prefs.autolock||3)*60e3)lock('Verrouillé automatiquement après '+S.prefs.autolock+' min sans utilisation.')},10000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S){if(Date.now()-lastAct>(S.prefs.autolock||3)*60e3)lock('Verrouillé automatiquement.');else syncSoon(600)}});
setInterval(()=>{if(S&&syncCfg()&&document.visibilityState==='visible'&&!syncSt.busy)syncNow()},60000);
addEventListener('online',()=>{if(S)syncSoon(800)});

/* ================= interface : outils ================= */
let undoFn=null,toastT=null;
function toast(msg,undo){$('#tmsg').textContent=msg;undoFn=undo||null;$('#tundo').hidden=!undo;$('#toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{$('#toast').hidden=true;undoFn=null},6000)}
function commit(msg,fn,silent){const prev=JSON.stringify(S);fn();render();save();if(msg)toast(msg,silent?null:()=>{if(!S)return;S=JSON.parse(prev);render();save();toast('Modification annulée')})}
let mOk=null,mLast=null;
function openModal(title,body,ok,okLabel,danger,info){mLast=document.activeElement;const cb=$('#mform [data-act="m-close"]');if(cb)cb.hidden=!!info;$('#mtitle').textContent=title;$('#mbody').innerHTML=body;$('#merr').textContent='';const b=$('#mok');b.textContent=okLabel||'Enregistrer';b.className='btn'+(danger?' danger':'');b.disabled=false;mOk=ok;$('#modal').hidden=false;setTimeout(()=>{if($('#mform').contains(document.activeElement))return;const f=$('#mbody input:not([type=radio]):not([type=checkbox]):not([disabled]):not([type=range]),#mbody select,#mbody textarea');(f||b).focus()},30)}
function closeModal(){$('#modal').hidden=true;mOk=null;$('#mbody').innerHTML='';if(mLast&&mLast.focus&&document.contains(mLast))mLast.focus()}
function ask(title,text,okLabel,fn){openModal(title,'<p style="margin:0">'+text+'</p>',()=>{fn()},okLabel,true)}
const val=id=>{const e=document.getElementById(id);return e?e.value:''};
const checked=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};
const empty=t=>'<p class="empty">'+t+'</p>';
async function copyText(t,what){
  try{await navigator.clipboard.writeText(t)}catch(e){toast('Copie impossible ici : sélectionnez le texte à la main.');return}
  const c=S.prefs.clip;toast(what+' copié'+(c?'. Effacé du presse-papiers dans '+c+' s.':'.'));clearTimeout(clipT);
  if(c)clipT=setTimeout(()=>{navigator.clipboard.writeText('').catch(()=>{})},c*1000);
}

/* ================= rendu ================= */
const PAGES=['coffre','generateur','sante','reglages'];
const page=()=>{const h=location.hash.slice(1);return PAGES.includes(h)?h:'coffre'};
let lastPage='',animT=0;
function render(){
  if(!S)return;const p=page();renderSide();
  if(p!==lastPage){lastPage=p;const m=document.getElementById('main');if(m&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){m.classList.remove('anim');void m.offsetWidth;m.classList.add('anim');clearTimeout(animT);animT=setTimeout(()=>m.classList.remove('anim'),1200)}}
  const vault=p==='coffre';$('#shell').hidden=false;$('#listcol').hidden=!vault;$('#detail').hidden=!vault;$('#page').hidden=vault;
  if(vault){$('#shell').style.gridTemplateColumns='';renderList();renderDetail()}
  else{$('#shell').hidden=true;({generateur:rGen,sante:rHealth,reglages:rSettings})[p]()}
  document.querySelectorAll('#side .nav,#chipnav [data-act]').forEach(b=>{const id=b.dataset.id,on=vault?(b.dataset.act==='filter'&&id===FL):(b.dataset.act==='page'&&id===p);b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===p;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const bad=audit().bad.size,tb=$('#tb-bad');if(tb){tb.hidden=!bad;tb.textContent=bad;tb.setAttribute('aria-label',bad+' à corriger')}
  document.title=({coffre:'Coffre',generateur:'Générateur',sante:'Santé des mots de passe',reglages:'Réglages'})[p]+' · Mes mots de passe';updTheme();
}
function counts(){const c={all:S.items.length,fav:0,nofolder:0};Object.keys(TYPES).forEach(t=>c['type:'+t]=0);S.folders.forEach(f=>c['folder:'+f.id]=0);S.items.forEach(it=>{if(it.fav)c.fav++;c['type:'+it.type]++;if(it.folder&&('folder:'+it.folder) in c)c['folder:'+it.folder]++;else c.nofolder++});return c}
function renderSide(){
  const c=counts(),a=audit(),nav=(id,ico,label,n,act)=>'<button class="nav" type="button" data-act="'+(act||'filter')+'" data-id="'+esc(id)+'"><span aria-hidden="true">'+ico+'</span><span>'+label+'</span>'+(n!==undefined&&n!==''?'<span class="cnt">'+n+'</span>':'')+'</button>';
  $('#side').innerHTML=nav('all','🗂️','Tous les éléments',c.all)+nav('fav','⭐','Favoris',c.fav)+
    '<h3 class="sh3">Types</h3>'+Object.entries(TYPES).map(([k,t])=>nav('type:'+k,TYPE_E[k],t.p,c['type:'+k])).join('')+
    '<h3 class="sh3">Dossiers</h3>'+S.folders.map(f=>nav('folder:'+f.id,'📁',esc(f.name),c['folder:'+f.id])).join('')+(c.nofolder?nav('nofolder','📄','Sans dossier',c.nofolder):'')+'<button class="nav" type="button" data-act="folder-new"><span aria-hidden="true">➕</span><span style="color:var(--brand-ink);font-weight:700">Nouveau dossier</span></button>'+
    '<h3 class="sh3">Outils</h3><button class="nav" type="button" data-act="page" data-id="generateur"><span aria-hidden="true">🎲</span><span>Générateur</span></button><button class="nav" type="button" data-act="page" data-id="sante"><span aria-hidden="true">💚</span><span>Santé des mots de passe</span>'+(a.bad.size?'<span class="warnb" aria-label="'+a.bad.size+' à corriger">'+a.bad.size+'</span>':'')+'</button><button class="nav" type="button" data-act="page" data-id="reglages"><span aria-hidden="true">⚙️</span><span>Réglages</span></button>';
  $('#chipnav').innerHTML=[['all','Tous'],['fav','⭐ Favoris'],...Object.entries(TYPES).map(([k,t])=>['type:'+k,TYPE_E[k]+' '+t.p]),...S.folders.map(f=>['folder:'+f.id,'📁 '+f.name])].map(([id,l])=>'<button type="button" data-act="filter" data-id="'+esc(id)+'">'+esc(l)+'</button>').join('');
}
function filtered(){
  const q=nl(Q.trim());let L=S.items.filter(it=>FL==='all'||(FL==='fav'&&it.fav)||(FL.startsWith('type:')&&it.type===FL.slice(5))||(FL.startsWith('folder:')&&it.folder===FL.slice(7))||(FL==='nofolder'&&!S.folders.some(f=>f.id===it.folder)));
  if(q)L=L.filter(it=>nl([it.title,it.fields.user,it.fields.url,it.fields.ssid,it.fields.holder,it.notes,folderName(it.folder)].join(' ')).includes(q));
  return L.sort(SORT==='recent'?(a,b)=>a.updated<b.updated?1:-1:(a,b)=>(b.fav-a.fav)||a.title.localeCompare(b.title,'fr',{sensitivity:'base'}));
}
function flTitle(){if(FL==='all')return 'Tous les éléments';if(FL==='fav')return 'Favoris';if(FL==='nofolder')return 'Sans dossier';if(FL.startsWith('type:'))return TYPES[FL.slice(5)].p;return folderName(FL.slice(7))||'Dossier'}
function renderList(){
  const L=filtered(),a=audit();
  if(!S.items.length){$('#listcol').innerHTML='<div class="emptybig panel"><span class="big-ico" aria-hidden="true">🔐</span><h2>Votre coffre est vide</h2><p class="hint" style="margin:0">Ajoutez votre premier mot de passe, ou importez ceux enregistrés dans Chrome, Edge ou Firefox.</p><div class="btns"><button class="btn" type="button" data-act="new">+ Ajouter un mot de passe</button><a class="btn ghost" href="#reglages">Importer depuis mon navigateur</a></div></div>';return}
  $('#listcol').innerHTML='<div class="lhead"><h1>'+esc(Q?'Recherche « '+Q+' »':flTitle())+'</h1><select id="sort" aria-label="Trier"><option value="name"'+(SORT==='name'?' selected':'')+'>Nom A → Z</option><option value="recent"'+(SORT==='recent'?' selected':'')+'>Modifiés récemment</option></select></div>'+
    '<p class="hint lcount">'+L.length+' élément'+(L.length>1?'s':'')+'</p>'+
    (L.length?'<div class="panel listpanel"><div class="items">'+L.map(it=>{const flags=(it.fav?'<span class="pill fav" title="Favori">★</span>':'')+(a.breached.includes(it)?'<span class="pill bad">exposé</span>':a.weak.includes(it)?'<span class="pill bad">faible</span>':a.reused.includes(it)?'<span class="pill bad">réutilisé</span>':'');
      const ck=it.type==='login'||it.type==='wifi'?'pw':it.type==='card'?'number':'',qc=ck&&it.fields[ck]?'<button class="ib qc" type="button" data-act="copy" data-id="'+esc(it.id+':'+ck)+'" title="Copier le '+(ck==='pw'?'mot de passe':'numéro')+'" aria-label="Copier le '+(ck==='pw'?'mot de passe':'numéro')+' de '+esc(it.title)+'">'+ICON_COPY+'</button>':'';
      return '<div class="irow"><button class="item'+(it.id===SEL?' on':'')+'" type="button" data-act="open" data-id="'+esc(it.id)+'">'+tagHTML(it)+'<span><b>'+esc(it.title)+'</b><small>'+esc(subOf(it))+'</small></span><span class="flags">'+flags+'</span></button>'+qc+'</div>'}).join('')+'</div></div>':empty('Aucun élément ne correspond.'));
}
function fieldRow(it,key,label,o){
  const v=it.fields[key];if(!v)return '';const secret=o&&o.secret,shown=!secret||REVEAL.has(it.id+':'+key),mono=o&&o.mono,id=esc(it.id+':'+key);
  let disp=shown?esc(v):'•'.repeat(Math.min(14,Math.max(8,v.length)));
  if(key==='url'&&href(v))disp='<a href="'+esc(href(v))+'" target="_blank" rel="noopener noreferrer">'+esc(v)+'</a>';
  if(key==='pw'&&shown)disp=colorPw(v);
  let extra='';if(key==='pw'){const st=strength(v);extra='<div class="meter2"><i style="width:'+((st.s+1)*20)+'%;background:'+STRC[st.s]+'"></i></div><small class="st">Solidité : '+STR[st.s]+(it.breach&&it.breach.n?' · <b class="neg">trouvé '+it.breach.n.toLocaleString('fr-FR')+' fois dans des fuites de données</b>':it.breach?' · aucune fuite connue':'')+'</small>'}
  return '<div class="field"><span>'+label+'</span><div class="v'+(mono||key==='pw'?' mono':'')+'">'+disp+'</div><div class="fbtns">'+(secret?'<button class="ib" type="button" data-act="reveal" data-id="'+id+'" aria-label="'+(shown?'Masquer':'Afficher')+'" title="'+(shown?'Masquer':'Afficher')+'">'+(shown?ICON_HIDE:ICON_EYE)+'</button>':'')+'<button class="ib" type="button" data-act="copy" data-id="'+id+'" title="Copier" aria-label="Copier '+esc(label)+'">'+ICON_COPY+'</button></div>'+extra+'</div>';
}
const ICON_EYE='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const ICON_HIDE='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4.4-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_COPY='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function renderDetail(){
  const d=$('#detail'),it=SEL&&S.items.find(x=>x.id===SEL);
  if(!it){SEL=null;d.classList.remove('open');d.innerHTML=S.items.length?'<div class="emptybig"><span class="big-ico" aria-hidden="true">👈</span><h2>Choisissez un élément</h2><p class="hint" style="margin:0">Astuce : l’icône de copie dans la liste copie le mot de passe directement.</p></div>':'';return}
  d.classList.add('open');const f=it.fields;let rows='';
  if(it.type==='login')rows=fieldRow(it,'user','Identifiant ou e-mail')+fieldRow(it,'pw','Mot de passe',{secret:true})+fieldRow(it,'url','Adresse du site');
  if(it.type==='card')rows=fieldRow(it,'holder','Titulaire')+fieldRow(it,'number','Numéro de carte',{secret:true,mono:true})+fieldRow(it,'exp','Expiration',{mono:true})+fieldRow(it,'cvv','Cryptogramme',{secret:true,mono:true});
  if(it.type==='wifi')rows=fieldRow(it,'ssid','Nom du réseau')+fieldRow(it,'pw','Mot de passe',{secret:true})+fieldRow(it,'sec','Sécurité');
  if(it.type==='note')rows=fieldRow(it,'text','Contenu',{secret:true});
  if(it.notes)rows+='<div class="field"><span>Notes</span><div class="v">'+esc(it.notes)+'</div><div class="fbtns"><button class="ib" type="button" data-act="copy" data-id="'+esc(it.id)+':notes" title="Copier" aria-label="Copier les notes">'+ICON_COPY+'</button></div></div>';
  const hist=it.history.length?'<details style="margin-top:12px"><summary class="lnk" style="display:inline">Anciens mots de passe ('+it.history.length+')</summary>'+it.history.map((h,i)=>'<div class="field"><span>Utilisé jusqu’au '+esc(frDt(h.date))+'</span><div class="v mono">'+(REVEAL.has(it.id+':h'+i)?esc(h.pw):'••••••••')+'</div><div class="fbtns"><button class="ib" type="button" data-act="reveal" data-id="'+esc(it.id)+':h'+i+'" aria-label="Afficher">'+ICON_EYE+'</button><button class="ib" type="button" data-act="copy" data-id="'+esc(it.id)+':h'+i+'" aria-label="Copier">'+ICON_COPY+'</button></div></div>').join('')+'</details>':'';
  d.innerHTML='<button class="btn sm ghost backbtn" type="button" data-act="close-detail">← Retour à la liste</button><div class="dhead">'+tagHTML(it)+'<div><h2>'+esc(it.title)+'</h2><p>'+TYPES[it.type].n+(folderName(it.folder)?' · '+esc(folderName(it.folder)):'')+'</p></div></div>'+rows+hist+
    '<div class="dfoot"><button class="btn sm" type="button" data-act="edit" data-id="'+esc(it.id)+'">Modifier</button><button class="btn sm ghost" type="button" data-act="fav" data-id="'+esc(it.id)+'">'+(it.fav?'★ Retirer des favoris':'☆ Mettre en favori')+'</button>'+(it.type==='login'&&href(f.url)?'<a class="btn sm ghost" href="'+esc(href(f.url))+'" target="_blank" rel="noopener noreferrer">Ouvrir le site</a>':'')+'<button class="btn sm ghost danger" type="button" data-act="del" data-id="'+esc(it.id)+'">Supprimer</button></div>'+
    '<p class="dmeta">Créé le '+esc(frDt(it.created))+' · modifié le '+esc(frDt(it.updated))+(hasPw(it)?' · mot de passe changé le '+esc(frDt(it.pwChanged)):'')+'</p>';
}
const frDt=s=>{const d=new Date(s);return isNaN(d)?'':pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()};

/* ----- générateur ----- */
function rGen(){
  const o=S.prefs.gen;if(!GEN)GEN=generate(o);
  $('#page').innerHTML='<h1 style="margin-bottom:6px">Générateur de mots de passe</h1><p class="hint" style="margin:.2rem 0 1.1rem">Un mot de passe différent et long pour chaque site : c’est la meilleure protection. L’appli s’en souvient pour vous.</p>'+
    '<div class="grid2"><div class="panel"><div class="gen" id="gen-out">'+colorPw(GEN.pw)+'</div><div class="meter2" style="height:8px"><i style="width:'+Math.min(100,GEN.bits/1.2)+'%;background:'+STRC[strength(GEN.pw).s]+'"></i></div>'+
    '<p style="margin:8px 0 0"><b>'+STR[strength(GEN.pw).s]+'</b> · environ '+Math.round(GEN.bits)+' bits · un ordinateur puissant mettrait <b>'+crackTime(GEN.bits)+'</b> à le deviner.</p>'+
    '<div class="btns" style="margin-top:14px"><button class="btn" type="button" data-act="gen-copy">Copier</button><button class="btn ghost" type="button" data-act="gen-new">Générer un autre</button><button class="btn ghost" type="button" data-act="gen-use">Créer un élément avec</button></div></div>'+
    '<div class="panel" style="display:grid;gap:14px"><div class="seg" role="radiogroup" aria-label="Type"><label><input type="radio" name="g-mode" value="pw"'+(o.mode==='pw'?' checked':'')+'><span>Mot de passe</span></label><label><input type="radio" name="g-mode" value="phrase"'+(o.mode==='phrase'?' checked':'')+'><span>Phrase de passe</span></label></div>'+
    (o.mode==='pw'?'<div class="frow"><label for="g-len">Longueur : <b id="g-lenv">'+o.len+'</b> caractères</label><input type="range" class="range" id="g-len" min="8" max="64" value="'+o.len+'"></div>'+
      [['lower','Minuscules (abc)'],['upper','Majuscules (ABC)'],['digits','Chiffres (123)'],['symbols','Symboles (!@#)'],['ambig','Éviter les caractères qui se confondent (l, 1, O, 0)']].map(([k,l])=>'<label class="chk"><input type="checkbox" data-gen="'+k+'"'+(o[k]?' checked':'')+'> '+l+'</label>').join('')
     :'<div class="frow"><label for="g-words">Nombre de mots : <b id="g-wordsv">'+o.words+'</b></label><input type="range" class="range" id="g-words" min="3" max="10" value="'+o.words+'"></div><p class="hint" style="margin:0">Une phrase de passe est plus facile à retenir et à taper sur un téléphone, par exemple pour votre box Wi-Fi.</p>')+
    '</div></div>';
}
/* ----- santé ----- */
function rHealth(){
  const a=audit(),r=46,C=2*Math.PI*r,col=a.score>=80?'var(--brand)':a.score>=50?'var(--acc-fill)':'var(--neg-fill)';
  const lists={weak:[a.weak,'Mots de passe faibles','Trop courts ou trop faciles à deviner. Remplacez-les par un mot de passe généré.'],reused:[a.reused,'Mots de passe réutilisés','Le même mot de passe sert à plusieurs sites : si l’un fuit, tous sont en danger.'],breached:[a.breached,'Mots de passe exposés','Ils figurent dans des fuites de données publiques : changez-les en priorité.'],old:[a.old,'Pas changés depuis plus d’un an','Pas forcément grave, mais pensez à les renouveler pour vos comptes importants.']};
  const cur=lists[HF];
  $('#page').innerHTML='<h1 style="margin-bottom:18px">Santé des mots de passe</h1><div class="panel"><div class="score"><svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Score '+a.score+' sur 100"><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="var(--soft)" stroke-width="14"/><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+(C*a.score/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 60 60)"/><text x="60" y="71" text-anchor="middle">'+a.score+'</text></svg>'+
    '<div><h2>'+(a.pwItems.length?(a.score>=80?'Très bonne santé':a.score>=50?'Peut mieux faire':'À améliorer vite'):'Rien à analyser pour l’instant')+'</h2><p class="hint">Score sur 100 : part de vos '+a.pwItems.length+' mots de passe qui sont solides, uniques et absents des fuites connues.</p>'+
    '<div class="btns" style="margin-top:10px"><button class="btn sm" type="button" data-act="hibp"'+(a.pwItems.length?'':' disabled')+'>Vérifier les fuites de données</button></div><p class="hint" id="hibp-msg">'+(a.checked?a.checked+' mot(s) de passe déjà vérifié(s).':'')+' Vérification sans révéler vos mots de passe : seuls les 5 premiers caractères d’une empreinte sont envoyés au service public « Have I Been Pwned ».</p></div></div>'+
    '<div class="hcards">'+Object.entries(lists).map(([k,[L,t]])=>'<button class="hcard'+(k===HF?' on':'')+(L.length&&k!=='old'?' bad':'')+'" type="button" data-act="hf" data-id="'+k+'" aria-pressed="'+(k===HF)+'"><b>'+L.length+'</b>'+t.replace('Mots de passe ','').replace('Pas changés','Anciens :')+'</button>').join('')+'</div></div>'+
    '<div class="panel" style="margin-top:20px"><h2>'+cur[1]+'</h2><p class="hint" style="margin:4px 0 10px">'+cur[2]+'</p>'+(cur[0].length?'<div class="items">'+cur[0].map(it=>'<button class="item" type="button" data-act="edit" data-id="'+esc(it.id)+'">'+tagHTML(it)+'<span><b>'+esc(it.title)+'</b><small>'+esc(subOf(it))+'</small></span><span class="pill bad">Changer</span></button>').join('')+'</div>':'<p class="empty">Aucun. Bravo ! 🎉</p>')+'</div>';
}
async function hibp(){
  const a=audit(),L=a.pwItems,msg=$('#hibp-msg'),cache={};let done=0,found=0,failed=false;
  if(!navigator.onLine){msg.textContent='Pas de connexion internet : réessayez plus tard.';return}
  msg.textContent='Vérification… 0 / '+L.length;
  for(const it of L){
    try{const pw=it.fields.pw;if(!(pw in cache)){const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',te.encode(pw))),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
        const res=await fetch('https://api.pwnedpasswords.com/range/'+h.slice(0,5),{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined});if(!res.ok)throw 0;const txt=await res.text();
        const line=txt.split('\n').find(l=>l.slice(0,35).toUpperCase()===h.slice(5));cache[pw]=line?parseInt(line.split(':')[1],10)||0:0}
      it.breach={n:cache[pw],at:nowIso()};if(cache[pw])found++;done++;if(msg)msg.textContent='Vérification… '+done+' / '+L.length}
    catch(e){failed=true;break}
  }
  if(found)HF='breached';save();render();const m2=$('#hibp-msg');
  if(failed){toast('Vérification impossible pour le moment (connexion internet ?).');if(m2)m2.textContent='La vérification a échoué : '+done+' vérifié(s) sur '+L.length+'. Réessayez avec une connexion internet.'}
  else toast(found?found+' mot(s) de passe trouvé(s) dans des fuites : changez-les.':'Aucun de vos mots de passe n’apparaît dans les fuites connues.');
}
/* ----- réglages ----- */
function rSettings(){
  $('#page').innerHTML='<h1 style="margin-bottom:1.25rem">Réglages</h1><div class="grid2">'+
    '<div class="panel"><h2>🎨 Apparence</h2><div class="uigrid"><div><p class="lab" id="lab-theme">Couleurs</p><div class="seg" role="radiogroup" aria-labelledby="lab-theme"><label><input type="radio" name="ui-theme" value="auto"><span>Automatique</span></label><label><input type="radio" name="ui-theme" value="light"><span>☀️ Clair</span></label><label><input type="radio" name="ui-theme" value="dark"><span>🌙 Sombre</span></label></div><p class="hint">« Automatique » suit le réglage de votre téléphone ou ordinateur.</p></div><div><p class="lab" id="lab-size">Taille du texte</p><div class="seg" role="radiogroup" aria-labelledby="lab-size"><label><input type="radio" name="ui-size" value="n"><span>Normale</span></label><label><input type="radio" name="ui-size" value="l"><span style="font-size:1.1em">Grande</span></label><label><input type="radio" name="ui-size" value="xl"><span style="font-size:1.22em">Très grande</span></label></div></div></div></div>'+
    '<div class="panel"><h2>🔒 Sécurité</h2><dl class="kv"><dt>Identifiant</dt><dd>'+esc(USER)+'</dd><dt>Second code</dt><dd>'+((V.per||PERIOD)>=120?'Aegis, change toutes les heures':'Microsoft Authenticator, change toutes les 30 secondes')+'</dd><dt>Dernier enregistrement</dt><dd>'+esc(fmtAt(V.saved))+'</dd></dl>'+
      '<div class="two" style="margin-top:14px"><div class="frow"><label for="r-autolock">Verrouiller après</label><select id="r-autolock">'+[1,3,5,15,30].map(m=>'<option value="'+m+'"'+(S.prefs.autolock===m?' selected':'')+'>'+m+' min sans utilisation</option>').join('')+'</select></div><div class="frow"><label for="r-clip">Effacer le presse-papiers</label><select id="r-clip">'+[[15,'après 15 secondes'],[30,'après 30 secondes'],[60,'après 1 minute'],[0,'jamais']].map(([v,l])=>'<option value="'+v+'"'+(S.prefs.clip===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div></div>'+
      '<div class="btns" style="margin-top:14px"><button class="btn sm" data-act="pw-change" type="button">Changer le mot de passe maître</button><button class="btn sm ghost" data-act="mfa-reset" type="button">Changer d’appli de code</button><button class="btn sm ghost" data-act="rc-new" type="button">Nouveau code de secours</button></div>'+
      '<p class="hint">Tout est chiffré (AES-256) avec une clé tirée de votre mot de passe maître. Personne, pas même le créateur de l’appli, ne peut lire votre coffre sans lui.</p></div>'+
    '<div class="panel"><h2 style="margin-bottom:.7rem">🔄 Synchronisation entre appareils</h2><div id="sync-box"></div></div>'+
    '<div class="panel"><h2>📲 Transférer et sauvegarder</h2><p class="hint">Sans la synchronisation, ou comme sauvegarde : le fichier chiffré contient tout votre coffre. Sans votre mot de passe maître, il est illisible.</p><ol class="steps" style="margin-top:.8rem;font-size:.95rem"><li>Sur l’appareil à jour : <b>Télécharger le fichier chiffré</b>.</li><li>Envoyez-le sur l’autre appareil (Google Drive, câble USB, e-mail à vous-même).</li><li>Sur l’autre appareil : Réglages → <b>Importer un fichier chiffré</b>.</li></ol>'+
      '<div class="btns" style="margin-top:14px"><button class="btn sm" data-act="vault-export" type="button">Télécharger le fichier chiffré</button><label class="btn sm ghost" for="f-vault">Importer un fichier chiffré</label><input type="file" id="f-vault" accept=".json,application/json" class="vh"></div><p class="hint">'+(S.prefs.lastExport?'Dernier fichier chiffré téléchargé le '+esc(fmtAt(S.prefs.lastExport))+'.':'Aucun fichier chiffré téléchargé pour l’instant : pensez-y, c’est aussi votre sauvegarde.')+'</p></div>'+
    '<div class="panel"><h2>📥 Importer depuis mon navigateur</h2><p class="hint">Récupérez les mots de passe enregistrés dans Chrome, Edge, Firefox, Bitwarden, LockSelf… sous forme de fichier CSV.</p><ol class="steps" style="margin-top:.8rem;font-size:.95rem"><li><b>Chrome / Edge</b> : Paramètres → Gestionnaire de mots de passe → Paramètres → <b>Exporter les mots de passe</b>.</li><li><b>Firefox</b> : Mots de passe → menu ⋯ → <b>Exporter les identifiants</b>.</li><li>Choisissez le fichier ici, vérifiez, puis <b>supprimez le fichier CSV</b> de votre ordinateur : il n’est pas chiffré.</li></ol>'+
      '<div class="btns" style="margin-top:14px"><label class="btn sm" for="f-csv">Choisir le fichier CSV</label><input type="file" id="f-csv" accept=".csv,text/csv" class="vh"></div></div>'+
    '<div class="panel"><div class="ph"><h2>📁 Dossiers</h2><button class="btn sm ghost" type="button" data-act="folder-new">+ Dossier</button></div>'+(S.folders.length?S.folders.map(f=>'<div class="fold"><span>'+esc(f.name)+' <small>('+S.items.filter(i=>i.folder===f.id).length+')</small></span><div class="fbtns"><button class="ib" type="button" data-act="folder-edit" data-id="'+esc(f.id)+'">Renommer</button><button class="ib" type="button" data-act="folder-del" data-id="'+esc(f.id)+'">Supprimer</button></div></div>').join(''):empty('Aucun dossier.'))+'</div>'+
    '<div class="panel danger-zone"><h2>⚠️ Zone sensible</h2><p class="hint">L’export CSV n’est <b>pas chiffré</b> : à n’utiliser que pour changer de gestionnaire, puis supprimez le fichier. « Supprimer l’appli de cet appareil » efface tout, accès compris : gardez un fichier chiffré avant.</p><div class="btns" style="margin-top:12px"><button class="btn sm ghost" data-act="csv-export" type="button">Exporter en clair (CSV)</button><button class="btn sm ghost danger" data-act="wipe" type="button">Vider le coffre</button><button class="btn sm ghost danger" data-act="destroy" type="button">Supprimer l’appli de cet appareil</button></div></div>'+
    '<div class="panel"><h2>📱 Application</h2><p class="hint">Version '+APPV+' · fonctionne aussi sans internet (sauf la vérification des fuites).</p>'+(deferredInstall?'<button class="btn sm" data-act="install" type="button" style="margin-top:10px">Installer l’appli sur cet appareil</button>':'<p class="hint">Pour l’installer : menu du navigateur → « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>')+'</div>'+
    '</div>';
  syncUi();rSync();
}

function ghHelp(){
  const o=ghOwnerGuess(),tok='https://github.com/settings/personal-access-tokens/new?name=Mes+applis&description=Synchro+Mes+comptes+et+Mes+mots+de+passe&expires_in=366&contents=write'+(o?'&target_name='+encodeURIComponent(o):''),
    repo='https://github.com/new?name=mes-donnees&visibility=private&description=Copies+chiffr%C3%A9es+de+mes+applis';
  return '<details class="ghhelp"><summary class="lnk" style="display:inline">Comment préparer GitHub ? (5 minutes, une seule fois)</summary><ol class="steps" style="margin-top:.8rem;font-size:.95rem">'+
  '<li><b>Créer le dossier privé.</b> <a class="btn sm ghost" href="'+repo+'" target="_blank" rel="noopener">Ouvrir GitHub : nouveau dépôt</a><br>Vérifiez : nom <b>mes-donnees</b>, case <b>Private</b> cochée, et cochez <b>Add a README file</b>. Puis <b>Create repository</b>.</li>'+
  '<li><b>Créer la clé.</b> <a class="btn sm ghost" href="'+tok+'" target="_blank" rel="noopener">Ouvrir GitHub : nouvelle clé</a><br>La page est déjà remplie (nom, durée d’un an, permission <b>Contents : Read and write</b>). Il reste à choisir, dans <b>Repository access</b> : <b>Only select repositories</b> → <b>mes-donnees</b>.</li>'+
  '<li>Touchez <b>Generate token</b>, puis copiez la clé : elle commence par <b>github_pat_</b> et ne s’affiche qu’une fois. Collez-la ici, dans « Activer la synchronisation ».</li>'+'<li>Vous l’avez déjà fait pour <b>Mes comptes</b> ? Réutilisez le même dépôt et la même clé.</li>'+
  '<li>Dans un an, GitHub vous préviendra par e-mail avant l’expiration : il suffira de créer une nouvelle clé et de la coller dans « Changer la clé ».</li></ol></details>';
}
function rSync(){
  const box=$('#sync-box');if(!box||!S)return;const c=syncCfg(),loc=syncLocal();
  document.querySelectorAll('.side .syncst').forEach(e=>{e.hidden=!c;if(c&&!e.textContent)e.textContent=syncSt.text||'Synchro activée'});
  if(!c){box.innerHTML='<p class="m0">Vos mots de passe se mettent à jour <b>tout seuls</b> sur le PC et le téléphone, grâce à un dossier privé de votre GitHub. Seule une copie <b>chiffrée</b> y est envoyée : même GitHub ne peut pas la lire.</p><div class="btns" style="margin:.9rem 0 .4rem"><button class="btn sm" type="button" data-act="sync-setup">Activer la synchronisation</button></div>'+ghHelp();return}
  box.innerHTML='<dl class="kv"><dt>Dépôt GitHub</dt><dd>'+esc(c.owner+'/'+c.repo)+' (privé)</dd><dt>État</dt><dd class="syncst'+(syncSt.kind==='warn'||syncSt.kind==='other'?' warn':'')+'">'+esc(syncSt.text||(loc.at?'Synchronisé le '+fmtAt(new Date(loc.at).toISOString()):'Pas encore synchronisé'))+'</dd></dl>'+
    (syncSt.kind==='other'?'<div class="callout warn" style="margin-top:.8rem">Le coffre sur GitHub ne correspond pas à celui de cet appareil. <button class="lnk" type="button" data-act="sync-resolve">Régler le problème</button></div>':'')+
    '<div class="btns" style="margin-top:.9rem"><button class="btn sm" type="button" data-act="sync-now">Synchroniser maintenant</button><button class="btn sm ghost" type="button" data-act="sync-pair">📱 Ajouter un appareil</button><button class="btn sm ghost" type="button" data-act="sync-setup">Changer la clé</button><button class="btn sm ghost danger" type="button" data-act="sync-off">Arrêter sur cet appareil</button></div>'+
    '<p class="hint">Pour un nouvel appareil : touchez « Ajouter un appareil », puis visez le QR code avec l’appareil photo du nouvel appareil. La synchro se fait à l’ouverture, après chaque modification et toutes les minutes.</p>';
}
function syncForm(){
  const c=syncCfg()||{};
  openModal(c.token?'Changer la clé GitHub':'Activer la synchronisation','<p class="hint m0">Remplissez avec ce que vous avez préparé sur GitHub.</p>'+ghHelp()+
    '<div class="two"><div class="frow"><label for="f-gho">Votre nom GitHub</label><input id="f-gho" autocapitalize="none" autocomplete="off" spellcheck="false" value="'+esc(c.owner||ghOwnerGuess())+'"></div><div class="frow"><label for="f-ghr">Nom du dépôt privé</label><input id="f-ghr" autocapitalize="none" autocomplete="off" spellcheck="false" value="'+esc(c.repo||'mes-donnees')+'"></div></div>'+
    '<div class="frow"><label for="f-ght">Clé d’accès GitHub</label><input id="f-ght" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></div>'+
    '<p class="hint m0">Même dépôt et même clé que pour Mes comptes si vous l’avez déjà activée. La clé est rangée dans votre coffre chiffré. Elle ne sert qu’à parler avec GitHub.</p>',
    ()=>{const owner=val('f-gho').trim(),repo=val('f-ghr').trim(),token=val('f-ght').trim()||c.token||'';
      if(!/^[A-Za-z0-9-]{1,39}$/.test(owner))return 'Nom GitHub invalide (lettres, chiffres et tirets).';if(!/^[A-Za-z0-9._-]{1,100}$/.test(repo))return 'Nom de dépôt invalide.';if(token.length<20)return 'Collez la clé d’accès créée sur GitHub (elle commence par github_pat_).';
      asyncOk(async()=>syncConnect({owner,repo,token,path:SYNC_FILE}));return 'busy'},c.token?'Enregistrer':'Activer');
}
async function syncConnect(cfg){
  let rem;try{rem=await readRemote(cfg)}catch(e){return syncMsg(e)}
  if(!rem.missing){let same=false;const rv=rem.v;if(validVault(rv)&&rv.user===V.user){try{await aesDec(dataKey,rv.data,aadFor(V.user));same=true}catch(e){}}if(!same){setTimeout(()=>otherForm(cfg,rem),80);return}}
  S.prefs.sync=cfg;await flush();syncLocalSet({sha:'',dirty:true});render();toast('Synchronisation activée ✓');syncSoon(100);
}
function otherForm(cfg,rem){
  OTHER={cfg,rem};const rv=rem.v||{};
  openModal('Un autre coffre est déjà sur GitHub','<p class="m0">Le dépôt <b>'+esc(cfg.owner+'/'+cfg.repo)+'</b> contient déjà un coffre « Mes mots de passe » qui ne vient pas de cet appareil (identifiant <b>'+esc(rv.user||'?')+'</b>, enregistré le '+esc(fmtAt(rv.saved))+').</p>'+
    '<p class="m0"><b>Le plus courant</b> : utiliser celui de GitHub. Les mots de passe de cet appareil y sont <b>ajoutés</b>, rien n’est perdu.</p><div class="frow"><label for="f-opw">Mot de passe maître de ce coffre (celui de votre autre appareil)</label><input id="f-opw" type="password" autocomplete="current-password"></div>'+
    '<details><summary class="lnk" style="display:inline">Autre choix : remplacer le coffre de GitHub par celui d’ici</summary><p class="hint">Vos autres appareils devront ensuite être reconnectés avec « Ajouter un appareil ».</p><button class="btn sm ghost danger" type="button" data-act="sync-overwrite">Remplacer celui de GitHub</button></details>',
    ()=>{asyncOk(async()=>{if(!validVault(rv))return 'Ce fichier n’est pas un coffre « Mes mots de passe » : utilisez plutôt « Remplacer celui de GitHub ».';let raw;try{raw=await unwrapDek(val('f-opw'),rv.pw,aadFor(rv.user))}catch(e){return 'Mot de passe incorrect.'}return adoptRemote(cfg,rem,raw)});return 'busy'},'Utiliser celui de GitHub');
}
async function pairForm(){
  let link;try{link=await pairLink()}catch(e){toast('Impossible de créer le lien.');return}PAIRLINK=link;
  openModal('📱 Ajouter un appareil','<ol class="steps"><li>Sur le nouvel appareil, ouvrez l’<b>appareil photo</b> et visez ce QR code.</li><li>Touchez le lien qui apparaît : l’appli s’ouvre.</li><li>Tapez votre <b>mot de passe maître</b>, puis le <b>code</b> de votre appli de codes. C’est tout !</li></ol><div class="qr qrbig">'+qrSvg(link,'L')+'</div>'+
    '<div class="btns" style="justify-content:center"><button class="btn sm ghost" type="button" data-act="pair-copy">Copier le lien</button>'+(navigator.share?'<button class="btn sm ghost" type="button" data-act="pair-share">Envoyer le lien</button>':'')+'</div>'+
    '<div class="callout warn">Avec ce QR code <b>et</b> votre mot de passe maître, on peut ouvrir votre coffre : ne le montrez à personne d’autre.</div>',()=>{},'Fermer',false,true);
}
/* ================= formulaires ================= */
function itemForm(id,preset){
  const it=id?S.items.find(x=>x.id===id):null,t=it?it.type:(preset&&preset.type)||(FL.startsWith('type:')?FL.slice(5):'login'),f=it?it.fields:(preset&&preset.fields)||{};
  const fsel=it?it.folder:(FL.startsWith('folder:')?FL.slice(7):'');
  openModal(it?'Modifier « '+it.title+' »':'Nouvel élément',
    '<div class="seg" role="radiogroup" aria-label="Type">'+Object.entries(TYPES).map(([k,v])=>'<label><input type="radio" name="f-type" value="'+k+'"'+(k===t?' checked':'')+'><span>'+v.n+'</span></label>').join('')+'</div>'+
    '<div class="frow"><label for="f-title">Nom</label><input id="f-title" maxlength="80" autocomplete="off" placeholder="ex. Ameli, Gmail, Banque…" value="'+esc(it?it.title:'')+'"></div>'+
    '<div data-t="login"'+(t==='login'?'':' hidden')+' class="mbody"><div class="frow"><label for="f-user">Identifiant ou e-mail</label><input id="f-user" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(f.user||'')+'"></div></div>'+
    '<div data-t="wifi"'+(t==='wifi'?'':' hidden')+' class="mbody"><div class="frow"><label for="f-ssid">Nom du réseau Wi-Fi</label><input id="f-ssid" autocomplete="off" value="'+esc(f.ssid||'')+'"></div></div>'+
    '<div data-t="login wifi"'+(t==='login'||t==='wifi'?'':' hidden')+' class="frow"><label for="f-pw">Mot de passe</label><div class="pwrow"><input id="f-pw" type="password" autocomplete="new-password" spellcheck="false" value="'+esc(f.pw||'')+'"><button class="btn sm ghost" type="button" data-act="f-show" title="Afficher">'+ICON_EYE+'</button><button class="btn sm" type="button" data-act="f-gen">Générer</button></div><div class="meter2"><i id="f-meter"></i></div><small class="hint" id="f-str" style="margin:0"></small></div>'+
    '<div data-t="login"'+(t==='login'?'':' hidden')+' class="frow"><label for="f-url">Adresse du site</label><input id="f-url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ex. www.ameli.fr" value="'+esc(f.url||'')+'"></div>'+
    '<div data-t="wifi"'+(t==='wifi'?'':' hidden')+' class="frow"><label for="f-sec">Sécurité</label><select id="f-sec">'+['WPA2','WPA3','WPA','WEP','Aucune'].map(x=>'<option'+((f.sec||'WPA2')===x?' selected':'')+'>'+x+'</option>').join('')+'</select></div>'+
    '<div data-t="card"'+(t==='card'?'':' hidden')+' class="mbody"><div class="frow"><label for="f-holder">Titulaire</label><input id="f-holder" autocomplete="off" value="'+esc(f.holder||'')+'"></div><div class="frow"><label for="f-number">Numéro de carte</label><input id="f-number" inputmode="numeric" autocomplete="off" value="'+esc(f.number||'')+'"></div><div class="two"><div class="frow"><label for="f-exp">Expiration (MM/AA)</label><input id="f-exp" autocomplete="off" placeholder="08/29" maxlength="5" value="'+esc(f.exp||'')+'"></div><div class="frow"><label for="f-cvv">Cryptogramme</label><input id="f-cvv" inputmode="numeric" autocomplete="off" maxlength="4" value="'+esc(f.cvv||'')+'"></div></div></div>'+
    '<div data-t="note"'+(t==='note'?'':' hidden')+' class="frow"><label for="f-text">Contenu de la note</label><textarea id="f-text" spellcheck="false">'+esc(f.text||'')+'</textarea></div>'+
    '<div class="two"><div class="frow"><label for="f-folder">Dossier</label><select id="f-folder"><option value="">Aucun dossier</option>'+S.folders.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===fsel?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div><label class="chk" style="align-self:end;min-height:44px"><input type="checkbox" id="f-fav"'+(it&&it.fav?' checked':'')+'> Favori</label></div>'+
    '<div class="frow" data-t="login card wifi"'+(t==='note'?' hidden':'')+'><label for="f-notes">Notes (facultatif)</label><textarea id="f-notes" style="min-height:70px">'+esc(it?it.notes:'')+'</textarea></div>',
  ()=>{
    const ty=(document.querySelector('[name=f-type]:checked')||{}).value||'login',title=val('f-title').trim();
    const nf={};const put=(k,id)=>{const v=val(id).trim();if(v)nf[k]=k==='pw'?val(id):v};
    if(ty==='login'){put('user','f-user');put('pw','f-pw');put('url','f-url')}
    if(ty==='wifi'){put('ssid','f-ssid');put('pw','f-pw');put('sec','f-sec')}
    if(ty==='card'){put('holder','f-holder');put('number','f-number');put('exp','f-exp');put('cvv','f-cvv')}
    if(ty==='note'){const v=val('f-text');if(v.trim())nf.text=v}
    const name=title||(ty==='login'&&nf.url?hostOf(nf.url):'')||(ty==='wifi'&&nf.ssid)||'';
    if(!name)return 'Donnez un nom à cet élément (ex. le nom du site).';
    if(ty==='card'&&nf.exp&&!/^(0[1-9]|1[0-2])\/\d{2}$/.test(nf.exp))return 'Expiration au format MM/AA, ex. 08/29.';
    const now=nowIso();
    commit(it?'Élément modifié':'Élément ajouté',()=>{
      if(it){const x=S.items.find(y=>y.id===it.id);if(x.fields.pw&&x.fields.pw!==nf.pw){x.history.unshift({pw:x.fields.pw,date:now});x.history=x.history.slice(0,10);x.pwChanged=now;delete x.breach}
        Object.assign(x,{type:ty,title:name,fields:nf,notes:ty==='note'?'':val('f-notes').trim(),folder:val('f-folder'),fav:checked('f-fav'),updated:now})}
      else{const x={id:uid(),type:ty,title:name,fields:nf,notes:ty==='note'?'':val('f-notes').trim(),folder:val('f-folder'),fav:checked('f-fav'),created:now,updated:now,pwChanged:now,history:[]};S.items.push(x);SEL=x.id}
    });
  });
  updMeter();
}
function updMeter(){const p=$('#f-pw'),m=$('#f-meter');if(!p||!m)return;const st=strength(p.value);m.style.width=p.value?((st.s+1)*20)+'%':'0';m.style.background=STRC[st.s];$('#f-str').textContent=p.value?'Solidité : '+STR[st.s]:''}
function folderForm(id){const f=id?S.folders.find(x=>x.id===id):null;openModal(f?'Renommer le dossier':'Nouveau dossier','<div class="frow"><label for="f-fname">Nom du dossier</label><input id="f-fname" maxlength="40" value="'+esc(f?f.name:'')+'" placeholder="ex. Santé"></div>',()=>{const n=val('f-fname').trim();if(!n)return 'Donnez un nom.';commit(f?'Dossier renommé':'Dossier créé',()=>{if(f)S.folders.find(x=>x.id===f.id).name=n;else S.folders.push({id:'f'+uid(),name:n})})})}

/* ----- sécurité depuis les réglages ----- */
function asyncOk(fn){const b=$('#mok');b.disabled=true;const old=b.textContent;b.textContent='Patientez…';fn().then(r=>{if(typeof r==='string'){$('#merr').textContent=r;b.disabled=false;b.textContent=old}else closeModal()}).catch(e=>{$('#merr').textContent='Erreur : '+(e&&e.message||e);b.disabled=false;b.textContent=old})}
function pwForm(){
  openModal('Changer le mot de passe maître','<div class="frow"><label for="f-old">Mot de passe maître actuel</label><input id="f-old" type="password" autocomplete="current-password"></div><div class="frow"><label for="f-new">Nouveau mot de passe maître</label><input id="f-new" type="password" autocomplete="new-password"></div><div class="frow"><label for="f-new2">Confirmer le nouveau</label><input id="f-new2" type="password" autocomplete="new-password"></div><p class="hint" style="margin:0">Au moins 12 caractères. '+(syncCfg()?'Avec la synchronisation, le nouveau servira aussi sur vos autres appareils, dès leur prochain déverrouillage.':'Sur vos autres appareils, l’ancien restera valable jusqu’à ce que vous y importiez un nouveau fichier chiffré.')+'</p>',
  ()=>{const o=val('f-old'),n=val('f-new'),n2=val('f-new2');if(n.length<12)return 'Le nouveau mot de passe maître doit faire au moins 12 caractères.';if(pwScore(n,USER)<2)return 'Nouveau mot de passe trop facile à deviner.';if(n!==n2)return 'Les deux nouveaux mots de passe ne sont pas identiques.';
    asyncOk(async()=>{let raw;try{raw=await unwrapDek(o,V.pw,aadFor(V.user))}catch(e){return 'Mot de passe actuel incorrect.'}V.pw=await wrapDek(n,PW_ITER,raw,aadFor(V.user));raw.fill(0);V.sec=Date.now();await saveVault();markDirty();toast('Mot de passe maître changé.')});return 'busy'},'Changer');
}
let NS=null,NSper=PERIOD;
const mfBox=per=>{const b32=b32enc(NS);return '<div class="callout"><ol class="gsteps">'+authSteps(per)+'</ol></div><div class="qr">'+qrSvg(otpUri(b32,USER,per))+'</div><details><summary class="lnk" style="display:inline">Saisie manuelle</summary><div class="secret" style="margin-top:8px">'+esc(b32.match(/.{1,4}/g).join(' '))+'</div><p class="hint">TOTP · SHA1 · 6 chiffres · période '+per+' secondes</p></details><div class="frow"><label for="f-code">Code affiché par '+appName(per)+'</label><input id="f-code" class="code" inputmode="numeric" maxlength="7" autocomplete="one-time-code"></div>'};
function mfaForm(){
  NS=rand(20);NSper=V.per||PERIOD;
  openModal('Changer d’appli de code','<p class="hint" style="margin:0">Choisissez l’appli, scannez le QR code, puis tapez le code affiché. L’ancien code ne marchera plus.</p>'+perSeg('f-per',NSper)+'<div id="mf-box" class="mbody">'+mfBox(NSper)+'</div>',
  ()=>{asyncOk(async()=>{if(!(await totpOk(NS,val('f-code'),NSper)))return 'Code incorrect.';V.mfa=await aesEnc(dataKey,NS,aadFor(V.user));V.per=NSper;NS.fill(0);NS=null;V.sec=Date.now();await saveVault();markDirty();render();toast('Nouvelle appli de code enregistrée : '+appName(V.per)+'.')});return 'busy'},'Valider');
}
function rcForm(){
  openModal('Nouveau code de secours','<p class="hint" style="margin:0">L’ancien code de secours ne marchera plus. Confirmez avec votre mot de passe maître.</p><div class="frow"><label for="f-old">Mot de passe maître</label><input id="f-old" type="password" autocomplete="current-password"></div>',
  ()=>{asyncOk(async()=>{let raw;try{raw=await unwrapDek(val('f-old'),V.pw,aadFor(V.user))}catch(e){return 'Mot de passe incorrect.'}const rc=b32enc(rand(20));V.rc=await wrapDek(rc,RC_ITER,raw,aadFor(V.user));raw.fill(0);V.sec=Date.now();await saveVault();markDirty();
    setTimeout(()=>openModal('Votre nouveau code de secours','<div class="secret big">'+esc(fmtRc(rc))+'</div><div class="callout warn">Recopiez-le sur papier et rangez-le. Il remplace l’ancien.</div>',()=>{},'C’est noté'),50)});return 'busy'},'Générer');
}
async function exportVault(){await flush();S.prefs.lastExport=nowIso();await flush();download('mes-mots-de-passe-chiffre-'+today()+'.json',JSON.stringify(V),'application/json');toast('Fichier chiffré téléchargé (dossier Téléchargements).');render()}
function mergeInto(other){
  const tomb={};[...S.deleted,...other.deleted].forEach(d=>{if(!tomb[d.id]||d.at>tomb[d.id])tomb[d.id]=d.at});
  const map={};[...S.items,...other.items].forEach(it=>{const m=map[it.id];if(!m||it.updated>m.updated)map[it.id]=it});
  S.items=Object.values(map).filter(it=>!(tomb[it.id]&&tomb[it.id]>=it.updated));
  S.deleted=Object.entries(tomb).map(([id,at])=>({id,at}));
  const fm={};S.folders.forEach(f=>fm[f.id]=f);other.folders.forEach(f=>{if(!fm[f.id])S.folders.push(f)});
}
async function importVaultIn(file){
  let v;try{v=JSON.parse(await file.text());if(!validVault(v))throw 0}catch(e){toast('Ce fichier n’est pas un fichier chiffré de « Mes mots de passe ».');return}
  let other=null;if(v.user===V.user){try{other=norm(JSON.parse(td.decode(await aesDec(dataKey,v.data,aadFor(v.user)))))}catch(e){other=null}}
  openModal('Importer ce fichier chiffré ?','<p style="margin:0">Fichier enregistré le <b>'+esc(fmtAt(v.saved))+'</b> pour l’identifiant <b>'+esc(v.user)+'</b>.</p>'+
    (other?'<div class="seg" role="radiogroup"><label><input type="radio" name="f-imode" value="merge" checked><span>Fusionner</span></label><label><input type="radio" name="f-imode" value="replace"><span>Remplacer les données d’ici</span></label></div><p class="hint" style="margin:0"><b>Fusionner</b> (conseillé) : garde la version la plus récente de chaque élément, ajoute les nouveaux et retire ceux supprimés sur l’autre appareil. <b>Remplacer</b> : cet appareil devient identique au fichier.</p>':'<p class="hint" style="margin:0">Les données de cet appareil seront <b>remplacées</b> par celles du fichier. Vous devrez ensuite vous connecter avec l’identifiant, le mot de passe maître et le code de l’appareil d’origine.</p>'),
  ()=>{const m=other?(document.querySelector('[name=f-imode]:checked')||{}).value:'replace';
    if(m==='merge'){commit('Coffres fusionnés',()=>mergeInto(other),true);return}
    Store.set('vault',v).then(()=>{V=v;lsSet('mp-lastuser',v.user);syncLocalSet({sha:'',dirty:true});clearDom();gLogin('Fichier importé. Connectez-vous.')});
  },'Importer');
}
/* ----- import / export CSV ----- */
async function importCSV(file){
  const buf=await file.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=new TextDecoder('windows-1252').decode(buf)}
  t=t.replace(/^﻿/,'');const rows=parseCSV(t,detectSep(t));if(rows.length<2){toast('Ce fichier ne contient aucun mot de passe lisible.');return}
  const h=rows[0].map(x=>nl(x).toLowerCase().trim()),find=re=>h.findIndex(x=>re.test(x));
  const ci={url:find(/url|uri|website|site|adresse/),pw:find(/pass|mot de passe|mdp/),title:find(/^(name|title|nom|titre)$/)};
  ci.user=h.findIndex((x,i)=>i!==ci.url&&i!==ci.pw&&/user|login|identifiant|email|e-mail|courriel/.test(x));if(ci.title<0)ci.title=h.findIndex((x,i)=>i!==ci.url&&/name|title|nom/.test(x)&&!/user/.test(x));
  ci.notes=find(/note|extra|comment/);ci.folder=find(/folder|grouping|group|dossier|categ/);
  if(ci.pw<0){toast('Colonne « mot de passe » introuvable dans ce fichier.');return}
  const key=(u,us,p)=>hostOf(u).toLowerCase()+'|'+String(us||'').toLowerCase()+'|'+p;const have=new Set(S.items.filter(hasPw).map(i=>key(i.fields.url,i.fields.user,i.fields.pw)));
  const list=[];let dup=0;rows.slice(1).forEach(r=>{const g=i=>i>=0?String(r[i]||'').trim():'';const pw=ci.pw>=0?String(r[ci.pw]||''):'';const u=g(ci.url),us=g(ci.user);if(!pw&&!us)return;const k=key(u,us,pw);if(have.has(k)){dup++;return}have.add(k);list.push({title:g(ci.title)||hostOf(u)||us||'Sans nom',url:u,user:us,pw,notes:g(ci.notes),folder:g(ci.folder)})});
  openModal('Importer '+list.length+' mot'+(list.length>1?'s':'')+' de passe ?','<p style="margin:0">Fichier : <b>'+esc(file.name)+'</b>'+(dup?' · '+dup+' déjà dans le coffre (ignorés)':'')+'</p>'+(list.length?'<div class="items" style="max-height:260px;overflow:auto">'+list.slice(0,30).map(x=>'<div class="item" style="cursor:default">'+tagHTML(x)+'<span><b>'+esc(x.title)+'</b><small>'+esc(x.user||hostOf(x.url))+' · ••••••••</small></span><span></span></div>').join('')+'</div>'+(list.length>30?'<p class="hint" style="margin:0">… et '+(list.length-30)+' autres.</p>':''):'<p class="empty">Rien de nouveau à importer.</p>')+'<div class="callout warn">Après l’import, <b>supprimez le fichier CSV</b> de votre ordinateur (et videz la corbeille) : il contient vos mots de passe en clair.</div>',
  ()=>{if(!list.length)return;const now=nowIso();commit(list.length+' mot'+(list.length>1?'s':'')+' de passe importé'+(list.length>1?'s':''),()=>{list.forEach(x=>{let fid='';if(x.folder){let f=S.folders.find(y=>nl(y.name)===nl(x.folder));if(!f){f={id:'f'+uid(),name:x.folder.slice(0,40)};S.folders.push(f)}fid=f.id}const fields={};if(x.user)fields.user=x.user;if(x.pw)fields.pw=x.pw;if(x.url)fields.url=x.url;S.items.push({id:uid(),type:'login',title:x.title.slice(0,80),fields,notes:x.notes,folder:fid,fav:false,created:now,updated:now,pwChanged:now,history:[]})})});location.hash='#coffre'},'Importer');
}
function csvExport(){const rows=[['name','url','username','password','note','folder']].concat(S.items.filter(i=>i.type==='login'||i.type==='wifi').map(i=>[i.title,i.fields.url||'',i.fields.user||i.fields.ssid||'',i.fields.pw||'',i.notes||'',folderName(i.folder)]));return '﻿'+rows.map(r=>r.map(c=>{c=String(c);if(/^[=+\-@]/.test(c))c="'"+c;return /[,"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')).join('\r\n')}

/* ================= événements ================= */
function fieldVal(spec){const [id,key]=[spec.slice(0,spec.lastIndexOf(':')),spec.slice(spec.lastIndexOf(':')+1)];const it=S.items.find(x=>x.id===id);if(!it)return null;if(key==='notes')return{it,v:it.notes,label:'Notes'};if(/^h\d+$/.test(key)){const h=it.history[+key.slice(1)];return h?{it,v:h.pw,label:'Ancien mot de passe'}:null}const L={user:'Identifiant',pw:'Mot de passe',url:'Adresse',holder:'Titulaire',number:'Numéro',exp:'Expiration',cvv:'Cryptogramme',ssid:'Nom du réseau',sec:'Sécurité',text:'Contenu'};return{it,v:it.fields[key],label:L[key]||'Texte'}}
const revT={};
const A={
  'new':()=>itemForm(),'edit':id=>itemForm(id),
  'open':id=>{SEL=id;renderList();renderDetail();$('#detail').classList.add('open');if(narrow())setTimeout(()=>$('#detail .backbtn')?.focus(),30)},
  'theme':()=>{if(window.UI)UI.set({theme:UI.dark()?'light':'dark'})},
  'close-detail':()=>{$('#detail').classList.remove('open');SEL=null;renderList();renderDetail()},
  'filter':id=>{FL=id;SEL=null;if(page()!=='coffre')location.hash='#coffre';else render()},
  'page':id=>{location.hash='#'+id},
  'copy':spec=>{const r=fieldVal(spec);if(r&&r.v)copyText(r.v,r.label)},
  'reveal':spec=>{if(REVEAL.has(spec)){REVEAL.delete(spec)}else{REVEAL.add(spec);clearTimeout(revT[spec]);revT[spec]=setTimeout(()=>{REVEAL.delete(spec);if(S&&page()==='coffre')renderDetail()},20000)}renderDetail()},
  'fav':id=>commit('',()=>{const x=S.items.find(y=>y.id===id);x.fav=!x.fav}),
  'del':id=>{const it=S.items.find(x=>x.id===id);if(!it)return;ask('Supprimer « '+esc(it.title)+' » ?','Cet élément sera supprimé du coffre. Vous pourrez annuler juste après.','Supprimer',()=>commit('Élément supprimé',()=>{S.items=S.items.filter(x=>x.id!==id);S.deleted.push({id,at:nowIso()});SEL=null;$('#detail').classList.remove('open')}))},
  'folder-new':()=>folderForm(),'folder-edit':id=>folderForm(id),
  'folder-del':id=>{const f=S.folders.find(x=>x.id===id);if(!f)return;const n=S.items.filter(i=>i.folder===id).length;ask('Supprimer le dossier « '+esc(f.name)+' » ?',n?'Ses '+n+' éléments ne seront pas supprimés : ils passeront « Sans dossier ».':'Ce dossier est vide.','Supprimer',()=>commit('Dossier supprimé',()=>{S.folders=S.folders.filter(x=>x.id!==id);S.items.forEach(i=>{if(i.folder===id)i.folder=''});if(FL==='folder:'+id)FL='all'}))},
  'gen-new':()=>{GEN=generate(S.prefs.gen);rGen()},'gen-copy':()=>copyText(GEN.pw,'Mot de passe'),
  'gen-use':()=>itemForm(null,{type:'login',fields:{pw:GEN.pw}}),
  'f-gen':()=>{const p=$('#f-pw');p.value=generate(S.prefs.gen).pw;p.type='text';updMeter()},
  'f-show':()=>{const p=$('#f-pw');p.type=p.type==='password'?'text':'password'},
  'hf':id=>{HF=id;rHealth()},'hibp':()=>hibp(),
  'pw-change':()=>pwForm(),'mfa-reset':()=>mfaForm(),'rc-new':()=>rcForm(),'vault-export':()=>exportVault(),
  'sync-setup':()=>syncForm(),'sync-now':()=>{syncNow().then(()=>{if(S&&page()==='reglages')render()})},'sync-pair':()=>pairForm(),
  'sync-off':()=>ask('Arrêter la synchronisation sur cet appareil ?','Cet appareil ne recevra plus les modifications des autres, et ne leur enverra plus les siennes. Rien n’est effacé, ni ici ni sur GitHub.','Arrêter',()=>{delete S.prefs.sync;save();try{localStorage.removeItem(SYNC_LS)}catch(e){}setSync('','');render();toast('Synchronisation arrêtée sur cet appareil.')}),
  'sync-resolve':async()=>{const c=syncCfg();if(!c)return;try{const rem=await readRemote(c);otherForm(c,rem)}catch(e){toast(syncMsg(e))}},
  'sync-overwrite':async()=>{if(!OTHER)return;const {cfg,rem}=OTHER;try{S.prefs.sync=cfg;await flush();const sha=await writeRemote(cfg,V,rem.sha||null);if(!sha){toast('Le coffre sur GitHub vient de changer : réessayez.');return}syncLocalSet({sha,dirty:false,at:Date.now()});OTHER=null;closeModal();setSync('ok','Synchronisé à '+hm(new Date()));render();toast('Le coffre de GitHub est maintenant celui de cet appareil.')}catch(e){toast(syncMsg(e))}},
  'pair-copy':async()=>{try{await navigator.clipboard.writeText(PAIRLINK);toast('Lien copié : collez-le dans un message à vous-même.')}catch(e){toast('Copie impossible sur cet appareil.')}},
  'pair-share':async()=>{try{await navigator.share({title:'Mes mots de passe : ajouter un appareil',url:PAIRLINK})}catch(e){}},
  'csv-export':()=>ask('Exporter en clair ?','Le fichier CSV contiendra <b>tous vos mots de passe lisibles par n’importe qui</b>. À n’utiliser que pour changer de gestionnaire, puis supprimez-le. Continuer ?','Exporter',()=>download('mots-de-passe-'+today()+'.csv',csvExport(),'text/csv;charset=utf-8')),
  'wipe':()=>ask('Vider le coffre ?','Tous les éléments et dossiers seront effacés. Votre identifiant, mot de passe maître et code restent les mêmes.','Vider',()=>commit('Coffre vidé',()=>{const p=S.prefs,g=S.gone||{},d=S.deleted||[];S=blank();S.prefs=p;S.gone=g;S.deleted=d;SEL=null})),
  'destroy':()=>ask('Supprimer l’appli de cet appareil ?','Tout sera effacé de cet appareil, y compris votre accès. Sans fichier chiffré de sauvegarde, vos mots de passe seront perdus définitivement.','Tout supprimer',async()=>{await Store.del('vault');try{localStorage.removeItem('mp-lastuser');localStorage.removeItem('mp-guard');localStorage.removeItem(SYNC_LS)}catch(e){}if(window.UI)UI.clear();clearDom();V=null;gWelcome()}),
  'lock':()=>lock(),'install':()=>doInstall(),'m-close':()=>closeModal()
};
document.getElementById('app').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||!S)return;const f=A[b.dataset.act];if(f){e.preventDefault();f(b.dataset.id,b);if(b.dataset.act==='copy'){b.classList.remove('done');void b.offsetWidth;b.classList.add('done');setTimeout(()=>b.classList.remove('done'),900)}}});
/* touche « / » : aller à la recherche */
document.addEventListener('keydown',e=>{if(e.key!=='/'||!S||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;const q=document.getElementById('q');if(q&&q.offsetParent){e.preventDefault();q.focus();q.select()}});
$('#mform').addEventListener('submit',e=>{e.preventDefault();if(!mOk)return;const r=mOk();if(r==='busy')return;if(typeof r==='string'){$('#merr').textContent=r;return}closeModal()});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modal').hidden)closeModal();else if($('#detail').classList.contains('open'))A['close-detail']()}});
$('#tundo').addEventListener('click',()=>{const f=undoFn;$('#toast').hidden=true;undoFn=null;if(f)f()});
$('#mbody').addEventListener('change',e=>{
  if(e.target.name==='f-type'){const t=e.target.value;document.querySelectorAll('#mbody [data-t]').forEach(el=>{el.hidden=!el.dataset.t.split(' ').includes(t)})}
  else if(e.target.name==='f-per'&&NS){NSper=+e.target.value;$('#mf-box').innerHTML=mfBox(NSper)}
});
$('#mbody').addEventListener('input',e=>{if(e.target.id==='f-pw')updMeter()});
let qT=null;
$('#q').addEventListener('input',e=>{Q=e.target.value;clearTimeout(qT);qT=setTimeout(()=>{if(!S)return;if(page()!=='coffre'){location.hash='#coffre';return}SEL=null;renderList();renderDetail()},120)});
document.getElementById('app').addEventListener('change',async e=>{
  const el=e.target;if(!S)return;
  if(el.name==='ui-theme'){UI.set({theme:el.value});toast('Couleurs : '+({auto:'automatiques',light:'mode clair',dark:'mode sombre'})[el.value]);return}
  if(el.name==='ui-size'){UI.set({size:el.value});toast('Taille du texte : '+({n:'normale',l:'grande',xl:'très grande'})[el.value]);return}
  if(el.id==='sort'){SORT=el.value;renderList()}
  else if(el.id==='r-autolock'){S.prefs.autolock=+el.value;save();toast('Verrouillage automatique : '+el.value+' min')}
  else if(el.id==='r-clip'){S.prefs.clip=+el.value;save();toast('Réglage enregistré')}
  else if(el.id==='f-vault'){const f=el.files[0];el.value='';if(f)importVaultIn(f)}
  else if(el.id==='f-csv'){const f=el.files[0];el.value='';if(f)importCSV(f)}
  else if(el.name==='g-mode'){S.prefs.gen.mode=el.value;GEN=generate(S.prefs.gen);save();rGen()}
  else if(el.dataset&&el.dataset.gen){S.prefs.gen[el.dataset.gen]=el.checked;GEN=generate(S.prefs.gen);save();rGen()}
});
document.getElementById('app').addEventListener('input',e=>{const el=e.target;if(!S)return;
  if(el.id==='g-len'){S.prefs.gen.len=+el.value;GEN=generate(S.prefs.gen);$('#g-lenv').textContent=el.value;$('#gen-out').innerHTML=colorPw(GEN.pw)}
  else if(el.id==='g-words'){S.prefs.gen.words=+el.value;GEN=generate(S.prefs.gen);$('#g-wordsv').textContent=el.value;$('#gen-out').innerHTML=colorPw(GEN.pw)}
});
document.getElementById('app').addEventListener('change',e=>{if(e.target.id==='g-len'||e.target.id==='g-words'){save();rGen()}});
addEventListener('hashchange',()=>{if(S){render();scrollTo(0,0)}});
$('#skip')?.addEventListener('click',()=>$('#main')?.focus());
addEventListener('ui-change',()=>{updTheme();if(S)syncUi()});
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',updTheme);
addEventListener('pagehide',()=>{if(pendingSave){clearTimeout(pendingSave);pendingSave=null;flush()}});

/* ================= démarrage ================= */
async function boot(){
  if(!window.crypto||!crypto.subtle){showGate(head('Navigateur non compatible','Ouvrez cette appli dans Chrome, Edge ou Firefox récent, depuis son adresse https.'));return}
  if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').then(reg=>{reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Nouvelle version prête : elle s’appliquera à la prochaine ouverture.')})})}).catch(()=>{})}
  PAIR=readPair();if(location.hash.startsWith('#lien='))history.replaceState(null,'',location.pathname+location.search);
  const v=await Store.get('vault');
  if(validVault(v)){V=v;gLogin()}else if(PAIR)gPair();else gWelcome();
}
boot();
}
