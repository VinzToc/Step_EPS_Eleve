/* chrono.js — fichier identique dans Step_EPS_Eleve (StepCarnet) et Step_EPS_Prof.
   Chrono plein écran d'une séance : phases de SEQ.seq (seance.js), minute de pouls après chaque travail,
   écran épuré pendant le travail avec les tuiles des pas de l'enchaînement (PX de enchainement.js).
   chrono(séance, fin, {fc:false → pas de saisie de FC (prof qui projette la séance), arret:'message de confirmation'}) */
let ac=null;const bip=(f=880,d=.12,on=true)=>{if(!on)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d+.02)}catch{}};
/* Panneau « enchaînement » du chrono : pour chaque bloc, ses pas dans l'ordre avec leur durée en temps (couleur = niveau du pas) */
function panEnch(en){if(!en?.b?.length)return'';const ferme=localStorage['step:chrEn']=='0';
 return`<div class="chr-en ${ferme?'ferme':''}" id="cE"><div class="chr-eh"><span>🎵 ${esc(en.nom||'Enchaînement')}</span><button type="button" id="cEt">${ferme?'Afficher':'Masquer'}</button></div>
 <div class="chr-eb">${en.b.map((L,i)=>`<div class="chr-bl"><b>Bloc ${i+1} <small>· ${L.reduce((t,id)=>t+(PX[id]?.t||0),0)} temps</small></b><div class="chr-row">${L.map((id,j)=>{const p=PX[id];return p?`<span class="n${p.niv}"><i>${j+1}</i>${esc(p.nom)} <b>${p.t} t</b></span>`:''}).join('')}</div></div>`).join('')}</div></div>`}
