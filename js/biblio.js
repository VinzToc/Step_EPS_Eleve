/* biblio.js — fichier identique dans Step_EPS_Prof et Step_EPS_Eleve.
   Fichiers « modèle StepEPS » (.json) : séances imposées, blocs et enchaînements, sans aucune donnée d'élève.
   { app:'stepeps', type:'modele', v:1, nom, desc, seances:[…], blocs:[{nom,pas:[ids],detail}], enchainements:[{nom,blocs:[{pas,detail}]}], biblio?:{titre,activite,niveau,auteur,desc} }
   Partage : téléchargement, envoi (feuille de partage du téléphone) et proposition à la bibliothèque VinZ'Neuron.
   Import direct depuis la bibliothèque : …/Step_EPS_Prof/#modele=<adresse du fichier sur vinztoc.github.io>. */
const BIB=(()=>{
const SITE='https://vinztoc.github.io/vinzneuron/bibliotheque.html?app=stepeps',MAIL='vinzneuron@gmail.com',SUR=/^https:\/\/vinztoc\.github\.io\//;
/* Envoi direct : adresse du relais de la bibliothèque (vide tant qu'il n'est pas installé → envoi par e-mail) */
const RELAIS='https://vinztoc.github.io/vinzneuron/bibliotheque/relais.json';
const relais=async()=>{try{const r=await fetch(RELAIS,{cache:'no-cache'});return r.ok?(await r.json()).url||null:null}catch{return null}};
const NIVEAUX=['Cycle 3','Cycle 4','Lycée GT','Lycée Pro','Tous niveaux','AS-UNSS'];
const PXB=()=>typeof PAS=='undefined'?{}:Object.fromEntries(PAS.map(p=>[p.id,p]));
const slug=s=>String(s||'modele').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,60)||'modele';
const detail=L=>{const X=PXB();return L.map(id=>X[id]?{nom:X[id].nom,t:X[id].t,niv:X[id].niv}:{nom:id})};
const CS=['t','o','i','n','rp','w','r','R','e','rc','c'];
const seance=S=>{const o={k:'S',v:1};CS.forEach(k=>{if(S[k]!==undefined&&S[k]!=='')o[k]=S[k]});if(S.ench?.b?.length)o.ench={nom:S.ench.nom,b:S.ench.b.map(L=>[...L])};return o};
/* Construit un modèle (aucun champ élève ni classe) */
function modele({nom,desc='',seances=[],blocs=[],enchainements=[]}){
 /* pas personnalisés utilisés : leur fiche complète (image comprise) voyage avec le modèle */
 const ids=new Set([...blocs.flatMap(b=>b.pas),...enchainements.flatMap(e=>e.b.flat()),...seances.flatMap(S=>S.ench?.b?.flat()||[])]),pp=typeof PASP=='undefined'?[]:[...ids].map(id=>PASP.complet(id)).filter(Boolean);
 return{app:'stepeps',type:'modele',v:1,nom:String(nom||'Modèle Step').slice(0,60),desc,...(pp.length?{pasPerso:pp}:{}),
 seances:seances.map(seance),blocs:blocs.map(b=>({nom:b.nom,pas:[...b.pas],detail:detail(b.pas)})),
 enchainements:enchainements.map(e=>({nom:e.nom,blocs:e.b.map(L=>({pas:[...L],detail:detail(L)}))}))}}
/* Lit un fichier (modèle StepEPS ou ancien fichier StepCarnet bloc / enchaînement) → {nom,seances,blocs:[{nom,p}],enchs:[{nom,b}]} */
function lire(o){/* pas personnalisés du modèle : ajoutés à l'appareil s'ils n'y sont pas déjà */
 if(Array.isArray(o?.pasPerso)&&typeof PASP!='undefined')o.pasPerso.forEach(x=>{if(x?.id&&/^u[a-z0-9]{3,30}$/.test(x.id)&&(!PAS.some(p=>p.id==x.id)||PASP.complet(x.id)?.recu))PASP.ajoute({id:x.id,nom:x.nom,t:x.t,niv:x.niv,ch:x.ch,img:/^data:image\/(webp|jpeg|png);base64,/.test(x.img||'')?x.img:'',f:x.f||{}})});
 const X=PXB(),okL=L=>Array.isArray(L)&&L.length&&L.every(id=>X[id])&&L.reduce((t,id)=>t+X[id].t,0)<=32;
 if(o?.app=='StepCarnet'&&o.type=='bloc')o={app:'stepeps',type:'modele',nom:o.nom,blocs:[{nom:o.nom,pas:o.pas}]};
 else if(o?.app=='StepCarnet'&&o.type=='enchainement')o={app:'stepeps',type:'modele',nom:o.nom,enchainements:[{nom:o.nom,blocs:o.blocs}]};
 if(o?.app!='stepeps'||o.type!='modele')throw Error("ce n'est pas un modèle StepEPS");
 const seances=(o.seances||[]).filter(S=>S&&S.n>0&&S.w>0).map(S=>{const s=seance(S);if(s.ench&&!s.ench.b.every(okL))delete s.ench;return s});
 const blocs=(o.blocs||[]).filter(b=>okL(b.pas)).map(b=>({nom:String(b.nom||'Bloc').slice(0,40),p:[...b.pas]}));
 const enchs=(o.enchainements||[]).map(e=>({nom:String(e.nom||'Enchaînement').slice(0,40),b:(e.blocs||[]).map(x=>x.pas).slice(0,5)})).filter(e=>e.b.length&&e.b.every(okL));
 if(!seances.length&&!blocs.length&&!enchs.length)throw Error('modèle vide ou illisible');return{nom:o.nom,seances,blocs,enchs}}
const resume=m=>{const n=(x,s,p)=>x?`${x} ${x>1?p:s}`:'';return[n(m.seances.length,'séance','séances'),n(m.blocs.length,'bloc','blocs'),n((m.enchs||m.enchainements).length,'enchaînement','enchaînements')].filter(Boolean).join(', ')};
const json=m=>JSON.stringify(m,null,1),nomF=m=>`StepEPS_${slug(m.biblio?.titre||m.nom)}.json`;
const telecharger=m=>dl(nomF(m),json(m),'application/json');
const envoyer=m=>partage(nomF(m),json(m),'application/json');
/* Fenêtre « Partager » : télécharger, envoyer, proposer à la bibliothèque (si permis) */
function menu(m,{biblio=false}={}){const o=document.createElement('div');o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML=`<div class="ovb bib"><h2>Partager « ${esc(m.nom)} »</h2><p><small>${esc(resume({seances:m.seances,blocs:m.blocs,enchs:m.enchainements}))} · fichier .json sans aucune donnée d'élève</small></p>
 <div class="bm">${qrOk(m)?`<button type="button" data-a="qr">▦ Afficher un QR code (à scanner par StepCarnet ou StepEPS Prof)</button>`:''}<button type="button" ${qrOk(m)?'class="alt" ':''}data-a="dl">⬇ Télécharger le fichier</button><button type="button" class="alt" data-a="en">📤 Envoyer (mail, ENT, messagerie…)</button>
 ${biblio?`<button type="button" class="alt" data-a="bi">📚 Proposer à la bibliothèque VinZ'Neuron</button>`:''}</div>
 <div class="bt" style="margin-top:12px"><a class="btn alt" href="${SITE}" target="_blank" rel="noopener">Voir la bibliothèque ↗</a><button type="button" class="alt" data-a="x">Fermer</button></div></div>`;
 document.body.append(o);const fin=()=>o.remove();o.onclick=e=>{if(e.target==o)fin()};
 o.querySelector('[data-a=dl]').onclick=()=>{telecharger(m);fin()};o.querySelector('[data-a=en]').onclick=()=>{envoyer(m);fin()};o.querySelector('[data-a=x]').onclick=fin;
 const b=o.querySelector('[data-a=bi]');if(b)b.onclick=()=>{fin();proposer(m)};const q=o.querySelector('[data-a=qr]');if(q)q.onclick=()=>{fin();qr(m)}}
/* QR code d'un bloc ou d'un enchaînement : lien StepCarnet #b=… (1 caractère par pas) */
const qrOk=m=>typeof SEQ!='undefined'&&typeof PASC!='undefined'&&!m.seances.length&&m.blocs.length+m.enchainements.length==1;
function qr(m){const e=m.enchainements[0],L=e?e.blocs.map(x=>x.pas):[m.blocs[0].pas],nom=e?e.nom:m.blocs[0].nom,X=PXB(),t=L.flat().reduce((a,id)=>a+(X[id]?.t||0),0);
 SEQ.montrerQR({titre:`${e?'Enchaînement':'Bloc'} « ${nom} »`,sous:`${e?L.length+' bloc'+(L.length>1?'s':'')+' · ':''}${t} temps · ${L.flat().length} pas`,
  texte:(X=>SEQ.lien('b',{k:'B',n:String(nom).slice(0,40),c:PASC.enc(L,X),...(e?{e:1}:{}),...(X.length?{xp:X}:{})}))([]),
  aide:`Scanne ce code avec l'appareil photo du téléphone (il s'ouvre dans StepCarnet), ou dans l'appli : onglet Enchaînement → « 📷 Scanner un bloc ». ${e?"L'enchaînement s'ajoute":'Le bloc s\'ajoute'} aux sauvegardes de l'appli.`})}
