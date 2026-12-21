/* ESS Learning v2 – animations et simulateurs (chaque widget se monte dans un conteneur) */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const F='"Schibsted Grotesk",system-ui,sans-serif';
const probe=document.createElement('i');probe.style.position='absolute';probe.style.visibility='hidden';probe.style.pointerEvents='none';
let P={};
function pal(){if(!probe.isConnected)document.body.appendChild(probe);const g=v=>{probe.style.color='var('+v+')';return getComputedStyle(probe).color};P={ink:g('--ink'),mut:g('--mut'),line:g('--line'),bg:g('--bg'),pan:g('--pan'),soft:g('--soft'),acc:g('--acc'),red:g('--red'),blu:g('--blu'),cu:g('--cu'),al:g('--al'),warn:g('--warn')}}
const A=(c,a)=>{const m=(c||'').match(/[\d.]+/g)||[0,0,0];return `rgba(${m[0]},${m[1]},${m[2]},${a})`};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fr=(v,d=0)=>Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
function cv(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.max(1,Math.round(r.width)),H=Math.max(1,Math.round(r.height));if(c.width!==W*d||c.height!==H*d){c.width=W*d;c.height=H*d}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);return{x,w:W,h:H}}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function txt(x,s,a,b,o={}){x.font=`${o.w||600} ${o.s||13}px ${F}`;x.fillStyle=o.c||P.ink;x.textAlign=o.al||'left';x.textBaseline=o.bl||'alphabetic';x.fillText(s,a,b)}
const loops=[];
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=loops.find(l=>l.el===e.target);if(o)o.vis=e.isIntersecting}),{rootMargin:'80px'});
function loop(el,fn){const o={el,fn,vis:false};loops.push(o);io.observe(el);return o}
function clearLoops(){loops.length=0;io.disconnect()}
let last=performance.now();
function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;for(const o of loops.slice())if(o.vis&&o.el.isConnected){try{o.fn(dt,t)}catch(err){console.error(err)}}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
function seg(root,sel,cb){const bs=$$(sel+' button',root);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(b.dataset.v)}))}
function rng(id,fmt,cb){const el=$('#'+id),o=$('#'+id+'-o');const up=()=>{o.textContent=fmt(+el.value);cb&&cb(+el.value)};el.addEventListener('input',up);up();return el}
const R=(id,lab,min,max,step,val)=>`<label class="r">${lab} <output id="${id}-o"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const ocvN=s=>3.45+.7*s-.35*Math.exp(-12*s)+.08*Math.exp(-20*(1-s));
const ocvL=s=>3.28+.06*s-.5*Math.exp(-15*s)+.25*Math.exp(-25*(1-s));
const profC=(s,c)=>c==='nmc'?(s<.45?2.6:s<.8?2.6-(s-.45)/.35*1.7:Math.max(.1,.9-(s-.8)*3)):(s<.6?2.2:s<.85?2.2-(s-.6)/.25*1.5:Math.max(.1,.7-(s-.85)*3));
const W={};

/* ---------------- Cellule animée ---------------- */
W.cell=root=>{
root.innerHTML=`<div class="g2"><div>
<div class="seg" role="group" aria-label="Mode"><button id="h-dis" aria-pressed="true">Décharger</button><button id="h-chg" aria-pressed="false">Charger</button><button id="h-pau" aria-pressed="false">Pause</button></div>
<div class="seg" role="group" aria-label="Cathode"><button id="hc-nmc" aria-pressed="true">Cathode NMC</button><button id="hc-lfp" aria-pressed="false">Cathode LFP</button></div>
${R('h-spd','Vitesse (≈ régime C)',.3,3,.1,1)}
<div class="kp"><div><span>État de charge</span><b id="h-soc">–</b></div><div><span>Tension cellule</span><b id="h-v">–</b></div><div><span>Ions Li⁺ vont</span><b id="h-dir">–</b></div></div>
<canvas id="ocv" style="height:150px" class="cvs" aria-label="Courbe OCV"></canvas>
<p class="sm">Courbe OCV (tension à vide) : pente marquée pour le NMC, plateau presque plat pour le LFP.</p></div>
<div><canvas id="cell" class="cvs" style="aspect-ratio:4/3" aria-label="Cellule lithium-ion animée"></canvas></div></div>`;
const c=$('#cell'),oc=$('#ocv'),N=36,CO=4,RO=9;
const RA={x0:.09,x1:.36,y0:.27,y1:.93},RC={x0:.64,x1:.91,y0:.27,y1:.93};
const sp=(Rr,k)=>({x:Rr.x0+(Rr.x1-Rr.x0)*((k%CO)+.5)/CO,y:Rr.y0+(Rr.y1-Rr.y0)*(Math.floor(k/CO)+.5)/RO});
const occ={A:Array(N).fill(-1),C:Array(N).fill(-1)};
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ka=sh([...Array(N).keys()]),kc=sh([...Array(N).keys()]),ions=[];
for(let i=0;i<N;i++){const h=i<28?'A':'C',k=h==='A'?ka[i]:kc[i-28];occ[h][k]=i;const p=sp(h==='A'?RA:RC,k);ions.push({h,k,x:p.x,y:p.y,mv:0,u:0,sx:0,sy:0,tx:0,ty:0,d:h})}
let mode=RM?'pau':'dis',chem='nmc',spd=1,acc=0,ph=0,glow=0;
const mb={dis:$('#h-dis'),chg:$('#h-chg'),pau:$('#h-pau')};
const setMode=m=>{mode=m;for(const k in mb)mb[k].setAttribute('aria-pressed',String(k===m))};setMode(mode);
for(const k in mb)mb[k].addEventListener('click',()=>setMode(k));
$('#hc-nmc').addEventListener('click',()=>{chem='nmc';$('#hc-nmc').setAttribute('aria-pressed','true');$('#hc-lfp').setAttribute('aria-pressed','false')});
$('#hc-lfp').addEventListener('click',()=>{chem='lfp';$('#hc-lfp').setAttribute('aria-pressed','true');$('#hc-nmc').setAttribute('aria-pressed','false')});
rng('h-spd',v=>fr(v,1)+'×',v=>spd=v);
const free=h=>occ[h].map((v,k)=>v<0?k:-1).filter(k=>k>=0);
function start(){const src=mode==='dis'?'A':'C',dst=src==='A'?'C':'A';const cand=ions.filter(o=>!o.mv&&o.h===src);if(cand.length<=2)return false;const f=free(dst);if(!f.length)return false;const o=cand[Math.floor(Math.random()*cand.length)],k=f[Math.floor(Math.random()*f.length)];occ[src][o.k]=-1;occ[dst][k]=ions.indexOf(o);const p=sp(dst==='A'?RA:RC,k);Object.assign(o,{mv:1,u:0,sx:o.x,sy:o.y,tx:p.x,ty:p.y,d:dst,k});return true}
const soc=()=>ions.reduce((a,o)=>a+(o.mv?(o.d==='A'?o.u:1-o.u):(o.h==='A'?1:0)),0)/N;
const path=[[.0625,.25],[.0625,.11],[.9375,.11],[.9375,.25]];
function onPath(u,w,h){const pts=path.map(p=>[p[0]*w,p[1]*h]);let L=0;const sg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);sg.push(l);L+=l}let d=u*L;for(let i=0;i<sg.length;i++){if(d<=sg[i]){const t=d/sg[i];return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]}d-=sg[i]}return pts[pts.length-1]}
function draw(){const{x,w,h}=cv(c),X=v=>v*w,Y=v=>v*h,s=soc();
 x.fillStyle=A(P.blu,.07);rr(x,X(.05),Y(.24),X(.9),Y(.72),12);x.fill();
 x.fillStyle=P.cu;x.fillRect(X(.05),Y(.24),X(.025),Y(.72));x.fillStyle=P.al;x.fillRect(X(.925),Y(.24),X(.025),Y(.72));
 x.fillStyle=A(P.ink,.07);x.fillRect(X(RA.x0),Y(RA.y0),X(RA.x1-RA.x0),Y(RA.y1-RA.y0));
 x.strokeStyle=A(P.ink,.5);x.lineWidth=2;for(let r=0;r<=RO;r++){const yy=Y(RA.y0+(RA.y1-RA.y0)*r/RO);x.beginPath();x.moveTo(X(RA.x0),yy);x.lineTo(X(RA.x1),yy);x.stroke()}
 x.fillStyle=A(P.acc,.08);x.fillRect(X(RC.x0),Y(RC.y0),X(RC.x1-RC.x0),Y(RC.y1-RC.y0));x.strokeStyle=A(P.acc,.55);x.lineWidth=2;
 if(chem==='nmc'){for(let r=0;r<=RO;r++){const yy=Y(RC.y0+(RC.y1-RC.y0)*r/RO);x.beginPath();x.moveTo(X(RC.x0),yy);x.lineTo(X(RC.x1),yy);x.stroke()}}
 else{for(let k=0;k<N;k++){const p=sp(RC,k),r=Math.min(w,h)*.022;x.beginPath();for(let a=0;a<6;a++){const t=a*Math.PI/3;x[a?'lineTo':'moveTo'](X(p.x)+r*Math.cos(t),Y(p.y)+r*Math.sin(t))}x.closePath();x.stroke()}}
 x.setLineDash([5,6]);x.strokeStyle=P.mut;x.lineWidth=3;x.beginPath();x.moveTo(X(.5),Y(.25));x.lineTo(X(.5),Y(.95));x.stroke();x.setLineDash([]);
 x.strokeStyle=P.ink;x.lineWidth=2.5;x.beginPath();path.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));x.stroke();
 const bx=X(.5),by=Y(.11);
 if(mode==='chg'){x.fillStyle=P.pan;rr(x,bx-46,by-16,92,32,8);x.fill();x.strokeStyle=P.ink;x.stroke();txt(x,'Chargeur',bx,by+5,{al:'center'})}
 else{x.fillStyle=A(P.warn,.15+.75*glow*(mode==='dis'?1:0));x.beginPath();x.arc(bx,by,15,0,7);x.fill();x.strokeStyle=P.ink;x.lineWidth=2;x.stroke();if(glow>.05&&mode==='dis'){x.strokeStyle=A(P.warn,.6*glow);for(let a=0;a<8;a++){const t=a*Math.PI/4;x.beginPath();x.moveTo(bx+20*Math.cos(t),by+20*Math.sin(t));x.lineTo(bx+28*Math.cos(t),by+28*Math.sin(t));x.stroke()}}}
 for(let i=0;i<16;i++){const u=(((i/16+ph)%1)+1)%1,[ex,ey]=onPath(u,w,h);x.fillStyle=P.blu;x.beginPath();x.arc(ex,ey,3.6,0,7);x.fill()}
 const dirR=mode==='dis';txt(x,mode==='pau'?'e⁻':(dirR?'e⁻  →':'←  e⁻'),X(.2),Y(.075),{c:P.blu,s:14,w:700});
 if(mode!=='pau'){const lb=dirR?'Li⁺ → vers la cathode':'← Li⁺ vers l\u2019anode';x.font=`700 13px ${F}`;const lw=x.measureText(lb).width+12;x.fillStyle=P.pan;rr(x,X(.5)-lw/2,Y(.205)-14,lw,20,6);x.fill();txt(x,lb,X(.5),Y(.205),{c:P.acc,s:13,w:700,al:'center'})}
 const r=Math.max(4,Math.min(w,h)*.013);for(const o of ions){x.fillStyle=P.acc;x.beginPath();x.arc(X(o.x),Y(o.y),r,0,7);x.fill();if(o.mv){x.strokeStyle=P.pan;x.lineWidth=1.5;x.stroke()}}
 txt(x,'Anode (−) · graphite',X(RA.x0),Y(.985),{s:13});txt(x,chem==='nmc'?'Cathode (+) · NMC':'Cathode (+) · LFP',X(RC.x1),Y(.985),{s:13,al:'right'});
 if(w>420)txt(x,'séparateur',X(.5),Y(.985),{s:13,c:P.mut,al:'center'});
 txt(x,'Cu',X(.0625)+8,Y(.2),{s:13,c:P.cu,w:700});txt(x,'Al',X(.9375)-8,Y(.2),{s:13,al:'right',c:P.mut,w:700});return s}
function drawOcv(s){const{x,w,h}=cv(oc),L=36,Rr=12,T=12,B=26,f=chem==='nmc'?ocvN:ocvL;const X=v=>L+v*(w-L-Rr),Y=v=>T+(1-(v-2.7)/1.6)*(h-T-B);
 x.strokeStyle=P.line;x.lineWidth=1;[3,3.5,4].forEach(v=>{x.beginPath();x.moveTo(L,Y(v));x.lineTo(w-Rr,Y(v));x.stroke();txt(x,fr(v,1),L-6,Y(v)+4,{s:13,c:P.mut,al:'right'})});
 txt(x,'SoC 0 %',L,h-6,{s:13,c:P.mut});txt(x,'100 %',w-Rr,h-6,{s:13,c:P.mut,al:'right'});
 [['nmc',ocvN],['lfp',ocvL]].forEach(([k,g])=>{x.strokeStyle=k===chem?P.acc:A(P.ink,.25);x.lineWidth=k===chem?3:1.5;x.beginPath();for(let i=0;i<=100;i++){const v=i/100;x[i?'lineTo':'moveTo'](X(v),Y(g(v)))}x.stroke();txt(x,k.toUpperCase(),X(.62),Y(g(.62))-8,{s:13,c:k===chem?P.acc:P.mut,w:700})});
 x.fillStyle=P.ink;x.beginPath();x.arc(X(s),Y(f(s)),6,0,7);x.fill()}
loop(c,dt=>{if(mode!=='pau'){acc+=dt*spd*2.2;while(acc>=1){acc--;if(!start())setMode(mode==='dis'?'chg':'dis')}ph+=dt*spd*.3*(mode==='dis'?1:-1)}
 for(const o of ions)if(o.mv){o.u+=dt*spd/1.8;if(o.u>=1){o.mv=0;o.h=o.d;o.x=o.tx;o.y=o.ty}else{const u=o.u,e=u<.5?2*u*u:1-((-2*u+2)**2)/2;o.x=o.sx+(o.tx-o.sx)*e;o.y=o.sy+(o.ty-o.sy)*e+Math.sin(u*Math.PI)*Math.sin(u*18+o.k)*.012}}
 glow+=((mode==='dis'?1:0)-glow)*Math.min(1,dt*4);const s=draw();drawOcv(s);const f=chem==='nmc'?ocvN:ocvL,pol=mode==='dis'?-.05:mode==='chg'?.05:0;
 $('#h-soc').textContent=fr(s*100)+' %';$('#h-v').textContent=fr(f(s)+pol,2)+' V';$('#h-dir').textContent=mode==='dis'?'→ cathode':mode==='chg'?'→ anode':'au repos'});
};

/* ---------------- Comparateur de chimies ---------------- */
W.chem=root=>{
const CH=window.ESS.chem;
const MET=[{k:'wh',l:'Énergie massique',u:'Wh/kg',max:450},{k:'cy',l:'Durée de vie',u:'cycles',log:1},{k:'ef',l:'Rendement',u:'%',min:30,max:100},{k:'s',l:'Sécurité',sc:1},{k:'c',l:'Coût bas',sc:1},{k:'f',l:'Tenue au froid',sc:1},{k:'p',l:'Puissance',sc:1}];
root.innerHTML=`<div class="seg" id="ch-met" role="group" aria-label="Critère">${MET.map((m,i)=>`<button data-v="${i}" aria-pressed="${i===0}">${m.l}</button>`).join('')}</div>
<div class="g2"><div><div class="rows" id="ch-rows"></div><p class="sm" id="ch-note"></p></div><div class="pan" id="ch-card" aria-live="polite"></div></div>
<p class="sm">Ordres de grandeur au niveau cellule (2026), variables selon fabricant et génération. Scores de 1 à 5 relatifs.</p>`;
let met=MET[0],sel=CH.findIndex(c=>c.n==='LFP');
seg(root,'#ch-met',v=>{met=MET[+v];render()});
const pos=v=>met.log?clamp(Math.log10(v/100)/Math.log10(300),0,1)*100:met.sc?v/5*100:((v-(met.min||0))/(met.max-(met.min||0)))*100;
function render(){const k=met.k;const it=CH.map((c,i)=>({c,i})).sort((a,b)=>{const g=v=>v==null?-1:Array.isArray(v)?v[1]:v;return g(b.c[k])-g(a.c[k])});
 $('#ch-rows').innerHTML=it.map(({c,i})=>{const v=c[k];let bar='',val='n.d.';if(v!=null){if(Array.isArray(v)){const a=pos(v[0]),b=pos(v[1]);bar=`<i style="left:${a}%;width:${Math.max(2,b-a)}%"></i>`;val=fr(v[0])+'–'+fr(v[1])}else{bar=`<i style="left:0;width:${pos(v)}%"></i>`;val=v+' / 5'}}return `<button class="row" data-i="${i}" aria-pressed="${i===sel}"><span class="nm">${c.n}</span><span class="trk">${bar}</span><span class="val">${val}</span></button>`}).join('');
 $('#ch-note').textContent=met.log?'Échelle logarithmique (100 à 30 000 cycles).':met.u?'Unité : '+met.u+'.':'Score relatif : plus la barre est longue, mieux c\u2019est.';
 $$('#ch-rows .row').forEach(b=>b.addEventListener('click',()=>{sel=+b.dataset.i;render()}));card()}
function card(){const c=CH[sel],f=v=>v?fr(v[0])+'–'+fr(v[1]):'n.d.';
 $('#ch-card').innerHTML=`<h3>${c.n}</h3><p>${c.how}</p><div class="kp"><div><b>${c.v}</b><span>tension nominale</span></div><div><b>${f(c.wh)}</b><span>Wh/kg</span></div><div><b>${f(c.cy)}</b><span>cycles</span></div><div><b>${f(c.ef)} %</b><span>rendement</span></div></div><p><b>Atouts :</b> ${c.pro}</p><p><b>Limites :</b> ${c.con}</p><p><b>Usages :</b><br>${c.use.map(u=>`<span class="tag">${u}</span>`).join('')}</p><p class="mut"><b>Statut :</b> ${c.st}</p>${c.go?`<p><a href="#${c.go}" class="lnk">Lire la fiche détaillée →</a></p>`:''}`}
render();
};

/* ---------------- Formats de cellules ---------------- */
W.formats=root=>{
const S={
cyl:{svg:`<svg class="sv" viewBox="0 0 520 300"><ellipse cx="150" cy="60" rx="70" ry="22" fill="var(--al)"/><rect x="80" y="60" width="140" height="190" fill="var(--al)"/><ellipse cx="150" cy="250" rx="70" ry="22" fill="var(--al)"/><ellipse cx="150" cy="60" rx="70" ry="22" fill="var(--soft)" stroke="var(--ink)"/><rect x="138" y="30" width="24" height="18" rx="3" fill="var(--acc)"/><g fill="none" stroke-width="5"><circle cx="380" cy="150" r="100" stroke="var(--al)"/>${[88,74,60,46,32,18].map((r,i)=>`<circle cx="380" cy="150" r="${r}" stroke="${i%2?'var(--cu)':'var(--ink)'}"/>`).join('')}</g><circle cx="380" cy="150" r="7" fill="var(--mut)"/><text x="150" y="292" text-anchor="middle">vue extérieure</text><text x="380" y="292" text-anchor="middle">coupe : électrodes enroulées</text></svg>`,
t:`<h3>Cylindrique</h3><p>Bandes d'électrodes enroulées (<i>jelly roll</i>) dans un boîtier métallique rigide. Formats : 18650, 2170, famille 46xx (4680 Tesla, 4695 BMW Neue Klasse, lignes 46 mm de LG Energy Solution en Pologne).</p><ul class="t"><li><b>Atouts :</b> production automatisée très rapide, tenue à la pression, refroidissement par les bords.</li><li><b>Limites :</b> milliers de cellules à connecter, espace perdu entre cylindres.</li><li><b>Tendance :</b> gros diamètres et technologie <i>tabless</i> (courant collecté sur toute la tranche).</li></ul>`},
pri:{svg:`<svg class="sv" viewBox="0 0 520 300"><rect x="110" y="50" width="300" height="210" rx="10" fill="var(--al)"/><rect x="122" y="62" width="276" height="186" rx="6" fill="var(--soft)"/>${[...Array(9)].map((_,i)=>`<rect x="${140+i*28}" y="80" width="16" height="150" rx="3" fill="${i%2?'var(--cu)':'var(--ink)'}" opacity=".85"/>`).join('')}<rect x="150" y="28" width="50" height="24" rx="4" fill="var(--ink)"/><rect x="320" y="28" width="50" height="24" rx="4" fill="var(--acc)"/><circle cx="260" cy="40" r="10" fill="var(--mut)"/><text x="175" y="20" text-anchor="middle">−</text><text x="345" y="20" text-anchor="middle">+</text><text x="260" y="20" text-anchor="middle" class="m">évent</text><text x="260" y="290" text-anchor="middle">boîtier aluminium, électrodes empilées ou enroulées à plat</text></svg>`,
t:`<h3>Prismatique</h3><p>Boîtier rigide en aluminium avec évent de sécurité. Format roi du LFP stationnaire : 280 Ah puis 314 Ah (≈ 1 kWh), et désormais 500–700 Ah, voire plus de 1 000 Ah pour les longues durées.</p><ul class="t"><li><b>Atouts :</b> empilement sans vide, peu de cellules, idéal pour le cell-to-pack (BYD Blade).</li><li><b>Limites :</b> refroidissement à cœur plus difficile, énergie libérée importante si une grosse cellule s'emballe.</li></ul>`},
pou:{svg:`<svg class="sv" viewBox="0 0 520 300"><rect x="100" y="70" width="320" height="190" rx="18" fill="var(--al)" opacity=".55"/><rect x="118" y="86" width="284" height="158" rx="10" fill="var(--soft)"/>${[...Array(8)].map((_,i)=>`<rect x="132" y="${98+i*17}" width="256" height="9" rx="2" fill="${i%2?'var(--cu)':'var(--ink)'}" opacity=".8"/>`).join('')}<rect x="160" y="38" width="56" height="36" fill="var(--cu)"/><rect x="304" y="38" width="56" height="36" fill="var(--al)"/><text x="188" y="30" text-anchor="middle">languette −</text><text x="332" y="30" text-anchor="middle">languette +</text><text x="260" y="290" text-anchor="middle">feuilles empilées dans un film aluminium souple</text></svg>`,
t:`<h3>Pouch (poche souple)</h3><p>Électrodes empilées dans un sachet aluminium-polymère scellé. Utilisé notamment par LG Energy Solution et SK On, et sur la plateforme Ultium de GM.</p><ul class="t"><li><b>Atouts :</b> meilleure densité au niveau cellule, formes libres, bon refroidissement par les grandes faces.</li><li><b>Limites :</b> aucune tenue mécanique (compression nécessaire), gonflement par les gaz.</li></ul>`}};
root.innerHTML=`<div class="seg" id="fm-tabs" role="group" aria-label="Format"><button data-v="cyl" aria-pressed="true">Cylindrique</button><button data-v="pri" aria-pressed="false">Prismatique</button><button data-v="pou" aria-pressed="false">Pouch</button></div><div class="g2"><div class="pan" id="fm-svg"></div><div id="fm-txt" aria-live="polite"></div></div>`;
const show=v=>{$('#fm-svg').innerHTML=S[v].svg;$('#fm-txt').innerHTML=S[v].t};seg(root,'#fm-tabs',show);show('cyl');
};

