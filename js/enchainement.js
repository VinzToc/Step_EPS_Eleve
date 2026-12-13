/* ── Outil d'enchaînement : composer des blocs de 32 temps à partir du répertoire des pas (js/pas.js) ──
   Fichier identique dans Step_EPS_Eleve et Step_EPS_Prof. Stockage local (clé step:ench) : cur = enchaînement en cours, blocs / enchs = sauvegardes.
   Branchements fournis par l'appli : ENCH_CIBLES() → [[valeur, libellé]] des séances associables ; ENCH_ASSOCIE(valeur, {id,nom,b}) → libellé ;
   ENCH_BIBLIO = true pour proposer « Proposer à la bibliothèque » ; ENCH_IMPORT(modèle lu par BIB.lire) pour traiter aussi les séances d'un modèle. */
const EK='step:ench',MAXB=5,BT=32,NIV={1:'Pas de base',2:'Variante',3:'Variante en tournant',4:'Variante haute intensité (HIA)'};
const PX=Object.fromEntries(PAS.map(p=>[p.id,p]));
let E=ld(EK,null)||{cur:{nom:'',b:[[]]},blocs:[],enchs:[]},act=0,drag=null;
E.cur??={nom:'',b:[[]]};E.blocs??=[];E.enchs??=[];if(!E.cur.b?.length)E.cur.b=[[]];
const svE=()=>localStorage[EK]=JSON.stringify(E);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const tps=L=>L.reduce((t,id)=>t+(PX[id]?.t||0),0),reste=L=>BT-tps(L);
const tdy=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
/* Mini-frise colorée d'un bloc (pour les listes) */
const frise=L=>`<div class="mf">${L.map(id=>`<i class="n${PX[id]?.niv}" style="width:${PX[id]?.t/BT*100}%" title="${esc(PX[id]?.nom)}"></i>`).join('')}</div>`;
const tuile=(p,cls,extra='')=>`<div class="tile n${p.niv} t${p.t>4?8:4} ${cls}" ${extra} tabindex="0" role="button" aria-label="${esc(p.nom)}, ${p.t} temps${p.ch?', change de pied':''}"><span class="tn">${esc(p.nom)}</span><span class="tm">${p.t} t${p.ch?' · ⇄':''}</span><button class="inf" data-inf="${p.id}" type="button">infos</button></div>`;

