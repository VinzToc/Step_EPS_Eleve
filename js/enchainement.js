/* ── Onglet « Enchaînement » : composer des blocs de 32 temps à partir du répertoire des pas (js/pas.js) ──
   Stockage local (clé step:ench) : cur = enchaînement en cours, blocs = blocs sauvegardés, enchs = enchaînements sauvegardés. */
const EK='step:ench',MAXB=5,BT=32,NIV={1:'Pas de base',2:'Variante',3:'Variante en tournant',4:'Variante haute intensité (HIA)'};
const PX=Object.fromEntries(PAS.map(p=>[p.id,p]));
let E=ld(EK,null)||{cur:{nom:'',b:[[]]},blocs:[],enchs:[]},act=0,drag=null;
E.cur??={nom:'',b:[[]]};E.blocs??=[];E.enchs??=[];if(!E.cur.b?.length)E.cur.b=[[]];
const svE=()=>localStorage[EK]=JSON.stringify(E);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const tps=L=>L.reduce((t,id)=>t+(PX[id]?.t||0),0),reste=L=>BT-tps(L);
const fich=s=>String(s||'sans-nom').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'sans-nom';
/* Mini-frise colorée d'un bloc (pour les listes) */
const frise=L=>`<div class="mf">${L.map(id=>`<i class="n${PX[id]?.niv}" style="width:${PX[id]?.t/BT*100}%" title="${esc(PX[id]?.nom)}"></i>`).join('')}</div>`;
const tuile=(p,cls,extra='')=>`<div class="tile n${p.niv} t${p.t} ${cls}" ${extra} tabindex="0" role="button" aria-label="${esc(p.nom)}, ${p.t} temps${p.ch?', change de pied':''}"><span class="tn">${esc(p.nom)}</span><span class="tm">${p.t} t${p.ch?' · ⇄':''}</span><button class="inf" data-inf="${p.id}" type="button">infos</button></div>`;