/* ---------------- Constructeur de pack VE ---------------- */
W.pack=root=>{
const CE=[{n:'Cylindrique 2170 NMC · 3,6 V · 4,8 Ah',v:3.6,vm:4.2,ah:4.8,kg:.07,cr:.68,cmax:3,t:'cyl'},{n:'Cylindrique 4680 NMC · 3,6 V · 23 Ah',v:3.6,vm:4.2,ah:23,kg:.355,cr:.72,cmax:3,t:'cyl'},{n:'Pouch NMC · 3,65 V · 66 Ah',v:3.65,vm:4.2,ah:66,kg:.9,cr:.7,cmax:3,t:'pou'},{n:'Prismatique LFP type lame · 3,2 V · 138 Ah',v:3.2,vm:3.65,ah:138,kg:2.8,cr:.78,cmax:2,t:'pri'}];
const PR=[[0,96,46],[2,198,2],[3,104,1],[1,96,9]];
root.innerHTML=`<div class="g2"><div><div class="seg" id="pk-pre" role="group" aria-label="Exemples"><button data-v="0">Berline 400 V</button><button data-v="1">Sportive 800 V</button><button data-v="2">Citadine LFP</button><button data-v="3">SUV 4680</button></div>
<label class="r">Cellule<select id="pk-cell" style="display:block;width:100%;margin-top:4px">${CE.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('')}</select></label>
<label class="r">Cellules en série (S) <output id="pk-s-o"></output><input id="pk-s" type="range" min="20" max="240" step="1" value="96"></label>
<label class="r">Cellules en parallèle (P) <output id="pk-p-o"></output><input id="pk-p" type="range" min="1" max="60" step="1" value="46"></label></div>
<div><canvas id="pk-cv" class="cvs" style="height:230px"></canvas><div class="kp" id="pk-out"></div><p class="sm">Valeurs indicatives. Autonomie à 16 kWh/100 km, 93 % utilisables.</p></div></div>`;
const sel=$('#pk-cell'),sS=$('#pk-s'),sP=$('#pk-p');
const up=()=>{$('#pk-s-o').textContent=sS.value+'S';$('#pk-p-o').textContent=sP.value+'P';const c=CE[+sel.value],S=+sS.value,Pp=+sP.value,vn=S*c.v,kwh=S*Pp*c.v*c.ah/1000,mp=S*Pp*c.kg/c.cr;
 $('#pk-out').innerHTML=[[fr(vn)+' V','nominal ('+fr(S*c.vm)+' V plein)'],[fr(kwh,1)+' kWh','énergie'],[fr(S*Pp),'cellules'],[fr(mp)+' kg','masse pack (≈)'],[fr(kwh*1000/mp)+' Wh/kg','niveau pack'],[fr(kwh*c.cmax)+' kW','puissance de pointe'],[fr(kwh*.93/16*100)+' km','autonomie (≈)'],[vn>600?'800 V':vn>250?'400 V':'basse tension','classe']].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('')};
[sel,sS,sP].forEach(e=>e.addEventListener('input',up));seg(root,'#pk-pre',v=>{const p=PR[+v];sel.value=p[0];sS.value=p[1];sP.value=p[2];up()});up();
let ph=0;
loop($('#pk-cv'),dt=>{ph+=dt;const{x,w,h}=cv($('#pk-cv')),c=CE[+sel.value],S=+sS.value,Pp=+sP.value,cols=Math.min(S,18),rows=Math.min(Pp,8),L=34,Rr=34,T=34,B=36,cw=(w-L-Rr)/cols,ch=(h-T-B)/rows;
 txt(x,'→ '+S+' en série : les tensions s\u2019additionnent',L,20,{s:13,c:P.mut});x.save();x.translate(14,T+(h-T-B)/2);x.rotate(-Math.PI/2);txt(x,Pp+' en parallèle',0,0,{s:13,c:P.mut,al:'center'});x.restore();
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const cx=L+i*cw,cy=T+j*ch,el=(i===cols-1&&S>cols)||(j===rows-1&&Pp>rows);
  if(el){if(i===cols-1&&j===0)txt(x,'…',cx+cw/2,cy+ch/2+5,{al:'center',s:16,w:800});if(j===rows-1&&i===0)txt(x,'⋮',cx+cw/2,cy+ch/2+5,{al:'center',s:16,w:800});continue}
  x.fillStyle=c.t==='pou'?A(P.al,.6):P.al;if(c.t==='cyl'){const r=Math.min(cw,ch)*.38;x.beginPath();x.arc(cx+cw/2,cy+ch/2,r,0,7);x.fill();x.fillStyle=P.acc;x.beginPath();x.arc(cx+cw/2,cy+ch/2,r*.35,0,7);x.fill()}else{rr(x,cx+cw*.12,cy+ch*.12,cw*.76,ch*.76,3);x.fill();x.fillStyle=P.acc;x.fillRect(cx+cw*.4,cy+ch*.12,cw*.2,ch*.12)}}
 x.strokeStyle=P.blu;x.lineWidth=2;const yb=h-B+14;x.beginPath();x.moveTo(L,yb);x.lineTo(w-Rr,yb);x.stroke();for(let k=0;k<10;k++){const u=((k/10+ph*.25)%1);x.fillStyle=P.blu;x.beginPath();x.arc(L+u*(w-L-Rr),yb,3,0,7);x.fill()}txt(x,'courant',w-Rr,yb+16,{s:13,c:P.blu,al:'right'})});
};