function vEnch(){return'<div id="ench"></div>'}
function drawE(){const el=$('#ench');if(!el)return;const C=E.cur,B=C.b;if(act>=B.length)act=B.length-1;const ra=reste(B[act]);
 const tot=B.reduce((t,L)=>t+tps(L),0),comp=B.filter(L=>tps(L)==BT).length;
 const grp=[[4,0,'4 temps · sans changement de pied'],[4,1,'4 temps · avec changement de pied'],[8,0,'8 temps · sans changement de pied'],[8,1,'8 temps · avec changement de pied']];
 const ops=typeof ENCH_CIBLES=='function'?ENCH_CIBLES():[];
 el.innerHTML=`<div class="card"><h2>Mon enchaînement</h2>
 <label>Nom de l'enchaînement<input id="en" maxlength="40" placeholder="ex : Enchaînement de Léa" value="${esc(C.nom)}"></label>
 <p class="sum"><b>${B.length}</b> bloc${B.length>1?'s':''} sur ${MAXB} · <b>${comp}</b> complet${comp>1?'s':''} · <b>${tot}</b> temps au total</p>
 <small>Chaque bloc doit faire exactement <b>32 temps</b>. Glisse un pas sur un bloc, ou touche un pas pour l'ajouter au bloc sélectionné.</small>
 ${B.map((L,i)=>{const n=tps(L);return`<div class="bloc ${i==act?'act':''}" data-b="${i}"><div class="bh"><b>Bloc ${i+1}</b> <span class="pill ${n==BT?'ok':n?'warn':''}">${n} / 32 temps</span>
  <span class="bba"><button class="alt mini" data-bs="${i}" type="button">Sauvegarder</button><button class="alt mini" data-bp="${i}" type="button">Partager…</button>${B.length>1?`<button class="del" data-bx="${i}" type="button" aria-label="Supprimer le bloc ${i+1}">✕</button>`:''}</span></div>
  <div class="bz" data-b="${i}" aria-label="Bloc ${i+1} : ${n} temps sur 32">${L.map((id,j)=>{const p=PX[id];return p?`<div class="pp n${p.niv}" data-b="${i}" data-j="${j}" style="width:${p.t/BT*100}%" title="${esc(p.nom)}"><b>${j+1}</b><span>${esc(p.nom)}</span></div>`:''}).join('')}${n?'':'<em>Dépose tes pas ici</em>'}</div>
  ${L.length?`<ol class="pl">${L.map((id,j)=>`<li><span class="d n${PX[id].niv}"></span>${esc(PX[id].nom)} <small>${PX[id].t} t${PX[id].ch?' ⇄':''}</small><button type="button" data-rm="${i}:${j}" aria-label="Retirer ${esc(PX[id].nom)}">✕</button></li>`).join('')}</ol>`:''}<small>${n==BT?'✔ Bloc complet':`Il reste <b>${BT-n}</b> temps`}${n&&L.some(id=>PX[id].ch)?' · ⇄ = change de pied directeur':''}</small></div>`}).join('')}
 <button id="addb" type="button" ${B.length>=MAXB?'disabled':''}>+ Ajouter un bloc</button>${B.length>=MAXB?' <small>5 blocs au maximum</small>':''}
 </div>
 <div class="card" id="pal"><div class="actb" id="actb"><b>Bloc ${act+1}</b> sélectionné · ${ra?`reste <b>${ra}</b> temps`:'complet ✔'}</div>
 <h2 style="margin-top:10px">Les pas</h2><div class="leg">${[1,2,3,4].map(n=>`<span><i class="n${n}"></i>${NIV[n]}</span>`).join('')}<span>⇄ change de pied</span></div>
 ${grp.map(([t,ch,ti])=>`<h3>${ti}</h3><div class="tiles">${PAS.filter(p=>!p.perso&&p.t==t&&p.ch==ch).sort((a,b)=>a.niv-b.niv).map(p=>tuile(p,p.t>ra?'no':'',`data-p="${p.id}"`)).join('')}</div>`).join('')}
 ${PAS.some(p=>p.perso)||window.PAS_EDIT?`<h3>⭐ Pas personnalisés</h3><div class="tiles">${PAS.filter(p=>p.perso).sort((a,b)=>a.t-b.t||a.niv-b.niv).map(p=>tuile(p,p.t>ra?'no':'',`data-p="${p.id}"`)).join('')}</div>${window.PAS_EDIT?`<div class="bt" style="margin-top:8px"><button type="button" class="alt" id="pnew">➕ Créer un pas</button></div>`:''}`:''}</div>
 <div class="card"><h2>Enregistrer mon enchaînement</h2><div class="bt"><button id="es" type="button">Sauvegarder l'enchaînement</button><button class="alt" id="ep" type="button">Partager…</button><button class="alt" id="enw" type="button">Nouveau</button></div>
 <label>Associer à une séance<select id="eas"><option value="">${ops.length?'Choisir une séance…':'Aucune séance pour l\'instant'}</option>${ops.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('')}</select></label><button class="alt" id="ea" type="button" ${ops.length?'':'disabled'}>Associer cet enchaînement à la séance</button></div>
 <div class="card"><h2>Mes blocs sauvegardés</h2>${E.blocs.map((s,i)=>`<div class="sv"><div><b>${esc(s.nom)}</b> <small>${tps(s.p)} temps</small>${frise(s.p)}</div><div class="bt"><button class="mini" data-ku="${i}" type="button">Utiliser</button><button class="alt mini" data-kp="${i}" type="button">Partager…</button><button class="del" data-kx="${i}" type="button" aria-label="Supprimer ${esc(s.nom)}">✕</button></div></div>`).join('')||'<small>Aucun bloc sauvegardé : utilise « Sauvegarder » sur un bloc.</small>'}
 <h2 style="margin-top:18px">Mes enchaînements</h2>${E.enchs.map((s,i)=>`<div class="sv"><div><b>${esc(s.nom)}</b> <small>${s.b.length} bloc${s.b.length>1?'s':''}${s.seance?' · séance du '+esc(s.seance):''}</small>${s.b.map(frise).join('')}</div><div class="bt"><button class="mini" data-xo="${i}" type="button">Ouvrir</button><button class="alt mini" data-xp="${i}" type="button">Partager…</button><button class="del" data-xx="${i}" type="button" aria-label="Supprimer ${esc(s.nom)}">✕</button></div></div>`).join('')||'<small>Aucun enchaînement sauvegardé.</small>'}
 <div class="bt" style="margin-top:14px"><button class="alt" id="eq" type="button">📷 Scanner un bloc (QR)</button><button class="alt" id="ei" type="button">Importer un modèle (.json)</button></div><input type="file" id="eif" accept=".json,application/json" multiple hidden></div>`;
 bindE()}

