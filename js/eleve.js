const P='step:profil',S='step:seances',I='step:imposee';let prof=ld(P,null),ses=ld(S,[]),imp=ld(I,null),tab='s',fin=null;
let besoinId=false;
const sv=()=>{localStorage[P]=JSON.stringify(prof);localStorage[S]=JSON.stringify(ses);imp?localStorage[I]=JSON.stringify(imp):localStorage.removeItem(I)};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function show(t){tab=t;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==t||(t=='i'||t=='f')&&b.dataset.t=='s'));
$('#app').innerHTML=((prof&&!besoinId&&t!='p')?`<div class="qui">👤 <b>${esc(prof.prenom)} ${esc(prof.nom)}</b>${prof.classe?' · '+esc(prof.classe):''} <button type="button" class="alt mini" id="chg">Ce n'est pas moi</button></div>`:'')+((!prof||besoinId||t=='p')?vProfil():t=='i'&&imp?vImposee():t=='f'&&fin?vFin():t=='c'?vCarnet():t=='e'?vEnch():vSeance());bind();if($('#ench'))drawE();scrollTo(0,0)}
const vProfil=()=>{const p=besoinId?null:prof;return`<form class="card" id="fp"><h2>${besoinId?'👤 Qui es-tu ?':'Mon identité'}</h2>
<small>${besoinId?"Tu n'es pas identifié(e) dans MesAppsEPS Élève sur cet appareil. Indique ton nom : il servira à toutes tes applis EPS et identifiera tes séances pour ton professeur.":"Ces informations identifient tes séances pour ton professeur. Elles restent sur cet appareil et valent pour toutes tes applis MesAppsEPS Élève."}</small>
<label>NOM<input id="nom" required autocomplete="family-name" value="${esc(p?.nom)}"></label><label>Prénom<input id="prenom" required autocomplete="given-name" value="${esc(p?.prenom)}"></label>
<label>Classe<input id="classe" required placeholder="ex : 1MELEC1" value="${esc(p?.classe)}"></label><button>${besoinId?"C'est moi, continuer":'Enregistrer'}</button></form>`};
const formeR=(id,v=3)=>`<label>${id=='fd'?'Forme en début de séance':'Forme en fin de séance'} : <span id="v${id}">${v} – ${FORME[v]}</span><input type="range" id="${id}" min="1" max="5" value="${v}"></label>`;
const params=l=>`<div class="g"><label>Sexe<select id="sexe" required><option value="">…</option><option value="M" ${l.sexe=='M'?'selected':''}>Masculin</option><option value="F" ${l.sexe=='F'?'selected':''}>Féminin</option></select></label>
<label>Âge<input type="number" id="age" min="10" max="80" required value="${l.age||''}"></label><label>FC repos (bpm)<input type="number" id="fcRepos" min="40" max="100" required value="${l.fcRepos||''}"></label></div>`;
/* ── Carte « séance du professeur » ── */
const vImpCarte=()=>imp?`<div class="card imp"><p class="k">Séance de ton professeur</p><h2>${esc(imp.t||'Séance imposée')}</h2>
<p><b>${OBJ[imp.o]||''}</b> · intensité visée ${imp.i} % · durée ${SEQ.fmtL(SEQ.duree(imp))}</p><p>${SEQ.resume(imp)}</p>${SEQ.frise(imp)}${imp.c?`<p class="res">${esc(imp.c)}</p>`:''}${imp.ench?`<p>🎵 Enchaînement associé : <b>${esc(imp.ench.nom)}</b> (${imp.ench.b.length} bloc${imp.ench.b.length>1?'s':''}) <button type="button" class="alt mini" id="oe">Voir l'enchaînement</button></p>`:''}
<div class="bt"><button id="go">▶ Faire cette séance</button><button class="alt" id="qs">Scanner une autre séance</button><button class="del" id="xi" aria-label="Retirer cette séance">✕</button></div></div>`
:`<div class="card"><h2>Séance de ton professeur</h2><p><small>Ton professeur affiche un QR code : scanne-le pour charger la séance et son chronomètre.</small></p><button id="qs">📷 Scanner le QR code de la séance</button></div>`;
function vSeance(){const l=ses[0]||{};return vImpCarte()+`<form class="card" id="fs"><h2>Séance libre</h2>
<label>Date<input type="date" id="date" required value="${today()}"></label>${formeR('fd')}
<label>Objectif d'entraînement<select id="obj" required><option value="">Choisir…</option>${Object.entries(OBJ).map(([k,v])=>`<option value="${k}" ${l.obj==k?'selected':''}>${v}</option>`).join('')}</select></label>
<h2 style="margin-top:18px">Mes paramètres</h2>${params(l)}
<label>Intensité visée : <span id="vint">${l.int||80}</span> %<input type="range" id="int" min="60" max="100" step="10" value="${l.int||80}"></label>
<small>Karvonen : FCE = FC repos + (FC max − FC repos) × intensité</small>
<h2 style="margin-top:18px">FC à l'effort (bpm)</h2><div class="g">${[1,2,3,4,5].map(i=>`<label>FCE ${i}<input type="number" id="fce${i}" min="0" max="220" inputmode="numeric"></label>`).join('')}</div>
<div class="res" id="res" aria-live="polite"></div>
<label>Ressentis après la séance<textarea id="res2" rows="3" required maxlength="300"></textarea></label>
${formeR('ff')}<button>Enregistrer la séance</button></form>`}
/* ── Séance imposée : avant le chrono ── */
/* Enchaînement affiché pendant le chrono : celui du professeur par défaut, sinon un des miens (en cours ou sauvegardés) */
const enCours=()=>E.cur.b.filter(L=>L.length);
function choixEnch(){const op=[...(imp.ench?.b?.length?[['prof',`${imp.ench.nom} (du professeur)`]]:[]),...(enCours().length?[['cur',`${E.cur.nom||'Mon enchaînement'} (en cours)`]]:[]),...E.enchs.map((x,i)=>[String(i),x.nom])];
 if(!op.length)return'';const bpm=localStorage['step:bpm']??'130';
 return`<label style="margin-top:14px">🎵 Enchaînement à afficher pendant la séance<select id="fen"><option value="">Aucun</option>${op.map(([v,t],i)=>`<option value="${v}" ${i==0&&(v=='prof'||v=='cur')?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
 <label>⏱ Pas à pas au rythme de la musique<select id="fbpm"><option value="">Non : afficher tout l'enchaînement</option>${[110,115,120,125,128,130,132,135,140,145,150].map(v=>`<option value="${v}" ${String(v)==bpm?'selected':''}>${v} BPM${v==130?' (rythme courant en step)':''}</option>`).join('')}</select></label>`}
function enchChoisi(v){if(v=='prof')return imp.ench;if(v=='cur')return{nom:E.cur.nom||'Mon enchaînement',b:enCours()};const x=v!==''&&v!=null?E.enchs[+v]:null;return x?{id:x.id,nom:x.nom,b:x.b}:null}
function vImposee(){const l=ses[0]||{};return`<form class="card imp" id="fi"><p class="k">Séance de ton professeur</p><h2>${esc(imp.t||'Séance imposée')}</h2>
<p><b>${OBJ[imp.o]||''}</b> · intensité visée <b>${imp.i} %</b></p><p>${SEQ.resume(imp)}</p>${SEQ.frise(imp)}${imp.c?`<p class="res">${esc(imp.c)}</p>`:''}
${formeR('fd')}<h2 style="margin-top:18px">Mes paramètres</h2>${params(l)}${choixEnch()}<div class="res" id="res" aria-live="polite"></div>
<div class="bt"><button>▶ Lancer le chronomètre</button><button type="button" class="alt" id="bk">Retour</button></div>
<p><small>Garde ton téléphone près de toi : il bipe et vibre à chaque changement. Pendant les récupérations entre séries, note ta fréquence cardiaque.</small></p></form>`}
/* ── Après le chrono : FC, ressentis, forme ── */
function vFin(){const S=fin.S;return`<form class="card imp" id="ff2"><p class="k">Bilan de la séance</p><h2>${esc(S.t||'Séance imposée')}</h2>
<p>Séries réalisées : <b>${fin.sr} / ${S.n}</b>${fin.sr<S.n?' (séance arrêtée avant la fin)':''}</p>
<h2 style="margin-top:14px">Ma FC après chaque série (bpm)</h2><div class="g">${Array.from({length:S.n},(_,i)=>`<label>Série ${i+1}<input type="number" class="fcs" min="40" max="230" inputmode="numeric" value="${fin.fcs[i]||''}" ${i>=fin.sr?'disabled':''}></label>`).join('')}</div>
<div class="res" id="res" aria-live="polite"></div>
<label>Mes ressentis (difficulté, sensations, ce que je retiens)<textarea id="res2" rows="3" required maxlength="300"></textarea></label>
${formeR('ff')}<button>Enregistrer et envoyer au professeur</button></form>`}
function vCarnet(){const L=ses.slice(0,10).reverse(),ok=ses.filter(s=>calc(s).v=='validé').length;
return`<div class="card"><h2>Mon carnet</h2><div class="s"><div><b>${ses.length}</b>séances</div><div><b>${ses.length?Math.round(ok/ses.length*100):0}%</b>validées</div><div><b>${calc(ses[0]||{}).m||'–'}</b>dernière FC moy.</div></div></div>
${L.length?`<div class="card"><h2>FC moyenne par séance <small>(tirets = FCE visée)</small></h2><div class="bars">${L.map(s=>{const c=calc(s);return`<div style="height:${Math.min(100,c.m/220*100)}%;${c.v=='validé'?'background:var(--mint)':''}"><b>${c.m}</b>${c.t?`<i style="bottom:${c.t/c.m*100}%"></i>`:''}</div>`}).join('')}</div></div>`:''}
<div class="card"><h2>Historique</h2>${ses.map((s,i)=>{const c=calc(s);return`<p style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${new Date(s.date).toLocaleDateString('fr-FR')}</b> · ${OBJ[s.obj]||''} · ${c.m} bpm <span class="pill ${vc(c.v)}">${c.v}</span>
${s.sid?`<br><span class="pill" style="background:var(--v)">Prof : ${esc(s.sti||'séance imposée')}</span> <small>séries ${s.sr}/${s.sn} · FC ${esc(String(s.fcs).replace(/-/g,' · '))}</small>`:''}
${s.ench?`<br><span class="pill" style="background:var(--pink)">🎵 ${esc(s.ench.nom)}</span> <small>${s.ench.b.length} bloc${s.ench.b.length>1?'s':''} de 32 temps</small>`:''}<br><small>${esc(s.res)}</small><br><button class="alt" style="padding:6px 10px;margin:6px 6px 0 0" data-q="${i}">QR pour le prof</button><button class="del" data-d="${i}" aria-label="Supprimer">✕</button></p>`}).join('')||'<small>Aucune séance.</small>'}</div>
<div class="card"><h2>Envoyer mon carnet</h2><div class="bt"><button id="qc" ${ses.length?'':'disabled'}>▦ Montrer mon carnet en QR code</button></div>
<p><small>${ses.length?`Ton professeur scanne ${nbQR()>1?`les <b>${nbQR()} QR codes</b> l'un après l'autre`:'le QR code'} avec StepEPS Prof : tes ${ses.length} séance${ses.length>1?'s':''} arrivent dans son suivi. Pour une seule séance, utilise « QR pour le prof » dans l'historique.`:'Tes séances apparaîtront ici.'}</small></p>
<details class="autres"><summary>Autres formats (fichier)</summary><div class="bt"><button class="alt" id="ex" ${ses.length?'':'disabled'}>Excel (.xlsx)</button><button class="alt" id="exj" ${ses.length?'':'disabled'}>.json</button><button class="alt" id="exc" ${ses.length?'':'disabled'}>.csv</button></div><p><small>À envoyer à ton professeur par l'ENT ou la messagerie.</small></p></details><div class="bt" style="margin-top:12px"><button class="alt" id="mp">Modifier mon identité</button> <button class="alt" id="rz">Tout effacer</button></div></div>`}
/* ── QR code de résultat (lu par l'appli prof ou par n'importe quel appareil photo) ── */
/* ── QR du carnet : identité écrite une fois par QR, séances regroupées sous ~650 caractères par QR (lisible sur un écran de téléphone) ── */
const QRMAX=650;
function liensCarnet(){const C=F.slice(0,3).map(f=>prof?.[f[1]]??''),L=ses.map(s=>F.slice(3).map(f=>s[f[1]]??'')),P=[];let cur=[];
 const lien=(d,i,n)=>SEQ.lien('r',{k:'R',v:2,c:C,d,p:[i,n]});
 for(const r of L){if(cur.length&&lien([...cur,r],99,99).length>QRMAX){P.push(cur);cur=[]}cur.push(r)}if(cur.length)P.push(cur);return P.map((d,i)=>lien(d,i+1,P.length))}
const nbQR=()=>ses.length?liensCarnet().length:0;
function qrCarnet(){if(!ses.length)return;try{const T=liensCarnet();SEQ.montrerQR({titre:'Mon carnet pour le professeur',sous:`<b>${esc(prof.prenom)} ${esc(prof.nom)}</b> · ${esc(prof.classe)} · ${ses.length} séance${ses.length>1?'s':''}`,texte:T,
 aide:T.length>1?`Ton professeur scanne les ${T.length} QR codes avec StepEPS Prof, sans fermer sa caméra : passe au suivant quand il te le dit.`:"Ton professeur le scanne avec l'appli StepEPS Prof."})}catch(e){toast(e.message)}}
function qrProf(s){try{SEQ.montrerQR({titre:'Montre ce QR à ton professeur',sous:`<b>${esc(s.nom)} ${esc(s.prenom)}</b> · ${esc(s.classe)} · ${new Date(s.date).toLocaleDateString('fr-FR')}${s.sti?' · '+esc(s.sti):''}`,
 texte:SEQ.lien('r',{k:'R',v:1,d:F.map(f=>s[f[1]]??'')}),aide:"Ton professeur le scanne avec l'appli Step EPS Prof. Tu peux aussi lui envoyer ton fichier depuis l'onglet Carnet."})}catch(e){toast(e.message)}}
function charger(txt){const r=SEQ.lire(txt);if(!r)return{ok:false,msg:"Ce QR code n'est pas une séance Step EPS"};if(r.t=='b')return recoitQR(r.o);if(r.t!='s')return{ok:false,msg:"C'est un QR de résultat : il se scanne dans l'appli du professeur"};
 if(r.o.cl&&prof?.classe&&norm(r.o.cl).replace(/ /g,'')!=norm(prof.classe).replace(/ /g,''))toast(`Attention : séance prévue pour la classe ${r.o.cl}`);
 imp=prepImp(r.o);sv();setTimeout(()=>show('s'),50);return{ok:true,msg:'Séance chargée : '+(imp.t||'séance imposée')}}
/* ── Chronomètre séquencé ── */
let ac=null;const bip=(f=880,d=.12,on=true)=>{if(!on)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d+.02)}catch{}};
/* Panneau « enchaînement » du chrono : pour chaque bloc, ses pas dans l'ordre avec leur durée en temps (couleur = niveau du pas) */
function panEnch(en,bpm){if(!en?.b?.length)return'';const ferme=localStorage['step:chrEn']=='0';
 return`<div class="chr-en ${ferme?'ferme':''}" id="cE"><div class="chr-eh"><span>🎵 ${esc(en.nom||'Enchaînement')}</span><button type="button" id="cEt">${ferme?'Afficher':'Masquer'}</button></div>
 ${bpm?`<div class="chr-pa" id="cPa" hidden><div class="pa-b" id="paB"></div><div class="pa-n" id="paN"></div><img class="pa-i" id="paI" alt=""><div class="pa-l"><i class="pd"></i>pied droit <i class="pg"></i>pied gauche</div><div class="pa-t" id="paT"></div><div class="pa-s" id="paS"></div><small class="pa-r">${bpm} BPM</small></div>`:''}<div class="chr-eb">${en.b.map((L,i)=>`<div class="chr-bl"><b>Bloc ${i+1} <small>· ${L.reduce((t,id)=>t+(PX[id]?.t||0),0)} temps</small></b><div class="chr-row">${L.map((id,j)=>{const p=PX[id];return p?`<span class="n${p.niv}"><i>${j+1}</i>${esc(p.nom)} <b>${p.t} t</b></span>`:''}).join('')}</div></div>`).join('')}</div></div>`}