/* ---------------- Recharge rapide ---------------- */
W.fastcharge=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="fc-chem" role="group"><button data-v="nmc" aria-pressed="true">NMC</button><button data-v="lfp" aria-pressed="false">LFP</button></div><div class="seg" id="fc-arch" role="group"><button data-v="400" aria-pressed="false">400 V</button><button data-v="800" aria-pressed="true">800 V</button></div>
${R('fc-t','Température extérieure',-15,35,1,15)}<label class="c"><input type="checkbox" id="fc-pre"> Préconditionnement (batterie chauffée à 30 °C)</label><button class="go" id="fc-go">Lancer la charge 10 → 80 %</button><div class="kp" id="fc-out"></div></div><canvas id="fc-cv" class="cvs" style="height:300px"></canvas></div><p class="sm">Pack 80 kWh, borne 350 kW / 500 A. Profils simplifiés.</p>`;
let chem='nmc',arch=800,run=false,simT=0,res=null;const cv0=$('#fc-cv');
function sim(c,a,T,pre){const Tb=pre?30:T,ex=c==='lfp'?2:1.6,fT=Tb>=25?1:Tb<=-10?.1:.1+.9*Math.pow((Tb+10)/35,ex),ns=c==='nmc'?(a===800?192:96):(a===800?240:120),oc=c==='nmc'?ocvN:ocvL;let s=.1,t=0;const pts=[];while(s<.8&&t<20000){const V=ns*oc(s),p=Math.min(350,V*500/1000,profC(s,c)*fT*80);pts.push([s,p,t]);s+=p/3600/80;t+=1}return{pts,t,avg:(.7*80)/(t/3600)}}
function calc(){res=sim(chem,arch,+$('#fc-t').value,$('#fc-pre').checked);const alt=sim(chem,arch===800?400:800,+$('#fc-t').value,$('#fc-pre').checked);
 $('#fc-out').innerHTML=`<div><b>${fr(res.t/60)} min</b><span>10 → 80 % (56 kWh)</span></div><div><b>${fr(res.avg)} kW</b><span>moyenne</span></div><div><b>${fr(Math.max(...res.pts.map(p=>p[1])))} kW</b><span>pic</span></div><div><b>${fr(alt.t/60)} min</b><span>en ${arch===800?400:800} V</span></div>`;simT=res.t}
$('#fc-go').addEventListener('click',()=>{run=true;simT=0});seg(root,'#fc-chem',v=>{chem=v;calc()});seg(root,'#fc-arch',v=>{arch=+v;calc()});rng('fc-t',v=>v+' °C',()=>calc());$('#fc-pre').addEventListener('change',calc);
loop(cv0,dt=>{if(run){simT+=dt*res.t/5;if(simT>=res.t){simT=res.t;run=false}}const{x,w,h}=cv(cv0),L=62,Rr=14,T=16,B=34,X=s=>L+s*(w-L-Rr),Y=p=>T+(1-p/360)*(h-T-B);
 x.strokeStyle=P.line;x.lineWidth=1;[0,100,200,300].forEach(p=>{x.beginPath();x.moveTo(L,Y(p));x.lineTo(w-Rr,Y(p));x.stroke();txt(x,p+' kW',L-6,Y(p)+4,{s:13,c:P.mut,al:'right'})});[0,.2,.4,.6,.8,1].forEach(s=>txt(x,fr(s*100)+' %',X(s),h-12,{s:13,c:P.mut,al:'center'}));
 const cur=res.pts.find(p=>p[2]>=simT)||res.pts[res.pts.length-1];x.fillStyle=A(P.acc,.12);x.beginPath();x.moveTo(X(.1),Y(0));res.pts.forEach(p=>{if(p[2]<=simT)x.lineTo(X(p[0]),Y(p[1]))});x.lineTo(X(cur[0]),Y(0));x.closePath();x.fill();
 x.strokeStyle=P.acc;x.lineWidth=3;x.beginPath();res.pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));x.stroke();x.fillStyle=P.ink;x.beginPath();x.arc(X(cur[0]),Y(cur[1]),6,0,7);x.fill();
 txt(x,`${fr(cur[0]*100)} % · ${fr(cur[1])} kW · ${fr(simT/60,1)} min`,X(cur[0])+(cur[0]>.6?-10:10),Y(cur[1])-12,{s:14,w:700,al:cur[0]>.6?'right':'left'})});
calc();
};

/* ---------------- Fonctions BMS ---------------- */
W.bmsfn=root=>{
const FN=window.ESS.bmsfn;
root.innerHTML=`<div class="g2"><div class="pan"><svg class="sv" viewBox="0 0 720 330" role="img" aria-label="Entrées et sorties du BMS"><g>
<rect x="10" y="30" width="170" height="56" rx="10" fill="var(--soft)"/><text x="22" y="54">Tension de chaque</text><text x="22" y="74">cellule (± 1–2 mV)</text>
<rect x="10" y="136" width="170" height="56" rx="10" fill="var(--soft)"/><text x="22" y="160">Courant du pack</text><text x="22" y="180" class="m">shunt / capteur Hall</text>
<rect x="10" y="242" width="170" height="56" rx="10" fill="var(--soft)"/><text x="22" y="266">Températures</text><text x="22" y="286" class="m">thermistances NTC</text>
<path class="flow" d="M180 58 C230 58 230 150 262 150 M180 164 H262 M180 270 C230 270 230 180 262 180" stroke="var(--blu)" stroke-width="3" fill="none"/>
<rect x="262" y="70" width="196" height="190" rx="16" fill="var(--acc)"/><text x="360" y="104" text-anchor="middle" style="fill:#fff;font-size:22px;font-weight:800">BMS</text><text x="360" y="134" text-anchor="middle" style="fill:#fff">Estimateurs</text><text x="360" y="160" text-anchor="middle" style="fill:#fff;font-weight:500">SoC · SoH · SoP · SoE</text><text x="360" y="192" text-anchor="middle" style="fill:#fff">Machine d'états</text><text x="360" y="218" text-anchor="middle" style="fill:#fff;font-weight:500">seuils · temporisations</text><text x="360" y="242" text-anchor="middle" style="fill:#fff;font-weight:500">diagnostics (DTC)</text>
<path class="flow" d="M458 110 C500 110 500 52 540 52 M458 150 C500 150 500 126 540 126 M458 190 C500 190 500 200 540 200 M458 230 C500 230 500 274 540 274" stroke="var(--acc)" stroke-width="3" fill="none"/>
<rect x="540" y="28" width="172" height="48" rx="10" fill="var(--soft)"/><text x="552" y="57">Contacteurs HT</text><rect x="540" y="102" width="172" height="48" rx="10" fill="var(--soft)"/><text x="552" y="131">Équilibrage cellules</text><rect x="540" y="176" width="172" height="48" rx="10" fill="var(--soft)"/><text x="552" y="205">Refroid. / chauffage</text><rect x="540" y="250" width="172" height="48" rx="10" fill="var(--soft)"/><text x="552" y="272">CAN → VCU, borne</text><text x="552" y="290" class="m">Modbus → PCS, EMS</text></g></svg></div>
<div><div class="seg" id="fn-tabs" role="group">${FN.map((f,i)=>`<button data-v="${i}" aria-pressed="${i===0}">${f[0]}</button>`).join('')}</div><div id="fn-txt" class="pan" aria-live="polite"></div></div></div>`;
const show=i=>$('#fn-txt').innerHTML=`<h3>${FN[i][0]}</h3><p>${FN[i][1]}</p>`;seg(root,'#fn-tabs',v=>show(+v));show(0);
};

/* ---------------- Équilibrage ---------------- */
W.balance=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg"><button id="bl-chg">Charger</button><button id="bl-dis">Décharger</button><button id="bl-stop">Stop</button><button id="bl-rst">Nouveau pack</button></div>
<div class="seg" id="bl-bal" role="group"><button data-v="off" aria-pressed="true">Sans équilibrage</button><button data-v="pas" aria-pressed="false">Passif</button><button data-v="act" aria-pressed="false">Actif</button></div><p id="bl-msg" class="pan" aria-live="polite" style="font-weight:600"></p><div class="kp" id="bl-out"></div></div><canvas id="bl-cv" class="cvs" style="height:300px"></canvas></div>`;
let cells,mode='idle',bal='off',msg='';
const reset=()=>{cells=[...Array(8)].map(()=>({C:100*(1+(Math.random()-.5)*.08),s:.42+Math.random()*.2,heat:0,fl:0}));mode='idle';msg='Nouveau pack : capacités et états de charge différents. Lance une charge.'};reset();
$('#bl-chg').addEventListener('click',()=>{mode='chg';msg='Charge en cours…'});$('#bl-dis').addEventListener('click',()=>{mode='dis';msg='Décharge en cours…'});$('#bl-stop').addEventListener('click',()=>{mode='idle';msg='Pause.'});$('#bl-rst').addEventListener('click',reset);seg(root,'#bl-bal',v=>bal=v);
const cvb=$('#bl-cv');
loop(cvb,dt=>{const rate=.07;cells.forEach(c=>{c.heat*=Math.pow(.2,dt);c.fl=0});
 const imx=()=>cells.reduce((a,c,i)=>c.s>cells[a].s?i:a,0),imn=()=>cells.reduce((a,c,i)=>c.s<cells[a].s?i:a,0);
 if(mode==='chg'){cells.forEach(c=>c.s+=rate*dt*100/c.C);const mx=imx();if(cells[mx].s>=1){cells[mx].s=1;const mn=imn();mode='idle';msg=`Charge arrêtée : la cellule ${mx+1} est pleine alors que la ${mn+1} n\u2019est qu\u2019à ${fr(cells[mn].s*100)} %.`}}
 if(mode==='dis'){cells.forEach(c=>c.s-=rate*dt*100/c.C);const mn=imn();if(cells[mn].s<=0){cells[mn].s=0;const mx=imx();mode='idle';msg=`Décharge arrêtée : la cellule ${mn+1} est vide alors que la ${mx+1} contient encore ${fr(cells[mx].s*100)} %.`}}
 const mn=Math.min(...cells.map(c=>c.s)),mx=Math.max(...cells.map(c=>c.s));
 if(bal==='pas')cells.forEach(c=>{if(c.s>mn+.004){c.s-=.025*dt;c.heat=1}});
 if(bal==='act'&&mx-mn>.004){const a=cells.find(c=>c.s===mx),b=cells.find(c=>c.s===mn),dq=.05*dt;a.s-=dq*100/a.C;b.s+=dq*.92*100/b.C;a.fl=1;b.fl=-1}
 const{x,w,h}=cv(cvb),n=8,gw=w/n,T=40,B=50,bh=h-T-B;txt(x,'État de charge de chaque cellule',12,22,{s:13,c:P.mut});
 cells.forEach((c,i)=>{const cx=i*gw+gw*.2,bw=gw*.6;x.fillStyle=P.ink;x.fillRect(cx+bw*.35,T-6,bw*.3,6);x.strokeStyle=P.ink;x.lineWidth=2;rr(x,cx,T,bw,bh,6);x.stroke();const lv=clamp(c.s,0,1);x.fillStyle=lv>.995||lv<.005?P.red:P.blu;x.fillRect(cx+3,T+3+(bh-6)*(1-lv),bw-6,(bh-6)*lv);
  if(c.heat>.05){x.fillStyle=A(P.warn,.7*c.heat);for(let k=0;k<3;k++){x.beginPath();x.arc(cx+bw*(.25+k*.25),T-14-((performance.now()/300+k)%1)*10,3,0,7);x.fill()}}
  if(c.fl)txt(x,c.fl>0?'↑ cède':'↓ reçoit',cx+bw/2,T-14,{s:13,al:'center',c:P.acc,w:700});txt(x,fr(lv*100)+' %',cx+bw/2,h-B+20,{s:13,al:'center',w:700});txt(x,fr(c.C)+' Ah',cx+bw/2,h-B+38,{s:13,al:'center',c:P.mut})});
 $('#bl-msg').textContent=msg;$('#bl-out').innerHTML=`<div><b>${fr(Math.min(...cells.map(c=>c.s*c.C)))} Ah</b><span>disponibles en décharge</span></div><div><b>${fr(Math.min(...cells.map(c=>(1-c.s)*c.C)))} Ah</b><span>acceptables en charge</span></div><div><b>${fr((mx-mn)*100,1)} pts</b><span>écart de SoC</span></div>`});
};