/* ── Ajout / déplacement avec la règle des 32 temps ── */
function ajoute(id,b,j){const L=E.cur.b[b],p=PX[id];if(!L||!p)return false;if(p.t>reste(L)){toast(`Pas trop long : il reste ${reste(L)} temps dans le bloc ${b+1}`);navigator.vibrate?.(120);return false}
 L.splice(j??L.length,0,id);act=b;svE();drawE();if(tps(L)==BT)toast(`Bloc ${b+1} complet : 32 temps ✔`);return true}
function deplace(fb,fj,b,j){const S=E.cur.b[fb],id=S[fj],T=E.cur.b[b];if(fb==b){S.splice(fj,1);if(j>fj)j--;S.splice(j,0,id);svE();drawE();return}
 if(PX[id].t>reste(T)){toast(`Pas trop long : il reste ${reste(T)} temps dans le bloc ${b+1}`);navigator.vibrate?.(120);return}S.splice(fj,1);T.splice(j,0,id);act=b;svE();drawE()}
const insIdx=(bz,x,skip)=>{const K=[...bz.querySelectorAll('.pp')].filter(e=>e!==skip);let i=K.findIndex(e=>{const r=e.getBoundingClientRect();return x<r.left+r.width/2});if(i<0)i=K.length;
 if(skip&&+skip.dataset.b==+bz.dataset.b&&i>=+skip.dataset.j)i++;return i};

/* ── Glisser-déposer (souris et doigt : appui long 0,2 s puis glisser) ── */
function dragStart(src,el,x,y){const g=el.cloneNode(true),r=el.getBoundingClientRect();g.classList.add('ghost');g.querySelectorAll('button').forEach(b=>b.remove());g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.append(g);
 drag={src,el,g,dx:x-r.left,dy:y-r.top,x,y,t:null};el.classList.add('dragging');navigator.vibrate?.(15);dragMove(x,y);(function au(){if(!drag)return;const m=70,v=drag.y<m?-14:drag.y>innerHeight-m?14:0;if(v){scrollBy(0,v);dragMove(drag.x,drag.y)}requestAnimationFrame(au)})()}
function dragMove(x,y){const d=drag;d.x=x;d.y=y;d.g.style.left=x-d.dx+'px';d.g.style.top=y-d.dy+'px';const h=document.elementFromPoint(x,y),t=h?.closest('.bz,#actb,#pal');
 document.querySelectorAll('.bz.ok,.bz.ko,#actb.ok,#actb.ko').forEach(e=>e.classList.remove('ok','ko'));d.t=t;if(!t||t.id=='pal')return;
 const b=t.id=='actb'?act:+t.dataset.b,p=PX[d.src.id],fits=d.src.b===b||p.t<=reste(E.cur.b[b]);(t.id=='actb'?t:t).classList.add(fits?'ok':'ko')}