function chrono(Sx,done,opt={}){const FC=opt.fc!==false;const Q=SEQ.seq(Sx),tot=Q.reduce((t,x)=>t+x.d,0),fcs=[];let k=0,end=0,left=0,pause=false,son=true,lb=-1,wl=null,iv;
 /* Minute de pouls après chaque travail (seance.js) : l'élève compte ses pulsations 30 s, les note, la FC = pulsations × 2 (dernière valeur de la série retenue) */
 const cps=[];
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
 const lock=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch{}},vis=()=>{if(document.visibilityState=='visible'){lock();tick()}};lock();document.addEventListener('visibilitychange',vis);
 const o=document.createElement('div');o.className='chr';o.setAttribute('role','timer');o.innerHTML=`<div class="chr-top"><span>${esc(Sx.t||'Séance')}</span><span class="chr-z" id="cZ"><button id="cZm" aria-label="Réduire les pas">A−</button><button id="cZp" aria-label="Agrandir les pas">A+</button></span><button id="cM" aria-label="Couper le son">🔊</button></div>
 <div class="chr-l" id="cL"></div><div class="chr-t" id="cT">0:00</div><div class="chr-n" id="cN"></div><div class="chr-nx" id="cX"></div>
 ${panEnch(Sx.ench)}<div class="chr-fc" id="cF" hidden ${FC?'':'data-off'}><label>Pulsations comptées en 30 s <small>(série <b id="cFi"></b>)</small><input id="cFv" type="number" inputmode="numeric" min="15" max="120"></label><b class="bpm" id="cFb"></b></div>
 <div class="chr-bar"><i id="cB"></i></div><div class="chr-btn"><button id="cP">⏸ Pause</button><button class="alt" id="cS">Passer ⏭</button><button class="alt" id="cQ">Arrêter</button></div>`;document.body.append(o);const cEt=o.querySelector('#cEt');if(cEt)cEt.onclick=()=>{const f=g('cE').classList.toggle('ferme');cEt.textContent=f?'Afficher':'Masquer';localStorage['step:chrEn']=f?'0':'1'};
 /* Taille des tuiles des pas réglable (A− / A+), mémorisée sur l'appareil */
 const ZL=[.8,1,1.25,1.5,1.75,2,2.4];let zi=Math.max(0,ZL.indexOf(+localStorage['step:chrZ']||1.25));const zoom=d=>{zi=Math.min(ZL.length-1,Math.max(0,zi+d));o.style.setProperty('--cz',ZL[zi]);localStorage['step:chrZ']=ZL[zi];g('cZm').disabled=!zi;g('cZp').disabled=zi==ZL.length-1};
 const g=id=>o.querySelector('#'+id),fcIn=g('cFv'),bpm=()=>{const v=+fcIn.value;g('cFb').textContent=v?`= ${v*2} bpm`:''};fcIn.oninput=()=>{const x=Q[k];if(x?.fc){cps[x.i-1]=fcIn.value;fcs[x.i-1]=fcIn.value?String(fcIn.value*2):''}bpm()};
 const entre=()=>{const x=Q[k];lb=-1;const cE=g('cE');if(cE)cE.hidden=['pp','pc','pr'].includes(x.p);bip(x.p=='w'?1320:660,.45,son);navigator.vibrate?.(x.p=='w'?[200,80,200]:400);o.className='chr p-'+x.p+(pause?' pause':'')+(x.p=='w'&&g('cE')?' epure':'');   /* travail avec enchaînement : écran épuré (couleur, chrono, tuiles des pas) */g('cL').textContent=x.l;
  g('cN').textContent=x.i?`Série ${x.i} / ${Sx.n}`+((Sx.rp||1)>1?` · Répétition ${x.j} / ${Sx.rp}`:''):'';const n=Q[k+1];g('cX').textContent=n?`Ensuite : ${n.l} ${SEQ.fmtL(n.d)}`:'Dernière phase';
  g('cF').hidden=!x.fc||!FC;if(x.fc){const neuf=Q[k-1]?.p=='pc';g('cFi').textContent=x.i;fcIn.value=neuf?'':cps[x.i-1]||'';bpm();if(neuf)setTimeout(()=>fcIn.focus(),50)}};
 const sr=()=>{let n=0;Q.forEach((x,i)=>{if(x.p=='w'&&x.j==(Sx.rp||1)&&(i<k||k>=Q.length))n=Math.max(n,x.i)});return n};
 const stop=()=>{clearInterval(iv);document.removeEventListener('visibilitychange',vis);try{wl?.release()}catch{}o.remove()};
 const termine=()=>{k=Q.length;stop();bip(1320,.8,son);navigator.vibrate?.([300,100,300,100,300]);done({fcs,sr:sr()})};
 function tick(){if(pause||k>=Q.length)return;const now=Date.now();let ch=false;while(now>=end){k++;if(k>=Q.length)return termine();end+=Q[k].d*1000;ch=true}if(ch)entre();
  const rem=Math.ceil((end-now)/1000);if(rem<=3&&rem>0&&rem!=lb){lb=rem;bip(880,.12,son)}g('cT').textContent=SEQ.fmt(rem);
  const ela=Q.slice(0,k).reduce((t,x)=>t+x.d,0)+Q[k].d-(end-now)/1000;g('cB').style.width=Math.min(100,ela/tot*100)+'%'}
 if(g('cE')){g('cZm').onclick=()=>zoom(-1);g('cZp').onclick=()=>zoom(1);zoom(0)}else g('cZ').remove();
 g('cM').onclick=()=>{son=!son;g('cM').textContent=son?'🔊':'🔇'};
 g('cP').onclick=()=>{pause=!pause;if(pause){left=end-Date.now();g('cP').textContent='▶ Reprendre'}else{end=Date.now()+left;g('cP').textContent='⏸ Pause'}o.classList.toggle('pause',pause)};
 g('cS').onclick=()=>{if(pause){pause=false;g('cP').textContent='⏸ Pause'}k++;if(k>=Q.length)return termine();end=Date.now()+Q[k].d*1000;entre();tick()};
 g('cQ').onclick=()=>{if(confirm(opt.arret||'Arrêter la séance maintenant ? Tu pourras quand même noter ton bilan.')){stop();done({fcs,sr:sr()})}};
 end=Date.now()+Q[0].d*1000;entre();tick();iv=setInterval(tick,200)}