/* ---------------- Estimation SoC ---------------- */
W.soc=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="se-chem" role="group"><button data-v="nmc" aria-pressed="true">NMC</button><button data-v="lfp" aria-pressed="false">LFP</button></div>${R('se-b','Biais du capteur de courant',0,3,.1,1)}${R('se-i','Erreur sur le SoC initial',-20,20,1,10)}<button class="go" id="se-go">Rejouer le trajet</button><div class="kp" id="se-out"></div></div><canvas id="se-cv" class="cvs" style="height:300px"></canvas></div><p class="sm">Cellule 100 Ah, trajet de 4 h avec deux arrêts (zones grisées).</p>`;
let chem='nmc',bias=1,init=10,data=null,k=0;const cvs=$('#se-cv');let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function sim(){seed=7;const oc=chem==='nmc'?ocvN:ocvL,Q=360000,dt=10,R0=.001,n=1440;let s=.9,sc=.9+init/100,se=sc,Pk=.04;const out=[];
 for(let i=0;i<n;i++){const t=i*dt;let I=0;const rest=(t>=5400&&t<7200)||t>=12600;if(!rest){I=38+28*Math.sin(t/300)+(rnd()-.5)*40;if(rnd()<.08)I=-30}
  s-=I*dt/Q;const V=oc(clamp(s,0,1))-I*R0+(rnd()-.5)*.004,Im=I+bias;sc-=Im*dt/Q;se-=Im*dt/Q;Pk+=2e-7;const Hd=(oc(clamp(se+.001,0,1))-oc(clamp(se-.001,0,1)))/.002,Vp=oc(clamp(se,0,1))-Im*R0,Kk=Pk*Hd/(Hd*Hd*Pk+4e-6);se+=Kk*(V-Vp);Pk*=(1-Kk*Hd);out.push([t,s,sc,se])}return out}
const go=()=>{data=sim();k=RM?data.length:0};
seg(root,'#se-chem',v=>{chem=v;go()});rng('se-b',v=>fr(v,1)+' A',v=>{bias=v;go()});rng('se-i',v=>(v>0?'+':'')+v+' pts',v=>{init=v;go()});$('#se-go').addEventListener('click',go);go();
loop(cvs,dt=>{k=Math.min(data.length,k+dt*300);const{x,w,h}=cv(cvs),L=44,Rr=14,T=26,B=30,X=t=>L+t/14400*(w-L-Rr),Y=s=>T+(1-s)*(h-T-B);
 x.fillStyle=A(P.ink,.06);[[5400,7200],[12600,14400]].forEach(([a,b])=>x.fillRect(X(a),T,X(b)-X(a),h-T-B));x.strokeStyle=P.line;x.lineWidth=1;[0,.25,.5,.75,1].forEach(s=>{x.beginPath();x.moveTo(L,Y(s));x.lineTo(w-Rr,Y(s));x.stroke();txt(x,fr(s*100)+' %',L-6,Y(s)+4,{s:13,c:P.mut,al:'right'})});[0,1,2,3,4].forEach(hh=>txt(x,hh+' h',X(hh*3600),h-10,{s:13,c:P.mut,al:'center'}));
 const n=Math.floor(k),ln=(idx,col,wd,dash)=>{x.strokeStyle=col;x.lineWidth=wd;x.setLineDash(dash||[]);x.beginPath();for(let i=0;i<n;i++)x[i?'lineTo':'moveTo'](X(data[i][0]),Y(clamp(data[i][idx],0,1.1)));x.stroke();x.setLineDash([])};ln(1,P.ink,3.5);ln(2,P.acc,2.5,[7,5]);ln(3,P.blu,2.5);
 let lx=L;[['SoC réel',P.ink],['Comptage d\u2019Ah',P.acc],['Filtre de Kalman',P.blu]].forEach(([t,c])=>{x.fillStyle=c;x.fillRect(lx,8,14,4);txt(x,t,lx+18,14,{s:13});x.font=`600 13px ${F}`;lx+=x.measureText(t).width+34});
 if(n>0){const d=data[n-1];$('#se-out').innerHTML=`<div><b>${fr(Math.abs(d[2]-d[1])*100,1)} pts</b><span>erreur comptage d\u2019Ah</span></div><div><b>${fr(Math.abs(d[3]-d[1])*100,1)} pts</b><span>erreur Kalman</span></div>`}});
};

/* ---------------- Protections ---------------- */
W.protect=root=>{
root.innerHTML=`<div class="seg" id="pr-chem" role="group"><button data-v="lfp" aria-pressed="true">LFP</button><button data-v="nmc" aria-pressed="false">NMC</button></div>
<label class="r">Tension cellule extrême <output id="pr-v-o"></output><input id="pr-v" type="range" min="2.2" max="4.4" step="0.01" value="3.3"></label>
<label class="r">Température cellule <output id="pr-t-o"></output><input id="pr-t" type="range" min="-30" max="75" step="1" value="25"></label>
<label class="r">Courant (négatif = charge) <output id="pr-i-o"></output><input id="pr-i" type="range" min="-3" max="5" step="0.1" value="0.5"></label><div class="pan" id="pr-out" aria-live="polite"></div>`;
let chem='lfp';const TH={lfp:{uv:[2.9,2.7,2.5],ov:[3.55,3.62,3.7]},nmc:{uv:[3.2,3.0,2.8],ov:[4.15,4.22,4.3]}};const LV=['Normal','Avertissement','Alarme','Défaut'];
const ACT=['Fonctionnement nominal, pleine puissance autorisée.','Réduction progressive de la puissance autorisée (derating), message au VCU / à l\u2019EMS.','Puissance ramenée à zéro dans le sens dangereux, demande d\u2019arrêt.','Ouverture des contacteurs par le BMS, code défaut mémorisé, redémarrage après diagnostic.'];
seg(root,'#pr-chem',v=>{chem=v;$('#pr-v').value=v==='lfp'?3.3:3.8;up()});
const lvl=(v,lo,hi)=>{let l=0;if(lo)lo.forEach((t,i)=>{if(v<=t)l=Math.max(l,i+1)});if(hi)hi.forEach((t,i)=>{if(v>=t)l=Math.max(l,i+1)});return l};
function up(){const v=+$('#pr-v').value,t=+$('#pr-t').value,i=+$('#pr-i').value,th=TH[chem],COL=[P.acc,P.warn,P.red,P.ink];$('#pr-v-o').textContent=fr(v,2)+' V';$('#pr-t-o').textContent=t+' °C';$('#pr-i-o').textContent=(i<0?'charge ':'décharge ')+fr(Math.abs(i),1)+' C';
 const lV=lvl(v,th.uv,th.ov),lT=Math.max(lvl(t,[-20,-25,-30],[50,55,60]),i<0?lvl(t,[5,0,-5],null):0),lI=i<0?lvl(-i,null,[1.5,2,2.5]):lvl(i,null,[3,4,5]),L=Math.max(lV,lT,lI),b=l=>`<span class="lv" style="background:${COL[l]};color:#fff">${LV[l]}</span>`;
 $('#pr-out').innerHTML=`<div class="st"><span>Tension (seuils ${th.uv[0]}/${th.uv[2]} et ${th.ov[0]}/${th.ov[2]} V)</span><span>${b(lV)}</span><span>Température${i<0&&t<5?' (charge à froid : risque de dépôt de lithium)':''}</span><span>${b(lT)}</span><span>Courant</span><span>${b(lI)}</span></div><p style="margin:.8em 0 0"><b>État global : ${LV[L]}.</b> ${ACT[L]}</p>`}
['pr-v','pr-t','pr-i'].forEach(id=>$('#'+id).addEventListener('input',up));up();
};

/* ---------------- Précharge ---------------- */
W.precharge=root=>{
root.innerHTML=`<div class="seg"><button class="go" id="pc-go">Démarrer la séquence</button><label class="c"><input type="checkbox" id="pc-no"> Sans précharge</label></div><canvas id="pc-cv" class="cvs" style="height:300px"></canvas><div class="sm-row" id="pc-sm"><span>Veille</span><span>K− fermé</span><span>Précharge</span><span>K+ fermé</span><span>Marche</span></div>`;
let t=-1,noPre=false;const cvp=$('#pc-cv'),tau=.45,tc=.3+tau*Math.log(20);$('#pc-go').addEventListener('click',()=>{t=0;noPre=$('#pc-no').checked});
const state=t=>t<0?{st:0,km:0,kp:0,kpr:0}:t<.3?{st:1,km:1,kp:0,kpr:0}:noPre?{st:t<3?3:4,km:1,kp:1,kpr:0}:t<tc+.1?{st:2,km:1,kp:0,kpr:1}:t<tc+.3?{st:3,km:1,kp:1,kpr:1}:{st:4,km:1,kp:1,kpr:0};
const vbus=t=>t<.3?0:noPre?1-Math.exp(-(t-.3)/.01):t<tc+.1?1-Math.exp(-(t-.3)/tau):1-.05*Math.exp(-(t-tc-.1)/.02);
const cur=t=>t<.3?0:noPre?40*Math.exp(-(t-.3)/.01):t<tc+.1?Math.exp(-(t-.3)/tau):.05*Math.exp(-(t-tc-.1)/.02)*20;
loop(cvp,dt=>{if(t>=0&&t<3.2)t+=dt*.8;const s=state(t);$$('#pc-sm span').forEach((e,i)=>e.classList.toggle('on',i===s.st));const{x,w,h}=cv(cvp),mid=h*.48;
 const sw=(x0,y0,on,lab)=>{x.strokeStyle=P.ink;x.lineWidth=2.5;x.beginPath();x.arc(x0,y0,3,0,7);x.arc(x0+36,y0,3,0,7);x.stroke();x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+36,on?y0:y0-14);x.stroke();if(lab)txt(x,lab,x0+18,y0+20,{s:13,al:'center',c:on?P.acc:P.mut,w:700})};
 const bx=30,yt=40,yb=mid-24,cx=w-60;x.strokeStyle=P.ink;x.lineWidth=2.5;x.beginPath();x.moveTo(bx,yt);x.lineTo(bx,yb);x.stroke();for(let k=0;k<3;k++){x.beginPath();x.moveTo(bx-12,yt+18+k*14);x.lineTo(bx+12,yt+18+k*14);x.stroke();x.beginPath();x.moveTo(bx-6,yt+25+k*14);x.lineTo(bx+6,yt+25+k*14);x.stroke()}txt(x,'Pack',bx+18,yt+40,{s:13});
 x.beginPath();x.moveTo(bx,yt);x.lineTo(w*.45,yt);x.moveTo(w*.45+36,yt);x.lineTo(cx,yt);x.lineTo(cx,yb);x.moveTo(bx,yb);x.lineTo(w*.45,yb);x.moveTo(w*.45+36,yb);x.lineTo(cx,yb);x.stroke();sw(w*.45,yt,s.kp,'K+');sw(w*.45,yb,s.km,'K−');
 const px=w*.22;x.beginPath();x.moveTo(px,yt);x.lineTo(px,yt-22);x.lineTo(px+20,yt-22);x.moveTo(px+56,yt-22);x.lineTo(w*.45+60,yt-22);x.lineTo(w*.45+60,yt);x.stroke();sw(px+20,yt-22,s.kpr,'');txt(x,'précharge + R',px+90,yt-28,{s:13,c:s.kpr?P.acc:P.mut,w:700});
 x.beginPath();x.moveTo(cx-14,(yt+yb)/2-4);x.lineTo(cx+14,(yt+yb)/2-4);x.moveTo(cx-14,(yt+yb)/2+4);x.lineTo(cx+14,(yt+yb)/2+4);x.stroke();txt(x,'C onduleur',cx-20,(yt+yb)/2+28,{s:13,al:'right'});
 const L=40,Rr=14,T=mid+14,B=26,tm=3.2,X=v=>L+v/tm*(w-L-Rr),Yv=v=>T+(1-v)*(h-T-B);x.strokeStyle=P.line;x.lineWidth=1;x.beginPath();x.moveTo(L,h-B);x.lineTo(w-Rr,h-B);x.stroke();txt(x,'0 s',L,h-8,{s:13,c:P.mut});txt(x,'temps',w-Rr,h-8,{s:13,c:P.mut,al:'right'});
 if(t>=0){const n=Math.floor(Math.min(t,tm)/.005);x.strokeStyle=P.blu;x.lineWidth=2.5;x.beginPath();for(let i=0;i<=n;i++){const tt=i*.005;x[i?'lineTo':'moveTo'](X(tt),Yv(vbus(tt)))}x.stroke();x.strokeStyle=P.red;x.beginPath();for(let i=0;i<=n;i++){const tt=i*.005;x[i?'lineTo':'moveTo'](X(tt),Yv(Math.min(1.25,cur(tt))))}x.stroke()}
 txt(x,'tension du bus DC',L+4,T+12,{s:13,c:P.blu,w:700});txt(x,'courant d\u2019appel',L+150,T+12,{s:13,c:P.red,w:700});if(noPre&&t>.3)txt(x,'Pic de plusieurs kA : contacts soudés !',w/2,mid+4,{s:14,c:P.red,w:800,al:'center'})});
};

/* ---------------- Carte SoP éditable ---------------- */
W.sop=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="sop-chem" role="group"><button data-v="nmc" aria-pressed="true">NMC</button><button data-v="lfp" aria-pressed="false">LFP</button></div><canvas id="sop-cv" class="cvs" style="height:320px;cursor:pointer"></canvas><div class="seg"><button id="sop-m">− 0,1 C</button><button id="sop-p">+ 0,1 C</button><button id="sop-r">Réinitialiser</button><span id="sop-sel" class="sm" style="align-self:center"></span></div></div><div class="cp"><button data-copy="#sop-code">Copier</button><pre id="sop-code"></pre></div></div>`;
let chem='nmc',tab,sel=[6,9];const TT=[...Array(16)].map((_,i)=>-20+i*5),SS=[...Array(11)].map((_,i)=>i*10);
const fT=(T,c)=>T>45?Math.max(0,1-(T-45)/12):T>=25?1:T<=0?0:Math.pow(T/25,c==='lfp'?1.6:1.2);
const build=()=>{tab=SS.map(s=>TT.map(T=>Math.round(profC(s/100,chem)*fT(T,chem)*10)))};
const code=()=>{$('#sop-code').textContent=`/* Courant de charge max autorisé (dixièmes de C)\n   Lignes : SoC 0..100 % (pas 10) — Colonnes : T -20..55 °C (pas 5) — ${chem.toUpperCase()} */\nconst uint8_t CHG_LIMIT_dC[11][16] = {\n${tab.map((r,i)=>'  {'+r.map(v=>String(v).padStart(2)).join(',')+'}'+(i<10?',':'')+' // '+SS[i]+' %').join('\n')}\n};\n\n/* Interpolation bilinéaire à chaque cycle (10 ms) */\nfloat i_chg_max = bilinear(CHG_LIMIT_dC, soc, t_cell_min) * 0.1f * CAPACITY_AH;`};
const selT=()=>$('#sop-sel').textContent=`SoC ${SS[sel[0]]} %, ${TT[sel[1]]} °C → ${fr(tab[sel[0]][sel[1]]/10,1)} C`;
seg(root,'#sop-chem',v=>{chem=v;build();code();selT()});$('#sop-m').addEventListener('click',()=>{tab[sel[0]][sel[1]]=Math.max(0,tab[sel[0]][sel[1]]-1);code();selT()});$('#sop-p').addEventListener('click',()=>{tab[sel[0]][sel[1]]=Math.min(40,tab[sel[0]][sel[1]]+1);code();selT()});$('#sop-r').addEventListener('click',()=>{build();code();selT()});
build();code();selT();const c=$('#sop-cv'),G={L:44,T:10,R:10,B:40};
c.addEventListener('click',e=>{const r=c.getBoundingClientRect(),gw=(r.width-G.L-G.R)/16,gh=(r.height-G.T-G.B)/11,i=Math.floor((e.clientX-r.left-G.L)/gw),j=10-Math.floor((e.clientY-r.top-G.T)/gh);if(i>=0&&i<16&&j>=0&&j<=10){sel=[j,i];selT()}});
loop(c,()=>{const{x,w,h}=cv(c),gw=(w-G.L-G.R)/16,gh=(h-G.T-G.B)/11;for(let j=0;j<11;j++)for(let i=0;i<16;i++){const v=tab[j][i]/26,X0=G.L+i*gw,Y0=G.T+(10-j)*gh;x.fillStyle=v<=0?A(P.ink,.12):A(P.acc,.12+.8*Math.min(1,v));x.fillRect(X0+1,Y0+1,gw-2,gh-2);if(gw>24)txt(x,fr(tab[j][i]/10,1),X0+gw/2,Y0+gh/2+4,{s:13,al:'center',c:v>.6?'#fff':P.ink,w:500})}
 x.strokeStyle=P.ink;x.lineWidth=3;x.strokeRect(G.L+sel[1]*gw,G.T+(10-sel[0])*gh,gw,gh);for(let j=0;j<11;j+=2)txt(x,SS[j]+' %',G.L-6,G.T+(10-j)*gh+gh/2+4,{s:13,c:P.mut,al:'right'});for(let i=0;i<16;i+=3)txt(x,TT[i]+'°',G.L+i*gw+gw/2,h-G.B+18,{s:13,c:P.mut,al:'center'});txt(x,'température cellule →',w-G.R,h-6,{s:13,c:P.mut,al:'right'});txt(x,'↑ SoC',4,h-6,{s:13,c:P.mut})});
};