/* Proposition à la bibliothèque : fiche remplie dans l'appli, puis envoi du fichier par e-mail */
function proposer(m){const o=document.createElement('div');o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');const P=ld('step:auteur',{});
 o.innerHTML=`<form class="ovb bib" id="bf"><h2>📚 Proposer à la bibliothèque</h2><p><small>Ton modèle sera vérifié puis publié sur le site VinZ'Neuron, avec ton nom, pour que les collègues puissent l'utiliser. Le fichier ne contient que les réglages : aucune donnée d'élève ni de classe.</small></p>
 <label>Titre<input id="bt" required maxlength="70" value="${esc(m.nom)}" placeholder="ex : Step – 3 blocs cardio lycée"></label>
 <div class="g"><label>Niveau<select id="bn">${NIVEAUX.map(n=>`<option ${n==(P.niveau||'Lycée GT')?'selected':''}>${n}</option>`).join('')}</select></label><label>Nom à afficher<input id="ba" required maxlength="40" value="${esc(P.auteur||'')}" placeholder="Prénom N."></label></div>
 <label>Présentation (1 à 2 phrases)<textarea id="bd" rows="2" maxlength="300" required placeholder="ex : 3 blocs de 32 temps du pas de base aux variantes en tournant, pour une séance de 50 min.">${esc(m.desc||'')}</textarea></label>
 <label class="ck"><input type="checkbox" required> J'accepte qu'il soit librement réutilisé et modifié par d'autres enseignants.</label>
 <div class="bt" style="margin-top:12px"><button>Envoyer ma proposition</button><button type="button" class="alt" id="bx">Annuler</button></div>
 <p><small>Ta proposition est envoyée directement à la bibliothèque. Si l'envoi est impossible, l'appli passe par ta messagerie : sur téléphone le fichier est joint automatiquement, sinon il est téléchargé et un e-mail prérempli s'ouvre.</small></p></form>`;
 document.body.append(o);const fin=()=>o.remove();o.querySelector('#bx').onclick=fin;
 o.querySelector('#bf').onsubmit=async e=>{e.preventDefault();const v=id=>o.querySelector('#'+id).value.trim(),bi={titre:v('bt'),activite:'Step',niveau:v('bn'),auteur:v('ba'),desc:v('bd')};
  localStorage['step:auteur']=JSON.stringify({auteur:bi.auteur,niveau:bi.niveau});const mm={...m,nom:bi.titre,desc:bi.desc,biblio:bi},f=nomF(mm),txt=json(mm);
  const corps=`Bonjour,\n\nJe propose le modèle joint pour la bibliothèque VinZ'Neuron.\n\nAppli : StepEPS (StepEPS Prof / StepCarnet)\nTitre : ${bi.titre}\nActivité : Step\nNiveau : ${bi.niveau}\nContenu : ${resume({seances:mm.seances,blocs:mm.blocs,enchs:mm.enchainements})}\nPrésentation : ${bi.desc}\nNom à afficher : ${bi.auteur}\nFichier : ${f}\n\nFichier exporté par l'appli : aucune donnée d'élève ni de classe.\n☑ J'accepte qu'il soit librement réutilisé et modifié.\n\nMerci !`;
  const sujet=`Bibliothèque VinZ'Neuron – proposition de modèle StepEPS : ${bi.titre}`,fi=new File([txt],f,{type:'application/json'});fin();
  /* 1) envoi direct au relais (ticket en attente de validation), 2) sinon partage / e-mail */
  const url=await relais();if(url){toast('Envoi de ta proposition…');try{const r=await(await fetch(url,{method:'POST',body:JSON.stringify({app:'stepeps',licence:true,origine:document.title,fiche:bi,fichier:{nom:f,contenu:txt}})})).json();
   if(!r.ok)throw Error(r.erreur||'refus');toast(`✅ Proposition envoyée${r.numero?' (n° '+r.numero+')':''} : elle sera publiée après vérification`);return}catch(er){toast('Envoi direct impossible ('+er.message+') : passage par e-mail')}}
  if(navigator.canShare?.({files:[fi]})){try{await navigator.share({files:[fi],title:sujet,text:`À envoyer à ${MAIL}\n\n`+corps});toast('Proposition prête ✔ Envoie-la à '+MAIL);return}catch(er){if(er.name=='AbortError')return}}
  dl(f,txt,'application/json');setTimeout(()=>{location.href=`mailto:${MAIL}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps+'\n\n(Pense à joindre le fichier '+f+', qui vient d\'être téléchargé.)')}`},400);
  toast('Fichier téléchargé : joins-le à l\'e-mail qui s\'ouvre')}}
/* Import par lien depuis la bibliothèque (#modele=…) */
async function depuisLien(surModele){const m=/[#&]modele=([^&]+)/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
 let u;try{u=decodeURIComponent(m[1]);if(!SUR.test(u))throw Error('adresse non autorisée');const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error('fichier introuvable');surModele(lire(await r.json()))}
 catch(e){toast('Modèle de la bibliothèque illisible : '+e.message)}}
return{SITE,modele,lire,resume,menu,proposer,telecharger,envoyer,depuisLien}})();
