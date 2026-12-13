/* seance.js — Séances imposées StepCarnet (fichier identique dans Step_EPS_Prof et Step_EPS_Eleve).
   · Lien / QR code : l'enseignant code la séance dans une adresse https://…/Step_EPS_Eleve/#s=… ; l'élève renvoie son résultat
     dans https://…/Step_EPS_Prof/#r=…  → n'importe quel appareil photo de smartphone sait lire ce QR (simple lien web).
   · Lecteur de QR intégré : BarcodeDetector quand le navigateur l'offre, sinon jsQR (chargé à la demande), photo ou saisie en secours.
   · Chronologie : préparation → échauffement → séries × répétitions (travail → minute de pouls → récup) → récup entre séries → retour au calme.
   · Minute de pouls après CHAQUE période de travail : 15 s pour se préparer, 30 s de prise de pouls, 15 s pour noter sa FC.
     Elle est COMPRISE dans la récupération prévue (4 min de récup → 1 min de pouls + 3 min de récupération) ;
     si la récup prévue est inférieure à 1 min (ou absente, après le dernier travail), la minute de pouls est faite quand même. */
const SEQ=(()=>{
const URLS={eleve:new URL('../Step_EPS_Eleve/',location.href).href,prof:new URL('../Step_EPS_Prof/',location.href).href};
const b64e=o=>{const b=new TextEncoder().encode(JSON.stringify(o));let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));return JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))))};
const lien=(t,o)=>(t=='r'?URLS.prof:URLS.eleve)+'#'+t+'='+b64e(o);
/* Lit un texte de QR : renvoie {t:'s'|'r'|'b', o:objet} ou null (b = bloc ou enchaînement de step) */
function lire(txt){const m=/(?:^|[#?&])([srb])=([A-Za-z0-9_-]{8,})/.exec(String(txt||'').trim());if(!m)return null;
 try{const o=b64d(m[2]);if(m[1]=='s'&&o.k=='S'&&o.n>0&&o.w>0)return{t:'s',o};if(m[1]=='r'&&o.k=='R'&&Array.isArray(o.d))return{t:'r',o};if(m[1]=='b'&&o.k=='B'&&typeof o.c=='string')return{t:'b',o}}catch{}return null}
/* QR code en SVG (correction M, ou L si le texte est long) — noir sur blanc, marge de 4 modules : lisible par tous les lecteurs */
function qrSvg(txt){let q=null;for(const ec of['M','L']){try{q=qrcode(0,ec);q.addData(txt,'Byte');q.make();if(q.getModuleCount()<=97||ec=='L')break}catch{q=null}}
 if(!q)throw new Error('Texte trop long pour un QR code');const n=q.getModuleCount(),m=4,W=n+2*m;let p='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x+m} ${y+m}h1v1h-1z`;
 return`<svg class="qr" viewBox="0 0 ${W} ${W}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${W}" height="${W}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`}
/* Durées : « 4:30 », « 4'30 », « 4 min », « 90 » (secondes) */
function dur(v){v=String(v??'').trim().toLowerCase().replace(',','.');if(!v)return 0;let m=/^(\d+(?:\.\d+)?)\s*(?:min|mn|m|')\s*(\d+)?\s*(?:s|")?$/.exec(v);if(m)return Math.round(m[1]*60+(+m[2]||0));
 m=/^(\d+)\s*[:h]\s*(\d{1,2})$/.exec(v);if(m)return+m[1]*60+ +m[2];m=/^(\d+)\s*(?:s|sec|")?$/.exec(v);return m?+m[1]:NaN}
const fmt=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtL=s=>{s=Math.round(s||0);const m=Math.floor(s/60),r=s%60;return m?(m+' min'+(r?' '+String(r).padStart(2,'0')+' s':'')):r+' s'};
function seq(S){const P=[{p:'prep',d:10,l:'Prépare-toi'}];if(S.e>0)P.push({p:'ech',d:S.e,l:'Échauffement'});
 for(let i=1;i<=S.n;i++)for(let j=1;j<=(S.rp||1);j++){P.push({p:'w',d:S.w,l:'Travail',i,j});const der=j==(S.rp||1);
  P.push({p:'pp',d:15,l:'Prépare-toi à prendre ton pouls',i,j},{p:'pc',d:30,l:'Prends ton pouls',i,j},{p:'pr',d:15,l:'Note ta FC · récupération',i,j,fc:1});
  const POULS=60;if(!der&&S.r>POULS)P.push({p:'r',d:S.r-POULS,l:'Récupération',i,j,fc:1});else if(der&&i<S.n&&(S.R||S.r)>POULS)P.push({p:'R',d:(S.R||S.r)-POULS,l:'Récupération entre séries',i,j,fc:1})}
 if(S.rc>0)P.push({p:'rc',d:S.rc,l:'Retour au calme'});return P}
const duree=S=>seq(S).slice(1).reduce((t,x)=>t+x.d,0);
function resume(S){const rp=S.rp||1;return`${S.n} série${S.n>1?'s':''}`+(rp>1?` × ${rp} répétitions (${fmtL(S.w)} travail / ${fmtL(S.r)} récup)`:` de ${fmtL(S.w)}`)
 +' · 1 min de pouls après chaque travail (comprise dans la récup)'+(S.n>1&&(S.R||S.r)?` · récup entre séries ${fmtL(S.R||S.r)}`:'')+(S.e?` · échauffement ${fmtL(S.e)}`:'')+(S.rc?` · retour au calme ${fmtL(S.rc)}`:'')}
function frise(S){const P=seq(S).slice(1),T=P.reduce((t,x)=>t+x.d,0)||1;return`<div class="tl" aria-hidden="true">${P.map(x=>`<i class="p-${x.p}" style="flex:${x.d/T}" title="${x.l} ${fmtL(x.d)}"></i>`).join('')}</div>`}
/* Fenêtre superposée générique */
function modal(html,cls='',onClose){const o=document.createElement('div');o.className='ov '+cls;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML=`<div class="ovb">${html}</div>`;document.body.append(o);const close=()=>{if(!o.isConnected)return;o.remove();document.removeEventListener('keydown',k);onClose?.()},k=e=>{if(e.key=='Escape')close()};
 document.addEventListener('keydown',k);o.addEventListener('click',e=>{if(e.target==o||e.target.closest('[data-x]'))close()});o.close=close;return o}
/* texte = un lien, ou une liste de liens (série de QR codes : « QR 1 / 3 » avec Précédent / Suivant) */
function montrerQR({titre,sous='',texte,aide=''}){const T=[].concat(texte),n=T.length;let k=0;
 const o=modal(`<h2>${esc(titre)}</h2>${sous?`<p>${sous}</p>`:''}${n>1?`<p class="qrn"><b data-qi>QR 1 / ${n}</b> — ils défilent automatiquement (garde le téléphone du professeur face à l'écran jusqu'à la fin)</p>`:''}<div class="qrbox">${qrSvg(T[0])}</div>
 ${n>1?`<div class="bt qrnav"><button class="alt" data-qp>◀ Précédent</button><button class="alt" data-qa>⏸ Pause</button><button data-qs>Suivant ▶</button></div>`:''}${aide?`<p><small>${aide}</small></p>`:''}
 <div class="bt"><button data-fs>⛶ Plein écran</button><button class="alt" data-cp>Copier le lien</button><button class="alt" data-x>Fermer</button></div>`,'ovqr');
 const va=d=>{k=((k+d)%n+n)%n;o.querySelector('.qrbox').innerHTML=qrSvg(T[k]);o.querySelector('[data-qi]').textContent=`QR ${k+1} / ${n}`;};
 if(n>1){let pause=false;o.querySelector('[data-qp]').onclick=()=>va(-1);o.querySelector('[data-qs]').onclick=()=>va(1);const ba=o.querySelector('[data-qa]');ba.onclick=()=>{pause=!pause;ba.textContent=pause?'▶ Reprendre':'⏸ Pause'};const tm=setInterval(()=>{if(!o.isConnected)return clearInterval(tm);if(!pause)va(1)},1500)}
 o.querySelector('[data-fs]').onclick=()=>{const b=o.querySelector('.ovb');b.classList.toggle('big');if(b.classList.contains('big'))o.requestFullscreen?.().catch(()=>{});else document.fullscreenElement&&document.exitFullscreen()};
 o.querySelector('[data-cp]').onclick=async()=>{try{await navigator.clipboard.writeText(T[k]);toast('Lien copié')}catch{prompt('Lien :',T[k])}};return o}
/* Lecteur de QR code. onCode(texte) → {ok, msg} ; continu = la caméra reste ouverte (enseignant qui scanne toute la classe) */
let jsqrP=null;const jsqr=()=>jsqrP??=new Promise((ok,ko)=>{if(window.jsQR)return ok(window.jsQR);const s=document.createElement('script');s.src='js/vendor/jsQR.min.js';s.onload=()=>ok(window.jsQR);s.onerror=()=>{jsqrP=null;ko(new Error('Lecteur QR indisponible hors ligne'))};document.head.append(s)});
async function detecteur(){if('BarcodeDetector'in window){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes('qr_code')){const d=new BarcodeDetector({formats:['qr_code']});return async src=>(await d.detect(src))[0]?.rawValue||null}}catch{}}
 const J=await jsqr(),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 return async src=>{const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;if(!w||!h)return null;const k=Math.min(1,900/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);
  x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height);return J(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'})?.data||null}}
function scanner({titre='Scanner un QR code',continu=false,onCode}){let st=null,on=true,det=null,last='',lastT=0;
 const o=modal(`<h2>${esc(titre)}</h2><div class="scan"><video playsinline muted autoplay></video><i></i></div><p class="smsg" aria-live="polite">Ouverture de la caméra…</p>${continu?'<ol class="slist"></ol>':''}
 <div class="bt"><label class="btn alt">📷 Photo du QR<input type="file" accept="image/*" capture="environment" hidden></label><button class="alt" data-tx>Saisir le lien</button><button data-x>${continu?'Terminer':'Fermer'}</button></div>
 <form class="stx" hidden><label>Lien ou code reçu<input placeholder="https://…#s=…"></label><button>Valider</button></form>`,'ovscan',()=>{on=false;st?.getTracks().forEach(t=>t.stop())});
 const v=o.querySelector('video'),msg=o.querySelector('.smsg'),list=o.querySelector('.slist');
 const say=(t,ok)=>{msg.textContent=t;msg.className='smsg '+(ok===true?'good':ok===false?'bad':'')};
 const vus=new Set();
 const essai=txt=>{if(!txt)return false;if(continu&&vus.has(txt))return false;const n=Date.now();if(txt==last&&n-lastT<4000)return false;last=txt;lastT=n;const r=onCode(txt)||{};say(r.msg||'',!!r.ok);
  if(r.ok){if(continu)vus.add(txt);navigator.vibrate?.(120);if(list){const li=document.createElement('li');li.textContent=r.msg;list.prepend(li)}if(!continu)fin()}return!!r.ok};
 const fin=()=>o.close();
 o.querySelector('[data-tx]').onclick=()=>{const f=o.querySelector('.stx');f.hidden=!f.hidden;f.querySelector('input').focus()};
 o.querySelector('.stx').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');last='';if(essai(i.value.trim()))i.value=''};
 o.querySelector('input[type=file]').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;say('Lecture de la photo…');
  try{det??=await detecteur();const img=new Image();img.src=URL.createObjectURL(f);await img.decode();const t=await det(img);URL.revokeObjectURL(img.src);last='';if(!t)say('Aucun QR code trouvé sur la photo',false);else essai(t)}catch(er){say(er.message,false)}};
 (async()=>{try{det=await detecteur()}catch(er){say(er.message+' — utilise « Saisir le lien ».',false);return}
  if(!navigator.mediaDevices?.getUserMedia){say('Caméra indisponible ici : prends une photo du QR code.',false);return}
  try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}
  catch(er){say(er.name=='NotAllowedError'?"Accès à la caméra refusé : autorise-le dans les réglages du navigateur, ou prends une photo du QR.":'Caméra indisponible : prends une photo du QR code.',false);return}
  if(!on){st.getTracks().forEach(t=>t.stop());return}v.srcObject=st;try{await v.play()}catch{}say(continu?'Vise les QR codes un par un…':'Vise le QR code…');
  const boucle=async()=>{if(!on)return;try{if(v.readyState>=2){const t=await det(v);if(t)essai(t)}}catch{}if(on)setTimeout(boucle,180)};boucle()})();
 return o}
return{URLS,lien,lire,qrSvg,dur,fmt,fmtL,seq,duree,resume,frise,modal,montrerQR,scanner,b64e,b64d}})();
