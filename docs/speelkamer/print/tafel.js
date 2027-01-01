/* Moni's knutseltafel: tik op een werkje, draai het rond, bekijk de bladen, open de pdf om te printen en haal sterren met de uitdagingen.
   Het bewegende 3D (werkjes.js) laadt pas als de tafel bijna in beeld is. Lukt dat niet, dan blijven de stilstaande plaatjes staan.
   De spellen staan als gewone links in index.html (#knutseltafel), dus zonder dit script openen ze meteen de pdf. */
const rij=document.querySelector('.kt-rij')
const pijl=d=>`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const ic={wie:'<path d="M2.5 20q0-7 6.5-7t6.5 7M16 5a3.5 3.5 0 0 1 0 6.5M18 13.5q3.5 1 3.5 6.5"/><circle cx="9" cy="8" r="3.5"/>',klok:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',knip:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5L21 17M8.5 15.5L21 7"/>',blad:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>'}
const d=document.createElement('dialog');d.className='kb';d.setAttribute('aria-labelledby','kbT')
d.innerHTML=`<button class="x kb-x" type="button" aria-label="Sluiten">×</button><div class="kb-in"><div class="kb-links"><div class="kb-bladen" tabindex="0" role="group" aria-label="De bladen"></div><div class="kb-nav"><button type="button" aria-label="Vorig blad">${pijl('M15 5l-7 7 7 7')}</button><span aria-live="polite"></span><button type="button" aria-label="Volgend blad">${pijl('M9 5l7 7-7 7')}</button></div></div>
<div class="kb-tekst"><h3 id="kbT"></h3><p></p><ul class="kb-feit"></ul><a class="cta" target="_blank" rel="noopener"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z"/></svg>Open en print</a><p class="kb-tip">Kies A4 en 100 procent, dan past alles precies. Zwart-wit printen kan ook.</p><p class="kb-app">Printen doe je op een computer of telefoon met een printer. Ga daar samen met een grote naar monimentor.com/speelkamer.</p><div class="kb-doe"><h4>Haal drie sterren</h4><p>Gelukt? Tik op de ster.</p><div></div></div></div></div>`
document.body.append(d)
const $=s=>d.querySelector(s),vel=$('.kb-bladen'),[vorig,volg]=d.querySelectorAll('.kb-nav button'),stand=$('.kb-nav span'),knop=$('.cta')
const rustig=matchMedia('(prefers-reduced-motion:reduce)').matches
let n=1,spel='',terug=null
const nu=()=>Math.min(n,Math.round(vel.scrollLeft/(vel.clientWidth||1)))
const toon=()=>{const i=nu(),t=!i?'Zo wordt het':n>1?`Blad ${i} van ${n}`:'Het blad';if(stand.textContent!=t)stand.textContent=t;vorig.disabled=i<1;volg.disabled=i>=n}
const naar=s=>vel.scrollBy({left:s*vel.clientWidth,behavior:rustig?'auto':'smooth'})
vorig.onclick=()=>naar(-1);volg.onclick=()=>naar(1);vel.addEventListener('scroll',toon,{passive:true});addEventListener('resize',()=>d.open&&toon())
d.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();naar(s)}})
function open(a){
 const {id,bladen,wie,tijd,nodig,tekst}=a.dataset,lig=['rondje-knikkers','winterbingo'].includes(a.dataset.id);spel=id;n=+bladen;terug=a
 const naam=a.querySelector('.naam').firstChild.textContent.replace('\u00ad','').trim();$('h3').textContent=naam;$('.kb-tekst p').textContent=tekst
 vel.innerHTML=`<div class="kb-3d"><img src="print/tafel/werk-${id}.webp" width="640" height="560" alt="${naam}, zo ziet het eruit als het klaar is"><span hidden>Sleep om te draaien</span></div>`+Array.from({length:n},(_,i)=>{const l=lig&&(i==0||id=='winterbingo');return`<div><img src="print/${id}-${i+1}.webp" width="${l?1400:990}" height="${l?990:1400}" alt="${naam}, blad ${i+1}"></div>`}).join('')
 $('.kb-feit').innerHTML=[['wie',wie],['klok',tijd],['blad',n>1?n+' bladen A4':'1 blad A4'],['knip',nodig]].map(([k,t])=>`<li><svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg><span>${t}</span></li>`).join('')
 knop.href=a.getAttribute('href');knop.setAttribute('aria-label','Open en print: '+naam+' (pdf, nieuw tabblad)');document.body.style.overflow='hidden';doen(a);d.showModal();d.scrollTop=0;vel.scrollLeft=0;toon();groot?.(vel.firstChild,id)
}
rij.addEventListener('click',e=>{const a=e.target.closest('a[data-id]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();open(a)})
$('.kb-x').onclick=()=>d.close()
d.addEventListener('click',e=>{if(e.target!=d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})
d.addEventListener('close',()=>{dicht?.();document.body.style.overflow='';terug?.focus({preventScroll:true})})
/* statistiek, alleen na toestemming (dan bestaat gtag): welk printspel is geopend om te printen */
knop.addEventListener('click',()=>{try{window.gtag?.('event','print_open',{spel})}catch(e){}})

/* sterren: drie uitdagingen per werkje, bewaard op dit apparaat */
const ster=aan=>`<svg class="ster${aan?' aan':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>`
const links=[...rij.querySelectorAll('a[data-id]')],bord=document.getElementById('ktBord')
let sv={};try{sv=JSON.parse(localStorage.getItem('kl-knutsel'))||{}}catch{}
const heeft=(id,i)=>!!sv[id]?.includes?.(i)
function stand24(){let tot=0,s='';for(const a of links){const q=[0,1,2].filter(i=>heeft(a.dataset.id,i)).length;tot+=q;const sm=a.querySelector('small');sm.querySelector('i')?.remove();sm.insertAdjacentHTML('beforeend',`<i role="img" aria-label="${q} van 3 sterren">${[0,1,2].map(i=>ster(i<q)).join('')}</i>`)}
 for(let r=0;r<3;r++)for(const a of links)s+=ster([0,1,2].filter(i=>heeft(a.dataset.id,i)).length>r)
 bord.innerHTML=`<b>${tot>23?'Knutselmeester!':'Jouw sterren'}</b><div>${s}</div><p>${tot} van 24${tot>23?'. Wauw!':tot>15?'. Bijna!':tot>7?'. Goed bezig!':''}</p>`;bord.hidden=false}
const lijst=$('.kb-doe>div')
function doen(a){lijst.innerHTML=a.dataset.doe.split('|').map((t,i)=>`<button type="button" aria-pressed="${heeft(a.dataset.id,i)}">${ster()}<span>${t}</span></button>`).join('')}
lijst.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=[...lijst.children].indexOf(b),aan=!heeft(spel,i);sv[spel]=(sv[spel]||[]).filter(x=>x!=i);if(aan)sv[spel].push(i);b.setAttribute('aria-pressed',aan);b.classList.toggle('net',aan);try{localStorage.setItem('kl-knutsel',JSON.stringify(sv))}catch{}
 if(aan){[660,880,1180].slice(0,1+sv[spel].length).forEach((f,k)=>setTimeout(()=>window.KL?.beep?.(f,90),k*90));speel?.(sv[spel].length>2)}stand24()})
stand24()

/* de werkjes in 3D. Een onzichtbaar 3D-doek tekent het werkje dat beweegt; het beeld gaat naar het doek op de tafel of in het venster */
let groot=null,dicht=null,speel=null
async function begin(){
 const [THREE,{podium}]=await Promise.all([import('three'),import('./werkjes.js')]),r=new THREE.WebGLRenderer({antialias:true,alpha:true}),p=await podium(r);let stuk=false,B=0,H=0;r.domElement.addEventListener('webglcontextlost',()=>{stuk=true;document.querySelectorAll('.kt canvas,.kb canvas').forEach(c=>c.remove())})
 const A=new Map(),dpr=()=>Math.min(devicePixelRatio||1,2);let loopt=false,toen=0
 const doek=el=>{let c=el.querySelector('canvas');if(!c){c=document.createElement('canvas');c.setAttribute('aria-hidden','true');el.append(c)}return c}
 function teken(s){const c=s.c,b=Math.round(c.clientWidth*dpr()),h=Math.round(c.clientHeight*dpr());if(!b||!h)return;if(c.width!=b||c.height!=h){c.width=b;c.height=h}if(b>B||h>H){B=Math.max(B,b);H=Math.max(H,h);r.setSize(B,H,false)}r.setViewport(0,0,b,h);r.setScissor(0,0,b,h);r.setScissorTest(true);p.teken(s.id,s.t,b,h,s.dx,s.dy,s.zoom||1,s.ruim||1);const q=s.q||=c.getContext('2d');q.clearRect(0,0,b,h);q.drawImage(r.domElement,0,H-h,b,h,0,0,b,h);if(s.img&&!s.img.hidden)s.img.style.visibility='hidden'}
 function lus(nu){const dt=Math.min(.05,(nu-toen)/1000||.016);toen=nu;if(!document.hidden&&!stuk)for(const [k,s] of A){const D=p.haal(s.id).duur;if(s.t>0||s.aan||s.rond){s.t+=dt*(s.snel||1);if(s.t>=D){if(s.rond>0)s.rond--;s.t=s.aan||s.rond?s.t%D:0}}
   const e=1-Math.exp(-dt*9);s.dx+=(s.mx-s.dx)*e;s.dy+=(s.my-s.dy)*e;teken(s);if(!s.blijf&&!s.aan&&!s.rond&&s.t==0&&Math.abs(s.dx-s.mx)+Math.abs(s.dy-s.my)<.004)A.delete(k)}
  if(A.size&&!stuk)requestAnimationFrame(lus);else loopt=false}
 const start=()=>{if(!loopt&&!stuk){loopt=true;toen=performance.now();requestAnimationFrame(lus)}}
 const S=new Map(links.map(a=>{const el=a.querySelector('.werk');return[a,{id:a.dataset.id,el,img:el.querySelector('img'),ruim:1.18,t:0,dx:0,dy:0,mx:0,my:0}]}))
 const wek=(s,o)=>{s.c||=doek(s.el);Object.assign(s,o);A.set(s.el,s);start()}
 let zelf=14,laatst=null
 for(const [a,s] of S){const weg=()=>{if(A.has(s.el))wek(s,{aan:false,mx:0,my:0})}
  a.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'&&!rustig){zelf=14;wek(s,{aan:true})}});a.addEventListener('pointerleave',weg)
  a.addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||rustig)return;const q=s.el.getBoundingClientRect();wek(s,{mx:((e.clientX-q.left)/q.width-.5)*.7,my:((e.clientY-q.top)/q.height-.5)*.3})})
  a.addEventListener('focus',()=>{if(!rustig&&a.matches(':focus-visible'))wek(s,{aan:true})});a.addEventListener('blur',weg)}
 /* uit zichzelf: om de beurt doet een werkje zijn truc. Na veertien keer is het klaar, tot je weer iets aanwijst */
 const zicht=new Set(),io=new IntersectionObserver(L=>L.forEach(e=>e.isIntersecting?zicht.add(e.target):zicht.delete(e.target)),{threshold:.75});links.forEach(a=>io.observe(a))
 if(!rustig)setInterval(()=>{if(document.hidden||d.open||A.size||zelf<1||!zicht.size)return;const k=[...zicht].filter(a=>a!=laatst),a=k[Math.random()*k.length|0]||[...zicht][0];laatst=a;zelf--;wek(S.get(a),{rond:1})},900)
 /* groot in het venster: slepen draait, tikken doet de truc */
 let g=null
 groot=(el,id)=>{if(stuk)return;A.clear();for(const s of S.values()){s.aan=false;s.rond=0;s.t=0;s.dx=s.dy=s.mx=s.my=0;if(s.c)teken(s)}
  g={id,el,img:el.querySelector('img'),t:0,dx:0,dy:0,mx:0,my:0,blijf:true,rond:rustig?0:2,zoom:1.04};g.c=doek(el);const c=g.c,tip=el.querySelector('span');tip.hidden=false;let v=null,ver=0
  c.addEventListener('pointerdown',e=>{v=[e.clientX,e.clientY,g.mx,g.my];ver=0;c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!v)return;const x=e.clientX-v[0],y=e.clientY-v[1];ver=Math.max(ver,Math.abs(x)+Math.abs(y));g.mx=v[2]+x*.009;g.my=Math.max(-.6,Math.min(.7,v[3]+y*.006));if(ver>12)el.classList.add('gedraaid')})
  const los=()=>{if(v&&ver<8&&!g.t)g.rond=1;v=null};c.addEventListener('pointerup',los);c.addEventListener('pointercancel',()=>{v=null});A.set(el,g);start()}
 dicht=()=>{if(g)A.delete(g.el);g=null}
 speel=alle=>{if(!g||rustig)return;g.rond=Math.max(g.rond,1);if(alle)g.mx+=2*Math.PI}
 if(d.open)groot(vel.firstChild,spel)
}
const kijk=new IntersectionObserver(L=>{if(L.some(e=>e.isIntersecting)){kijk.disconnect();begin().catch(e=>console.warn('Knutseltafel zonder 3D:',e.message))}},{rootMargin:'300px'});kijk.observe(rij)