/* ---------------- Zoom BESS ---------------- */
W.zoom=root=>{
const t=(a,b,s,cl,st)=>`<text x="${a}" y="${b}"${cl?` class="${cl}"`:''}${st?` ${st}`:''}>${s}</text>`;const tm=(a,b,s,st)=>t(a,b,s,'',`text-anchor="middle"${st?` style="${st}"`:''}`);
const LV=[
{n:'Cellule',k:[['3,2 V','nominal (2,5–3,65 V)'],['314 Ah','capacité'],['≈1 kWh','par cellule'],['≈5,5 kg','masse']],d:'Cellule LFP prismatique 314 Ah, standard du stockage en 2024–2025. Les formats 500–700 Ah prennent le relais en 2026, et 1 000 Ah+ pour les longues durées.',s:()=>`<rect x="220" y="60" width="160" height="240" rx="12" fill="var(--al)"/><rect x="232" y="72" width="136" height="216" rx="8" fill="var(--soft)"/>${[...Array(8)].map((_,i)=>`<rect x="${244+i*15}" y="90" width="9" height="180" rx="2" fill="${i%2?'var(--cu)':'var(--ink)'}" opacity=".8"/>`).join('')}<rect x="244" y="40" width="36" height="22" rx="4" fill="var(--ink)"/><rect x="320" y="40" width="36" height="22" rx="4" fill="var(--acc)"/><circle cx="300" cy="51" r="9" fill="var(--mut)"/>${t(400,56,'bornes + et −')}${t(400,76,'évent de sécurité','m')}${t(400,170,'174 × 72 × 207 mm')}${t(40,170,'électrodes')}${t(40,190,'empilées','m')}`},
{n:'Module',k:[['1P52S','52 cellules en série'],['166 V','nominal'],['≈52 kWh','énergie'],['1 BMU','carte de mesure']],d:'Cellules comprimées entre plaques d\u2019extrémité, busbars soudés laser, plaque froide glycol dessous, BMU qui mesure chaque tension et une vingtaine de températures.',s:()=>`<rect x="40" y="90" width="520" height="160" rx="10" fill="var(--ink)"/>${[...Array(26)].map((_,i)=>`<rect x="${52+i*19.3}" y="102" width="16" height="64" rx="2" fill="var(--al)"/><rect x="${52+i*19.3}" y="174" width="16" height="64" rx="2" fill="var(--al)"/>`).join('')}<rect x="40" y="254" width="520" height="14" rx="4" fill="var(--blu)" opacity=".7"/><rect x="230" y="50" width="140" height="32" rx="6" fill="var(--blu)"/>${tm(300,71,'BMU','fill:#fff')}${t(40,300,'plaque froide · busbars · plaques de compression')}`},
{n:'Rack',k:[['416S','8 modules en série'],['1 331 V','nominal (bus 1 500 V)'],['≈418 kWh','énergie'],['1 BCU','boîte haute tension']],d:'Huit modules en série forment une string. La boîte haute tension (BCU) contient contacteurs, fusible, shunt et contrôleur d\u2019isolement : un rack peut être isolé seul.',s:()=>`<rect x="210" y="20" width="180" height="300" rx="8" fill="none" stroke="var(--ink)" stroke-width="4"/><rect x="220" y="28" width="160" height="40" rx="6" fill="var(--acc)"/>${tm(300,53,'BCU · contacteurs','fill:#fff')}${[...Array(8)].map((_,i)=>`<rect x="220" y="${76+i*30}" width="160" height="24" rx="4" fill="var(--ink)"/><rect x="226" y="${80+i*30}" width="40" height="16" rx="3" fill="var(--blu)"/>`).join('')}${t(410,90,'8 modules de 52 cellules')}${t(410,110,'en série','m')}${t(410,200,'+ / − vers le bus DC')}${t(30,52,'contacteurs, fusible,')}${t(30,72,'shunt, isolement','m')}`},
{n:'Conteneur',k:[['5 MWh','12 racks en parallèle'],['2,5 MW','0,5C → 2 heures'],['< 45 t','20 pieds'],['IP55','refroidissement liquide']],d:'Douze racks en parallèle dans un 20 pieds. Le groupe froid tient les cellules vers 25 °C ± 3 °C. Détection de gaz (H₂, CO), extinction, panneaux de décompression. Le BAU agrège les 12 BCU.',s:()=>`<rect x="30" y="80" width="540" height="200" rx="6" fill="var(--al)"/><rect x="42" y="92" width="440" height="176" fill="var(--soft)"/>${[...Array(6)].map((_,i)=>`<rect x="${54+i*70}" y="104" width="56" height="152" rx="3" fill="var(--ink)"/>${[...Array(8)].map((_,j)=>`<rect x="${58+i*70}" y="${122+j*16}" width="48" height="12" rx="2" fill="var(--al)" opacity=".7"/>`).join('')}<rect x="${58+i*70}" y="108" width="48" height="10" rx="2" fill="var(--acc)"/>`).join('')}<rect x="492" y="92" width="66" height="176" rx="4" fill="var(--blu)" opacity=".8"/>${tm(525,190,'chiller','fill:#fff')}<path d="M42 86 H482" stroke="var(--acc)" stroke-width="4" stroke-dasharray="4 10"/>${t(42,70,'détection gaz + extinction')}${t(42,306,'6 racks visibles × 2 rangées · BAU + armoire auxiliaire')}`},
{n:'Bloc',k:[['2 conteneurs','≈10 MWh'],['PCS','≈5 MVA'],['0,69 → 33 kV','transformateur'],['5 MW','par bloc']],d:'Le PCS convertit le courant continu en alternatif dans les deux sens, le transformateur élève vers le réseau interne moyenne tension. Tendance : blocs AC intégrant l\u2019onduleur dans le conteneur (Sungrow PowerTitan, Saft I-Flex AC, Wärtsilä Quantum3).',s:()=>`<rect x="30" y="140" width="170" height="80" rx="4" fill="var(--al)"/><rect x="30" y="236" width="170" height="80" rx="4" fill="var(--al)"/>${tm(115,186,'5 MWh')}${tm(115,282,'5 MWh')}<path d="M200 180 H260 M200 276 H240 V200 H260" stroke="var(--ink)" stroke-width="4" fill="none"/><rect x="260" y="150" width="120" height="110" rx="6" fill="var(--ink)"/>${tm(320,200,'PCS','fill:var(--bg);font-size:18px')}${tm(320,222,'DC ↔ AC','fill:var(--bg)')}<path d="M380 205 H420" stroke="var(--ink)" stroke-width="4"/><circle cx="440" cy="205" r="22" fill="none" stroke="var(--acc)" stroke-width="4"/><circle cx="466" cy="205" r="22" fill="none" stroke="var(--acc)" stroke-width="4"/><path d="M488 205 H570" stroke="var(--ink)" stroke-width="4"/>${tm(453,160,'transfo')}${t(30,120,'DC 1 500 V max')}`},
{n:'Centrale',k:[['40 blocs','80 conteneurs'],['200 MW','puissance'],['400 MWh','énergie (2 h)'],['PPC + EMS','pilotage']],d:'Les blocs rejoignent le poste (33 → 225/400 kV). Le contrôleur de centrale (PPC) régule P et Q au point de raccordement selon le code de réseau ; l\u2019EMS décide du programme.',s:()=>`<rect x="0" y="250" width="600" height="90" fill="var(--soft)"/>${[...Array(40)].map((_,i)=>`<rect x="${20+(i%8)*44}" y="${70+Math.floor(i/8)*42}" width="36" height="30" rx="3" fill="${i%5===4?'var(--ink)':'var(--al)'}"/>`).join('')}<rect x="400" y="120" width="80" height="70" rx="4" fill="var(--acc)"/>${tm(440,160,'poste','fill:#fff')}<rect x="400" y="210" width="80" height="40" rx="4" fill="var(--ink)"/>${tm(440,235,'EMS·PPC','fill:var(--bg)')}<path d="M540 290 L560 40 L580 290 M548 120 H572 M545 180 H575" stroke="var(--ink)" stroke-width="3" fill="none"/><path d="M480 150 C510 150 520 60 560 60" stroke="var(--ink)" stroke-width="2" fill="none"/>${t(520,30,'réseau HT')}${t(20,300,'■ blocs batterie   ■ skids PCS / transfo')}`}];
root.innerHTML=`<div class="seg" id="z-tabs" role="group">${LV.map((l,i)=>`<button data-v="${i}" aria-pressed="${i===0}">${i+1}. ${l.n}</button>`).join('')}</div><div class="g2"><div class="pan" id="zoom"></div><div id="z-txt" aria-live="polite"></div></div>`;
const show=i=>{const l=LV[i];$('#zoom').innerHTML=`<svg class="sv zin" viewBox="0 0 600 340" role="img" aria-label="${l.n}">${l.s()}</svg>`;$('#z-txt').innerHTML=`<h3>${i+1}. ${l.n}</h3><div class="kp">${l.k.map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div><p>${l.d}</p>`};seg(root,'#z-tabs',v=>show(+v));show(0);
};

