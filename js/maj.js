/* maj.js — fichier identique dans Step_EPS_Eleve et Step_EPS_Prof.
   Version affichée, vérification des mises à jour au lancement, proposition d'installation à la première ouverture.
   La version de référence est APP_VERSION dans version.js (seul endroit à modifier ; sw.js s'en sert aussi pour le cache hors ligne).
   Réglages sur la balise : <script src="js/maj.js" data-nom="StepCarnet" data-cache="step-eleve-" data-icone="icons/…png"
     data-cles="step:profil,step:seances" (données qui signalent un utilisateur existant) data-donnees="Tes séances…"></script> */
(function(){
const SC=document.currentScript?.dataset||{},NOM=SC.nom||document.title,CACHE=SC.cache||'step-',ICO=SC.icone||'',CLES=(SC.cles||'').split(',').filter(Boolean),DON=SC.donnees||'Tes données restent sur ton appareil';
const VL=typeof APP_VERSION=='string'?APP_VERSION:'0',SEG=(location.pathname.split('/').filter(Boolean)[0]||'racine').toLowerCase();
const KA='maj:accueil:'+SEG,KV='maj:verif:'+SEG,KE='maj:essai:'+SEG,KNV='EPS_NV_'+SEG,KFOOT='EPS_INSTALL_PLUS_TARD:'+SEG;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const cmp=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true}catch{return false}};
const ua=navigator.userAgent||'',ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let evt=null;
addEventListener('beforeinstallprompt',e=>{evt=e;majBouton()});addEventListener('appinstalled',()=>{evt=null;set(KA,'installee');fermerIns();ligne()});

/* ── Ligne de version en bas de page ── */
let base0=null;
function ligne(){const p=document.getElementById('ver');if(!p)return;base0??=p.innerHTML;
 p.innerHTML=`${base0} <small>· ${NOM} <b>v${VL}</b></small><br><button type="button" class="alt mini" id="vchk">Vérifier les mises à jour</button>${standalone()?'':' <button type="button" class="alt mini" id="vins">📲 Installer l\'appli</button>'}`;
 document.getElementById('vchk').onclick=()=>verifier(true);const b=document.getElementById('vins');if(b)b.onclick=installer}