function vEnch(){return'<div id="ench"></div>'}
function drawE(){const el=$('#ench');if(!el)return;const C=E.cur,B=C.b;if(act>=B.length)act=B.length-1;const ra=reste(B[act]);
 const tot=B.reduce((t,L)=>t+tps(L),0),comp=B.filter(L=>tps(L)==BT).length;
 const grp=[[4,0,'4 temps · sans changement de pied'],[4,1,'4 temps · avec changement de pied'],[8,0,'8 temps · sans changement de pied'],[8,1,'8 temps · avec changement de pied']];
 const ops=[...ses.map((s,i)=>[String(i),`${new Date(s.date).toLocaleDateString('fr-FR')} · ${s.sti||OBJ[s.obj]||'séance libre'}${s.ench?' (déjà : '+s.ench.nom+')':''}`]),...(imp?[['imp','Séance du professeur à faire : '+(imp.t||'séance imposée')]]:[])];
 el.innerHTML=`<div class="card"><h2>Mon enchaînement</h2>
 <label>Nom de l'enchaînement<input id="en" maxlength="40" placeholder="ex : Enchaînement de Léa" value="${esc(C.nom)}"></label>
 <p class="sum"><b>${B.length}</b> bloc${B.length>1?'s':''} sur ${MAXB} · <b>${comp}</b> complet${comp>1?'s':''} · <b>${tot}</b> temps au total</p>
 <small>Chaque bloc doit faire exactement <b>32 temps</b>. Glisse un pas sur un bloc, ou touche un pas pour l'ajouter au bloc sélectionné.</small>
 ${B.map((L,i)=>{const n=tps(L);return`<div class="bloc ${i==act?'act':''}" data-b="${i}"><div class="bh"><b>Bloc ${i+1}</b> <span class="pill ${n==BT?'ok':n?'warn':''}">${n} / 32 temps</span>
  <span class="bba"><button class="alt mini" data-bs="${i}" type="button">Sauvegarder</button><button class="alt mini" data-bd="${i}" type="button">Télécharger</button><button class="alt mini" data-bp="${i}" type="button">Partager</button>${B.length>1?`<button class="del" data-bx="${i}" type="button" aria-label="Supprimer le bloc ${i+1}">✕</button>`:''}</span></div>
  <div class="bz" data-b="${i}" aria-label="Bloc ${i+1} : ${n} temps sur 32">${L.map((id,j)=>{const p=PX[id];return p?`<div class="pp n${p.niv}" data-b="${i}" data-j="${j}" style="width:${p.t/BT*100}%" title="${esc(p.nom)}"><b>${j+1}</b><span>${esc(p.nom)}</span></div>`:''}).join('')}${n?'':'<em>Dépose tes pas ici</em>'}</div>
  ${L.length?`<ol class="pl">${L.map((id,j)=>`<li><span class="d n${PX[id].niv}"></span>${esc(PX[id].nom)} <small>${PX[id].t} t${PX[id].ch?' ⇄':''}</small><button type="button" data-rm="${i}:${j}" aria-label="Retirer ${esc(PX[id].nom)}">✕</button></li>`).join('')}</ol>`:''}<small>${n==BT?'✔ Bloc complet':`Il reste <b>${BT-n}</b> temps`}${n&&L.some(id=>PX[id].ch)?' · ⇄ = change de pied directeur':''}</small></div>`}).join('')}
 <button id="addb" type="button" ${B.length>=MAXB?'disabled':''}>+ Ajouter un bloc</button>${B.length>=MAXB?' <small>5 blocs au maximum</small>':''}
 </div>
 <div class="card" id="pal"><div class="actb" id="actb"><b>Bloc ${act+1}</b> sélectionné · ${ra?`reste <b>${ra}</b> temps`:'complet ✔'}</div>
 <h2 style="margin-top:10px">Les pas</h2><div class="leg">${[1,2,3,4].map(n=>`<span><i class="n${n}"></i>${NIV[n]}</span>`).join('')}<span>⇄ change de pied</span></div>
 ${grp.map(([t,ch,ti])=>`<h3>${ti}</h3><div class="tiles">${PAS.filter(p=>p.t==t&&p.ch==ch).sort((a,b)=>a.niv-b.niv).map(p=>tuile(p,p.t>ra?'no':'',`data-p="${p.id}"`)).join('')}</div>`).join('')}</div>
 <div class="card"><h2>Enregistrer mon enchaînement</h2><div class="bt"><button id="es" type="button">Sauvegarder l'enchaînement</button><button class="alt" id="ed" type="button">Télécharger</button><button class="alt" id="ep" type="button">Partager</button><button class="alt" id="enw" type="button">Nouveau</button></div>
 <label>Associer à une séance<select id="eas"><option value="">${ops.length?'Choisir une séance…':'Aucune séance dans ton carnet'}</option>${ops.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('')}</select></label><button class="alt" id="ea" type="button" ${ops.length?'':'disabled'}>Associer cet enchaînement à la séance</button></div>
 <div class="card"><h2>Mes blocs sauvegardés</h2>${E.blocs.map((s,i)=>`<div class="sv"><div><b>${esc(s.nom)}</b> <small>${tps(s.p)} temps</small>${frise(s.p)}</div><div class="bt"><button class="mini" data-ku="${i}" type="button">Utiliser</button><button class="alt mini" data-kd="${i}" type="button">Télécharger</button><button class="alt mini" data-kp="${i}" type="button">Partager</button><button class="del" data-kx="${i}" type="button" aria-label="Supprimer ${esc(s.nom)}">✕</button></div></div>`).join('')||'<small>Aucun bloc sauvegardé : utilise « Sauvegarder » sur un bloc.</small>'}
 <h2 style="margin-top:18px">Mes enchaînements</h2>${E.enchs.map((s,i)=>`<div class="sv"><div><b>${esc(s.nom)}</b> <small>${s.b.length} bloc${s.b.length>1?'s':''}${s.seance?' · séance du '+esc(s.seance):''}</small>${s.b.map(frise).join('')}</div><div class="bt"><button class="mini" data-xo="${i}" type="button">Ouvrir</button><button class="alt mini" data-xd="${i}" type="button">Télécharger</button><button class="alt mini" data-xp="${i}" type="button">Partager</button><button class="del" data-xx="${i}" type="button" aria-label="Supprimer ${esc(s.nom)}">✕</button></div></div>`).join('')||'<small>Aucun enchaînement sauvegardé.</small>'}
 <div class="bt" style="margin-top:14px"><button class="alt" id="ei" type="button">Importer un bloc ou un enchaînement (.json)</button></div><input type="file" id="eif" accept=".json,application/json" multiple hidden></div>`;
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
function infos(id){const p=PX[id],f=FICHES[p.fiche],o=document.createElement('div'),base=PAS.find(x=>x.id==p.fiche);o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 const li=(t,L,ord)=>L?.length?`<h3>${t}</h3><${ord?'ol':'ul'}>${L.map(x=>`<li>${esc(x)}</li>`).join('')}</${ord?'ol':'ul'}>`:'';
 o.innerHTML=`<div class="ovb fiche"><div class="fh n${p.niv}"><h2>${esc(p.nom)}</h2><span>${p.t} temps · ${NIV[p.niv]}${p.ch?' · change de pied directeur':' · même pied directeur'}</span></div>
 ${p.var?`<p class="res">${esc(p.var)}<br><small>Fiche de référence : <b>${esc(base?.nom||'')}</b></small></p>`:''}
 ${li('Description',f.d,1)}${f.n.length?`<p class="nt">${f.n.map(esc).join('<br>')}</p>`:''}
 <h3>Schéma</h3><img class="sch" src="img/pas/${p.fiche}.png" alt="Schéma des appuis du pas ${esc(base?.nom||p.nom)} : pied droit en vert, pied gauche en rouge, numéros = temps">
 ${li('Repères',f.r)}${li('Critères de réalisation',f.c)}
 <div class="bt" style="margin-top:14px"><button type="button" id="ia">Ajouter au bloc ${act+1}</button><button type="button" class="alt" id="ic">Fermer</button></div></div>`;
 document.body.append(o);const close=()=>{o.remove();removeEventListener('keydown',esc_)},esc_=e=>{if(e.key=='Escape')close()};addEventListener('keydown',esc_);
 o.onclick=e=>{if(e.target==o)close()};o.querySelector('#ic').onclick=close;o.querySelector('#ia').onclick=()=>{if(ajoute(id,act))close()};o.querySelector('#ic').focus()}

/* ── Fichiers : bloc et enchaînement (lisibles par un humain + réimportables) ── */
const lis=L=>L.map(id=>`${PX[id]?.nom} (${PX[id]?.t} t)`);
const jBloc=(nom,p)=>JSON.stringify({app:'StepCarnet',type:'bloc',v:1,nom,temps:tps(p),pas:p,lisible:lis(p)},null,1);
const jEnch=(nom,b)=>JSON.stringify({app:'StepCarnet',type:'enchainement',v:1,nom,eleve:prof?`${prof.nom} ${prof.prenom} (${prof.classe})`:'',blocs:b.map((p,i)=>({bloc:i+1,temps:tps(p),pas:p,lisible:lis(p)}))},null,1);
const exB=(nom,p,share)=>{const n=`Bloc_${fich(nom)}.json`,d=jBloc(nom,p);share?partage(n,d,'application/json'):dl(n,d,'application/json')};
const exE=(nom,b,share)=>{const n=`Enchainement_${fich(nom)}.json`,d=jEnch(nom,b);share?partage(n,d,'application/json'):dl(n,d,'application/json')};
const okIds=L=>Array.isArray(L)&&L.every(id=>PX[id])&&tps(L)<=BT;
async function importe(files){let nb=0,ne=0;for(const f of files){try{const j=JSON.parse(await f.text());
  if(j.type=='bloc'&&okIds(j.pas)){E.blocs.unshift({id:uid(),nom:String(j.nom||'Bloc importé').slice(0,40),p:j.pas});nb++}
  else if(j.type=='enchainement'&&Array.isArray(j.blocs)){const b=j.blocs.map(x=>x.pas).slice(0,MAXB);if(b.length&&b.every(okIds)){E.enchs.unshift({id:uid(),nom:String(j.nom||'Enchaînement importé').slice(0,40),b,date:today()});ne++}else throw Error('blocs illisibles')}
  else throw Error('ce n\'est pas un fichier StepCarnet')}catch(e){toast(f.name+' : '+e.message)}}
 svE();drawE();if(nb||ne)toast([nb&&`${nb} bloc(s)`,ne&&`${ne} enchaînement(s)`].filter(Boolean).join(' et ')+' importé(s) ✔')}
const incomplets=B=>B.map((L,i)=>tps(L)==BT?0:i+1).filter(Boolean);
function sauveEnch(){const C=E.cur,nom=C.nom.trim()||'Mon enchaînement',inc=incomplets(C.b);
 if(inc.length&&!confirm(`${inc.length>1?'Les blocs':'Le bloc'} ${inc.join(', ')} ne ${inc.length>1?'font':'fait'} pas 32 temps. Sauvegarder quand même ?`))return null;
 C.nom=nom;C.id??=uid();const s={id:C.id,nom,b:C.b.map(L=>[...L]),date:today()},i=E.enchs.findIndex(x=>x.id==C.id);if(i>=0){s.seance=E.enchs[i].seance;E.enchs[i]=s}else E.enchs.unshift(s);svE();return s}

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
 A('[data-bd]',b=>{const i=+b.dataset.bd;C.b[i].length?exB(nomB(i),C.b[i]):toast('Ce bloc est vide')});
 A('[data-bp]',b=>{const i=+b.dataset.bp;C.b[i].length?exB(nomB(i),C.b[i],1):toast('Ce bloc est vide')});
 A('[data-ku]',b=>{const s=E.blocs[+b.dataset.ku];let i=C.b.findIndex(L=>!L.length);if(i<0){if(C.b.length>=MAXB)return toast('5 blocs au maximum : vide ou supprime un bloc');C.b.push([]);i=C.b.length-1}
  C.b[i]=[...s.p];act=i;svE();drawE();toast(`« ${s.nom} » placé dans le bloc ${i+1}`);document.querySelectorAll('.bloc')[i]?.scrollIntoView({behavior:'smooth',block:'center'})});
 A('[data-kd]',b=>{const s=E.blocs[+b.dataset.kd];exB(s.nom,s.p)});A('[data-kp]',b=>{const s=E.blocs[+b.dataset.kp];exB(s.nom,s.p,1)});
 A('[data-kx]',b=>{if(confirm('Supprimer ce bloc sauvegardé ?')){E.blocs.splice(+b.dataset.kx,1);svE();drawE()}});
 A('[data-xo]',b=>{const s=E.enchs[+b.dataset.xo];if(tps(C.b.flat())&&C.id!=s.id&&!confirm('Remplacer l\'enchaînement en cours ?'))return;E.cur={id:s.id,nom:s.nom,b:s.b.map(L=>[...L])};act=0;svE();drawE();scrollTo({top:0,behavior:'smooth'})});
 A('[data-xd]',b=>{const s=E.enchs[+b.dataset.xd];exE(s.nom,s.b)});A('[data-xp]',b=>{const s=E.enchs[+b.dataset.xp];exE(s.nom,s.b,1)});
 A('[data-xx]',b=>{if(confirm('Supprimer cet enchaînement sauvegardé ?')){E.enchs.splice(+b.dataset.xx,1);svE();drawE()}});
 q('es').onclick=()=>{if(!tps(C.b.flat()))return toast('Ajoute au moins un pas');if(sauveEnch()){drawE();toast('Enchaînement sauvegardé ✔')}};
 q('ed').onclick=()=>tps(C.b.flat())?exE(C.nom.trim()||'Mon enchaînement',C.b):toast('Enchaînement vide');
 q('ep').onclick=()=>tps(C.b.flat())?exE(C.nom.trim()||'Mon enchaînement',C.b,1):toast('Enchaînement vide');
 q('enw').onclick=()=>{if(tps(C.b.flat())&&!confirm('Commencer un nouvel enchaînement ? (pense à sauvegarder celui-ci)'))return;E.cur={nom:'',b:[[]]};act=0;svE();drawE()};
 q('ea').onclick=()=>{const v=q('eas').value;if(!v)return toast('Choisis une séance');if(!tps(C.b.flat()))return toast('Ajoute au moins un pas');const s=sauveEnch();if(!s)return;
  const lien={id:s.id,nom:s.nom,b:s.b};let lab;if(v=='imp'){imp.ench=lien;lab='séance du professeur';s.seance=imp.t||'professeur'}else{const S=ses[+v];S.ench=lien;lab=new Date(S.date).toLocaleDateString('fr-FR');s.seance=lab}
  sv();svE();drawE();toast(`Enchaînement associé à la ${v=='imp'?lab:'séance du '+lab} ✔`)};
 q('ei').onclick=()=>q('eif').click();q('eif').onchange=e=>{importe([...e.target.files]);e.target.value=''}}