/* ---------------- Réglage de fréquence ---------------- */
W.freq=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="fq-mode" role="group"><button data-v="none" aria-pressed="false">Sans batterie</button><button data-v="gfl" aria-pressed="true">Grid-following</button><button data-v="gfm" aria-pressed="false">Grid-forming</button></div>${R('fq-mw','Batteries participant',0,2000,50,600)}${R('fq-l','Perte de production',.5,3,.1,1.5)}${R('fq-h','Inertie du réseau H',1,8,.5,3)}<div class="kp" id="fq-out"></div></div><canvas id="fq-cv" class="cvs" style="height:360px"></canvas></div><p class="sm">Réseau isolé de 30 GW, modèle à une masse. Pédagogique.</p>`;
let mode='gfl',res=null,k=0;const c=$('#fq-cv');
function sim(){const S=30000,MW=+$('#fq-mw').value,H=+$('#fq-h').value,loss=+$('#fq-l').value*1000,dt=.005,M=2*H,D=1,Rg=.05,Tg=6,dP=loss/S,Pb=mode==='none'?0:MW/S;let df=0,pg=0,pb=0,dfdt=0,nad=50,roc=0;const out=[];
 for(let i=0;i<=6000;i++){const t=i*dt,l=t>=1?dP:0,dHz=df*50;let tgt=0,Tb=.5;if(mode==='gfl')tgt=Pb*clamp(-dHz/.2,-1,1);if(mode==='gfm'){tgt=Pb*clamp(-dHz/.2-150*dfdt,-1,1);Tb=.03}pb+=(tgt-pb)*dt/Tb;pg+=((-df/Rg)-pg)*dt/Tg;dfdt=(pg+pb-l-D*df)/M;df+=dfdt*dt;nad=Math.min(nad,50+df*50);roc=Math.max(roc,Math.abs(dfdt*50));if(i%10===0)out.push([t,50+df*50,pb*S,pg*S])}return{out,nad,roc}}
const go=()=>{res=sim();k=RM?res.out.length:0;$('#fq-out').innerHTML=`<div><b>${fr(res.nad,2)} Hz</b><span>nadir</span></div><div><b>${fr(res.roc,2)} Hz/s</b><span>RoCoF max</span></div><div><b>${res.nad<49?'Oui':'Non'}</b><span>délestage (49,0 Hz)</span></div>`};
seg(root,'#fq-mode',v=>{mode=v;go()});rng('fq-mw',v=>fr(v)+' MW',go);rng('fq-l',v=>fr(v,1)+' GW',go);rng('fq-h',v=>fr(v,1)+' s',go);
loop(c,dt=>{k=Math.min(res.out.length,k+dt*120);const{x,w,h}=cv(c),L=50,Rr=14,T=14,mid=h*.6,B=28,fmin=Math.min(48.8,Math.floor((res.nad-.1)*10)/10),X=t=>L+t/30*(w-L-Rr),Yf=f=>T+(50.05-f)/(50.05-fmin)*(mid-T-20);
 x.strokeStyle=P.line;x.lineWidth=1;for(let f=50;f>=fmin-.001;f-=.2){x.beginPath();x.moveTo(L,Yf(f));x.lineTo(w-Rr,Yf(f));x.stroke();txt(x,fr(f,1),L-6,Yf(f)+4,{s:13,c:P.mut,al:'right'})}
 x.strokeStyle=P.red;x.setLineDash([6,5]);x.beginPath();x.moveTo(L,Yf(49));x.lineTo(w-Rr,Yf(49));x.stroke();x.setLineDash([]);txt(x,'délestage 49,0 Hz',w-Rr,Yf(49)-6,{s:13,c:P.red,al:'right',w:700});
 const n=Math.floor(k);x.strokeStyle=P.ink;x.lineWidth=3;x.beginPath();for(let i=0;i<n;i++)x[i?'lineTo':'moveTo'](X(res.out[i][0]),Yf(res.out[i][1]));x.stroke();txt(x,'fréquence (Hz)',L+6,T+12,{s:13,w:700});
 const pm=Math.max(1500,+$('#fq-l').value*1000),Yp=p=>h-B-(p/pm)*(h-B-mid-6);x.strokeStyle=P.line;x.beginPath();x.moveTo(L,h-B);x.lineTo(w-Rr,h-B);x.stroke();
 [[2,P.blu,'batteries'],[3,P.mut,'centrales (régulateurs)']].forEach(([j,col,lab],q)=>{x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();for(let i=0;i<n;i++)x[i?'lineTo':'moveTo'](X(res.out[i][0]),Yp(res.out[i][j]));x.stroke();txt(x,lab,L+6+q*110,mid+16,{s:13,c:col,w:700})});
 txt(x,fr(pm)+' MW',L-6,mid+10,{s:13,c:P.mut,al:'right'});[0,5,10,15,20,25,30].forEach(s=>txt(x,s+' s',X(s),h-8,{s:13,c:P.mut,al:'center'}))});go();
};

/* ---------------- Emballement thermique ---------------- */
W.runaway=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="tr-chem" role="group"><button data-v="lfp" aria-pressed="false">LFP</button><button data-v="nmc" aria-pressed="true">NMC</button></div><label class="c"><input type="checkbox" id="tr-bar"> Barrières thermiques</label><label class="c"><input type="checkbox" id="tr-liq"> Refroidissement liquide actif</label><label class="c"><input type="checkbox" id="tr-det"> Détection des gaz, arrêt et extinction</label><button id="tr-rst">Réinitialiser</button><div class="kp" id="tr-out"></div></div><div><canvas id="tr-cv" class="cvs" style="height:270px;cursor:crosshair"></canvas><p class="sm">Clique une cellule pour y déclencher un défaut interne. Quatre modules de 24 cellules, temps accéléré.</p></div></div>`;
const GX=16,GY=6,n=GX*GY,c=$('#tr-cv');let chem='nmc',T,st,tb,t,first,detT;
const reset=()=>{T=new Float32Array(n).fill(25);st=new Uint8Array(n);tb=new Float32Array(n);t=0;first=-1;detT=-1};reset();seg(root,'#tr-chem',v=>{chem=v;reset()});$('#tr-rst').addEventListener('click',reset);
const geo=()=>{const r=c.getBoundingClientRect(),gap=10;return{cw:(r.width-20-gap*3)/GX,ch:(r.height-40)/GY,gap,ox:10,oy:30}};const cx=(i,g)=>g.ox+i*g.cw+Math.floor(i/4)*g.gap;
c.addEventListener('click',e=>{const r=c.getBoundingClientRect(),g=geo(),px=e.clientX-r.left,py=e.clientY-r.top;for(let i=0;i<GX;i++){const x0=cx(i,g);if(px>=x0&&px<x0+g.cw){const j=Math.floor((py-g.oy)/g.ch);if(j>=0&&j<GY){const kk=j*GX+i;if(st[kk]===0){st[kk]=1;tb[kk]=0;if(first<0)first=t}}}}});
const stops=[[25,null],[120,[242,193,78]],[200,[232,119,46]],[350,[200,55,30]],[700,[90,18,8]]];
const tcol=v=>{const base=(P.line.match(/\d+/g)||[200,200,200]).map(Number).slice(0,3),S=stops.map(s=>[s[0],s[1]||base]);if(v<=25)return `rgb(${base})`;for(let i=1;i<S.length;i++)if(v<=S[i][0]){const a=(v-S[i-1][0])/(S[i][0]-S[i-1][0]),p=S[i-1][1],q=S[i][1];return `rgb(${p.map((x,j)=>Math.round(x+(q[j]-x)*a))})`}return 'rgb(90,18,8)'};
loop(c,dt=>{const bar=$('#tr-bar').checked,liq=$('#tr-liq').checked,det=$('#tr-det').checked,sdt=dt*4;const Ttr=chem==='lfp'?190:170,Tpk=chem==='lfp'?600:760,hold=chem==='lfp'?12:8,kin=bar?.025:.08,kx=bar?.004:.06;
 if(first>=0){t+=sdt;if(det&&detT<0)detT=first+2.5}const cool=(det&&detT>=0&&t>detT)?.35:(liq?.05:.012);
 if(first>=0){const NT=T.slice();for(let i=0;i<n;i++){const x0=i%GX,y0=Math.floor(i/GX);if(st[i]===1){tb[i]+=sdt;NT[i]=Tpk;if(tb[i]>hold)st[i]=2;continue}let q=-cool*(T[i]-25);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const xx=x0+a,yy=y0+b;if(xx<0||xx>=GX||yy<0||yy>=GY)return;const j=yy*GX+xx,kk=Math.floor(xx/4)===Math.floor(x0/4)?kin:kx;q+=kk*(T[j]-T[i])});NT[i]=T[i]+q*sdt;if(st[i]===0&&NT[i]>Ttr){st[i]=1;tb[i]=0}}T=NT}
 const{x,w,h}=cv(c),g=geo();for(let m=0;m<4;m++){x.strokeStyle=P.mut;x.lineWidth=1.5;rr(x,cx(m*4,g)-3,g.oy-3,g.cw*4+6,g.ch*GY+6,6);x.stroke()}
 for(let i=0;i<n;i++){const x0=cx(i%GX,g),y0=g.oy+Math.floor(i/GX)*g.ch;x.fillStyle=st[i]===2?'#2a2523':tcol(T[i]);if(st[i]===1&&Math.sin(performance.now()/90+i)>0)x.fillStyle=P.red;rr(x,x0+2,y0+2,g.cw-4,g.ch-4,4);x.fill();if(st[i]===2){x.strokeStyle='#d9d4cc';x.lineWidth=1.5;x.beginPath();x.moveTo(x0+6,y0+6);x.lineTo(x0+g.cw-6,y0+g.ch-6);x.moveTo(x0+g.cw-6,y0+6);x.lineTo(x0+6,y0+g.ch-6);x.stroke()}}
 txt(x,first<0?'Clique une cellule pour déclencher un défaut interne':(detT>=0&&t>detT?'Gaz détectés → arrêt et extinction':'Propagation en cours…'),10,20,{s:13,w:700,c:first<0?P.mut:P.red});
 $('#tr-out').innerHTML=`<div><b>${[...st].filter(v=>v>0).length} / ${n}</b><span>cellules emballées</span></div><div><b>${fr(Math.max(...T))} °C</b><span>température max</span></div><div><b>${fr(t)} s</b><span>temps simulé</span></div>`});
};