function dragEnd(){const d=drag;drag=null;d.g.remove();d.el.classList.remove('dragging');document.querySelectorAll('.ok,.ko').forEach(e=>e.classList.remove('ok','ko'));const t=d.t;
 if(!t)return;if(t.id=='pal'){if(d.src.b!=null){E.cur.b[d.src.b].splice(d.src.j,1);svE();drawE();toast('Pas retiré du bloc')}return}
 const b=t.id=='actb'?act:+t.dataset.b,j=t.id=='actb'?E.cur.b[b].length:insIdx(t,d.x,d.src.b!=null?d.el:null);
 d.src.b!=null?deplace(d.src.b,d.src.j,b,j):ajoute(d.src.id,b,j)}
function srcOf(e){if(e.target.closest('button,input,select,textarea'))return null;const el=e.target.closest('.tile[data-p],.pp');if(!el)return null;
 return{el,src:el.dataset.p?{id:el.dataset.p}:{id:E.cur.b[+el.dataset.b][+el.dataset.j],b:+el.dataset.b,j:+el.dataset.j}}}
function tap(s){if(s.src.b==null)ajoute(s.src.id,act);else{act=s.src.b;drawE()}}
let pend=null;
function initDnD(){if(initDnD.ok)return;initDnD.ok=1;
 document.addEventListener('mousedown',e=>{if(e.button||!$('#ench'))return;const s=srcOf(e);if(!s)return;e.preventDefault();pend={...s,x:e.clientX,y:e.clientY}});
 document.addEventListener('mousemove',e=>{if(drag)return dragMove(e.clientX,e.clientY);if(pend&&Math.hypot(e.clientX-pend.x,e.clientY-pend.y)>5){dragStart(pend.src,pend.el,e.clientX,e.clientY);pend=null}});
 document.addEventListener('mouseup',()=>{if(drag)dragEnd();else if(pend)tap(pend);pend=null});
 document.addEventListener('touchstart',e=>{if(!$('#ench')||e.touches.length>1)return;const s=srcOf(e);if(!s)return;const T=e.touches[0];
  pend={...s,x:T.clientX,y:T.clientY,tm:setTimeout(()=>{if(pend){dragStart(pend.src,pend.el,pend.x,pend.y);pend=null}},200)}},{passive:true});
 document.addEventListener('touchmove',e=>{const T=e.touches[0];if(drag){e.preventDefault();dragMove(T.clientX,T.clientY)}else if(pend&&Math.hypot(T.clientX-pend.x,T.clientY-pend.y)>8){clearTimeout(pend.tm);pend=null}},{passive:false});
 document.addEventListener('touchend',e=>{if(drag){e.preventDefault();dragEnd()}else if(pend){clearTimeout(pend.tm);e.preventDefault();tap(pend);pend=null}},{passive:false});
 document.addEventListener('touchcancel',()=>{if(drag)dragEnd();if(pend)clearTimeout(pend.tm);pend=null});
 /* Android / iOS : pas de menu contextuel (copier, image, partager…) ni de sélection de texte pendant l'appui long */
 const surPas=e=>e.target.closest?.('.tile,.pp,.bz,#actb,.ghost');
 ['contextmenu','selectstart','dragstart'].forEach(t=>document.addEventListener(t,e=>{if(surPas(e))e.preventDefault()}));
 document.addEventListener('keydown',e=>{if(!$('#ench')||!(e.key=='Enter'||e.key==' '))return;const el=e.target.closest?.('.tile[data-p]');if(el){e.preventDefault();ajoute(el.dataset.p,act)}})}