function chrono(Sx,done){const Q=SEQ.seq(Sx),tot=Q.reduce((t,x)=>t+x.d,0),fcs=[];let k=0,end=0,left=0,pause=false,son=true,lb=-1,wl=null,iv;
 /* Minute de pouls après chaque travail (seance.js) : l'élève compte ses pulsations 30 s, les note, la FC = pulsations × 2 (dernière valeur de la série retenue) */
 const cps=[];
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
 const lock=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch{}},vis=()=>{if(document.visibilityState=='visible'){lock();tick()}};lock();document.addEventListener('visibilitychange',vis);
 const o=document.createElement('div');o.className='chr';o.setAttribute('role','timer');o.innerHTML=`<div class="chr-top"><span>${esc(Sx.t||'Séance')}</span><button id="cM" aria-label="Couper le son">🔊</button></div>
 <div class="chr-l" id="cL"></div><div class="chr-t" id="cT">0:00</div><div class="chr-n" id="cN"></div><div class="chr-nx" id="cX"></div>
 ${panEnch(Sx.ench,Sx.bpm)}<div class="chr-fc" id="cF" hidden><label>Pulsations comptées en 30 s <small>(série <b id="cFi"></b>)</small><input id="cFv" type="number" inputmode="numeric" min="15" max="120"></label><b class="bpm" id="cFb"></b></div>
 <div class="chr-bar"><i id="cB"></i></div><div class="chr-btn"><button id="cP">⏸ Pause</button><button class="alt" id="cS">Passer ⏭</button><button class="alt" id="cQ">Arrêter</button></div>`;document.body.append(o);const cEt=o.querySelector('#cEt');if(cEt)cEt.onclick=()=>{const f=g('cE').classList.toggle('ferme');cEt.textContent=f?'Afficher':'Masquer';localStorage['step:chrEn']=f?'0':'1'};
 const g=id=>o.querySelector('#'+id),fcIn=g('cFv'),bpm=()=>{const v=+fcIn.value;g('cFb').textContent=v?`= ${v*2} bpm`:''};fcIn.oninput=()=>{const x=Q[k];if(x?.fc){cps[x.i-1]=fcIn.value;fcs[x.i-1]=fcIn.value?String(fcIn.value*2):''}bpm()};
 /* Pas à pas : 1 temps = 60 / BPM s ; l'enchaînement repart du bloc 1 à chaque période de travail et tourne en boucle */
 if(Sx.bpm&&Sx.ench?.b?.length)[...new Set(Sx.ench.b.flat())].forEach(id=>{if(PX[id])new Image().src=`img/pas/s/${PX[id].fiche}.png`});   // images préchargées : pas de clignotement
 const PP=Sx.bpm&&Sx.ench?.b?.length?(()=>{let d=0;const L=[];Sx.ench.b.forEach((B,bi)=>B.forEach((id,j)=>{const t=PX[id]?.t||4;L.push({id,bi,j,n:B.length,d,t});d+=t}));return{L,cyc:d}})():null;let pk='';
 const pasApas=x=>{if(!PP)return;const on=x.p=='w',cE=g('cE');cE?.classList.toggle('pap',on);g('cPa').hidden=!on;if(!on){pk='';return}
  const T=Math.floor(Math.max(0,x.d-(end-Date.now())/1000)*Sx.bpm/60),pos=T%PP.cyc,i=PP.L.findIndex(e=>pos<e.d+e.t),e=PP.L[i],tps=pos-e.d+1,key=i+':'+tps;if(key==pk)return;pk=key;
  const p=PX[e.id],nx=PP.L[(i+1)%PP.L.length],pn=PX[nx.id];g('paB').textContent=`Bloc ${e.bi+1} · pas ${e.j+1} / ${e.n}`;
  const n=g('paN');n.className='pa-n n'+p.niv;n.textContent=p.nom+(p.ch?' ⇄':'');const im=g('paI'),src=`img/pas/s/${p.fiche}.png`;if(!im.src.endsWith(src)){im.src=src;im.alt='Schéma du pas '+p.nom}g('paT').innerHTML=Array.from({length:e.t},(_,k)=>`<i class="${k<tps?'on':''}"></i>`).join('')+`<b>${tps} / ${e.t}</b>`;
  g('paS').textContent=`Ensuite : ${pn.nom} (${pn.t} t)${nx.bi!=e.bi||i==PP.L.length-1?' · bloc '+(nx.bi+1):''}`};
 const entre=()=>{const x=Q[k];lb=-1;const cE=g('cE');if(cE)cE.hidden=['pp','pc','pr'].includes(x.p);bip(x.p=='w'?1320:660,.45,son);navigator.vibrate?.(x.p=='w'?[200,80,200]:400);o.className='chr p-'+x.p+(pause?' pause':'');g('cL').textContent=x.l;
  g('cN').textContent=x.i?`Série ${x.i} / ${Sx.n}`+((Sx.rp||1)>1?` · Répétition ${x.j} / ${Sx.rp}`:''):'';const n=Q[k+1];g('cX').textContent=n?`Ensuite : ${n.l} ${SEQ.fmtL(n.d)}`:'Dernière phase';
  g('cF').hidden=!x.fc;if(x.fc){const neuf=Q[k-1]?.p=='pc';g('cFi').textContent=x.i;fcIn.value=neuf?'':cps[x.i-1]||'';bpm();if(neuf)setTimeout(()=>fcIn.focus(),50)}};
 const sr=()=>{let n=0;Q.forEach((x,i)=>{if(x.p=='w'&&x.j==(Sx.rp||1)&&(i<k||k>=Q.length))n=Math.max(n,x.i)});return n};
 const stop=()=>{clearInterval(iv);document.removeEventListener('visibilitychange',vis);try{wl?.release()}catch{}o.remove()};
 const termine=()=>{k=Q.length;stop();bip(1320,.8,son);navigator.vibrate?.([300,100,300,100,300]);done({fcs,sr:sr()})};
 function tick(){if(pause||k>=Q.length)return;const now=Date.now();let ch=false;while(now>=end){k++;if(k>=Q.length)return termine();end+=Q[k].d*1000;ch=true}if(ch)entre();
  const rem=Math.ceil((end-now)/1000);if(rem<=3&&rem>0&&rem!=lb){lb=rem;bip(880,.12,son)}g('cT').textContent=SEQ.fmt(rem);
  const ela=Q.slice(0,k).reduce((t,x)=>t+x.d,0)+Q[k].d-(end-now)/1000;g('cB').style.width=Math.min(100,ela/tot*100)+'%';pasApas(Q[k])}
 g('cM').onclick=()=>{son=!son;g('cM').textContent=son?'🔊':'🔇'};
 g('cP').onclick=()=>{pause=!pause;if(pause){left=end-Date.now();g('cP').textContent='▶ Reprendre'}else{end=Date.now()+left;g('cP').textContent='⏸ Pause'}o.classList.toggle('pause',pause)};
 g('cS').onclick=()=>{if(pause){pause=false;g('cP').textContent='⏸ Pause'}k++;if(k>=Q.length)return termine();end=Date.now()+Q[k].d*1000;entre();tick()};
 g('cQ').onclick=()=>{if(confirm('Arrêter la séance maintenant ? Tu pourras quand même noter ton bilan.')){stop();done({fcs,sr:sr()})}};
 end=Date.now()+Q[0].d*1000;entre();tick();iv=setInterval(tick,PP?80:200)}