/* ---------------- Vieillissement ---------------- */
W.degrad=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="dg-chem" role="group"><button data-v="lfp" aria-pressed="true">LFP</button><button data-v="nmc" aria-pressed="false">NMC</button></div>${R('dg-c','Cycles par jour',.3,3,.1,1)}${R('dg-d','Profondeur de décharge',20,100,5,90)}${R('dg-t','Température moyenne cellules',15,45,1,27)}${R('dg-o','Surdimensionnement initial',0,30,1,10)}<label class="c"><input type="checkbox" id="dg-aug" checked> Augmentation automatique (+10 % sous la garantie)</label><div class="kp" id="dg-out"></div></div><canvas id="dg-cv" class="cvs" style="height:320px"></canvas></div><p class="sm">Modèle empirique simplifié (calendaire en racine du temps, cyclage pondéré par la profondeur, effet Arrhenius).</p>`;
let chem='lfp',res;const c=$('#dg-cv');
const sohAt=(age,cyc,dod,T)=>{if(age<=0)return 100;const kc=chem==='lfp'?1.6:2.4,ky=chem==='lfp'?20/7000:20/2500,fT=Math.pow(2,(T-25)/10),fTc=T>25?Math.pow(2,(T-25)/15):1+(25-T)*.01,fD=.6+.4*dod*dod;return 100-kc*fT*Math.sqrt(age)-ky*cyc*dod*365*age*fD*fTc};
function calc(){const cyc=+$('#dg-c').value,dod=+$('#dg-d').value/100,T=+$('#dg-t').value,ov=+$('#dg-o').value/100,aug=$('#dg-aug').checked,tr=[{t0:0,sz:1+ov}],pts=[];let below=-1;
 for(let m=0;m<=240;m++){const y=m/12;let E=tr.reduce((a,q)=>a+q.sz*sohAt(y-q.t0,cyc,dod,T)/100,0)*100;if(E<100&&y>0){if(aug){tr.push({t0:y,sz:.1});E+=10}else if(below<0)below=y}pts.push([y,sohAt(y,cyc,dod,T),E])}
 const y70=pts.find(p=>p[1]<=70);res={pts,tr};$('#dg-out').innerHTML=`<div><b>${fr(pts[120][1])} %</b><span>SoH à 10 ans</span></div><div><b>${fr(pts[240][1])} %</b><span>à 20 ans</span></div><div><b>${y70?fr(y70[0],1)+' ans':'> 20 ans'}</b><span>avant 70 %</span></div><div><b>${aug?tr.length-1:(below<0?'tenue':fr(below,1)+' ans')}</b><span>${aug?'augmentations':'garantie perdue à'}</span></div><div><b>${fr(cyc*dod*365*20)}</b><span>cycles équivalents / 20 ans</span></div>`}
seg(root,'#dg-chem',v=>{chem=v;calc()});rng('dg-c',v=>fr(v,1),calc);rng('dg-d',v=>v+' %',calc);rng('dg-t',v=>v+' °C',calc);rng('dg-o',v=>'+'+v+' %',calc);$('#dg-aug').addEventListener('change',calc);calc();
loop(c,()=>{const{x,w,h}=cv(c),L=44,Rr=14,T=26,B=30,X=y=>L+y/20*(w-L-Rr),Y=v=>T+(135-v)/(95)*(h-T-B);x.strokeStyle=P.line;x.lineWidth=1;[40,60,80,100,120].forEach(v=>{x.beginPath();x.moveTo(L,Y(v));x.lineTo(w-Rr,Y(v));x.stroke();txt(x,v+' %',L-6,Y(v)+4,{s:13,c:P.mut,al:'right'})});[0,5,10,15,20].forEach(y=>txt(x,y+' ans',X(y),h-10,{s:13,c:P.mut,al:'center'}));
 x.setLineDash([6,5]);x.strokeStyle=P.ink;x.beginPath();x.moveTo(L,Y(100));x.lineTo(w-Rr,Y(100));x.stroke();x.strokeStyle=P.red;x.beginPath();x.moveTo(L,Y(70));x.lineTo(w-Rr,Y(70));x.stroke();x.setLineDash([]);txt(x,'énergie garantie',w-Rr,Y(100)-6,{s:13,al:'right'});txt(x,'70 % : fin de vie typique',w-Rr,Y(70)-6,{s:13,al:'right',c:P.red});
 x.strokeStyle=P.mut;x.lineWidth=2.5;x.beginPath();res.pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));x.stroke();x.strokeStyle=P.blu;x.lineWidth=3;x.beginPath();res.pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](X(p[0]),Y(p[2])));x.stroke();
 res.tr.slice(1).forEach(q=>{x.fillStyle=P.blu;x.beginPath();x.moveTo(X(q.t0),Y(112));x.lineTo(X(q.t0)-6,Y(112)-10);x.lineTo(X(q.t0)+6,Y(112)-10);x.fill()});x.fillStyle=P.blu;x.fillRect(L,8,14,4);txt(x,'énergie disponible du site',L+18,14,{s:13});x.fillStyle=P.mut;x.fillRect(L+210,8,14,4);txt(x,'SoH cellules d\u2019origine',L+228,14,{s:13})});
};

/* ---------------- Hiérarchie EMS ---------------- */
W.hier=root=>{
const HL=window.ESS.hier;
root.innerHTML=`<div class="g2"><div class="hier">${HL.map((l,i)=>`<button class="lay" data-v="${i}" aria-pressed="${i===1}"><span><b>${l[0]}</b><small>${l[3].split('.')[0]}</small></span><em>${l[1]}</em></button>${i<HL.length-1?'<div class="wire" aria-hidden="true"><i class="d"></i><i class="u"></i></div>':''}`).join('')}</div><div class="pan" id="hier-txt" aria-live="polite"></div></div>`;
const show=i=>$('#hier-txt').innerHTML=`<h3>${HL[i][0]}</h3><p><b>Échelle de temps :</b> ${HL[i][1]}</p><p>${HL[i][2]}</p><p class="mut">${HL[i][3]}</p>`;
const bs=$$('.lay',root);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));show(+b.dataset.v)}));show(1);
};

/* ---------------- Simulateur EMS ---------------- */
W.emssim=root=>{
root.innerHTML=`<div class="g2"><div><div class="seg" id="em-scn" role="group"><button data-v="ete" aria-pressed="true">Été solaire</button><button data-v="hiv" aria-pressed="false">Hiver, double pointe</button><button data-v="vol" aria-pressed="false">Pic de prix</button></div><div class="seg" id="em-str" role="group"><button data-v="rule" aria-pressed="false">Règle horaire fixe</button><button data-v="opt" aria-pressed="true">Optimiseur</button></div>
${R('em-p','Puissance',50,400,10,100)}${R('em-h','Durée',1,8,.5,2)}${R('em-s0','SoC min',0,30,1,5)}${R('em-s1','SoC max',70,100,1,95)}${R('em-e','Rendement aller-retour',75,95,1,87)}${R('em-d','Coût de dégradation',0,60,1,10)}<button class="go" id="em-go">Rejouer la journée</button></div><div><canvas id="em-cv" class="cvs" style="height:440px"></canvas><div class="kp" id="em-out"></div></div></div><p class="sm">Prix fictifs réalistes. Revenu sur le marché de l\u2019énergie seul.</p>`;
const SC={ete:[70,65,60,58,60,68,85,90,60,30,10,-5,-15,-10,0,20,55,95,140,160,130,105,90,80],hiv:[80,75,72,70,75,90,130,165,150,120,105,95,90,88,92,105,140,180,190,170,140,115,100,90],vol:[60,55,50,48,52,60,80,95,70,25,5,-20,-40,-30,-10,15,60,130,320,450,210,120,95,75]};
let scn='ete',str='opt',price,Rs={},cur=96;const c=$('#em-cv');
const q96=a=>[...Array(96)].map((_,i)=>{const hh=i/4,a0=Math.floor(hh),f=hh-a0;return a[a0]+(a[(a0+1)%24]-a[a0])*f});
const par=()=>({P:+$('#em-p').value,H:+$('#em-h').value,s0:+$('#em-s0').value/100,s1:+$('#em-s1').value/100,eta:+$('#em-e').value/100,deg:+$('#em-d').value});
function evalS(soc,p){const E=p.P*p.H,ec=Math.sqrt(p.eta);let rev=0,dis=0;const pw=[];for(let t=0;t<96;t++){const d=(soc[t+1]-soc[t])*E;pw.push(d/.25);if(d>0)rev-=price[t]*d/ec;else{rev+=price[t]*(-d)*ec-p.deg*(-d);dis+=-d}}return{soc,pw,rev,cyc:dis/(E*(p.s1-p.s0))}}
function opt(p){const N=81,E=p.P*p.H,dE=E*(p.s1-p.s0)/(N-1),m=Math.max(1,Math.floor(p.P*.25/dE+1e-9)),ec=Math.sqrt(p.eta);let V=new Float64Array(N).fill(-1e18);V[0]=0;const from=[];
 for(let t=0;t<96;t++){const NV=new Float64Array(N).fill(-1e18),f0=new Int16Array(N);for(let k=0;k<N;k++){if(V[k]<-1e17)continue;for(let j=Math.max(0,k-m);j<=Math.min(N-1,k+m);j++){const d=(j-k)*dE,r=d>0?-price[t]*d/ec:-price[t]*d*ec-p.deg*(-d),v=V[k]+r;if(v>NV[j]){NV[j]=v;f0[j]=k}}}from.push(f0);V=NV}
 let k=0;const lv=new Array(97);lv[96]=0;for(let t=95;t>=0;t--){k=from[t][k];lv[t]=k}return lv.map(i=>p.s0+(p.s1-p.s0)*i/(N-1))}
function rule(p){const E=p.P*p.H;let s=p.s0;const soc=[s];for(let t=0;t<96;t++){const hh=t/4;let d=0;if(hh>=10&&hh<16)d=Math.min(p.P*.25,(p.s1-s)*E);else if(hh>=17&&hh<22)d=-Math.min(p.P*.25,(s-p.s0)*E);s+=d/E;soc.push(s)}return soc}
function calc(){const p=par();price=q96(SC[scn]);Rs.opt=evalS(opt(p),p);Rs.rule=evalS(rule(p),p);const r=Rs[str],o=str==='opt'?Rs.rule:Rs.opt;
 $('#em-out').innerHTML=`<div><b>${fr(r.rev)} €</b><span>revenu net du jour</span></div><div><b>${fr(r.rev*365/1e6,1)} M€</b><span>par an si chaque jour était identique</span></div><div><b>${fr(r.cyc,2)}</b><span>cycles complets</span></div><div><b>${(r.rev-o.rev>=0?'+':'')+fr(r.rev-o.rev)} €</b><span>vs ${str==='opt'?'règle fixe':'optimiseur'}</span></div>`}
seg(root,'#em-scn',v=>{scn=v;calc();cur=0});seg(root,'#em-str',v=>{str=v;calc();cur=0});[['em-p',v=>v+' MW'],['em-h',v=>fr(v,1)+' h'],['em-s0',v=>v+' %'],['em-s1',v=>v+' %'],['em-e',v=>v+' %'],['em-d',v=>v+' €/MWh']].forEach(([id,f])=>rng(id,f,()=>calc()));$('#em-go').addEventListener('click',()=>cur=0);calc();cur=RM?96:0;
loop(c,dt=>{cur=Math.min(96,cur+dt*16);const r=Rs[str],p=par(),{x,w,h}=cv(c),L=54,Rr=12,bw=(w-L-Rr)/96,X=t=>L+t*bw,pmx=Math.max(...price),pmn=Math.min(0,...price),y1=24,y2=h*.36,Yp=v=>y1+(pmx-v)/(pmx-pmn)*(y2-y1);
 txt(x,'Prix (€/MWh)',L,14,{s:13,w:700});x.strokeStyle=P.line;x.lineWidth=1;x.beginPath();x.moveTo(L,Yp(0));x.lineTo(w-Rr,Yp(0));x.stroke();txt(x,'0',L-6,Yp(0)+4,{s:13,c:P.mut,al:'right'});txt(x,fr(pmx),L-6,Yp(pmx)+10,{s:13,c:P.mut,al:'right'});if(pmn<0)txt(x,fr(pmn),L-6,Yp(pmn),{s:13,c:P.mut,al:'right'});
 for(let t=0;t<96;t++){x.fillStyle=price[t]<0?P.blu:A(P.ink,t<cur?.55:.18);const a=Yp(Math.max(0,price[t])),b=Yp(Math.min(0,price[t]));x.fillRect(X(t),a,Math.max(1,bw-1),Math.max(1,b-a))}
 const z2=h*.42,z3=h*.68,Yw=v=>(z2+z3)/2-v/p.P*((z3-z2)/2-4);txt(x,'Batterie (MW) · décharge ↑ vente · charge ↓ achat',L,z2-4,{s:13,w:700});x.strokeStyle=P.line;x.beginPath();x.moveTo(L,Yw(0));x.lineTo(w-Rr,Yw(0));x.stroke();txt(x,'+'+p.P,L-6,Yw(p.P)+10,{s:13,c:P.mut,al:'right'});txt(x,'−'+p.P,L-6,Yw(-p.P),{s:13,c:P.mut,al:'right'});
 for(let t=0;t<Math.floor(cur);t++){const v=-r.pw[t];x.fillStyle=v>0?P.acc:P.blu;const a=Yw(Math.max(0,v)),b=Yw(Math.min(0,v));x.fillRect(X(t),a,Math.max(1,bw-1),Math.max(0,b-a))}
 const z4=h*.76,z5=h-26,Ys=s=>z5-s*(z5-z4);txt(x,'SoC',L,z4-4,{s:13,w:700});x.strokeStyle=P.line;x.beginPath();x.moveTo(L,Ys(0));x.lineTo(w-Rr,Ys(0));x.moveTo(L,Ys(1));x.lineTo(w-Rr,Ys(1));x.stroke();txt(x,'100 %',L-6,Ys(1)+4,{s:13,c:P.mut,al:'right'});txt(x,'0 %',L-6,Ys(0)+4,{s:13,c:P.mut,al:'right'});
 x.fillStyle=A(P.blu,.18);x.beginPath();x.moveTo(X(0),Ys(0));for(let t=0;t<=Math.floor(cur);t++)x.lineTo(X(t),Ys(r.soc[t]));x.lineTo(X(Math.floor(cur)),Ys(0));x.closePath();x.fill();x.strokeStyle=P.blu;x.lineWidth=2.5;x.beginPath();for(let t=0;t<=Math.floor(cur);t++)x[t?'lineTo':'moveTo'](X(t),Ys(r.soc[t]));x.stroke();
 [0,6,12,18,24].forEach(hh=>txt(x,hh+' h',X(hh*4),h-8,{s:13,c:P.mut,al:'center'}));if(cur<96){x.strokeStyle=P.ink;x.lineWidth=1.5;x.beginPath();x.moveTo(X(cur),y1);x.lineTo(X(cur),z5);x.stroke()}});
};

/* ---------------- Carte des moyens de stockage (puissance × durée) ---------------- */
W.storagemap=root=>{
const D=window.ESS.storage;
root.innerHTML=`<div class="g2w"><div class="pan" style="padding:8px"><svg id="sm-svg" class="sv" viewBox="0 0 760 460" role="img" aria-label="Carte puissance-durée des technologies de stockage"></svg></div><div class="pan" id="sm-card" aria-live="polite"></div></div>`;
const svg=$('#sm-svg'),L=70,Rr=20,T=20,B=50,Wd=760,Hd=460,lx=v=>Math.log10(v),X=s=>L+(lx(s)-0)/(7.5-0)*(Wd-L-Rr),Y=kw=>Hd-B-(lx(kw)-0)/(7-0)*(Hd-T-B);
const xt=[[1,'1 s'],[60,'1 min'],[3600,'1 h'],[86400,'1 jour'],[2592000,'1 mois']],yt=[[1,'1 kW'],[1e3,'1 MW'],[1e6,'1 GW'],[1e4,'10 MW'],[1e5,'100 MW']];
let sel=D.findIndex(d=>d.n.startsWith('Lithium'));
function draw(){let g='';xt.forEach(([v,l])=>{g+=`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${Hd-B}" stroke="var(--line)"/><text x="${X(v)}" y="${Hd-B+20}" text-anchor="middle" class="m">${l}</text>`});yt.forEach(([v,l])=>{g+=`<line x1="${L}" y1="${Y(v)}" x2="${Wd-Rr}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" class="m">${l}</text>`});
 g+=`<text x="${(L+Wd)/2}" y="${Hd-8}" text-anchor="middle">durée de décharge à pleine puissance →</text><text x="16" y="${(T+Hd-B)/2}" transform="rotate(-90 16 ${(T+Hd-B)/2})" text-anchor="middle">puissance →</text>`;
 const ord=D.map((d,i)=>i).sort((a,b)=>{const ar=i=>(Math.log10(D[i].d[1])-Math.log10(D[i].d[0]))*(Math.log10(D[i].p[1])-Math.log10(D[i].p[0]));return ar(b)-ar(a)});ord.push(ord.splice(ord.indexOf(sel),1)[0]);let lab='';ord.forEach(i=>{const d=D[i],x1=X(d.d[0]),x2=X(d.d[1]),y1=Y(d.p[1]),y2=Y(d.p[0]),on=i===sel;g+=`<g class="smr" data-i="${i}" tabindex="0" role="button" aria-label="${d.n}" style="cursor:pointer"><rect x="${x1}" y="${y1}" width="${Math.max(6,x2-x1)}" height="${Math.max(6,y2-y1)}" rx="8" fill="${d.c}" fill-opacity="${on?.5:.16}" stroke="${d.c}" stroke-width="${on?3:1.5}"/></g>`;lab+=`<text x="${x1+6}" y="${y1+16}" style="font-size:13px;font-weight:${on?800:700};fill:${d.c};paint-order:stroke;stroke:var(--pan);stroke-width:3px;pointer-events:none">${d.s||d.n}</text>`});g+=lab;
 svg.innerHTML=g;$$('.smr',svg).forEach(e=>{const f=()=>{sel=+e.dataset.i;draw();card()};e.addEventListener('click',f);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f()}})})}