/* ── Fiche « infos » d'un pas ── */
function infos(id){const p=PX[id],f={d:[],r:[],c:[],n:[],...FICHES[p.fiche]},src=p.perso?p.img:`img/pas/${p.fiche}.png`,o=document.createElement('div'),base=PAS.find(x=>x.id==p.fiche);o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 const li=(t,L,ord)=>L?.length?`<h3>${t}</h3><${ord?'ol':'ul'}>${L.map(x=>`<li>${esc(x)}</li>`).join('')}</${ord?'ol':'ul'}>`:'';
 o.innerHTML=`<div class="ovb fiche"><div class="fh n${p.niv}"><h2>${esc(p.nom)}</h2><span>${p.t} temps · ${NIV[p.niv]}${p.ch?' · change de pied directeur':' · même pied directeur'}</span></div>
 ${p.var?`<p class="res">${esc(p.var)}<br><small>Fiche de référence : <b>${esc(base?.nom||'')}</b></small></p>`:''}
 ${li('Description',f.d,1)}${f.n.length?`<p class="nt">${f.n.map(esc).join('<br>')}</p>`:''}
 ${p.perso&&!f.d.length&&!f.r.length&&!f.c.length&&!src?`<p class="res">⭐ Pas personnalisé${window.PAS_EDIT?' : complète sa fiche avec « Modifier ».':' reçu de ton professeur.'}</p>`:''}
 ${src?`<h3>Schéma</h3><img class="sch" src="${src}" alt="Schéma des appuis du pas ${esc(base?.nom||p.nom)} : pied droit en vert, pied gauche en rouge, numéros = temps">`:''}
 ${li('Repères',f.r)}${li('Critères de réalisation',f.c)}
 <div class="bt" style="margin-top:14px"><button type="button" id="ia">Ajouter au bloc ${act+1}</button>${p.perso&&window.PAS_EDIT?`<button type="button" class="alt" id="im">✏️ Modifier</button><button type="button" class="del" id="ix" aria-label="Supprimer ce pas">✕</button>`:''}<button type="button" class="alt" id="ic">Fermer</button></div></div>`;
 document.body.append(o);const close=()=>{o.remove();removeEventListener('keydown',esc_)},esc_=e=>{if(e.key=='Escape')close()};addEventListener('keydown',esc_);
 o.onclick=e=>{if(e.target==o)close()};o.querySelector('#ic').onclick=close;o.querySelector('#ia').onclick=()=>{if(ajoute(id,act))close()};o.querySelector('#ic').focus();
 const im=o.querySelector('#im');if(im)im.onclick=()=>{close();formPas(id)};const ix=o.querySelector('#ix');if(ix)ix.onclick=()=>{if(supprimePas(id))close()}}

/* ── Créer / modifier un pas personnalisé (StepEPS Prof : window.PAS_EDIT) ── */
const lignes=t=>String(t||'').split('\n').map(x=>x.trim().replace(/^(\d+[.)]|[-•*o])\s+/,'')).filter(Boolean);
/* image du schéma réduite (640 px de large au plus) et compressée, pour tenir sur l'appareil et dans les fichiers partagés */
const reduitImage=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onerror=()=>ko(Error('image illisible'));r.onload=()=>{const im=new Image();im.onerror=()=>ko(Error('image illisible'));im.onload=()=>{
 const k=Math.min(1,640/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
 let u=c.toDataURL('image/webp',.75);if(!u.startsWith('data:image/webp'))u=c.toDataURL('image/jpeg',.82);ok(u)};im.src=r.result};r.readAsDataURL(f)});