/* ── Vérification de version : lit version.js en ligne et compare ── */
let enCours=false;
async function verifier(manuel){if(enCours)return;enCours=true;const b=document.getElementById('vchk');if(b&&manuel){b.disabled=true;b.textContent='Vérification…'}
 try{if(!navigator.onLine)throw Error('hors ligne');const r=await fetch('version.js',{cache:'no-cache'});if(!r.ok)throw Error(r.status);
  const m=(await r.text()).match(/APP_VERSION\s*=\s*["']([\d.]+)["']/);if(!m)throw Error('version illisible');set(KV,String(Date.now()));
  if(cmp(m[1],VL)>0){const es=essai();if(es&&es.v==m[1]&&Date.now()-es.t<15*6e4){if(manuel)toast(`La v${m[1]} est en cours de publication : réessaie dans quelques minutes`)}else bandeau(m[1])}
  else if(manuel)toast(`✔ Tu as la dernière version (v${VL})`)}
 catch(e){if(manuel)toast('Pas de connexion : impossible de vérifier les mises à jour')}
 finally{enCours=false;if(b){b.disabled=false;b.textContent='Vérifier les mises à jour'}}}
function bandeau(vn){if(document.getElementById('majb'))return;const d=document.createElement('div');d.id='majb';d.dataset.v=vn;d.setAttribute('role','alert');
 d.innerHTML=`<div><b>Nouvelle version v${vn} disponible</b><small>Tu as la v${VL}. Tes données sont conservées.</small></div><button type="button" id="majgo">Mettre à jour</button><button type="button" class="alt" id="majx" aria-label="Plus tard">Plus tard</button>`;
 document.body.append(d);d.querySelector('#majx').onclick=()=>d.remove();d.querySelector('#majgo').onclick=()=>mettreAJour(d)}
const essai=()=>{try{return JSON.parse(get(KE))}catch{return null}};
async function mettreAJour(d){set(KE,JSON.stringify({v:d.dataset.v,t:Date.now()}));const go=d.querySelector('#majgo');go.disabled=true;go.textContent='Mise à jour…';let fait=false;const recharge=()=>{if(!fait){fait=true;location.reload()}};
 try{const reg=await navigator.serviceWorker?.getRegistration();if(reg){navigator.serviceWorker.addEventListener('controllerchange',recharge);await reg.update();
   const k=await caches.keys();await Promise.all(k.filter(x=>x.startsWith(CACHE)).map(x=>caches.delete(x)))}}catch{}
 setTimeout(recharge,2500)}

/* ── Proposition d'installation ── */
let ov=null;
function fermerIns(){if(ov){ov.remove();ov=null}}
function majBouton(){const b=ov?.querySelector('#insgo');if(b){b.hidden=false;ov.querySelector('#insaide').hidden=true;ov.querySelector('#insno').textContent='Plus tard'}}
function installer(){if(standalone())return toast(NOM+' est déjà installée sur cet appareil');if(ov)return;
 ov=document.createElement('div');ov.className='ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','instit');
 const aide=ios?`Dans <b>Safari</b> : touche le bouton <b>Partager</b> (carré avec une flèche vers le haut), puis <b>« Sur l'écran d'accueil »</b> et <b>Ajouter</b>.`
  :`Ouvre le <b>menu du navigateur</b> (⋮ ou ☰), puis choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.`;
 ov.innerHTML=`<div class="ovb ins">${ICO?`<img src="${ICO}" alt="" width="72" height="72">`:''}<h2 id="instit">Installe ${NOM} sur ton appareil</h2>
 <ul><li>Un accès en un geste depuis l'écran d'accueil, comme une vraie appli</li><li>Elle fonctionne <b>sans réseau</b>, même au gymnase</li><li>${DON}</li></ul>
 <p class="res" id="insaide" ${evt?'hidden':''}>${aide}</p>
 <div class="bt"><button type="button" id="insgo" ${evt?'':'hidden'}>📲 Installer</button><button type="button" class="alt" id="insno">${evt?'Plus tard':'J\'ai compris'}</button></div>
 <p><small>Tu pourras l'installer plus tard avec le bouton « Installer l'appli » en bas de page.</small></p></div>`;
 document.body.append(ov);ov.querySelector('#insno').onclick=fermerIns;ov.onclick=e=>{if(e.target==ov)fermerIns()};
 ov.querySelector('#insgo').onclick=async()=>{if(!evt)return;const e=evt;evt=null;e.prompt();try{const c=await e.userChoice;if(c?.outcome=='accepted')set(KA,'installee')}catch{}fermerIns()}}

/* ── Au lancement ── */
function lancement(){ligne();const es=essai();if(es&&cmp(VL,es.v)>=0){try{localStorage.removeItem(KE)}catch{}setTimeout(()=>toast(`✔ ${NOM} est à jour (v${VL})`),600)}if(standalone())set(KA,get(KA)||'installee');
 /* Première ouverture : on propose l'installation (et pas la fenêtre « Nouveautés », inutile pour un nouvel utilisateur) */
 const neuf=!get(KA)&&!get(KNV)&&!CLES.some(k=>get(k));
 if(neuf){set(KNV,VL);set(KFOOT,String(Date.now()));set(KA,'propose');if(!standalone())setTimeout(installer,700)}else if(!get(KA))set(KA,'ancien');
 setTimeout(()=>verifier(false),neuf?4000:1500);
 /* Appli restée ouverte en arrière-plan : nouvelle vérification au retour, au plus une fois par heure */
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&Date.now()-(+get(KV)||0)>36e5)verifier(false)})}
document.readyState=='loading'?document.addEventListener('DOMContentLoaded',lancement):lancement();
})();