function card(){const d=D[sel];$('#sm-card').innerHTML=`<h3>${d.n}</h3><p>${d.t}</p><div class="kp"><div><b>${d.rte}</b><span>rendement aller-retour</span></div><div><b>${d.life}</b><span>durée de vie</span></div><div><b>${d.mat}</b><span>maturité</span></div></div><p class="sm"><b>Exemples :</b> ${d.ex}</p>${d.go?`<p><a class="lnk" href="#${d.go}">Lire la fiche →</a></p>`:''}`}
draw();card();
};

/* ---------------- Procédé de fabrication ---------------- */
W.process=root=>{
const S=window.ESS.process;
root.innerHTML=`<div class="seg" id="pr-steps" role="group" style="flex-wrap:wrap">${S.map((s,i)=>`<button data-v="${i}" aria-pressed="${i===0}">${i+1}. ${s.n}</button>`).join('')}</div><div class="g2"><div class="pan"><svg id="pr-svg" class="sv" viewBox="0 0 520 260" role="img" aria-label="Étape de fabrication"></svg></div><div id="pr-txt" aria-live="polite"></div></div><div class="seg"><button id="pr-prev">◀ Étape précédente</button><button class="go" id="pr-play">Lecture automatique</button><button id="pr-next">Étape suivante ▶</button></div>`;
let i=0,timer=null;const bs=$$('#pr-steps button');
const show=k=>{i=(k+S.length)%S.length;bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));const s=S[i];$('#pr-svg').innerHTML=s.svg;$('#pr-txt').innerHTML=`<h3>${i+1}. ${s.n}</h3><p>${s.d}</p><div class="kp"><div><b>${s.k1}</b><span>${s.l1}</span></div><div><b>${s.k2}</b><span>${s.l2}</span></div></div><p class="sm">${s.zone}</p>`};
bs.forEach(b=>b.addEventListener('click',()=>show(+b.dataset.v)));$('#pr-prev').addEventListener('click',()=>show(i-1));$('#pr-next').addEventListener('click',()=>show(i+1));
$('#pr-play').addEventListener('click',e=>{if(timer){clearInterval(timer);timer=null;e.currentTarget.textContent='Lecture automatique'}else{timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return}show(i+1)},3500);e.currentTarget.textContent='Pause'}});show(0);
};

/* ---------------- Comparateur de produits BESS ---------------- */
W.products=root=>{
const D=window.ESS.products;
root.innerHTML=`<div class="seg" id="pd-f" role="group"><button data-v="all" aria-pressed="true">Tous</button><button data-v="DC" aria-pressed="false">Blocs DC</button><button data-v="AC" aria-pressed="false">Blocs AC</button><button data-v="Na" aria-pressed="false">Sodium-ion</button></div><div class="g2"><div class="rows" id="pd-rows"></div><div class="pan" id="pd-card" aria-live="polite"></div></div><p class="sm">Énergie par unité livrée telle qu'annoncée par les fabricants (valeurs DC sauf mention). Les durées, puissances et conditions de garantie varient selon les configurations.</p>`;
let f='all',sel=0;seg(root,'#pd-f',v=>{f=v;render()});
function render(){const it=D.map((d,i)=>({d,i})).filter(({d})=>f==='all'||d.type===f||(f==='Na'&&d.chem.includes('Na'))).sort((a,b)=>b.d.mwh-a.d.mwh),mx=Math.max(...D.map(d=>d.mwh));
 if(!it.some(o=>o.i===sel)&&it.length)sel=it[0].i;
 $('#pd-rows').innerHTML=it.map(({d,i})=>`<button class="row" data-i="${i}" aria-pressed="${i===sel}"><span class="nm">${d.b} ${d.n}</span><span class="trk"><i style="left:0;width:${d.mwh/mx*100}%"></i></span><span class="val">${fr(d.mwh,d.mwh<10?2:1)} MWh</span></button>`).join('');
 $$('#pd-rows .row').forEach(b=>b.addEventListener('click',()=>{sel=+b.dataset.i;render()}));const d=D[sel];
 $('#pd-card').innerHTML=`<h3>${d.b} · ${d.n}</h3><div class="kp"><div><b>${fr(d.mwh,d.mwh<10?2:1)} MWh</b><span>par unité</span></div><div><b>${d.type==='AC'?'Bloc AC':d.type==='Na'?'Sodium-ion':'Bloc DC'}</b><span>architecture</span></div><div><b>${d.cell}</b><span>cellule</span></div><div><b>${d.y}</b><span>lancement</span></div></div><p>${d.t}</p>`}
render();
};

/* ---------------- Dimensionnement BESS ---------------- */
W.sizing=root=>{
const U=window.ESS.products.filter(p=>p.size);
root.innerHTML=`<div class="g2"><div>${R('sz-p','Puissance au point de raccordement',10,500,10,100)}${R('sz-h','Durée requise au point de raccordement',1,8,.5,2)}${R('sz-e','Rendement DC → réseau (PCS, transfo, auxiliaires)',88,97,.5,93)}${R('sz-u','Fenêtre de SoC utilisable',80,100,1,95)}${R('sz-s','SoH garanti en fin de contrat',60,90,1,70)}
<div class="seg" id="sz-mode" role="group"><button data-v="aug" aria-pressed="true">Augmentation au fil des ans</button><button data-v="full" aria-pressed="false">Tout surdimensionner au départ</button></div>
<label class="r">Bloc batterie<select id="sz-u2" style="display:block;width:100%;margin-top:4px">${U.map((u,i)=>`<option value="${i}">${u.b} ${u.n} · ${fr(u.mwh,2)} MWh</option>`).join('')}</select></label></div>
<div><div class="kp" id="sz-out"></div><div class="pan" id="sz-viz"></div></div></div><p class="sm">Calcul d'avant-projet. Un vrai dimensionnement intègre le profil d'usage, la température, les pertes câbles et la stratégie de garantie du fournisseur.</p>`;
let mode='aug';seg(root,'#sz-mode',v=>{mode=v;up()});
function up(){const Pm=+$('#sz-p').value,h=+$('#sz-h').value,eta=+$('#sz-e').value/100,dod=+$('#sz-u').value/100,soh=+$('#sz-s').value/100,u=U[+$('#sz-u2').value];
 $('#sz-p-o').textContent=Pm+' MW';$('#sz-h-o').textContent=fr(h,1)+' h';$('#sz-e-o').textContent=fr(eta*100,1)+' %';$('#sz-u-o').textContent=fr(dod*100)+' %';$('#sz-s-o').textContent=fr(soh*100)+' %';
 const Epoi=Pm*h,Edc=Epoi/(eta*dod),Ebol=mode==='full'?Edc/soh:Edc*1.04,n=Math.ceil(Ebol/u.mwh),inst=n*u.mwh,ha=inst/450;
 $('#sz-out').innerHTML=`<div><b>${fr(Epoi)} MWh</b><span>énergie due au réseau</span></div><div><b>${fr(Edc)} MWh</b><span>énergie DC nécessaire</span></div><div><b>${n}</b><span>unités ${u.b} ${u.n}</span></div><div><b>${fr(inst)} MWh</b><span>installés au départ</span></div><div><b>${fr(Pm/0.95)} MVA</b><span>PCS (cos φ 0,95)</span></div><div><b>≈ ${fr(ha,1)} ha</b><span>emprise indicative</span></div>`;
 const cols=Math.min(n,40);$('#sz-viz').innerHTML=`<div class="units">${Array.from({length:Math.min(n,200)},()=>'<i></i>').join('')}${n>200?`<span class="sm"> + ${n-200}</span>`:''}</div><p class="sm" style="margin-top:8px">${mode==='full'?`Surdimensionnement complet : ${fr((1/soh-1)*100)} % d'énergie en plus dès le départ pour finir à ${fr(soh*100)} % de SoH.`:'Augmentation : marge initiale réduite (≈ 4 %), puis ajout de racks neufs quand l\u2019énergie passe sous la garantie (voir le simulateur de vieillissement).'}</p>`}
['sz-p','sz-h','sz-e','sz-u','sz-s','sz-u2'].forEach(id=>$('#'+id).addEventListener('input',up));up();
};

/* ---------------- Calculateur LCOS ---------------- */
W.lcos=root=>{
root.innerHTML=`<div class="g2"><div>${R('lc-c','CAPEX clé en main',60,400,5,160)}${R('lc-o','OPEX annuel (% du CAPEX)',.5,4,.1,1.5)}${R('lc-n','Cycles par an',100,730,10,365)}${R('lc-y','Durée de vie',10,25,1,20)}${R('lc-e','Rendement aller-retour',75,95,1,87)}${R('lc-r','Taux d\u2019actualisation',2,12,.5,7)}${R('lc-p','Prix moyen de l\u2019énergie achetée',0,120,5,40)}${R('lc-s','SoH en fin de vie',60,90,1,70)}</div><div><div class="kp" id="lc-out"></div><div id="lc-bars"></div></div></div><p class="sm">LCOS = coûts actualisés (CAPEX + OPEX + énergie de charge) ÷ énergie restituée actualisée. Hypothèse : 100 % de profondeur, dégradation linéaire.</p>`;
function up(){const C=+$('#lc-c').value,o=+$('#lc-o').value/100,n=+$('#lc-n').value,Y=+$('#lc-y').value,eta=+$('#lc-e').value/100,r=+$('#lc-r').value/100,pc=+$('#lc-p').value,s=+$('#lc-s').value/100;
 $('#lc-c-o').textContent=C+' €/kWh';$('#lc-o-o').textContent=fr(o*100,1)+' %';$('#lc-n-o').textContent=n;$('#lc-y-o').textContent=Y+' ans';$('#lc-e-o').textContent=fr(eta*100)+' %';$('#lc-r-o').textContent=fr(r*100,1)+' %';$('#lc-p-o').textContent=pc+' €/MWh';$('#lc-s-o').textContent=fr(s*100)+' %';
 let Ed=0,Co=0,Cc=0;for(let t=1;t<=Y;t++){const df=Math.pow(1+r,-t),soh=1-(1-s)*(t-.5)/Y,e=n*soh/1000;Ed+=e*df;Co+=C*o*df;Cc+=(e/eta)*pc*df}
 const lc=(C+Co+Cc)/Ed,parts=[['CAPEX',C/Ed],['OPEX',Co/Ed],['Énergie de charge',Cc/Ed]],mx=lc;
 $('#lc-out').innerHTML=`<div><b>${fr(lc)} €/MWh</b><span>LCOS</span></div><div><b>${fr(n*Y*(1+s)/2)}</b><span>cycles sur la vie</span></div><div><b>${fr(lc-pc/eta)} €/MWh</b><span>écart de prix minimal à capter</span></div>`;
 $('#lc-bars').innerHTML=parts.map(([l,v])=>`<div class="bar"><span>${l}</span><span class="trk"><i style="width:${v/mx*100}%"></i></span><b>${fr(v)}</b></div>`).join('')}
['lc-c','lc-o','lc-n','lc-y','lc-e','lc-r','lc-p','lc-s'].forEach(id=>$('#'+id).addEventListener('input',up));up();
};

window.ESSW={W,clearLoops,pal};
})();