function formPas(id){const x=id?PASP.complet(id)||{...PX[id],f:FICHES[id]}:{nom:'',t:4,niv:2,ch:0,img:'',f:{}},f=x.f||{},o=document.createElement('div');let img=x.img||'';
 o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');const ta=(i,t,L,ph)=>`<label>${t}<textarea id="${i}" rows="${Math.max(3,(L||[]).length+1)}" placeholder="${ph}">${esc((L||[]).join('\n'))}</textarea></label>`;
 o.innerHTML=`<form class="ovb fiche" id="fpas"><h2>${id?'✏️ Modifier le pas':'➕ Créer un pas'}</h2>
 <label>Nom du pas<input id="pn" required maxlength="40" value="${esc(x.nom)}" placeholder="ex : Basic croisé"></label>
 <div class="g"><label>Nombre de temps<select id="pt">${[2,4,6,8,12,16].map(t=>`<option value="${t}" ${t==x.t?'selected':''}>${t} temps</option>`).join('')}</select></label>
 <label>Niveau (couleur)<select id="pv">${[1,2,3,4].map(n=>`<option value="${n}" ${n==x.niv?'selected':''}>${NIV[n]}</option>`).join('')}</select></label></div>
 <label class="ck"><input type="checkbox" id="pc" ${x.ch?'checked':''}> Change de pied directeur (⇄)</label>
 ${ta('pd','Description (une étape par ligne : 1 ligne = 1 temps)',f.d,'monte pied droit dans l\'axe\nmonte pied gauche à côté\n…')}
 ${ta('pr','Repères (un par ligne)',f.r,'je suis face au step\n…')}${ta('pcr','Critères de réalisation (un par ligne)',f.c,'je pose bien le pied entier sur le step\n…')}
 ${ta('pno','Remarque (facultatif)',f.n,'ex : à utiliser pour changer de pied directeur')}
 <label>Image du schéma (photo ou capture)<input type="file" id="pi" accept="image/*"></label><img id="pim" class="sch" alt="Aperçu du schéma" ${img?`src="${img}"`:'hidden'}>${img?'<button type="button" class="alt mini" id="pix">Retirer l\'image</button>':''}
 <p class="nt" id="pmsg" hidden></p><div class="bt" style="margin-top:12px"><button>Enregistrer le pas</button><button type="button" class="alt" id="pq">Annuler</button></div></form>`;
 document.body.append(o);const q=s=>o.querySelector(s),fin=()=>o.remove();q('#pq').onclick=fin;
 q('#pi').onchange=async e=>{const fi=e.target.files[0];if(!fi)return;try{img=await reduitImage(fi);q('#pim').src=img;q('#pim').hidden=false}catch(er){toast(er.message)}};
 if(q('#pix'))q('#pix').onclick=()=>{img='';q('#pim').hidden=true;q('#pix').remove()};
 q('#fpas').onsubmit=e=>{e.preventDefault();const t=+q('#pt').value,d=lignes(q('#pd').value),m=q('#pmsg');
  if(d.length&&d.length!=t&&!m.dataset.vu){m.dataset.vu=1;m.hidden=false;m.textContent=`La description a ${d.length} étape${d.length>1?'s':''} pour ${t} temps. Enregistre à nouveau pour confirmer.`;return}
  const n={id:id||'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),nom:q('#pn').value.trim(),t,niv:+q('#pv').value,ch:q('#pc').checked?1:0,img,f:{d,r:lignes(q('#pr').value),c:lignes(q('#pcr').value),n:lignes(q('#pno').value)}};
  if(!PASP.ajoute(n))return toast("Plus de place sur l'appareil : utilise une image plus légère");fin();drawE();toast(`Pas « ${n.nom} » ${id?'modifié':'créé'} ✔`)}}
/* Supprimer un pas personnalisé : retiré aussi des blocs et enchaînements de l'appareil */
function supprimePas(id){const p=PX[id],dans=[E.cur.b,...E.blocs.map(x=>[x.p]),...E.enchs.map(x=>x.b)].filter(B=>B.some(L=>L.includes(id))).length;
 if(!confirm(`Supprimer le pas « ${p.nom} » ?${dans?`\nIl est utilisé dans ${dans} bloc(s) ou enchaînement(s) : il en sera retiré.`:''}`))return false;
 const sans=L=>L.filter(x=>x!=id);E.cur.b=E.cur.b.map(sans);E.blocs=E.blocs.map(x=>({...x,p:sans(x.p)})).filter(x=>x.p.length);E.enchs=E.enchs.map(x=>({...x,b:x.b.map(sans).filter(L=>L.length)})).filter(x=>x.b.length);
 PASP.supprime(id);svE();drawE();toast('Pas supprimé');return true}

/* ── Fichiers : modèle StepEPS (js/biblio.js), lisible par les deux applis et par la bibliothèque VinZ'Neuron ── */
const parts=(m)=>BIB.menu(m,{biblio:!!window.ENCH_BIBLIO});
const mBloc=(nom,p)=>BIB.modele({nom,blocs:[{nom,pas:p}]}),mEnch=(nom,b)=>BIB.modele({nom,enchainements:[{nom,b}]});
/* QR de bloc ou d'enchaînement (SEQ.lire → {k:'B', n:nom, c:codes compacts, e:1 si enchaînement}) → ajouté à « Mes blocs » ou « Mes enchaînements » */
function recoitQR(o){const b=PASC.dec(o.c,o.xp).slice(0,MAXB),nom=String(o.n||(o.e?'Enchaînement reçu':'Bloc reçu')).slice(0,40);
 if(!b.length||b.some(L=>tps(L)>BT))return{ok:false,msg:'QR de bloc illisible'};const cle=JSON.stringify(b);
 if(o.e){if(E.enchs.some(x=>JSON.stringify(x.b)==cle))return{ok:true,msg:`« ${nom} » est déjà dans tes enchaînements`};E.enchs.unshift({id:uid(),nom,b,date:tdy()})}
 else{let n=0;b.forEach(L=>{if(!E.blocs.some(x=>JSON.stringify(x.p)==JSON.stringify(L))){E.blocs.unshift({id:uid(),nom,p:L});n++}});if(!n)return{ok:true,msg:`« ${nom} » est déjà dans tes blocs`}}
 svE();drawE();return{ok:true,msg:`${o.e?'Enchaînement':'Bloc'} « ${nom} » ajouté à tes ${o.e?'enchaînements':'blocs sauvegardés'} ✔`}}
window.recoitQR=recoitQR;
const scanBloc=()=>SEQ.scanner({titre:'Scanner un bloc ou un enchaînement',continu:true,onCode:txt=>{const r=SEQ.lire(txt);return r?.t=='b'?recoitQR(r.o):{ok:false,msg:"Ce QR code n'est pas un bloc ni un enchaînement de step"}}});
/* Ajoute les blocs et enchaînements d'un modèle lu par BIB.lire */
function ajouteModele(m){m.blocs.forEach(b=>E.blocs.unshift({id:uid(),nom:b.nom,p:b.p}));m.enchs.forEach(e=>E.enchs.unshift({id:uid(),nom:e.nom,b:e.b,date:tdy()}));svE();drawE();return m.blocs.length+m.enchs.length}
async function importe(files){for(const f of files){try{const m=BIB.lire(JSON.parse(await f.text()));
  if(typeof ENCH_IMPORT=='function')ENCH_IMPORT(m);else{if(!ajouteModele(m))throw Error('aucun bloc ni enchaînement');toast(`${BIB.resume(m)} importé(s) ✔`)}}catch(e){toast(f.name+' : '+e.message)}}}
const incomplets=B=>B.map((L,i)=>tps(L)==BT?0:i+1).filter(Boolean);
function sauveEnch(){const C=E.cur,nom=C.nom.trim()||'Mon enchaînement',inc=incomplets(C.b);
 if(inc.length&&!confirm(`${inc.length>1?'Les blocs':'Le bloc'} ${inc.join(', ')} ne ${inc.length>1?'font':'fait'} pas 32 temps. Sauvegarder quand même ?`))return null;
 C.nom=nom;C.id??=uid();const s={id:C.id,nom,b:C.b.map(L=>[...L]),date:tdy()},i=E.enchs.findIndex(x=>x.id==C.id);if(i>=0){s.seance=E.enchs[i].seance;E.enchs[i]=s}else E.enchs.unshift(s);svE();return s}

function bindE(){const q=id=>$('#'+id),A=(s,f)=>document.querySelectorAll('#ench '+s).forEach(b=>b.onclick=()=>f(b)),C=E.cur;initDnD();
 q('en').oninput=e=>{C.nom=e.target.value;svE()};
 q('addb').onclick=()=>{if(C.b.length>=MAXB)return;C.b.push([]);act=C.b.length-1;svE();drawE();document.querySelectorAll('.bloc')[act]?.scrollIntoView({behavior:'smooth',block:'center'})};
 document.querySelectorAll('#ench .bz').forEach(z=>z.addEventListener('click',e=>{if(!e.target.closest('.pp,button')&&act!=+z.dataset.b){act=+z.dataset.b;drawE()}}));
 document.querySelectorAll('#ench .bh').forEach(h=>h.addEventListener('click',e=>{if(!e.target.closest('button')){act=+h.parentNode.dataset.b;drawE()}}));
 A('[data-rm]',b=>{const[i,j]=b.dataset.rm.split(':').map(Number);C.b[i].splice(j,1);act=i;svE();drawE()});
 A('[data-inf]',b=>infos(b.dataset.inf));
 A('[data-bx]',b=>{const i=+b.dataset.bx;if(C.b[i].length&&!confirm(`Supprimer le bloc ${i+1} ?`))return;C.b.splice(i,1);act=Math.max(0,Math.min(act,C.b.length-1));svE();drawE()});
 const nomB=i=>`${(C.nom.trim()||'Bloc')} – bloc ${i+1}`;
 A('[data-bs]',b=>{const i=+b.dataset.bs,L=C.b[i];if(!L.length)return toast('Ce bloc est vide');if(tps(L)<BT&&!confirm(`Ce bloc ne fait que ${tps(L)} temps sur 32. Le sauvegarder quand même ?`))return;
  const nom=prompt('Nom du bloc',nomB(i));if(nom===null)return;E.blocs.unshift({id:uid(),nom:(nom.trim()||nomB(i)).slice(0,40),p:[...L]});svE();drawE();toast('Bloc sauvegardé ✔')});
 A('[data-bp]',b=>{const i=+b.dataset.bp;C.b[i].length?parts(mBloc(nomB(i),C.b[i])):toast('Ce bloc est vide')});
 A('[data-ku]',b=>{const s=E.blocs[+b.dataset.ku];let i=C.b.findIndex(L=>!L.length);if(i<0){if(C.b.length>=MAXB)return toast('5 blocs au maximum : vide ou supprime un bloc');C.b.push([]);i=C.b.length-1}
  C.b[i]=[...s.p];act=i;svE();drawE();toast(`« ${s.nom} » placé dans le bloc ${i+1}`);document.querySelectorAll('.bloc')[i]?.scrollIntoView({behavior:'smooth',block:'center'})});
 A('[data-kp]',b=>{const s=E.blocs[+b.dataset.kp];parts(mBloc(s.nom,s.p))});
 A('[data-kx]',b=>{if(confirm('Supprimer ce bloc sauvegardé ?')){E.blocs.splice(+b.dataset.kx,1);svE();drawE()}});
 A('[data-xo]',b=>{const s=E.enchs[+b.dataset.xo];if(tps(C.b.flat())&&C.id!=s.id&&!confirm('Remplacer l\'enchaînement en cours ?'))return;E.cur={id:s.id,nom:s.nom,b:s.b.map(L=>[...L])};act=0;svE();drawE();scrollTo({top:0,behavior:'smooth'})});
 A('[data-xp]',b=>{const s=E.enchs[+b.dataset.xp];parts(mEnch(s.nom,s.b))});
 A('[data-xx]',b=>{if(confirm('Supprimer cet enchaînement sauvegardé ?')){E.enchs.splice(+b.dataset.xx,1);svE();drawE()}});
 q('es').onclick=()=>{if(!tps(C.b.flat()))return toast('Ajoute au moins un pas');if(sauveEnch()){drawE();toast('Enchaînement sauvegardé ✔')}};
 q('ep').onclick=()=>tps(C.b.flat())?parts(mEnch(C.nom.trim()||'Mon enchaînement',C.b)):toast('Enchaînement vide');
 q('enw').onclick=()=>{if(tps(C.b.flat())&&!confirm('Commencer un nouvel enchaînement ? (pense à sauvegarder celui-ci)'))return;E.cur={nom:'',b:[[]]};act=0;svE();drawE()};
 q('ea').onclick=()=>{const v=q('eas').value;if(!v)return toast('Choisis une séance');if(!tps(C.b.flat()))return toast('Ajoute au moins un pas');if(typeof ENCH_ASSOCIE!='function')return;const s=sauveEnch();if(!s)return;
  const lab=ENCH_ASSOCIE(v,{id:s.id,nom:s.nom,b:s.b});s.seance=lab;svE();drawE();toast(`Enchaînement associé : ${lab} ✔`)};
 q('eq').onclick=scanBloc;if(q('pnew'))q('pnew').onclick=()=>formPas();q('ei').onclick=()=>q('eif').click();q('eif').onchange=e=>{importe([...e.target.files]);e.target.value=''}}