/* ── Événements ── */
function bind(){const q=id=>$('#'+id);
if(q('fp'))q('fp').onsubmit=async e=>{e.preventDefault();const n=x=>q(x).value.trim(),p={nom:n('nom').toUpperCase(),prenom:n('prenom'),classe:n('classe').toUpperCase()};
 try{await window.ELEVE?.definir(p)}catch{}changeEspace(prof,p);prof=p;besoinId=false;sv();show('s');toast(`Bonjour ${p.prenom} 👋`)};
const fo=()=>{['fd','ff'].forEach(x=>q(x)&&(q('v'+x).textContent=q(x).value+' – '+FORME[q(x).value]))};document.querySelectorAll('#fd,#ff').forEach(r=>r.oninput=fo);
const aff=s=>{const c=calc(s);if(q('res'))q('res').innerHTML=`FC max : <b>${c.mx||'–'}</b> · FCE visée : <b>${c.t||'–'}</b> · FC moyenne : <b>${c.m||'–'}</b> bpm<br><span class="pill ${vc(c.v)}">${c.v}</span>`};
if(q('qs'))q('qs').onclick=()=>SEQ.scanner({titre:'Scanner la séance du professeur',onCode:charger});
if(q('go'))q('go').onclick=()=>show('i');if(q('oe'))q('oe').onclick=()=>ouvreEnch(imp.ench);if(q('xi'))q('xi').onclick=()=>{if(confirm('Retirer cette séance du professeur ?')){imp=null;sv();show('s')}};if(q('bk'))q('bk').onclick=()=>show('s');
if(q('fs')){const get=()=>({...prof,date:q('date').value,fd:q('fd').value,obj:q('obj').value,sexe:q('sexe').value,age:q('age').value,fcRepos:q('fcRepos').value,int:q('int').value,
fce1:q('fce1').value,fce2:q('fce2').value,fce3:q('fce3').value,fce4:q('fce4').value,fce5:q('fce5').value,res:q('res2').value.trim(),ff:q('ff').value});
const u=()=>{fo();q('vint').textContent=q('int').value;aff(get())};q('fs').oninput=u;u();
q('fs').onsubmit=e=>{e.preventDefault();if(!get().fce1&&!get().fce2&&!get().fce3){toast('Saisis au moins une FCE');return}const s=get();ses.unshift(s);sv();toast('Séance enregistrée ✔');show('c');qrProf(s)}}
if(q('fi')){const get=()=>({sexe:q('sexe').value,age:q('age').value,fcRepos:q('fcRepos').value,int:imp.i});const u=()=>{fo();aff({...get(),fce1:''})};q('fi').oninput=u;u();
q('fi').onsubmit=e=>{e.preventDefault();const pre={...get(),fd:q('fd').value,date:today()},en=enchChoisi(q('fen')?.value),Sx={...imp};if(en?.b?.length)Sx.ench=en;else delete Sx.ench;const bp=q('fbpm')?.value;if(q('fbpm'))localStorage['step:bpm']=bp;if(en&&bp)Sx.bpm=+bp;chrono(Sx,r=>{fin={S:Sx,pre,...r};show('f')})}}
if(q('ff2')){const get=()=>{const S=fin.S,f=[...document.querySelectorAll('.fcs')].map(i=>i.value.trim()).slice(0,fin.sr),ff=f.filter(Boolean);
 return{...prof,date:fin.pre.date,fd:fin.pre.fd,obj:String(S.o),sexe:fin.pre.sexe,age:fin.pre.age,fcRepos:fin.pre.fcRepos,int:String(S.i),
 fce1:ff[0]||'',fce2:ff[1]||'',fce3:ff[2]||'',fce4:ff[3]||'',fce5:ff[4]||'',res:q('res2').value.trim(),ff:q('ff').value,sid:S.id,sti:S.t||'',...(S.ench?{ench:S.ench}:{}),sn:String(S.n),sr:String(fin.sr),fcs:f.map(x=>x||'?').join('-').replace(/(-\?)+$/,'')}};
 q('ff2').oninput=()=>{fo();aff(get())};aff(get());
 q('ff2').onsubmit=e=>{e.preventDefault();const s=get(),i=ses.findIndex(x=>x.sid==s.sid&&x.date==s.date);if(i>=0)ses.splice(i,1);ses.unshift(s);imp=null;fin=null;sv();toast('Séance enregistrée ✔');show('c');qrProf(s)}}
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Supprimer cette séance ?')){ses.splice(+b.dataset.d,1);sv();show('c')}});
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>qrProf(ses[+b.dataset.q]));if(q('qc'))q('qc').onclick=qrCarnet;
const nom=x=>`Step_${prof.nom}_${prof.prenom}_${prof.classe}.${x}`.replace(/\s+/g,'-');
if(q('ex'))q('ex').onclick=()=>partage(nom('xlsx'),XL.write([HEAD,...ses.map(rowOf)],'Step'),XL.MIME);
if(q('exj'))q('exj').onclick=()=>partage(nom('json'),JSON.stringify({app:'StepCarnet',version:1,eleve:prof,seances:ses},null,1),'application/json');
if(q('exc'))q('exc').onclick=()=>partage(nom('csv'),csvOut([HEAD,...ses.map(rowOf)]),'text/csv');
if(q('mp'))q('mp').onclick=()=>show('p');if(q('chg'))q('chg').onclick=()=>{window.ELEVE?.changer();besoinId=true;show('p')};
if(q('rz'))q('rz').onclick=()=>{window.ELEVE?.changer();if(confirm('Effacer toutes tes séances et ton identité de cet appareil ?')){ses=[];prof=null;imp=null;localStorage.removeItem(P);localStorage.removeItem(S);localStorage.removeItem(I);show('s')}}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.t));
/* Séance reçue par lien (QR lu avec l'appareil photo du téléphone) */
function lienRecu(){if(!/[#&][srb]=/.test(location.hash))return;const r=SEQ.lire(location.hash);history.replaceState(null,'',location.pathname+location.search);
 if(r?.t=='s'){imp=prepImp(r.o);sv();toast('Séance du professeur chargée ✔')}else if(r?.t=='b'){const x=recoitQR(r.o);toast(x.msg);if(x.ok)setTimeout(()=>show('e'),60)}else toast('Lien de séance illisible')}
/* Séance reçue du professeur : l'enchaînement joint arrive en code compact (champ x : « nom|codes ») */
function prepImp(o){if(o.x){const i=o.x.indexOf('|'),b=PASC.dec(o.x.slice(i+1));if(b.length)o.ench={nom:o.x.slice(0,i)||'Enchaînement du professeur',b};delete o.x}return o}
/* Ouvre un enchaînement dans l'onglet Enchaînement (copie dans « Mes enchaînements » s'il n'y est pas) */
function ouvreEnch(x){if(!x?.b?.length)return;const cle=JSON.stringify(x.b);let s=E.enchs.find(e=>JSON.stringify(e.b)==cle);
 if(!s){s={id:uid(),nom:x.nom,b:x.b.map(L=>[...L]),date:today()};E.enchs.unshift(s)}E.cur={id:s.id,nom:s.nom,b:s.b.map(L=>[...L])};act=0;svE();show('e');toast(`« ${s.nom} » ouvert ✔`)}
/* Branchements de l'outil d'enchaînement (js/enchainement.js) */
window.ENCH_CIBLES=()=>[...ses.map((s,i)=>[String(i),`${new Date(s.date).toLocaleDateString('fr-FR')} · ${s.sti||OBJ[s.obj]||'séance libre'}${s.ench?' (déjà : '+s.ench.nom+')':''}`]),...(imp?[['imp','Séance du professeur à faire : '+(imp.t||'séance imposée')]]:[])];
window.ENCH_ASSOCIE=(v,lien)=>{let lab;if(v=='imp'){imp.ench=lien;lab='séance du professeur'}else{const S=ses[+v];S.ench=lien;lab='séance du '+new Date(S.date).toLocaleDateString('fr-FR')}sv();return lab};
/* Modèle importé (fichier ou bibliothèque) : blocs et enchaînements rangés, première séance chargée comme séance à faire */
window.ENCH_IMPORT=m=>{ajouteModele(m);let t=BIB.resume(m)+' importé(s) ✔';if(m.seances.length){imp=m.seances[0];sv();t+=` · séance « ${imp.t||'séance'} » prête dans l'onglet Séance`}if($('#ench'))drawE();toast(t)};
/* ── Identité : celle du portail MesAppsEPS Élève (eleve-core.js), commune aux applis élèves de l'appareil.
   Tablette partagée : le carnet et les enchaînements sont rangés par élève et retrouvés quand il se réidentifie. ── */
const cleId=p=>p?norm(p.nom+' '+p.prenom).replace(/\s+/g,'_'):'',ESP=['step:seances','step:ench'];
function changeEspace(a,b){if(a&&cleId(a)==cleId(b))return;const range=ESP.some(k=>localStorage.getItem(k+'@'+cleId(b))!=null);
 if(a)ESP.forEach(k=>{const v=localStorage.getItem(k);v!=null?localStorage.setItem(k+'@'+cleId(a),v):localStorage.removeItem(k+'@'+cleId(a))});else if(!range)return;
 ESP.forEach(k=>{const v=localStorage.getItem(k+'@'+cleId(b));v!=null?localStorage.setItem(k,v):localStorage.removeItem(k);localStorage.removeItem(k+'@'+cleId(b))});
 ses=ld(S,[]);E=ld(EK,null)||{cur:{nom:'',b:[[]]},blocs:[],enchs:[]};E.cur??={nom:'',b:[[]]};E.blocs??=[];E.enchs??=[];if(!E.cur.b?.length)E.cur.b=[[]];act=0;fin=null}
async function identite(){if(!window.ELEVE)return;let c=null;try{c=await ELEVE.courant()}catch{}
 if(!c){if(!besoinId){besoinId=true;show(tab)}return}const p={nom:c.nom.toUpperCase(),prenom:c.prenom,classe:(c.classe||prof?.classe||'').toUpperCase()};
 if(!prof||besoinId||cleId(prof)!=cleId(p)||prof.classe!=p.classe){changeEspace(prof,p);prof=p;besoinId=false;sv();show(tab=='p'?'s':tab)}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')identite()});identite();
lienRecu();BIB.depuisLien(window.ENCH_IMPORT);addEventListener('hashchange',()=>{lienRecu();BIB.depuisLien(window.ENCH_IMPORT);show(tab)});show('s');
