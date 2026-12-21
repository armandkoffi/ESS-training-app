/* ESS Learning v2 – interface : sommaire, fiches, index, recherche, historique, favoris, configurateur, QCM */
(function(){
'use strict';
const E=window.ESS,{W,clearLoops,pal}=window.ESSW;
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('ess2.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('ess2.'+k,JSON.stringify(v))}catch(e){}}};
let cfg=LS.get('cfg',{}),hist=LS.get('hist',[]),fav=LS.get('fav',Array(10).fill(null)),seen=new Set(LS.get('seen',[]));
if(!Array.isArray(fav)||fav.length!==10)fav=Array(10).fill(null);
let PAGES=[],KEY={},ALLKEY={};
const strip=h=>h.replace(/<pre[\s\S]*?<\/pre>/g,' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim();
function build(){PAGES=[];KEY={};ALLKEY={};E.modules.forEach((m,mi)=>m.ch.forEach((c,ci)=>c.p.forEach((p,pi)=>{const id=`m${mi}-${ci}-${pi}`;if(p.k)ALLKEY[p.k]=id;if(cfg[mi+'-'+ci])return;const o={id,mi,ci,pi,t:p.t,h:p.h,k:p.k,m,c};o.txt=strip(p.h);PAGES.push(o);if(p.k)KEY[p.k]=id})))}
build();
const byId=id=>PAGES.find(p=>p.id===id);
const total=()=>PAGES.length;
const MC=i=>`hsl(${Math.round(200-i*12.5)} 62% 38%)`;
const gprog=()=>{const n=PAGES.filter(p=>seen.has(p.id)).length,el=document.querySelector('#gprog i');if(el){el.style.width=(PAGES.length?n/PAGES.length*100:0)+'%';el.parentElement.title='Progression : '+n+' / '+PAGES.length+' fiches lues'}};

/* ---------- Sommaire latéral ---------- */
function toc(cur){const curMi=cur?cur.mi:-1;let h='';E.modules.forEach((m,mi)=>{const chs=m.ch.map((c,ci)=>({c,ci})).filter(o=>!cfg[mi+'-'+o.ci]);if(!chs.length)return;const ps=PAGES.filter(p=>p.mi===mi),sn=ps.filter(p=>seen.has(p.id)).length,open=mi===curMi;
 h+=`<div class="tm${open?' open':''}" style="--mc:${MC(mi)}"><button class="tmb" aria-expanded="${open}" data-mi="${mi}"><span class="tn">M${mi}</span><span class="tt">${esc(m.t)}</span><span class="tp">${sn}/${ps.length}</span><span class="tmp"><i style="width:${ps.length?sn/ps.length*100:0}%"></i></span></button><div class="tcs">${chs.map(({c,ci})=>`<div class="tc"><div class="tct">${esc(c.t)}</div><ol>${PAGES.filter(p=>p.mi===mi&&p.ci===ci).map(p=>`<li><a href="#${p.id}" class="${cur&&cur.id===p.id?'cur':''}${seen.has(p.id)?' seen':''}">${esc(p.t)}</a></li>`).join('')}</ol></div>`).join('')}</div></div>`});
 $('#toc').innerHTML=h;$$('.tmb').forEach(b=>b.addEventListener('click',()=>{const d=b.parentElement;d.classList.toggle('open');b.setAttribute('aria-expanded',String(d.classList.contains('open')))}));
 const a=$('#toc a.cur');if(a&&a.scrollIntoView){const tb=$('#toc').getBoundingClientRect(),ab=a.getBoundingClientRect();if(ab.top<tb.top||ab.bottom>tb.bottom)a.scrollIntoView({block:'center'})}}

/* ---------- Vues ---------- */
function pageView(p){const idx=PAGES.indexOf(p),prev=PAGES[idx-1],next=PAGES[idx+1],inCh=PAGES.filter(x=>x.mi===p.mi&&x.ci===p.ci),pos=inCh.indexOf(p)+1,isFav=fav.includes(p.id);
 return `<nav class="crumb" aria-label="Fil d’Ariane" style="--mc:${MC(p.mi)}"><a href="#m${p.mi}-${p.ci}-0">Module ${p.mi} · ${esc(p.m.t)}</a> › ${esc(p.c.t)}</nav>
<div class="phead"><h1>${esc(p.t)}</h1><button id="favbtn" class="favb" aria-pressed="${isFav}" title="Favori">${isFav?'★ Dans les favoris':'☆ Ajouter aux favoris'}</button></div>
<p id="favmsg" class="sm" aria-live="polite"></p>
<article class="page">${p.h}</article>
<nav class="pnav" aria-label="Navigation entre fiches">${prev?`<a href="#${prev.id}" class="pv">◀ <span>${esc(prev.t)}</span></a>`:'<span></span>'}<span class="pc">Fiche ${pos} / ${inCh.length} du chapitre · ${idx+1} / ${PAGES.length}</span>${next?`<a href="#${next.id}" class="nx"><span>${esc(next.t)}</span> ▶</a>`:'<span></span>'}</nav>`}

function homeView(){const last=LS.get('last',null),lp=last&&byId(last),nW=document.createElement('div');let nWid=0;PAGES.forEach(p=>{nWid+=(p.h.match(/data-w=/g)||[]).length});
 return `<section class="hero"><h1>Batteries et stockage d’énergie</h1><p class="lead">Un guide interactif organisé comme un cours : 10 modules, des fiches à parcourir avec les flèches, des animations et des simulateurs, un index, des QCM. Données de marché à jour de décembre 2026.</p>
<div class="seg">${lp?`<a class="btn go" href="#${lp.id}">Reprendre : ${esc(lp.t)}</a>`:''}<a class="btn${lp?'':' go'}" href="#${PAGES[0]?PAGES[0].id:''}">Commencer au début</a><a class="btn" href="#qcm">Faire un QCM</a></div>
${(()=>{const n=PAGES.filter(p=>seen.has(p.id)).length;return `<p class="sm" style="margin:14px 0 4px">Ta progression : ${n} / ${PAGES.length} fiches lues</p><div class="prog big g"><i style="width:${PAGES.length?n/PAGES.length*100:0}%"></i></div>`})()}${'<div class="kp">'+[[E.modules.length,'modules'],[PAGES.length,'fiches'],[nWid,'animations et simulateurs'],[E.qcm.length,'questions de QCM'],[E.glossary.length,'termes dans l’index']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')+'</div>'}</section>
<div class="mods">${E.modules.map((m,mi)=>{const ps=PAGES.filter(p=>p.mi===mi);if(!ps.length)return'';const sn=ps.filter(p=>seen.has(p.id)).length;return `<a class="mod${mi===9?' saft':''}" style="--mc:${MC(mi)}" href="#${ps[0].id}"><span class="mnum">Module ${mi}</span><b>${esc(m.t)}</b><span class="md">${esc(m.d)}</span><span class="prog"><i style="width:${ps.length?sn/ps.length*100:0}%"></i></span><span class="sm">${sn} / ${ps.length} fiches lues</span></a>`}).join('')}</div>`}

function indexView(){const g=[...E.glossary].sort((a,b)=>a[0].localeCompare(b[0],'fr',{sensitivity:'base'})),letters=[...new Set(g.map(x=>x[0][0].toUpperCase()))];
 return `<h1>Index alphabétique</h1><p class="lead">Accède directement à la fiche d’un terme ou d’un composant.</p><label class="r">Filtrer<input id="gq" type="search" placeholder="Ex. SoC, LFP, Saft…" autocomplete="off"></label><nav class="letters" aria-label="Lettres">${letters.map(l=>`<a href="#index" data-l="${l}">${l}</a>`).join('')}</nav><dl class="gl" id="gl">${g.map(x=>{const id=KEY[x[2]];return `<div class="gi" data-t="${esc((x[0]+' '+x[1]).toLowerCase())}" data-l="${x[0][0].toUpperCase()}"><dt>${id?`<a href="#${id}">${esc(x[0])}</a>`:esc(x[0])}</dt><dd>${esc(x[1])}${id?'':' <span class="sm">(fiche masquée)</span>'}</dd></div>`}).join('')}</dl>`}

function searchView(){return `<h1>Recherche</h1><label class="r">Rechercher dans toutes les fiches<input id="sq" type="search" placeholder="Ex. précharge, grid-forming, I-Flex…" autocomplete="off"></label><div id="sres" aria-live="polite"></div>`}
function runSearch(q){const r=$('#sres');q=q.trim().toLowerCase();if(q.length<2){r.innerHTML='<p class="sm">Tape au moins deux caractères.</p>';return}
 const terms=q.split(/\s+/),res=[];PAGES.forEach(p=>{const t=p.t.toLowerCase(),x=p.txt.toLowerCase();let sc=0;for(const w of terms){if(t.includes(w))sc+=10;const n=x.split(w).length-1;if(!n&&!t.includes(w)){sc=0;break}sc+=n}if(sc>0)res.push([sc,p])});res.sort((a,b)=>b[0]-a[0]);
 r.innerHTML=res.length?`<p class="sm">${res.length} fiche(s)</p><ol class="sl">${res.slice(0,60).map(([,p])=>{const x=p.txt,i=x.toLowerCase().indexOf(terms[0]),s=Math.max(0,i-70),snip=(s>0?'…':'')+x.slice(s,s+180)+'…';const hl=esc(snip).replace(new RegExp('('+terms.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi'),'<mark>$1</mark>');return `<li><a href="#${p.id}"><b>${esc(p.t)}</b></a> <span class="sm">Module ${p.mi} · ${esc(p.c.t)}</span><br><span class="snip">${hl}</span></li>`}).join('')}</ol>`:'<p>Aucun résultat.</p>'}

function histView(){const items=hist.slice().reverse().map(o=>({o,p:byId(o.id)})).filter(x=>x.p);
 return `<h1>Historique de navigation</h1><p class="lead">Les dernières fiches consultées, pour y revenir directement.</p>${items.length?`<ol class="sl">${items.map(({o,p})=>`<li><a href="#${p.id}"><b>${esc(p.t)}</b></a> <span class="sm">Module ${p.mi} · ${esc(p.c.t)} · ${new Date(o.at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</span></li>`).join('')}</ol><button id="hclr">Effacer l’historique</button>`:'<p>Aucune fiche consultée pour l’instant.</p>'}`}

function favView(){return `<h1>Favoris</h1><p class="lead">Dix emplacements. Ajoute une fiche avec le bouton ☆ en haut de chaque fiche.</p><ol class="favs">${fav.map((id,i)=>{const p=id&&byId(id);return `<li>${p?`<a href="#${p.id}"><b>${esc(p.t)}</b></a> <span class="sm">Module ${p.mi}</span> <button data-rm="${i}" class="sml">Retirer</button>`:'<span class="mut">Favori non affecté</span>'}</li>`}).join('')}</ol>`}

function cfgView(){return `<h1>Configurateur</h1><p class="lead">Choisis les chapitres visibles (par exemple pour préparer un parcours de formation). Les modifications sont prises en compte immédiatement et enregistrées sur cet appareil.</p><div class="seg"><button id="cfall">Tout afficher</button><button id="cfnone">Tout masquer sauf les Fondamentaux</button><button id="cfreset" class="go">Effacer progression, historique et favoris</button></div>
${E.modules.map((m,mi)=>`<fieldset class="cf"><legend>Module ${mi} · ${esc(m.t)}</legend>${m.ch.map((c,ci)=>`<label class="c"><input type="checkbox" data-k="${mi}-${ci}" ${cfg[mi+'-'+ci]?'':'checked'}> ${esc(c.t)} <span class="sm">(${c.p.length} fiches)</span></label>`).join('')}</fieldset>`).join('')}`}

function resView(){return `<h1>Ressources</h1><p class="lead">Sources des chiffres de marché, des produits et des données citées dans les fiches.</p><ol class="src">${E.sources.map(s=>`<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ol><h2>À propos</h2><p>ESS Learning v${E.version}. Les simulateurs reposent sur des modèles simplifiés, à but pédagogique. Les données de marché datent de décembre 2026 et évoluent vite.</p>`}

function helpView(){return `<h1>Mode d’emploi</h1>${['<b>Lecture linéaire</b> : le sommaire est organisé en modules (M0 à M9), chapitres et fiches. Les flèches en bas de page (ou les touches ← et → du clavier) font passer d’une fiche à l’autre.','<b>Étude ciblée</b> : l’<a href="#index">index alphabétique</a> et la <a href="#recherche">recherche</a> mènent directement à une fiche.','<b>Historique</b> : les dernières fiches visitées, pour y revenir.','<b>Favoris</b> : dix emplacements, comme des marque-pages.','<b>Configurateur</b> : masquer ou afficher des chapitres pour construire un parcours.','<b>QCM</b> : tirages aléatoires par module, avec correction et explications.','<b>Mobile</b> : le bouton « Mobile » affiche un QR code pour ouvrir le cours sur un téléphone (même Wi-Fi avec l’application, ou partout via GitHub Pages). Sur téléphone : menu du navigateur → « Ajouter à l’écran d’accueil ».'].map(x=>`<p>${x}</p>`).join('')}<p class="sm">L’organisation (savoirs, index, historique, favoris, configurateur, QCM) s’inspire des guides pédagogiques sur CD-ROM des années 2000.</p>`}

/* ---------- QCM ---------- */
let Q=null;
function qcmSetup(){const best=LS.get('qbest',null);return `<h1>QCM</h1><p class="lead">Questions tirées au hasard dans les modules choisis, avec correction immédiate.</p>${best?`<p class="sm">Meilleur score : ${best.s} / ${best.n}</p>`:''}<fieldset class="cf"><legend>Modules</legend>${E.modules.map((m,mi)=>{const n=E.qcm.filter(q=>q[0]===mi).length;return n?`<label class="c"><input type="checkbox" class="qm" value="${mi}" checked> Module ${mi} · ${esc(m.t)} <span class="sm">(${n})</span></label>`:''}).join('')}</fieldset><label class="r">Nombre de questions<select id="qn"><option>5</option><option selected>10</option><option>20</option><option value="999">Toutes</option></select></label><button class="go" id="qgo">Commencer</button>`}
function qcmStart(){const mods=$$('.qm').filter(c=>c.checked).map(c=>+c.value),n=+$('#qn').value,pool=E.qcm.filter(q=>mods.includes(q[0]));for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}Q={qs:pool.slice(0,n),i:0,s:0,ans:[]};if(!Q.qs.length){$('#main').insertAdjacentHTML('beforeend','<p class="sm">Choisis au moins un module.</p>');Q=null;return}qcmQ()}
function qcmQ(){const q=Q.qs[Q.i];$('#main').innerHTML=`<h1>QCM</h1><p class="sm">Question ${Q.i+1} / ${Q.qs.length} · Module ${q[0]} · score ${Q.s}</p><div class="prog big g"><i style="width:${Q.i/Q.qs.length*100}%"></i></div><div class="q"><p class="qq">${esc(q[1])}</p><div class="qa">${q[2].map((a,j)=>`<button data-j="${j}">${esc(a)}</button>`).join('')}</div><p id="qexp" class="sm" aria-live="polite"></p><button id="qnext" class="go" hidden>${Q.i+1<Q.qs.length?'Question suivante':'Voir le résultat'}</button></div>`;
 $$('.qa button').forEach(b=>b.addEventListener('click',()=>{if(Q.ans[Q.i]!=null)return;const j=+b.dataset.j,ok=j===q[3];Q.ans[Q.i]=j;if(ok)Q.s++;b.classList.add(ok?'ok':'ko');if(!ok)$$('.qa button')[q[3]].classList.add('ok');$('#qexp').innerHTML=`<b>${ok?'Exact.':'Pas tout à fait.'}</b> ${esc(q[4])}`;$('#qnext').hidden=false;$('#qnext').focus()}));
 $('#qnext').addEventListener('click',()=>{Q.i++;Q.i<Q.qs.length?qcmQ():qcmEnd()})}
function qcmEnd(){const n=Q.qs.length,best=LS.get('qbest',null);if(!best||Q.s/n>best.s/best.n)LS.set('qbest',{s:Q.s,n});
 $('#main').innerHTML=`<h1>Résultat : ${Q.s} / ${n}</h1><div class="prog big g"><i style="width:${Q.s/n*100}%"></i></div><p class="lead">${Q.s/n>=.8?'Excellent, la matière est acquise.':Q.s/n>=.5?'Bien, quelques notions à revoir.':'À retravailler : relis les fiches des modules concernés.'}</p><ol class="sl">${Q.qs.map((q,i)=>`<li><b>${esc(q[1])}</b><br><span class="${Q.ans[i]===q[3]?'okt':'kot'}">${Q.ans[i]===q[3]?'✓':'✗'} ${esc(q[2][Q.ans[i]])}</span>${Q.ans[i]===q[3]?'':` · bonne réponse : ${esc(q[2][q[3]])}`}<br><span class="sm">${esc(q[4])}</span></li>`).join('')}</ol><button class="go" id="qagain">Nouveau QCM</button>`;$('#qagain').addEventListener('click',()=>{location.hash='#qcm';render('qcm')})}

/* ---------- Rendu ---------- */
function mountWidgets(root){$$('.wid',root).forEach(el=>{const f=W[el.dataset.w];if(f){try{f(el)}catch(e){console.error(el.dataset.w,e);el.innerHTML='<p class="sm">Animation indisponible.</p>'}}})}
function fixLinks(root){$$('a[href^="#@"]',root).forEach(a=>{const k=a.getAttribute('href').slice(2);if(KEY[k])a.setAttribute('href','#'+KEY[k]);else{a.removeAttribute('href');a.classList.add('off');a.title='Fiche masquée par le configurateur'}})}
function render(r){clearLoops();pal();const main=$('#main');let html='',page=null;Q=r==='qcm'?null:Q;
 if(/^m\d+-\d+-\d+$/.test(r)){page=byId(r);html=page?pageView(page):`<h1>Fiche introuvable</h1><p>Elle est peut-être masquée par le <a href="#configurateur">configurateur</a>.</p>`}
 else html=({'':homeView,accueil:homeView,index:indexView,recherche:searchView,historique:histView,favoris:favView,configurateur:cfgView,ressources:resView,aide:helpView,qcm:qcmSetup}[r]||homeView)();
 main.innerHTML=html;fixLinks(main);mountWidgets(main);
 if(page){seen.add(page.id);LS.set('seen',[...seen]);LS.set('last',page.id);hist=hist.filter(o=>o.id!==page.id);hist.push({id:page.id,at:Date.now()});if(hist.length>40)hist=hist.slice(-40);LS.set('hist',hist);document.title=page.t+' – ESS Learning';
  $('#favbtn').addEventListener('click',()=>{const i=fav.indexOf(page.id),b=$('#favbtn');if(i>=0){fav[i]=null;b.setAttribute('aria-pressed','false');b.textContent='☆ Ajouter aux favoris';$('#favmsg').textContent='Retiré des favoris.'}else{const e=fav.indexOf(null);if(e<0){$('#favmsg').textContent='Les dix emplacements sont occupés : retire un favori d’abord.';return}fav[e]=page.id;b.setAttribute('aria-pressed','true');b.textContent='★ Dans les favoris';$('#favmsg').textContent='Ajouté à l’emplacement '+(e+1)+'.'}LS.set('fav',fav)})}
 else document.title='ESS Learning – Batteries et stockage';
 if(r==='index'){const f=()=>{const q=$('#gq').value.trim().toLowerCase();$$('.gi').forEach(g=>g.hidden=q&&!g.dataset.t.includes(q))};$('#gq').addEventListener('input',f);$$('.letters a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$(`.gi[data-l="${a.dataset.l}"]`);if(t)t.scrollIntoView({block:'start'})}))}
 if(r==='recherche'){const s=$('#sq');s.addEventListener('input',()=>runSearch(s.value));s.focus()}
 if(r==='historique'&&$('#hclr'))$('#hclr').addEventListener('click',()=>{hist=[];LS.set('hist',hist);render('historique')});
 if(r==='favoris')$$('[data-rm]').forEach(b=>b.addEventListener('click',()=>{fav[+b.dataset.rm]=null;LS.set('fav',fav);render('favoris')}));
 if(r==='configurateur'){$$('.cf input[data-k]').forEach(c=>c.addEventListener('change',()=>{if(c.checked)delete cfg[c.dataset.k];else cfg[c.dataset.k]=true;LS.set('cfg',cfg);build();toc(null)}));
  $('#cfall').addEventListener('click',()=>{cfg={};LS.set('cfg',cfg);build();render('configurateur')});$('#cfnone').addEventListener('click',()=>{cfg={};E.modules.forEach((m,mi)=>m.ch.forEach((c,ci)=>{if(mi>0)cfg[mi+'-'+ci]=true}));LS.set('cfg',cfg);build();render('configurateur')});
  $('#cfreset').addEventListener('click',()=>{seen=new Set();hist=[];fav=Array(10).fill(null);LS.set('seen',[]);LS.set('hist',[]);LS.set('fav',fav);LS.set('last',null);$('#main').insertAdjacentHTML('afterbegin','<p class="box">Progression, historique et favoris effacés.</p>');toc(null)})}
 if(r==='qcm')$('#qgo').addEventListener('click',qcmStart);
 toc(page);gprog();$$('.tools a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+r));
 document.body.classList.remove('tocopen');window.scrollTo(0,0);main.focus({preventScroll:true})}
const route=()=>render(decodeURIComponent(location.hash.slice(1)));
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||$('#sh').open)return;const a=e.key==='ArrowLeft'?$('.pnav .pv'):e.key==='ArrowRight'?$('.pnav .nx'):null;if(a){e.preventDefault();location.hash=a.getAttribute('href')}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='Copié'}catch(err){b.textContent='Copie refusée'}setTimeout(()=>b.textContent='Copier',1600)});
$('#tocbtn').addEventListener('click',()=>{if(matchMedia('(max-width:960px)').matches)document.body.classList.toggle('tocopen');else document.body.classList.toggle('tocclosed')});
$('#scrim').addEventListener('click',()=>document.body.classList.remove('tocopen'));
const themeObs=new MutationObserver(pal);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
route();

/* ---------- Partage mobile ---------- */
{const d=$('#sh'),qr=$('#sh-qr'),ue=$('#sh-url'),msg=$('#sh-msg'),list=$('#sh-list');let cur='';
 const show=u=>{cur=u;ue.hidden=false;ue.textContent=u;try{const q=qrcode(0,'M');q.addData(u);q.make();qr.innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true});qr.hidden=false}catch(e){qr.hidden=true}};
 async function open(){list.innerHTML='';qr.hidden=true;ue.hidden=true;cur='';const loc=location,isLocal=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname);
  if(loc.protocol==='file:')msg.textContent="Fichier ouvert directement : pour partager, lance ESS-Learning.exe (même Wi-Fi) ou utilise le lien GitHub Pages.";
  else if(isLocal){msg.textContent='Scanne ce QR code avec un téléphone connecté au même Wi-Fi que ce PC.';try{const r=await fetch('/api/info',{cache:'no-store'}),j=await r.json(),urls=(j.lan||[]).map(ip=>'http://'+ip+':'+j.port+'/');if(urls.length){show(urls[0]);if(urls.length>1){list.innerHTML='<p class="sm">Autres adresses :</p>';urls.forEach(u=>{const b=document.createElement('button');b.textContent=u;b.onclick=()=>show(u);list.appendChild(b)})}}else msg.textContent='Aucune adresse réseau trouvée.'}catch(e){msg.textContent="Impossible de lire l'adresse réseau du PC."}}
  else{msg.textContent='Scanne ce QR code ou copie le lien pour partager.';show(loc.origin+loc.pathname)}
  if(d.showModal)d.showModal();else d.setAttribute('open','')}
 $('#sh-open').addEventListener('click',open);$('#sh-close').addEventListener('click',()=>d.close?d.close():d.removeAttribute('open'));
 $('#sh-copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(cur||location.href);b.textContent='Copié'}catch(err){b.textContent='Copie impossible'}setTimeout(()=>b.textContent='Copier le lien',1500)})}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
