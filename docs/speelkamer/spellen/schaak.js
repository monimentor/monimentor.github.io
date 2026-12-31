/* Schaken met Moni: een kostbaar schaakspel in Moni's boomhutbibliotheek. Regels: chess.js. Denkwerk: Stockfish in een worker,
   met een simpele reserve-tegenstander als die niet laadt. Moni zit altijd aan de overkant, het bord draait mee met jouw kleur. */
import {Chess} from '../vendor/chess/chess.js';
const {THREE,stage,canvasTex,feel,GLTFLoader,bot}=window.Moni.kit,{G,roundEnd,shell3d}=window.KLX,BD=()=>window.KLX.beeld,K=()=>window.KLX.klank;
const MED=new URL('../media/schaak/',import.meta.url).href,RUST=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=(a,b)=>a+Math.random()*(b-a),klem=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glad=x=>{x=klem(x);return x*x*(3-2*x)},V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),kies=l=>l[Math.random()*l.length|0];
const fx=(n,o)=>K().fx(MED+n+'.wav',o),nt=(i,n,o)=>K().noot(i,n,o),FILES='abcdefgh';

const LV=[
 {n:'Beginner',d:'Moni maakt soms een foutje',skill:0,go:'depth 1',rnd:.38,s:'p'},
 {n:'Leerling',d:'Moni let al beter op',skill:1,go:'depth 2',rnd:.15,s:'n'},
 {n:'Gevorderd',d:'Een echte uitdaging',skill:5,go:'depth 5',rnd:0,s:'b'},
 {n:'Sterk',d:'Moni denkt ver vooruit',skill:12,go:'movetime 500',rnd:0,s:'r'},
 {n:'Kampioen',d:'Volle kracht van de schaakcomputer',skill:20,go:'movetime 1000',rnd:0,s:'q'}
];
const TIP={p:['De pion','loopt één vakje vooruit (de eerste keer mag het twee). Slaan doet hij schuin.'],
 n:['Het paard','springt in een L: twee vakjes rechtdoor en één opzij. Het mag over andere stukken heen!'],
 b:['De loper','gaat schuin, zo ver als hij wil. Hij blijft altijd op dezelfde kleur.'],
 r:['De toren','gaat recht vooruit, achteruit of opzij, zo ver als hij wil.'],
 q:['De dame','is het sterkste stuk: recht én schuin, zo ver als ze wil.'],
 k:['De koning','zet één stapje in elke richting. Pas goed op hem!']};

/* ---------- de schaakcomputer. Elke 'go' geeft precies één bestmove, dus een rij is genoeg */
function machine(){
 let w=null,ok=false;const rij=[];
 try{w=new Worker(new URL('../vendor/stockfish/stockfish-19-lite-single.js',import.meta.url));
  w.onmessage=e=>{const l=String(e.data);if(l=='uciok')ok=true;if(l.startsWith('bestmove'))rij.shift()?.(l.split(' ')[1])};
  w.onerror=()=>{ok=false;try{w.terminate()}catch{}w=null;for(const f of rij.splice(0))f(null)};w.postMessage('uci')}catch{w=null}
 return{ready:()=>ok&&!!w,
  best(fen,lv){return new Promise(res=>{if(!w||!ok)return res(null);let klaar=false;const f=u=>{if(!klaar){klaar=true;res(u&&u!='(none)'?u:null)}};rij.push(f);
   if(rij.length>1)w.postMessage('stop');w.postMessage('setoption name Skill Level value '+lv.skill);w.postMessage('position fen '+fen);w.postMessage('go '+lv.go);setTimeout(()=>{if(!klaar){try{w?.postMessage('stop')}catch{}f(null)}},9000)})},
  quit(){try{w?.postMessage('quit');w?.terminate()}catch{}w=null;ok=false}};
}
/* reserve-tegenstander: 2 zetten vooruit op materiaal */
function simpel(ch){
 const V={p:1,n:3,b:3.2,r:5,q:9,k:0},ev=()=>{let s=0;for(const row of ch.board())for(const p of row)if(p)s+=(p.color=='w'?1:-1)*V[p.type];return s};
 const nm=(d,a,b)=>{if(ch.isCheckmate())return-999;if(ch.isDraw())return 0;if(d==0)return(ch.turn()=='w'?1:-1)*ev();
  let best=-1e9;for(const m of ch.moves({verbose:true}).sort((x,y)=>(y.captured?V[y.captured]:0)-(x.captured?V[x.captured]:0))){ch.move(m);const v=-nm(d-1,-b,-a);ch.undo();if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best};
 let bm=null,bv=-1e9;for(const m of ch.moves({verbose:true}).sort(()=>Math.random()-.5)){ch.move(m);const v=-nm(2,-1e9,1e9);ch.undo();if(v>bv){bv=v;bm=m}}return bm?bm.from+bm.to+(bm.promotion||''):null;
}

/* ---------- stijl ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
.sledwrap.sc{background:#120c1c;--goud:#ffd27a;--groen:#0f3b33;cursor:default}
.sc::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 105% at 50% 46%,transparent 58%,rgba(9,4,18,.62))}
.sc .sledov{background:none;padding:0;z-index:3;overflow:hidden}
.sc-luik{position:absolute;left:clamp(16px,4vw,64px);top:50%;transform:translateY(-50%);width:min(410px,calc(100% - 32px));display:grid;gap:14px;padding:24px 22px 16px;border-radius:30px;color:#fff6e2;text-align:center;justify-items:center;
 background:linear-gradient(160deg,rgba(22,74,63,.96),rgba(8,34,31,.97));box-shadow:0 0 0 2px #e9b85c,0 0 0 7px rgba(58,24,14,.95),0 0 0 9px #b9812f,0 26px 60px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.18),inset 0 0 60px rgba(0,0,0,.35);animation:sc-in .6s cubic-bezier(.2,1.2,.4,1) both}
@keyframes sc-in{from{opacity:0;transform:translateY(calc(-50% + 40px)) scale(.96)}}
.sc-luik h3{font:700 clamp(27px,3vw,36px)/1.05 Fredoka,sans-serif;margin:0;color:var(--goud);text-shadow:0 2px 0 #5a2f0b,0 6px 18px rgba(0,0,0,.4)}
.sc .sledov .sc-luik p{margin:0;font-size:16px;line-height:1.35;max-width:340px;font-weight:700}
.sc .sledov .sc-luik .sc-bron{font-size:12.5px;opacity:.78;font-weight:600}
.sc-st{display:block;background:url(${MED}stukjes.webp) 0 0/600% 200% no-repeat;aspect-ratio:1;filter:drop-shadow(0 4px 5px rgba(0,0,0,.4))}
.sc-kl{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%}
.sc-kl button{display:flex;align-items:center;gap:4px;min-height:74px;padding:4px 10px 4px 4px;border:0;border-radius:20px;color:#3a1c0b;text-align:left;font-weight:800;background:linear-gradient(#fffaf0,#efdcb6);box-shadow:0 5px 0 #a87a3d,0 10px 18px rgba(0,0,0,.3);transition:transform .16s,box-shadow .16s}
.sc-kl button+button{background:linear-gradient(#7a4ad6,#4a2199);color:#fff;box-shadow:0 5px 0 #2a0f63,0 10px 18px rgba(0,0,0,.3)}
.sc-kl .sc-st{width:64px;flex:none;margin:-6px -4px}.sc-kl b{display:block;font:700 19px/1.1 Fredoka,sans-serif}.sc-kl small{font-size:13px;opacity:.85;white-space:nowrap}
.sc-kl [aria-pressed=true],.sc-lv [aria-pressed=true] i{outline:4px solid var(--goud);outline-offset:3px}
.sc-kl [aria-pressed=true]{transform:translateY(-2px)}
.sc-lv{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;width:100%}
.sc-lv button{border:0;background:none;color:#fff6e2;padding:0;display:grid;justify-items:center;gap:7px;font:700 13.5px/1 Nunito,sans-serif;min-height:78px;opacity:.86}
.sc-lv i{display:grid;place-items:center;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff8e6,#e2c48b 70%,#b98d49);box-shadow:0 4px 0 #7d5520,inset 0 0 0 3px rgba(255,255,255,.35);transition:transform .2s cubic-bezier(.2,1.6,.4,1)}
.sc-lv .sc-st{width:52px}.sc-lv [aria-pressed=true]{opacity:1;color:var(--goud)}.sc-lv [aria-pressed=true] i{transform:scale(1.1)}
.sc-uitleg{min-height:22px;color:#ffe9bd}
.sc-go{border:0;min-width:210px;min-height:58px;padding:0 34px;border-radius:999px;font:700 24px/1 Fredoka,sans-serif;color:#fff;background:linear-gradient(#ff9071,#f2542f);box-shadow:0 6px 0 #a92d12,0 14px 26px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.5);text-shadow:0 2px 0 rgba(120,20,0,.45);transition:transform .12s,box-shadow .12s}
.sc-go:active,.sc-kl button:active{transform:translateY(4px);box-shadow:0 2px 0 #a92d12}
.sc-terug{border:0;background:none;color:#ffe9bd;font-weight:800;font-size:15px;text-decoration:underline;min-height:44px;margin:-8px 0 -10px}
.sc-kn{position:absolute;z-index:2;right:18px;bottom:18px;display:flex;flex-direction:column;gap:12px;transition:opacity .3s,transform .4s}
.sc-kn[hidden]{display:none}
.sc-kn button{display:flex;align-items:center;gap:8px;min-height:54px;padding:0 18px 0 7px;border:0;border-radius:999px;font:700 17px/1 Fredoka,sans-serif;color:#3a1c0b;background:linear-gradient(#fff6df,#ecd09a);box-shadow:0 0 0 2px #b9812f,0 5px 0 1px #7d4d1c,0 12px 20px rgba(0,0,0,.4),inset 0 2px 0 #fff;transition:transform .12s}
.sc-kn button:active{transform:translateY(3px)}.sc-kn button:disabled{filter:saturate(.35) brightness(.82)}
.sc-kn i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:linear-gradient(#1f6f5f,#0f3b33);color:#ffe3a1;box-shadow:inset 0 2px 5px rgba(0,0,0,.4)}
.sc .gbub{left:calc(50% + 150px);top:16px;max-width:min(330px,calc(50% - 170px));border:0;border-radius:22px;padding:12px 16px 13px;background:#fffaf0;color:#2b1a40;box-shadow:0 0 0 2px #e9b85c,0 12px 28px rgba(0,0,0,.45);z-index:2;font-size:16px}
.sc .gbub::before{content:'';position:absolute;left:-13px;top:34px;border:8px solid transparent;border-right-color:#fffaf0;border-left:0}
.sc .gbub b{filter:none;color:color-mix(in srgb,var(--c) 78%,#200)}
.sc .sledov.eind{justify-content:flex-end;padding:0 16px clamp(16px,4vh,40px)}
.sc-uit{width:min(560px,100%);display:grid;gap:8px;justify-items:center;padding:16px 22px 20px;border-radius:30px;color:#fff6e2;background:linear-gradient(160deg,rgba(22,74,63,.95),rgba(8,34,31,.96));box-shadow:0 0 0 2px #e9b85c,0 0 0 7px rgba(58,24,14,.95),0 0 0 9px #b9812f,0 26px 60px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.18);animation:sc-uit .6s cubic-bezier(.2,1.2,.4,1) both}@keyframes sc-uit{from{opacity:0;transform:translateY(60px)}}
.sc .eind h3{color:var(--goud);text-shadow:0 2px 0 #5a2f0b;font-size:clamp(26px,4vw,38px)}.sc .eind .bigstars{color:rgba(255,255,255,.22)}.sc .eind p{max-width:500px;font-size:16.5px;margin:0 0 6px}
.sc .eind .cta,.sc .eind .btn{min-height:52px;font-size:18px}
.sc-pr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:min(620px,calc(100% - 28px));margin:auto auto clamp(14px,5vh,48px)}
.sc-pr h3{grid-column:1/-1;margin:0;color:var(--goud);text-shadow:0 2px 0 #5a2f0b,0 0 18px #000,0 0 6px #000;font-size:clamp(22px,4vw,34px)}
.sc-pr button{border:0;border-radius:22px;padding:8px 6px 12px;display:grid;justify-items:center;gap:2px;color:#3a1c0b;background:linear-gradient(#fffaf0,#ead3a4);box-shadow:0 0 0 2px #b9812f,0 6px 0 1px #7d4d1c,0 16px 30px rgba(0,0,0,.5);transition:transform .15s}.sc-pr button:hover{transform:translateY(-5px)}
.sc-pr .sc-st{width:min(110px,100%)}.sc-pr b{font:700 20px/1.1 Fredoka,sans-serif}.sc-pr small{font-size:13px;line-height:1.15}
@media (max-width:1100px) and (min-width:701px){.sc .gbub{left:calc(50% + 105px);max-width:calc(50% - 120px)}}
@media (max-width:700px){
 .sc-luik{left:50%;top:auto;bottom:16px;transform:translateX(-50%);gap:10px;padding:16px 14px 10px;border-radius:26px}
 @keyframes sc-in{from{opacity:0;transform:translate(-50%,40px)}}
 .sc-luik h3{font-size:27px}.sc .sledov .sc-luik p{font-size:15px}.sc-kl button{min-height:62px}.sc-kl .sc-st{width:54px}.sc-lv i{width:50px;height:50px}.sc-lv .sc-st{width:48px}.sc-lv button{font-size:12.5px;min-height:70px}.sc-go{min-height:52px;font-size:22px}
 .sc-kn{left:0;right:0;bottom:14px;flex-direction:row;justify-content:center;gap:10px}.sc-kn button{min-height:48px;font-size:15px;padding:0 13px 0 5px;gap:6px;white-space:nowrap}.sc-kn i{width:38px;height:38px}
 .sc .gbub{left:10px;right:10px;top:auto;bottom:74px;max-width:none;padding:8px 13px 9px;font-size:15px}.sc .gbub::before{display:none}.sc .gbub b{font-size:18px;display:inline;margin-right:6px}
 .sc-pr{gap:8px}.sc-pr small{display:none}.sc-pr b{font-size:16px}
}
@media (max-height:480px){
 #modal #stage:has(>.sledwrap.sc)>.stat{position:absolute;z-index:1;top:0;left:250px;right:180px;height:46px;padding:0;margin:0;justify-content:center;gap:4px 24px}
 .sc-luik{left:18px;top:50%;bottom:auto;transform:translateY(-50%);width:372px;gap:7px;padding:11px 14px 8px;border-radius:22px}.sc-luik h3{font-size:22px}.sc-luik .sc-zin{display:none}.sc-kl button{min-height:50px;border-radius:16px}.sc-kl .sc-st{width:46px}.sc-lv button{min-height:58px;gap:5px;font-size:12px}.sc-lv i{width:40px;height:40px}.sc-lv .sc-st{width:39px}.sc-go{min-height:44px;font-size:20px;min-width:170px}.sc-uitleg{min-height:18px}.sc .sledov .sc-luik p{font-size:14px}.sc .sledov .sc-luik .sc-bron{font-size:11.5px}.sc-terug{margin:-12px 0}
 .sc-kn{right:10px;bottom:10px;gap:8px}.sc-kn button{min-height:46px;font-size:14px;padding:0 12px 0 4px;gap:5px;white-space:nowrap}.sc-kn i{width:36px;height:36px}
 .sc .gbub{left:10px;top:8px;max-width:200px;font-size:13px;padding:8px 11px;right:auto}.sc .gbub::before{display:none}.sc .gbub b{font-size:15px}
 .sc-pr h3{font-size:20px}.sc-uit{width:min(440px,100%);padding:8px 14px 12px;gap:4px;border-radius:22px}.sc .eind h3{font-size:22px}.sc .eind .cta,.sc .eind .btn{min-height:44px;font-size:16px}
 .sc-pr .sc-st{width:70px}.sc .eind .bigstars{font-size:30px}.sc .eind p{font-size:14px;margin:0}.sc .sledov.eind{padding-bottom:12px;gap:4px}
}
@media (prefers-reduced-motion:reduce){.sc-luik,.sc-uit{animation:none}}
</style>`);
const st=(t,k)=>`<span class="sc-st" style="background-position:${'pnbrqk'.indexOf(t)*20}% ${k=='w'?0:100}%"></span>`;
const IC={tip:'<path d="M9 18h6M10 21h4M12 3a6.500 6.500 0 0 0-4 11.600c.7.6 1 1.200 1 2.400h6c0-1.200.3-1.800 1-2.400A6.500 6.500 0 0 0 12 3z"/>',terug:'<path d="M9 7 4 12l5 5M4.500 12H14a5.500 5.500 0 0 1 0 0c3 0 5.500 2 5.500 5"/>',nieuw:'<path d="M12 5v14M5 12h14"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- stukken uit één bestand: plek, richting, schaduw in de vouwen en goud ---------- */
let stukP=null;const stukken=()=>stukP??=fetch(MED+'stukken.bin').then(r=>{if(!r.ok)throw new Error('stukken '+r.status);return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),kop=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const uit={};
 for(const t in kop){const {v,i}=kop[t];uit[t]={pos:new Int16Array(b,o,v*4),nor:new Int8Array(b,o+v*8,v*4),ag:new Uint8Array(b,o+v*12,v*4),ix:new Uint16Array(b,o+v*16,i)};o+=v*16+i*2;o+=(4-o%4)%4;uit[t].kop=kop[t]}return uit}).catch(e=>{stukP=null;throw e});
const DIK={p:1.2,n:1.16,b:1.18,r:1.18,q:1.12,k:1.12},HOOG={p:.86,n:.84,b:.8,r:.88,q:.83,k:.84};
const maakGeo=(d,t)=>{const g=new THREE.BufferGeometry(),n=d.pos.length/4,p=new Float32Array(n*3),q=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=d.pos[i*4]/16000*DIK[t];p[i*3+1]=d.pos[i*4+1]/16000*HOOG[t];p[i*3+2]=d.pos[i*4+2]/16000*DIK[t];const a=d.nor[i*4]/DIK[t],b=d.nor[i*4+1]/HOOG[t],c=d.nor[i*4+2]/DIK[t],l=Math.hypot(a,b,c)||1;q[i*3]=a/l;q[i*3+1]=b/l;q[i*3+2]=c/l}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('ag',new THREE.BufferAttribute(d.ag.slice(),4,true));g.setIndex(new THREE.BufferAttribute(d.ix.slice(),1));g.computeBoundingSphere();g.computeBoundingBox();return g};

function podium(wrap,L){
 let S=null,weg=false,ch=new Chess(),me='w',lvl=1,sel=null,legal=[],busy=true,klaar=false,ended=false,gen=0,tipSeen={},timers=[],tw=[],hint=null,last=null,shot='menu',vorm='breed',GEO=null,conf=null,schud=0,cursor=null,sleep=null,muisX=0,muisY=0,spelBezig=false,mij=0,frames=0;
 const M={denk:0,denkD:0,wijs:0,wijsD:0,juich:0,juichD:0,hop:0,nee:0,kijk:0,kijkD:0,leun:0,leunD:0,tik:0},eng=machine();
 S=stage(wrap,{bg:0x0d0a18,fov:30,hemi:.5,sun:2.6,frame,pose,onFail:L.onFail,resize:()=>fit()});if(!S)return null;
 const {sc,cm}=S,b=BD(),zuinig=b.zuinig,echt=S.r,oud=[echt.toneMapping,echt.toneMappingExposure];echt.toneMapping=THREE.NeutralToneMapping;echt.toneMappingExposure=1.06;cm.near=1;cm.far=90;
 const hemi=sc.children.find(o=>o.isHemisphereLight),fill=sc.children.find(o=>o.isDirectionalLight&&o!==S.sun);
 hemi.color.set(0xfff0dc);hemi.groundColor.set(0x3a2a55);S.sun.color.set(0xffe4c0);S.sun.position.set(-6,13,3);S.sun.shadow.radius=5;Object.assign(S.sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:2,far:32});S.sun.shadow.mapSize.set(zuinig?1024:2048,zuinig?1024:2048);S.sun.shadow.normalBias=.025;
 fill.color.set(0x86a8ff);fill.position.set(2,7,-12);fill.intensity=1.15;
 // eigen weerkaatsing: donkere kamer met maanraam, lantaarns en haardvuur
 const pm=new THREE.PMREMGenerator(echt),es=new THREE.Scene(),ebol=(c,k,x,y,z,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);es.add(m)};
 {const k=new THREE.Mesh(new THREE.BoxGeometry(40,24,40),new THREE.MeshBasicMaterial({color:0x4a3324,side:THREE.BackSide}));es.add(k);const pl=new THREE.Mesh(new THREE.BoxGeometry(40,.2,40),new THREE.MeshBasicMaterial({color:0x7a5436}));pl.position.y=11.8;es.add(pl);ebol('#8fb0ff',2.6,0,6,-19,5);ebol('#ffb35a',16,-13,8,-10,1.6);ebol('#ffb35a',16,14,9,-8,1.6);ebol('#ffd9a0',12,-9,11,9,2.2);ebol('#ffcf90',9,10,11,12,2);ebol('#ff8a3a',10,17,-4,-6,2)}
 const envT=pm.fromScene(es,.03);sc.environment=envT.texture;sc.environmentIntensity=.75;pm.dispose();es.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 const glo=zuinig?null:b.gloed(S,{sterkte:.22,straal:.6,drempel:.92});if(glo)for(const x of [glo.composer.renderTarget1,glo.composer.renderTarget2])x.samples=4;
 const TL=new THREE.TextureLoader(),tex=(n,rx=0,kl=true)=>{const t=TL.load(MED+n+'.webp');if(kl)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,rx)}return t};
 const add=(g,m,x=0,y=0,z=0,p=sc,vang=true,werp=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=werp;o.receiveShadow=vang;p.add(o);return o};
 const vlek=canvasTex(128,128,g=>{const v=g.createRadialGradient(64,64,1,64,64,64);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.22,'rgba(255,255,255,.5)');v.addColorStop(.55,'rgba(255,255,255,.12)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,128,128)});
 const gloei=(x,y,z,m,c,a,p=sc)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:vlek,color:c,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(m);p.add(s);return s};
 const goud=new THREE.MeshStandardMaterial({color:0xf0b64a,metalness:1,roughness:.24}),houtT=tex('hout',.14),hout=new THREE.MeshPhysicalMaterial({map:houtT,roughness:.42,clearcoat:.65,clearcoatRoughness:.22}),TY=-.44,VY=-4.4;

 /* de kamer: geschilderde wand met maanraam, echte vloer ervoor */
 const kamT=tex('kamer');kamT.wrapS=THREE.MirroredRepeatWrapping;const wg=new THREE.PlaneGeometry(144,27);{const u=wg.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*3-1)}
 const wand=add(wg,new THREE.MeshBasicMaterial({map:kamT,transparent:true,alphaMap:(()=>{const t=canvasTex(4,256,(g,w,h)=>{const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#fff');v.addColorStop(.88,'#fff');v.addColorStop(.965,'#000');g.fillStyle=v;g.fillRect(0,0,w,h)});t.colorSpace=THREE.NoColorSpace;return t})(),depthWrite:false}),0,VY+13.5-1.6,-23,sc,false,false);wand.renderOrder=-4;
 const vlT=tex('vloer',7),vloer=add(new THREE.PlaneGeometry(90,60),new THREE.MeshStandardMaterial({map:vlT,color:0xd8a47c,roughness:.5}),0,VY,4,sc,true,false);vloer.rotation.x=-Math.PI/2;vloer.renderOrder=-5;
 const donker=add(new THREE.PlaneGeometry(26,24),new THREE.MeshBasicMaterial({map:vlek,color:0x05020a,transparent:true,opacity:.9,depthWrite:false}),0,VY+.02,.5,sc,false,false);donker.rotation.x=-Math.PI/2;donker.renderOrder=-4.5;
 // maanstralen
 const straalT=canvasTex(64,256,(g,w,h)=>{const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(255,255,255,.9)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}),stralen=[];
 for(const [x,rz,w,a] of [[-2.6,-.34,3.4,.1],[-.3,-.42,2.2,.14],[1.7,-.5,3,.1]]){const m=add(new THREE.PlaneGeometry(w,17),new THREE.MeshBasicMaterial({map:straalT,color:0x9db8ff,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}),x-3,1.8,-13,sc,false,false);m.rotation.z=rz;stralen.push([m,a])}

 /* tafel met gat onder het bord, zodat het marmer de stukken spiegelt */
 const vak=(h)=>{const s=new THREE.Path();s.moveTo(-h,-h);s.lineTo(-h,h);s.lineTo(h,h);s.lineTo(h,-h);s.lineTo(-h,-h);return s},rondV=(h,r)=>{const s=new THREE.Shape();s.moveTo(-h+r,-h);s.lineTo(h-r,-h);s.quadraticCurveTo(h,-h,h,-h+r);s.lineTo(h,h-r);s.quadraticCurveTo(h,h,h-r,h);s.lineTo(-h+r,h);s.quadraticCurveTo(-h,h,-h,h-r);s.lineTo(-h,-h+r);s.quadraticCurveTo(-h,-h,-h+r,-h);return s};
 const blad=(s,d,bev,m,y)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:24});g.rotateX(-Math.PI/2);return add(g,m,0,y,0)};
 const tafelS=rondV(7.9,3.4);tafelS.holes.push(vak(4.1));blad(tafelS,.34,.12,hout,TY-.46-.02);
 add(new THREE.CylinderGeometry(1.1,2.4,VY*-1+TY-.5,28),hout,0,(VY+TY-.5)/2,0,sc,true,false);
 const kg=new THREE.RingGeometry(1,1,4);kg.dispose();const kleedS=new THREE.Shape();kleedS.absarc(0,0,7.35,0,Math.PI*2);kleedS.holes.push(vak(4.1));const kgeo=new THREE.ShapeGeometry(kleedS,72);{const p=kgeo.attributes.position,u=kgeo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/14.75+.5,p.getY(i)/14.75+.5)}kgeo.rotateX(-Math.PI/2);
 const kleed=add(kgeo,new THREE.MeshStandardMaterial({map:tex('kleed'),roughness:.95,color:0xffffff}),0,TY+.012,0,sc,true,false);
 // lijst van palissander met gouden biezen
 const lijst=rondV(4.5,.16);lijst.holes.push(vak(4.02));blad(lijst,.4,.06,hout,TY+.06);
 const bies=(a,c,y)=>{const s=new THREE.Shape();s.moveTo(-c,-c);s.lineTo(c,-c);s.lineTo(c,c);s.lineTo(-c,c);s.lineTo(-c,-c);s.holes.push(vak(a));const g=new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false});g.rotateX(-Math.PI/2);return add(g,goud,0,y,0,sc,true,false)};bies(4,4.055,.055);bies(4.44,4.475,.075);
 for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const s=add(new THREE.CylinderGeometry(.13,.15,.07,24),goud,x*4.28,.1,z*4.28);const k=add(new THREE.SphereGeometry(.075,16,12),b.lak(0x5b2bc4,{roughness:.1}),x*4.28,.14,z*4.28)}
 const put=add(new THREE.PlaneGeometry(8.3,8.3),new THREE.MeshBasicMaterial({color:0x1d120d}),0,-1.75,0,sc,false,false);put.rotation.x=-Math.PI/2;
 const bordM=new THREE.MeshPhysicalMaterial({map:tex('bord'),roughness:.42,clearcoat:.45,clearcoatRoughness:.3,transparent:!zuinig,opacity:zuinig?1:.8,envMapIntensity:.7,specularIntensity:.6}),bord=add(new THREE.PlaneGeometry(8,8),bordM,0,0,0,sc,true,false);bord.rotation.x=-Math.PI/2;bord.renderOrder=1;
 // letters en cijfers, altijd rechtop voor jou
 const lc=document.createElement('canvas');lc.width=lc.height=zuinig?1024:1536;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;lt.anisotropy=8;
 const letters=add(new THREE.PlaneGeometry(9.12,9.12),new THREE.MeshStandardMaterial({map:lt,transparent:true,metalness:.35,roughness:.4,emissive:0xffd88a,emissiveMap:lt,emissiveIntensity:.35,depthWrite:false}),0,.112,0,sc,true,false);letters.rotation.x=-Math.PI/2;letters.renderOrder=2;
 const schrijf=()=>{const g=lc.getContext('2d'),n=lc.width,u=n/9.12;g.clearRect(0,0,n,n);g.fillStyle='#ffdf9a';g.font=`700 ${u*.31}px Fredoka,Nunito,sans-serif`;g.textAlign='center';g.textBaseline='middle';for(let i=0;i<8;i++){const f=me=='w'?FILES[i]:FILES[7-i],r=me=='w'?8-i:i+1;g.fillText(f,n/2+(i-3.5)*u,n/2+4.28*u);for(const s of [-1,1])g.fillText(r,n/2+s*4.26*u,n/2+(i-3.5)*u+u*.02)}lt.needsUpdate=true};schrijf();document.fonts?.load('700 40px Fredoka').then(()=>!weg&&schrijf()).catch(()=>{});

 /* plankjes voor geslagen stukken: [van mij gepakt, door Moni gepakt] */
 const vilt=canvasTex(1024,258,(g,w,h)=>{g.fillStyle='#3f1734';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.fillStyle=i%2?'rgba(255,190,230,.05)':'rgba(20,0,20,.09)';g.fillRect(R(0,w),R(0,h),2,R(2,6))}for(let r=0;r<2;r++)for(let k=0;k<8;k++){const x=w/2+(-2.24+k*.64)*w/5.16,y=h/2+(r?.32:-.32)*h/1.3,v=g.createRadialGradient(x,y+4,8,x,y,46);v.addColorStop(0,'rgba(20,2,18,.62)');v.addColorStop(.8,'rgba(20,2,18,.4)');v.addColorStop(1,'rgba(20,2,18,0)');g.fillStyle=v;g.fillRect(x-50,y-50,100,100);g.beginPath();g.arc(x,y,44,0,7);g.strokeStyle='rgba(255,206,120,.5)';g.lineWidth=3;g.stroke()}});
 const planken=[0,1].map(()=>{const g=new THREE.Group();sc.add(g);const s=rondV(1,.18);const o=new THREE.Shape();const w=2.72,h=.78,r=.2;o.moveTo(-w+r,-h);o.lineTo(w-r,-h);o.quadraticCurveTo(w,-h,w,-h+r);o.lineTo(w,h-r);o.quadraticCurveTo(w,h,w-r,h);o.lineTo(-w+r,h);o.quadraticCurveTo(-w,h,-w,h-r);o.lineTo(-w,-h+r);o.quadraticCurveTo(-w,-h,-w+r,-h);const gg=new THREE.ExtrudeGeometry(o,{depth:.1,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:3});gg.rotateX(-Math.PI/2);add(gg,hout,0,.05,0,g);
  const v=add(new THREE.BoxGeometry(5.16,.04,1.3),new THREE.MeshStandardMaterial({map:vilt,roughness:1}),0,.2,0,g,true,false);const rand=add(new THREE.BoxGeometry(5.28,.03,1.42),goud,0,.195,0,g,true,false);return g});
 const pakPlek=(i,n)=>{const k=n%8,rij=n/8|0,p=V3(-2.24+k*.64,.225,(rij?.32:-.32));return planken[i].localToWorld(p)};
 function plankZet(){planken.forEach((g,i)=>{const s=i?-1:1;if(vorm=='hoog'){g.position.set(0,TY,s*5.62);g.rotation.y=0}else{g.position.set(s*5.62,TY,0);g.rotation.y=-Math.PI/2*s}g.updateMatrixWorld(true)});bak.forEach((l,i)=>l.forEach((m,n)=>{m.position.copy(pakPlek(i,n))}))}

 /* spulletjes op tafel */
 const vlammen=[],kaars=(x,y,z,m=1)=>{const g=new THREE.Group();g.position.set(x,y,z);sc.add(g);const v=new THREE.Mesh(new THREE.SphereGeometry(.075*m,12,14),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.05,.42)}));v.scale.set(1,2.3,1);v.position.y=.16*m;g.add(v);const h=gloei(0,.2*m,0,1.7*m,0xffa340,.55,g);vlammen.push({g,v,h,f:R(0,9)})};
 const lichtA=new THREE.PointLight(0xffa24a,26,13,1.9),lichtB=new THREE.PointLight(0xffa24a,16,11,1.9);lichtA.position.set(-5.9,2.6,-5.6);lichtB.position.set(6.6,2,-5.4);sc.add(lichtA,lichtB);
 const GL=new GLTFLoader(),laad=n=>GL.loadAsync(MED+n+'.glb').then(g=>{if(weg)throw 0;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});return g.scene}),los=new THREE.Group();sc.add(los);
 laad('kandelaar').then(s=>{const kl=s.getObjectByName('brass_candleholder_02'),k1=s.getObjectByName('brass_candleholder_01');const zet=(o,x,z,m,ry)=>{const g=new THREE.Group(),q=new THREE.Group();los.add(g);q.add(o);g.add(q);g.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(o);q.position.set(-(bx.min.x+bx.max.x)/2,-bx.min.y,-(bx.min.z+bx.max.z)/2);g.position.set(x,TY+.01,z);g.scale.setScalar(m);g.rotation.y=ry;g.updateMatrixWorld(true);
   // vlammetje op de hoogste punt van elke kaars
   const top=new Map(),v=V3();o.traverse(e=>{if(!e.isMesh)return;const p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(e.matrixWorld);const k=Math.round(((v.x-x)*Math.cos(ry)-(v.z-z)*Math.sin(ry))/m/.1);const t=top.get(k);if(!t||v.y>t.y)top.set(k,v.clone())}});const hoog=Math.max(...[...top.values()].map(p=>p.y));for(const p of top.values())if(p.y>TY+(hoog-TY)*.72)kaars(p.x,p.y-.1,p.z)};
  if(kl)zet(kl,-5.9,-5.7,10.5,.5);if(k1)zet(k1,7,-4.2,8.4,0)}).catch(()=>{});
 laad('thee').then(s=>{const g=new THREE.Group();const k=s.getObjectByName('tea_set_01_cup_small_01'),sch=s.getObjectByName('tea_set_01_saucer_circular_04');for(const [o,y] of [[sch,0],[k,.012]])if(o){const q=new THREE.Group();q.add(o);const bx=new THREE.Box3().setFromObject(o);q.position.set(-(bx.min.x+bx.max.x)/2,y-bx.min.y,-(bx.min.z+bx.max.z)/2);g.add(q)}const tv=new THREE.Mesh(new THREE.CircleGeometry(.041,28),new THREE.MeshPhysicalMaterial({color:0x8a3d12,roughness:.08,clearcoat:1}));tv.rotation.x=-Math.PI/2;tv.position.set(0,.066,.013);g.add(tv);g.scale.setScalar(10.5);g.position.set(5.5,TY,-6.1);g.rotation.y=.8;los.add(g);thee.set(5.5,TY+.8,-6.1)}).catch(()=>{});
 laad('lantaarn').then(s=>{for(const [x,z,m,r] of [[-13.5,-9,13,.5],[12.8,-11,11,-.4]]){const g=s.clone(true);g.scale.setScalar(m);g.position.set(x,VY,z);g.rotation.y=r;los.add(g);const bx=new THREE.Box3().setFromObject(g),y=VY+(bx.max.y-VY)*.32;kaars(x,y,z,1.9);gloei(x,y+.3,z,7,0xff9a3a,.35)}}).catch(()=>{});
 let stoel=null;laad('stoel').then(s=>{s.traverse(o=>{if(o.isMesh)o.material.color.set(0x2f9385)});stoel=s;s.scale.setScalar(6.9);s.position.set(0,VY+.5,-10.2);los.add(s)}).catch(()=>{});
 // boeken met gouden banden, op stapeltjes
 {const kaft=canvasTex(256,192,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${R(.02,.09)})`;g.fillRect(R(0,w),R(0,h),R(1,5),R(1,3))}g.strokeStyle='#ffcf6a';g.lineWidth=5;g.strokeRect(15,15,w-30,h-30);g.lineWidth=2;g.strokeRect(24,24,w-48,h-48);g.translate(w/2,h/2);g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?20:44;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle='#ffcf6a';g.fill();g.beginPath();g.arc(0,0,11,0,7);g.fillStyle='#fff';g.fill()}),gB=(w,h,d)=>new THREE.BoxGeometry(w,h,d),rug=(w,h)=>{const g=new THREE.CylinderGeometry(h/2,h/2,w,14,1,false,-Math.PI/2,Math.PI);g.rotateZ(Math.PI/2);g.scale(1,1,.55);return g},kl=[0x8c2f39,0x1f5f55,0x3b2a7a,0xb5642a,0x274b7a],pap=new THREE.MeshStandardMaterial({color:0xf1e2c0,roughness:.9});const stapel=(x,z,y,n,m)=>{for(let i=0;i<n;i++){const h=R(.26,.42)*m,w=R(1.5,1.9)*m,d=R(1.1,1.35)*m,g=new THREE.Group(),c=new THREE.MeshPhysicalMaterial({color:kl[(i+Math.round(x*3+90))%5],roughness:.55,clearcoat:.2});add(gB(w-.06,h-.08,d-.05),pap,.02,0,.01,g);add(gB(w,.05*m,d),new THREE.MeshPhysicalMaterial({color:c.color,map:kaft,roughness:.55,clearcoat:.2}),0,h/2,0,g);add(gB(w,.05*m,d),c,0,-h/2,0,g);add(rug(w,h+.05*m),c,0,0,d/2-.01,g);for(const q of [-.36,-.2,.2,.36])add(rug(.05*m,h+.09*m),goud,q*w,0,d/2-.01,g);g.position.set(x+R(-.08,.08),y+h/2+.02,z+R(-.06,.06));g.rotation.y=R(-.25,.25)+.35;los.add(g);y+=h+.055*m}return y};
  stapel(-6.35,5.9,TY,2,.95);stapel(-11.5,-6,VY,4,1.7);stapel(11.4,-7.4,VY,3,1.8);stapel(14.5,-3.5,VY,5,1.7)}
 // stof in het licht en vuurvliegjes
 const nS=zuinig?60:150,stofP=new Float32Array(nS*3),stofV=[];for(let i=0;i<nS;i++){stofP.set([R(-11,11),R(-1,8),R(-13,8)],i*3);stofV.push(R(0,9))}const stofG=new THREE.BufferGeometry();stofG.setAttribute('position',new THREE.BufferAttribute(stofP,3));const stof=new THREE.Points(stofG,new THREE.PointsMaterial({map:vlek,color:0xffd9a0,size:.13,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));stof.frustumCulled=false;sc.add(stof);
 const thee=V3(5.5,.4,-6.1),damp=[];for(let i=0;i<(zuinig?3:5);i++){const s=gloei(0,0,0,.8,0xcfd8ff,.12);damp.push([s,i/5])}
 // denkwolkje: drie bolletjes naast Moni's hoofd
 const wolkT=canvasTex(96,96,g=>{const v=g.createRadialGradient(38,34,4,48,48,46);v.addColorStop(0,'#ffffff');v.addColorStop(.7,'#fff3d6');v.addColorStop(1,'#e8c98e');g.fillStyle=v;g.beginPath();g.arc(48,48,43,0,7);g.fill()}),denkS=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:wolkT,transparent:true,depthTest:false}));s.renderOrder=8;s.visible=false;sc.add(s);return s});
 // glitter
 const nG=zuinig?90:220,glP=new Float32Array(nG*3).fill(-99),glC=new Float32Array(nG*3),gl=[];const glG=new THREE.BufferGeometry();glG.setAttribute('position',new THREE.BufferAttribute(glP,3));glG.setAttribute('color',new THREE.BufferAttribute(glC,3));const glit=new THREE.Points(glG,new THREE.PointsMaterial({map:vlek,size:.34,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));glit.frustumCulled=false;glit.renderOrder=6;sc.add(glit);let glI=0;const gK=new THREE.Color();
 const strooi=(p,kl,n=10,v=1.6,op=1)=>{if(RUST)n=Math.min(n,6);for(let i=0;i<n;i++){const a=R(0,6.28),q=R(.2,1)*v;gl[glI]={p:p.clone().add(V3(R(-.1,.1),R(0,.15),R(-.1,.1))),v:V3(Math.cos(a)*q,R(.3,1)*v*op,Math.sin(a)*q),l:R(.5,1.1),m:1,k:gK.set(kl).clone()};gl[glI].m=gl[glI].l;glI=(glI+1)%nG}};

 /* ---------- stukken ---------- */
 const stukM=(kleur,o)=>{const m=new THREE.MeshPhysicalMaterial({color:kleur,...o});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 ag;varying vec2 vAg;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAg=ag.xy;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAg;').replace('#include <color_fragment>','#include <color_fragment>\nfloat gd=smoothstep(.35,.65,vAg.y),ao=mix(.34,1.,smoothstep(.0,.62,vAg.x));diffuseColor.rgb=mix(diffuseColor.rgb*mix(diffuseColor.rgb*.75+vec3(.02),vec3(1.),ao),vec3(.95,.66,.24)*ao,gd);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,gd);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,gd);')};return m};
 const MAT={w:stukM(0xfff1d8,{roughness:.36,clearcoat:.55,clearcoatRoughness:.2,envMapIntensity:.7}),b:stukM(0x5a23b8,{roughness:.26,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:1.35,sheen:.5,sheenColor:new THREE.Color(0xa67bff),sheenRoughness:.4})};
 const spiM=k=>new THREE.ShaderMaterial({uniforms:{k:{value:new THREE.Color(k)}},vertexShader:'attribute vec4 ag;varying vec3 c;varying vec2 a;uniform vec3 k;varying float h;void main(){c=k*(.45+.55*max(0.,normal.y*.3+.6));a=ag.xy;h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;varying vec2 a;varying float h;void main(){vec3 q=mix(c,vec3(.6,.38,.12),step(.5,a.y))*(.35+.65*a.x);gl_FragColor=vec4(q*exp(-h*.75),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const SPI={w:spiM(0xffe9c4),b:spiM(0x6a35cc)};
 const maak=(type,color)=>{const m=new THREE.Mesh(GEO[type],MAT[color]);m.castShadow=true;m.receiveShadow=true;m.userData={type,color};m.rotation.y=draai(color,type);sc.add(m);if(!zuinig){const s=new THREE.Mesh(GEO[type],SPI[color]);sc.add(s);m.userData.spi=s}return m},wis=m=>{sc.remove(m);if(m.userData.spi)sc.remove(m.userData.spi)};
 const draai=(c,t)=>(c==me?Math.PI:0)+(t=='n'?(c==me?-1.08:1.08):0);
 const stuk={},bak=[[],[]];
 const plek=(sq,y=0)=>{const f=FILES.indexOf(sq[0]),r=+sq[1]-1,s=me=='w'?1:-1;return V3(s*(f-3.5),y,s*(3.5-r))},vakVan=(x,z)=>{const s=me=='w'?1:-1,f=Math.round(s*x+3.5),r=Math.round(3.5-s*z);return f>=0&&f<8&&r>=0&&r<8?FILES[f]+(r+1):null};

 /* markeringen op het bord */
 const mt=(n,t)=>canvasTex(n,n,g=>{g.translate(n/2,n/2);g.scale(n/200,n/200);t(g)}),ring=(g,r,w,k)=>{g.beginPath();g.arc(0,0,r,0,7);g.lineWidth=w;g.strokeStyle=k;g.stroke()};
 const T={dot:mt(160,g=>{const v=g.createRadialGradient(0,0,4,0,0,92);v.addColorStop(0,'rgba(120,255,214,.85)');v.addColorStop(.45,'rgba(38,224,170,.42)');v.addColorStop(1,'rgba(20,200,150,0)');g.fillStyle=v;g.fillRect(-100,-100,200,200);g.beginPath();g.arc(0,0,31,0,7);g.fillStyle='#0c5b49';g.fill();g.beginPath();g.arc(0,0,26,0,7);const q=g.createRadialGradient(-8,-9,2,0,0,27);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#a8ffe4');q.addColorStop(1,'#2fe0ac');g.fillStyle=q;g.fill()}),
  cap:mt(256,g=>{const v=g.createRadialGradient(0,0,50,0,0,100);v.addColorStop(0,'rgba(255,90,50,.12)');v.addColorStop(.7,'rgba(255,90,50,.6)');v.addColorStop(1,'rgba(255,90,50,0)');g.fillStyle=v;g.fillRect(-100,-100,200,200);ring(g,74,20,'#7c1607');ring(g,74,13,'#ff7350');g.fillStyle='#fff1e4';for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2+.785);g.beginPath();g.moveTo(-15,-92);g.lineTo(15,-92);g.lineTo(0,-60);g.fill();g.restore()}}),
  sel:mt(256,g=>{const v=g.createRadialGradient(0,0,10,0,0,98);v.addColorStop(0,'rgba(255,240,190,.9)');v.addColorStop(.6,'rgba(255,205,90,.55)');v.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=v;g.fillRect(-100,-100,200,200);ring(g,72,12,'#7a4a08');ring(g,72,7,'#fff0b8')}),
  hint:mt(256,g=>{const v=g.createRadialGradient(0,0,30,0,0,100);v.addColorStop(0,'rgba(255,214,90,.5)');v.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=v;g.fillRect(-100,-100,200,200);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?36:82;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#7a4a08';g.stroke();g.lineWidth=9;g.strokeStyle='#fff';g.stroke();g.fillStyle='#ffc832';g.fill()}),
  last:mt(256,g=>{const n=99;for(let i=0;i<26;i++){g.strokeStyle=`rgba(255,206,84,${.95*Math.pow(1-i/26,1.6)})`;g.lineWidth=2.4;g.strokeRect(-n+i*1.9,-n+i*1.9,2*(n-i*1.9),2*(n-i*1.9))}g.fillStyle='rgba(255,214,110,.26)';g.fillRect(-n,-n,2*n,2*n)}),
  schaak:mt(256,g=>{const v=g.createRadialGradient(0,0,10,0,0,100);v.addColorStop(0,'rgba(255,40,70,.95)');v.addColorStop(.6,'rgba(255,40,70,.6)');v.addColorStop(1,'rgba(255,40,70,0)');g.fillStyle=v;g.fillRect(-100,-100,200,200);ring(g,80,12,'#fff');ring(g,80,6,'#c4002b')}),
  cur:mt(256,g=>{g.lineJoin='round';g.strokeStyle='#1b0d3a';g.lineWidth=20;g.strokeRect(-88,-88,176,176);g.strokeStyle='#fff';g.lineWidth=11;g.strokeRect(-88,-88,176,176)})};
 const vg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),merk=(t,m=1,y=.006,ro=3)=>{const o=new THREE.Mesh(vg,new THREE.MeshBasicMaterial({map:T[t],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));o.scale.set(m,1,m);o.position.y=y;o.renderOrder=ro;o.visible=false;sc.add(o);return o};
 const mLast=[merk('last'),merk('last')],mSel=merk('sel',1.05,.012,4),mSch=merk('schaak',1.35,.01,3.5),mCur=merk('cur',.98,.02,5),mHint=merk('hint',.86,.018,5),mVan=merk('sel',1.1,.012,4),mZweef=merk('sel',.95,.014,4),stip=Array.from({length:30},()=>merk('dot',.95,.014,4)),slag=Array.from({length:10},()=>merk('cap',1.06,.012,4)),stippen=[];
 const bolG=new THREE.SphereGeometry(.07,12,10),bolM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.1,.35)}),spoor=Array.from({length:7},()=>{const o=new THREE.Mesh(bolG,bolM);o.visible=false;sc.add(o);return o});
 const merkOp=(o,sq,y)=>{const p=plek(sq,y??o.position.y);o.position.copy(p);o.visible=true;return o};
 function merken(){for(const o of [...stip,...slag])o.visible=false;stippen.length=0;mSel.visible=false;mHint.visible=mVan.visible=false;for(const o of spoor)o.visible=false;
  mLast.forEach((o,i)=>{o.visible=false;if(last)merkOp(o,i?last.to:last.from,.006)});
  if(sel){merkOp(mSel,sel);let a=0,c=0;for(const sq of new Set(legal.map(m=>m.to))){const m=legal.find(m=>m.to==sq),o=m.captured?slag[c++%slag.length]:stip[a++%stip.length];merkOp(o,sq);o.userData.t=0;stippen.push(o)}}
  if(hint){merkOp(mHint,hint.to);merkOp(mVan,hint.from)}
  const s=!ended&&ch.inCheck()?ch.turn():null;mSch.visible=false;const kk=s&&Object.keys(stuk).find(k=>stuk[k].userData.type=='k'&&stuk[k].userData.color==s);if(kk)merkOp(mSch,kk,.01)}

 /* ---------- beweging ---------- */
 const tween=(dur,fn,wacht=0)=>new Promise(r=>tw.push({t:-wacht,dur,fn,r})),later=(ms,f)=>{const q=gen;timers.push(setTimeout(()=>{if(!weg&&q==gen)f()},ms))},slaap=ms=>new Promise(r=>later(ms,r));
 const veer=(m,k=1)=>tween(.34,x=>{const q=Math.sin(x*Math.PI*2.4)*Math.exp(-x*3.4)*.2*k;m.scale.set(m.userData.s*(1+q*.6),m.userData.s*(1-q),m.userData.s*(1+q*.6))});
 function tik(p,k=1,o={}){const q=klem(p.x/9,-.6,.6);fx(kies(['tik1','tik2','tik3']),{vol:.62*k,toon:R(.92,1.06)*(o.toon||1),pan:q,galm:.3});if(k>.6)K().fx('b_footstep_wood_02',{vol:.3*k,toon:.7,pan:q})}
 /* optillen, zweven, landen met gewicht */
 async function zet(m,naar,o={}){const van=m.position.clone(),h=o.h??.95,d=o.d??(.36+Math.min(.34,van.distanceTo(naar)*.05)),kant=klem((naar.x-van.x)*.09,-.28,.28),diep=klem((naar.z-van.z)*.09,-.28,.28);if(!o.stil)K().fx('b_air_03',{vol:.16,toon:R(.8,.95)});
  await tween(d,x=>{const e=glad(x),y=x<.3?glad(x/.3):x<.68?1:1-Math.pow((x-.68)/.32,2.2);m.position.set(van.x+(naar.x-van.x)*e,van.y*(1-e)+naar.y*e+h*y,van.z+(naar.z-van.z)*e);const s=Math.sin(klem(x)*Math.PI);m.rotation.z=-kant*s;m.rotation.x=diep*s*(m.userData.color==me?-1:1);if(o.glans&&Math.random()<.7)strooi(m.position.clone().setY(m.position.y+.25),o.glans,1,.35,.2)});
  m.position.copy(naar);m.rotation.x=m.rotation.z=0;if(o.stil)return;tik(naar,o.k??1);veer(m);strooi(naar.clone().setY(.05),'#ffe2a6',5,.9,.35);schud=Math.max(schud,(o.k??1)*.03)}
 async function naarBak(m,snel){const i=m.userData.color==me?1:0,n=bak[i].length;bak[i].push(m);const van=m.position.clone(),naar=pakPlek(i,n),s0=m.userData.s,ry=m.rotation.y,w=R(5,7)*(naar.x<van.x?1:-1);
  await tween(snel?.01:.72,x=>{const e=glad(x),s=s0+(.62-s0)*e;m.position.lerpVectors(van,naar,e);m.position.y+=Math.sin(x*Math.PI)*2.1;m.rotation.set(Math.sin(x*Math.PI)*.8,ry+w*e*0,Math.sin(x*Math.PI)*w*.16);m.scale.setScalar(s)});m.userData.s=.62;m.scale.setScalar(.62);m.position.copy(naar);m.rotation.set(0,ry,0);if(!snel){tik(naar,.45,{toon:1.25});veer(m,.8)}}
 /* bord gelijk maken met de stelling: wat er al staat blijft, de rest komt aanzweven */
 function gelijk(vers){
  const wil=[];for(const row of ch.board())for(const p of row)if(p)wil.push(p);const oudS={...stuk},vrij=[];
  if(vers){for(const k in stuk){wis(stuk[k]);delete stuk[k]}bak.forEach(l=>{l.forEach(wis);l.length=0});let i=0;
   for(const p of wil.sort((a,c)=>plek(c.square).z-plek(a.square).z||plek(a.square).x-plek(c.square).x)){const m=maak(p.type,p.color),n=plek(p.square),w=vers===2?0:i*.026;m.userData.s=1;stuk[p.square]=m;if(vers===2){m.position.copy(n)}else{m.position.copy(n).setY(7);m.visible=false;tween(.42,x=>{m.visible=true;m.position.y=7*(1-x*x)},w).then(()=>{m.position.copy(n);if(i%2||1)tik(n,.34,{toon:R(.95,1.2)});veer(m)})}i++}return}
  for(const k in stuk)delete stuk[k];
  for(const p of wil)if(oudS[p.square]?.userData.type==p.type&&oudS[p.square].userData.color==p.color){stuk[p.square]=oudS[p.square];delete oudS[p.square]}
  for(const k in oudS)vrij.push(oudS[k]);
  for(const p of wil)if(!stuk[p.square]){let i=vrij.findIndex(m=>m.userData.type==p.type&&m.userData.color==p.color),m;if(i>=0)m=vrij.splice(i,1)[0];else{const l=bak[p.color==me?1:0];i=l.findLastIndex(m=>m.userData.type==p.type);m=i>=0?l.splice(i,1)[0]:maak(p.type,p.color)}
    m.userData.s=1;m.scale.setScalar(1);stuk[p.square]=m;zet(m,plek(p.square),{k:.6,h:1.2})}
  vrij.forEach(wis);bak.forEach((l,i)=>l.forEach((m,n)=>m.position.copy(pakPlek(i,n))))}

 /* ---------- spel ---------- */
 const hud=()=>L.hud?.({turn:ch.turn()==me?'jij':'Moni',moves:Math.ceil(ch.history().length/2),terug:ch.history().length>=2&&!ended,ended});
 const mag=()=>klaar&&!busy&&!ended&&shot=='spel'&&ch.turn()==me;
 function kiesVak(sq,stilte){const oudSel=sel;sel=sq;legal=sq?ch.moves({square:sq,verbose:true}):[];if(oudSel&&oudSel!=sq&&stuk[oudSel]&&!sleep){const m=stuk[oudSel];m.position.copy(plek(oudSel));if(!stilte)tik(m.position,.3)}
  if(!sq&&!stilte)hint=null;merken();if(!sq)return;hint&&hint.from!=sq&&(hint=null,merken());const tp=ch.get(sq).type;if(!stilte){K().fx('a_plop_01',{vol:.3,toon:1.25});legal.slice(0,8).forEach((_,i)=>nt('celesta',[72,74,76,79,81,84,86,88][i],{na:.03+i*.035,vol:.14}));if(!legal.length)L.say?.(TIP[tp][0],'kan nu nergens heen.','#8a5cf0');else if(!tipSeen[tp]){tipSeen[tp]=1;L.say?.(TIP[tp][0],TIP[tp][1],'#8a5cf0')}}
  M.kijkD=klem(plek(sq).x*.05,-.25,.25)}
 async function doe(mv,wie,vanSleep){
  busy=true;hint=null;cursor=wie=='moni'?cursor:null;const g=gen;let r=null;try{r=ch.move(mv)}catch{}if(!r){busy=false;kiesVak(null);return}
  sel=null;legal=[];merken();hud();const m=stuk[r.from];delete stuk[r.from];const naar=plek(r.to),slaat=r.flags.includes('e')?r.to[0]+r.from[1]:r.captured?r.to:null;last=r;mLast.forEach((o,i)=>merkOp(o,i?r.to:r.from,.006));mSch.visible=false;
  if(wie=='moni'){M.wijsD=1;M.denkD=0;M.kijkD=klem(m.position.x*.05,-.3,.3);nt('orchestral_harp','G5',{vol:.22});nt('celesta','D6',{na:.08,vol:.16})}
  if(slaat&&stuk[slaat]){const cp=stuk[slaat];delete stuk[slaat];const p=plek(slaat);setTimeout(()=>{if(weg||g!=gen)return;strooi(p.clone().setY(.4),cp.userData.color=='w'?'#ffe9b8':'#b58bff',26,2.6);K().fx('b_air_02',{vol:.2,toon:1.3});naarBak(cp)},vanSleep?0:210);
   if(wie=='moni'){feel('blij',1.8);M.juichD=.7;later(900,()=>M.juichD=0)}else{feel('oeps',1.6);M.nee=1}}
  await zet(m,naar,{h:r.piece=='n'?1.7:.95,d:vanSleep?.16:r.piece=='n'?.62:undefined,k:slaat?1.35:1,glans:wie=='moni'?'#b79bff':null});stuk[r.to]=m;M.wijsD=0;
  if(r.flags.includes('k')||r.flags.includes('q')){const rk=r.from[1],kort=r.flags.includes('k'),t=stuk[(kort?'h':'a')+rk];delete stuk[(kort?'h':'a')+rk];await zet(t,plek((kort?'f':'d')+rk),{h:1.5,d:.5});stuk[(kort?'f':'d')+rk]=t}
  if(r.promotion){K().ontdek();strooi(naar.clone().setY(.6),'#ffd35a',40,3);await tween(.24,x=>{m.scale.setScalar(1-x*.9);m.rotation.y+=.3});const nm=maak(r.promotion,r.color);nm.userData.s=1;nm.position.copy(naar);stuk[r.to]=nm;wis(m);await tween(.5,x=>nm.scale.setScalar(1+Math.sin(x*Math.PI*2.5)*Math.exp(-x*4)*.5-(1-x)**4));nm.scale.setScalar(1)}
  busy=false;hud();merken();
  if(ch.isGameOver())return einde();
  if(ch.inCheck()){K().noot('timpani','E3',{vol:.5});nt('french_horn','E4',{vol:.35,duur:.5});if(ch.turn()==me){L.say?.('Schaak!','Je koning wordt aangevallen. Zet hem snel veilig.','#e0243c');feel('knipoog',1.6)}else{feel('verbaasd',1.8);M.nee=.7}}
  if(ch.turn()!=me)moni()}
 async function moni(){busy=true;const g=gen;M.denkD=1;M.kijkD=0;feel('denken',30);const t0=performance.now(),lv=LV[lvl];let u=null;const ms=ch.moves({verbose:true});
  if(lv.rnd&&Math.random()<lv.rnd){const m=kies(ms);u=m.from+m.to+(m.promotion||'')}else if(eng.ready())u=await eng.best(ch.fen(),lv);
  if(weg||g!=gen)return;if(!u)u=simpel(ch);await slaap(Math.max(0,R(1000,1500)-(performance.now()-t0)));if(weg||g!=gen||ended)return;feel('neutraal',.1);M.denkD=0;
  await doe({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'},'moni')}
 function einde(){ended=true;spelBezig=false;hud();const mat=ch.isCheckmate(),res=mat?(ch.turn()==me?'verloren':'gewonnen'):'remise';
  if(mat){const k=Object.values(stuk).find(m=>m.userData.type=='k'&&m.userData.color==ch.turn());mSch.visible=true;merkOp(mSch,Object.keys(stuk).find(s=>stuk[s]==k),.01);later(500,()=>{const z=k.position.x>2?1:-1;tween(.75,x=>{const q=x<.62?Math.pow(x/.62,2.4):1-Math.abs(Math.sin((x-.62)/.38*Math.PI))*.13;k.rotation.z=z*q*1.42;k.position.y=Math.sin(Math.min(1,q)*1.4)*.13});later(470,()=>{tik(k.position,1.3,{toon:.8});K().fx('b_footstep_wood_02',{vol:.5,toon:.6})})})}
  later(mat?1250:400,()=>{if(res=='gewonnen'){K().win();feel('juichen',4);M.juichD=.85;M.hop=1;conf=b.confetti(S,{n:zuinig?90:170,plek:V3(0,6,-1),breed:14});for(const [q,m] of Object.entries(stuk))if(m.userData.color==me)later(R(0,700),()=>tween(.5,x=>m.position.y=Math.sin(x*Math.PI)*.7).then(()=>{m.position.y=0;tik(m.position,.4)}))}
   else if(res=='verloren'){K().ontdek();feel('blij',4);M.juichD=1;later(1500,()=>M.juichD=.35)}else{K().ster(1);feel('verbaasd',2.5)}shot='eind';fit(true)});
  const why=ch.isStalemate()?'pat':ch.isThreefoldRepetition()?'drie keer dezelfde stelling':ch.isInsufficientMaterial()?'te weinig stukken om mat te zetten':ch.isDraw()?'de 50-zettenregel':'';
  later(mat?3300:1900,()=>L.done?.({res,why,moves:Math.ceil(ch.history().length/2)}))}

 /* ---------- camera ---------- */
 const cam={p:V3(3,3.4,13),l:V3(0,1,-4),x:0,y:0,f:30},van={p:V3(),l:V3(),x:0,y:0,f:30},naar={p:V3(),l:V3(),x:0,y:0,f:30};let camT=1,camD=1.7;
 const proj=new THREE.PerspectiveCamera();
 /* zoek de afstand waarop alle punten in het vak (pixels) passen; schuif daarna het beeld naar het midden van dat vak */
 function pas(doel,o,{l,hoek,zij=0,fov,pt,vak:[x0,y0,x1,y1]},w,h){proj.fov=fov;proj.aspect=w/h;proj.near=1;proj.far=200;proj.updateProjectionMatrix();const mt=d=>{o.p.set(l.x+Math.sin(zij)*Math.cos(hoek)*d,l.y+Math.sin(hoek)*d,l.z+Math.cos(zij)*Math.cos(hoek)*d);proj.position.copy(o.p);proj.lookAt(l);proj.updateMatrixWorld(true);const q=[9,9,-9,-9];for(const p of pt){const v=p.clone().project(proj);q[0]=Math.min(q[0],v.x);q[1]=Math.min(q[1],v.y);q[2]=Math.max(q[2],v.x);q[3]=Math.max(q[3],v.y)}return q};
  let a=8,c=90,q;for(let i=0;i<22;i++){const d=(a+c)/2;q=mt(d);((q[2]-q[0])*w/2>x1-x0||(q[3]-q[1])*h/2>y1-y0)?a=d:c=d}q=mt(c);o.l.copy(l);o.f=fov;const px=((q[0]+q[2])/2+1)*w/2,py=(1-(q[1]+q[3])/2)*h/2;o.x=(px-(x0+x1)/2)/w;o.y=(py-(y0+y1)/2)/h}
 const moniP=V3(0,VY+1.75,-8.7);const mN={x:0,s:3.25,y:moniP.y,z:moniP.z,px:0,ry:0},mD={...mN};
 /* in het spel legt Moni zijn kin bijna op tafel: oren net onder de balk, kin net boven de rand van het bord */
 function waarMoni(w,h){Object.assign(mD,{x:shot=='eind'?-.1:-.06,s:3.25,y:moniP.y,z:moniP.z,px:0,ry:0});if(shot=='spel'){proj.fov=naar.f;proj.aspect=w/h;proj.position.copy(naar.p);proj.lookAt(naar.l);proj.updateProjectionMatrix();proj.updateMatrixWorld(true);
   // liggende telefoon: boven het bord is geen plek, dan zit Moni links naast het bord
   if(h<430){const x=-.86,s=3.8,p=V3(2*(80/w+naar.x)-1,1-2*(142/h+naar.y),.5).unproject(proj).sub(proj.position).normalize().multiplyScalar(proj.position.length()*.9).add(proj.position);Object.assign(mD,{x,s,px:p.x,y:p.y-1.74*s*Math.cos(x),z:p.z-1.74*s*Math.sin(x),ry:.45});if(!fit.eerder)Object.assign(mN,mD);return}
   const yp=v=>((1-v.project(proj).y)/2-naar.y)*h,rand=yp(V3(0,.1,vorm=='hoog'?-6.5:-4.6)),ppu=yp(V3(0,0,-6))-yp(V3(0,1,-6)),x=vorm=='hoog'?-.66:-.56,boven=vorm=='hoog'?Math.max(14,rand-190):9,s=klem((rand-boven)/(ppu/Math.cos(naar.f*Math.PI/360)*1.32)*1.0,1.9,3.25);
   const by=TY+.35-.92*s*Math.cos(x);let a=-10,c=-3;for(let i=0;i<20;i++){const z=(a+c)/2;yp(V3(0,by+1.74*s*Math.cos(x),z+1.74*s*Math.sin(x)))<boven?a=z:c=z}Object.assign(mD,{x,s,y:by,z:a})}
  if(!fit.eerder)Object.assign(mN,mD)}
 function fit(rustig){if(!S||!S.r)return;const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;const a=w/h,nv=a<.9?'hoog':'breed',laag=h<430,um=w<=700&&!laag;if(nv!=vorm||!fit.eerder){vorm=nv;plankZet()}
  const e=4.62,pt=[];for(const x of [-e,e])for(const z of [-e,e])pt.push(V3(x,0,z));pt.push(V3(-3.5,1.2,-3.5),V3(3.5,1.2,-3.5));if(vorm=='hoog')pt.push(V3(-2.5,0,6.4),V3(2.5,0,6.4));else pt.push(V3(-6.4,0,2.8),V3(6.4,0,2.8),V3(-6.4,0,-2.8),V3(6.4,0,-2.8));
  if(shot=='spel')pas(shot,naar,vorm=='hoog'?{l:V3(0,0,-.4),hoek:1.02,fov:30,pt,vak:[2,Math.max(150,h*.275),w-2,h-72]}:laag?{l:V3(0,0,-.4),hoek:1.0,fov:26,pt,vak:[150,40,w-128,h-5]}:{l:V3(0,0,-.4),hoek:.9,fov:28,pt,vak:[w>1200?150:20,h*.262,w-(w>1200?150:20),h-14]},w,h);
  else{const eind=shot=='eind',B=[V3(-4.6,0,4.6),V3(4.6,0,4.6),V3(-3.4,4.6,-8.4),V3(3.4,4.6,-8.4)];
   pas(shot,naar,eind?{l:V3(0,1,-3),hoek:.27,zij:-.12,fov:32,pt:B,vak:vorm=='hoog'?[-w*.12,h*.1,w*1.12,h*.62]:laag?[w*.3,4,w*.7,h*.6]:[w*.2,h*.02,w*.8,h*.64]}:{l:V3(0,1,-3),hoek:.3,zij:um?.06:.13,fov:vorm=='hoog'?36:32,pt:B,vak:um?[-w*.1,20,w*1.1,h-(L.luik?.()||380)-10]:[laag?410:Math.min(w*.44,520),laag?16:h*.1,w-(laag?10:w*.03),h*(laag?.97:.92)]},w,h)}
  if(!fit.eerder||!rustig&&camT>=1){for(const k of ['p','l'])cam[k].copy(naar[k]);cam.x=naar.x;cam.y=naar.y;cam.f=naar.f;camT=1}else if(rustig){van.p.copy(cam.p);van.l.copy(cam.l);van.x=cam.x;van.y=cam.y;van.f=cam.f;camT=0}waarMoni(w,h);fit.eerder=true;S.moni(moniP,0,3.25);if(S.moniObj())S.moniObj().position.copy(moniP)}
 function beweegCam(dt,t){if(camT<1){camT=Math.min(1,camT+dt/(RUST?.01:camD));const e=glad(camT);cam.p.lerpVectors(van.p,naar.p,e);cam.l.lerpVectors(van.l,naar.l,e);cam.x=van.x+(naar.x-van.x)*e;cam.y=van.y+(naar.y-van.y)*e;cam.f=van.f+(naar.f-van.f)*e}
  const z=RUST?0:shot=='spel'?.09:.32;cm.position.copy(cam.p);cm.position.x+=(Math.sin(t*.23)+muisX*2.2)*z;cm.position.y+=(Math.sin(t*.31)*.6-muisY*1.1)*z+(schud?R(-1,1)*schud:0);cm.fov=cam.f;cm.lookAt(cam.l);const w=wrap.clientWidth,h=wrap.clientHeight;if(w&&h)cm.setViewOffset(w,h,cam.x*w,cam.y*h,w,h);schud=Math.max(0,schud-dt*.25)}

 /* ---------- Moni aan de overkant ---------- */
 const FI={L:[],R:[]},H0={L:new THREE.Matrix4(),R:new THREE.Matrix4()},Dm=new THREE.Matrix4(),Mt=new THREE.Matrix4(),Pi=new THREE.Matrix4(),vs=V3();let fiK=false;
 function pose(dt,t,mo){const {B,rot,LAT,FWD}=bot,k=x=>1-Math.exp(-x*dt);if(!fiK){fiK=true;const re=/^DEF-(f_|thumb|palm)/;mo.traverse(o=>{if(o.isBone&&re.test(o.name)&&!re.test(o.parent?.name||'')){const s=/L$/.test(o.name)?'L':/R$/.test(o.name)?'R':null;if(s)FI[s].push(o)}})}
  for(const q of ['denk','wijs','juich','kijk','leun'])M[q]+=(M[q+'D']-M[q])*k(q=='wijs'?9:6);M.nee=Math.max(0,M.nee-dt*1.1);M.hop=Math.max(0,M.hop-dt*.45);
  const ad=RUST?0:Math.sin(t*1.9)*.018,hop=M.hop?Math.abs(Math.sin(M.hop*14))*.5*M.hop:0;mo.scale.setScalar(3.25);mo.position.set(moniP.x,moniP.y+ad*1.2+hop,moniP.z+M.denk*.25);for(const q in mN)mN[q]+=(mD[q]-mN[q])*(RUST?1:k(2.8));mo.scale.setScalar(mN.s);mo.position.y+=mN.y-moniP.y;mo.position.z+=mN.z-moniP.z;mo.position.x+=mN.px;const kijkOp=mN.x;mo.rotation.set(kijkOp+M.denk*.06+ad,mN.ry+M.kijk+Math.sin(t*.7)*.05+Math.sin(M.nee*17)*.28*M.nee,Math.sin(t*.9)*.02+M.denk*.05);mo.updateMatrixWorld(true);
  for(const s of ['L','R']){const h=B['hd'+s];if(h){h.updateWorldMatrix(true,false);H0[s].copy(h.matrixWorld)}}
  rot(B.thL,LAT,-1.45);rot(B.thR,LAT,-1.45);rot(B.shL,LAT,1.5);rot(B.shR,LAT,1.5);
  const sL=B.arL?.side||1,sR=B.arR?.side||-1,ju=M.juich,rL=1-ju,de=M.denk*(1-ju),wi=M.wijs*(1-ju),rR=(1-ju)*(1-de)*(1-wi);
  rot(B.arL,LAT,-.62*rL);rot(B.arR,LAT,-.62*rR-1.0*de-1.25*wi);rot(B.arR,FWD,-.18*de*sR+.12*wi*sR);
  if(ju>.01){const z=Math.sin(t*10)*.16*ju;rot(B.arL,FWD,(1.35*ju+z)*sL);rot(B.arR,FWD,(1.35*ju-z)*sR)}
  rot(B.faL,LAT,-.75*rL);rot(B.faR,LAT,-.75*rR-1.75*de-(.12+Math.sin(t*9)*.1)*wi);
  for(const s of ['L','R']){const h=B['hd'+s];if(!h||!FI[s].length)continue;h.updateWorldMatrix(true,false);Dm.copy(H0[s]).invert().premultiply(h.matrixWorld);for(const f of FI[s]){f.updateWorldMatrix(true,false);Mt.multiplyMatrices(Dm,f.matrixWorld);Pi.copy(f.parent.matrixWorld).invert();Mt.premultiply(Pi);Mt.decompose(f.position,f.quaternion,vs)}}}

 /* ---------- elke tel ---------- */
 let knap=R(1,4);
 function frame(dt,t){frames++;
  for(let i=0;i<tw.length;i++){const a=tw[i];a.t+=dt;if(a.t<0)continue;const x=Math.min(1,a.t/a.dur);a.fn(x);if(x>=1){tw.splice(i--,1);a.r()}}
  beweegCam(dt,t);
  if(sel&&stuk[sel]&&!busy&&!sleep){const m=stuk[sel],y=.3+(RUST?0:Math.sin(t*4.5)*.05);m.position.y+=(y-m.position.y)*(1-Math.exp(-14*dt));m.rotation.z=RUST?0:Math.sin(t*3)*.035}
  if(sleep&&stuk[sleep.sq]){const m=stuk[sleep.sq],k=1-Math.exp(-22*dt);m.position.x+=(sleep.x-m.position.x)*k;m.position.z+=(sleep.z-m.position.z)*k;m.position.y+=(.75-m.position.y)*k;m.rotation.z=klem((m.position.x-sleep.x)*.4,-.35,.35)}
  const alle=[...Object.values(stuk),...bak[0],...bak[1]];
  const kleed_=p=>0;for(const m of alle){const s=m.userData.spi;if(!s)continue;const op=Math.abs(m.position.x)<4.2&&Math.abs(m.position.z)<4.2&&m.visible;s.visible=op;if(op){s.position.set(m.position.x,-m.position.y-.001,m.position.z);s.rotation.set(-m.rotation.x,m.rotation.y,-m.rotation.z);s.scale.set(m.scale.x,-m.scale.y,m.scale.z)}}
  // gloeien van een koning die schaak staat zit in de rode kring; merken ademen
  const p=RUST?1:1+Math.sin(t*4.6)*.07;for(const o of stippen){o.userData.t=Math.min(1,o.userData.t+dt*5);const e=o.userData.t,s=(slag.includes(o)?1.06:.95)*(e<1?1.25*e-.25*e*e*e*e:p);o.scale.set(s,1,s);if(slag.includes(o))o.rotation.y=t*.6}
  mSel.scale.set(1.05*p,1,1.05*p);mSch.scale.set(1.35*p,1,1.35*p);mSch.material.opacity=.75+Math.sin(t*7)*.25;{const q=(hint&&stuk[hint.to]?1.3:.86)*p;mHint.scale.set(q,1,q)};mHint.rotation.y=Math.sin(t*2)*.25;mCur.visible=!!cursor&&shot=='spel'&&!ended;if(cursor)mCur.position.copy(plek(cursor,.02));
  spoor.forEach((o,i)=>{o.visible=!!hint&&mag();if(hint){const a=plek(hint.from),c=plek(hint.to),x=(t*.55+i/spoor.length)%1;o.position.lerpVectors(a,c,x);o.position.y=.5+Math.sin(x*Math.PI)*1.15;o.scale.setScalar(.5+Math.sin(x*Math.PI)*.9)}});
  for(const v of vlammen){const f=Math.sin(t*11+v.f)*.5+Math.sin(t*17.3+v.f*2)*.5;v.v.scale.set(1-f*.08,2.3+f*.28,1);v.v.position.x=Math.sin(t*3+v.f)*.012;v.h.material.opacity=.5+f*.07}
  lichtA.intensity=26+Math.sin(t*9)*1.6+Math.sin(t*14.3)*1.4;lichtB.intensity=16+Math.sin(t*8+2)*1.2;
  stralen.forEach(([m,a],i)=>m.material.opacity=a*(.8+Math.sin(t*.5+i*2)*.25));
  if(!RUST){const q=stofG.attributes.position;for(let i=0;i<nS;i++){q.array[i*3]+=Math.sin(t*.3+stofV[i])*dt*.16;q.array[i*3+1]+=(Math.cos(t*.4+stofV[i]*2)*.1+.05)*dt;if(q.array[i*3+1]>8)q.array[i*3+1]=-1}q.needsUpdate=true}
  damp.forEach(([s,o])=>{const x=(t*.16+o)%1;s.position.set(thee.x+Math.sin(x*5+o*9)*.16,thee.y+x*1.9,thee.z);s.scale.setScalar(.45+x*1.1);s.material.opacity=.13*Math.sin(x*Math.PI)});
  for(let i=0;i<nG;i++){const g=gl[i];if(!g)continue;g.l-=dt;if(g.l<=0){glP[i*3+1]=-99;gl[i]=null;continue}g.v.y-=1.6*dt;g.p.addScaledVector(g.v,dt);glP.set([g.p.x,g.p.y,g.p.z],i*3);const f=glad(g.l/g.m);glC.set([g.k.r*f,g.k.g*f,g.k.b*f],i*3)}glG.attributes.position.needsUpdate=glG.attributes.color.needsUpdate=true;
  denkS.forEach((s,i)=>{const a=klem(M.denk*3-i*.8);s.visible=a>.02&&shot=='spel';if(S.moniObj()){s.position.set((-.5-i*.17)*(mN.ry>.2?-1:1),1.4+i*.1,.35);S.moniObj().localToWorld(s.position)}s.scale.setScalar(a*mN.s/3.25*(.28+i*.13)*(RUST?1:1+Math.sin(t*5-i*.9)*.16))});
  if(conf&&!conf(dt))conf=null;
  if((knap-=dt)<0){knap=R(.4,3.4);if(!document.hidden)fx(kies(['knap1','knap2']),{vol:R(.03,.09),toon:R(.7,1.2),pan:.55,galm:.35})}
  if(M.denk>.5&&(M.tik-=dt)<0){M.tik=R(.7,1.3);M.kijkD=R(-.12,.12)}}

 /* ---------- kiezen: het dichtstbijzijnde stuk of lichtpunt telt, zodat kleine vingers ook goed mikken ---------- */
 const vlak=new THREE.Plane(V3(0,1,0),0),rc=new THREE.Raycaster(),mu=new THREE.Vector2(),op=(e,y=0)=>{const q=S.el.getBoundingClientRect();mu.set((e.clientX-q.left)/q.width*2-1,-(e.clientY-q.top)/q.height*2+1);rc.setFromCamera(mu,cm);vlak.constant=-y;return rc.ray.intersectPlane(vlak,V3())};
 const px=v=>{const q=S.el.getBoundingClientRect(),p=v.clone().project(cm);return[q.left+(p.x+1)/2*q.width,q.top+(1-p.y)/2*q.height]};
 function dichtbij(e){const c=[];for(const [sq,m] of Object.entries(stuk))if(m.userData.color==me)c.push([sq,plek(sq,GEO[m.userData.type].boundingBox.max.y*.42),'stuk']);if(sel)for(const m of legal){const s=stuk[m.to];c.push([m.to,plek(m.to,s?.35:0),'doel'])}
  let best=null,bd=1e9;for(const [sq,p,k] of c){const [x,y]=px(p),d=Math.hypot(x-e.clientX,(y-e.clientY)*(k=='stuk'?.8:1));if(d<bd){bd=d;best={sq,k}}}const a=px(V3(-.5,0,0)),q=px(V3(.5,0,0));return best&&bd<Math.max(26,Math.hypot(a[0]-q[0],a[1]-q[1])*.72)?best:null}
 async function naarVak(sq,vanSleep){const mv=legal.filter(m=>m.to==sq),vanaf=sel;if(!mv.length)return false;let promotion;if(mv[0].promotion){busy=true;const g=gen;promotion=await L.promo(me);if(weg||g!=gen)return true;busy=false}await doe({from:vanaf,to:sq,promotion},'jij',vanSleep);return true}
 function neer(e){if(e.button>0||!mag()||tw.length>8)return;cursor=null;const d=dichtbij(e);S.el.setPointerCapture?.(e.pointerId);if(!d){if(sel)kiesVak(null);return}if(d.k=='doel'){naarVak(d.sq);return}
  mij={sq:d.sq,x:e.clientX,y:e.clientY,was:sel==d.sq,id:e.pointerId};if(!mij.was)kiesVak(d.sq)}
 function beweeg(e){const q=S.el.getBoundingClientRect();if(e.pointerType!='touch'){muisX=(e.clientX-q.left)/q.width-.5;muisY=(e.clientY-q.top)/q.height-.5}
  if(mij&&!sleep&&mag()&&Math.hypot(e.clientX-mij.x,e.clientY-mij.y)>9&&sel==mij.sq&&legal.length)sleep={sq:mij.sq,x:0,z:0};
  if(sleep){const p=op(e,.75);if(p){sleep.x=klem(p.x,-6,6);sleep.z=klem(p.z-(e.pointerType=='touch'?.55:0),-6,6)}const v=vakVan(sleep.x,sleep.z);const ok=v&&legal.some(m=>m.to==v);mZweef.visible=false;if(ok)merkOp(mZweef,v,.02);sleep.v=ok?v:null}
  else if(e.pointerType!='touch')S.el.style.cursor=mag()&&dichtbij(e)?'pointer':'default'}
 function op_(e){const s=sleep,m=mij;sleep=null;mij=0;mZweef.visible=false;if(!m)return;if(s){if(s.v&&e.type=='pointerup'){naarVak(s.v,true)}else if(stuk[s.sq]){const q=stuk[s.sq];zet(q,plek(s.sq),{h:.1,d:.2,k:.5});kiesVak(null,true)}}else if(m.was&&mag())kiesVak(null)}
 function kd(e){if(!mag()||e.target.closest?.('button,.sledov'))return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();if(!cursor){cursor=sel||(me=='w'?'e2':'d7');return}const p=plek(cursor),n=vakVan(p.x+d[0],p.z+d[1]);if(n){cursor=n;K().tik()}}
  else if((e.key=='Enter'||e.key==' ')&&cursor){e.preventDefault();const p=ch.get(cursor);if(sel&&legal.some(m=>m.to==cursor))naarVak(cursor);else if(p?.color==me)kiesVak(sel==cursor?null:cursor);else kiesVak(null)}}
 S.el.addEventListener('pointerdown',neer);S.el.addEventListener('pointermove',beweeg);S.el.addEventListener('pointerup',op_);S.el.addEventListener('pointercancel',op_);document.addEventListener('keydown',kd);

 function schoon(){gen++;timers.forEach(clearTimeout);timers=[];tw=[];sel=null;legal=[];hint=null;sleep=null;mij=0;conf=null;busy=false;M.denkD=M.wijsD=M.juichD=M.kijkD=0}
 stukken().then(d=>{if(weg)return;GEO={};for(const t in d)GEO[t]=maakGeo(d[t],t);klaar=true;if(!spelBezig){gelijk(2);merken()}else begin();L.klaar?.()}).catch(e=>{console.warn(e);L.onFail?.(e)});
 function begin(){schrijf();gelijk(1);merken();hud();busy=true;const g=gen;later(1500,()=>{busy=false;if(ch.turn()!=me)moni()})}
 fit();for(const n of ['tik1','tik2','tik3','knap1','knap2'])K().halen(MED+n+'.wav');K().laad('celesta','orchestral_harp');
 return{S,LV,
  start(k,l){schoon();me=k;lvl=l;ch=new Chess();ended=false;last=null;tipSeen={};cursor=null;spelBezig=true;shot='spel';fit(true);feel('blij',1.6);if(klaar)begin()},
  menu(){shot='menu';M.juichD=0;if(ended&&GEO){schoon();ch=new Chess();ended=false;last=null;gelijk(1);hud()}if(sel&&stuk[sel])stuk[sel].position.copy(plek(sel));sel=null;legal=[];if(GEO)merken();fit(true)},verder(){if(!spelBezig)return;shot='spel';fit(true)},bezig:()=>spelBezig,fit,
  undo(){if(!mag()||tw.length>6||ch.history().length<2)return false;ch.undo();if(ch.turn()!=me)ch.undo();last=null;sel=null;legal=[];hint=null;K().veeg();gelijk();merken();hud();busy=true;later(700,()=>{busy=false});return true},
  async hint(){if(!mag())return;const g=gen,f=ch.fen();L.say?.('Moni denkt mee…','Even kijken wat een goede zet is.','#c8860a');const u=(eng.ready()?await eng.best(f,{skill:20,go:'movetime 600'}):null)||(g==gen&&f==ch.fen()?simpel(ch):null);if(weg||g!=gen||f!=ch.fen()||!u||!mag())return;
   hint={from:u.slice(0,2),to:u.slice(2,4)};kiesVak(hint.from,true);K().ontdek();const p=ch.get(hint.from);L.say?.('Tip',`Probeer ${TIP[p.type][0].toLowerCase()} van ${hint.from} naar ${hint.to}.`,'#c8860a')},
  t:{kan:()=>ch.moves({verbose:true}).map(m=>({from:m.from,to:m.to})),get st(){return{busy,ended,sel,shot,klaar,turn:ch.turn(),me,fen:ch.fen(),legal:legal.map(m=>m.to),eng:eng.ready(),tw:tw.length,frames,bak:bak.map(l=>l.length)}},px:(sq)=>{const m=stuk[sq];return px(plek(sq,m&&m.userData.color==me?GEO[m.userData.type].boundingBox.max.y*.42:m?.35:0))},grond:sq=>px(plek(sq)),laad(f){schoon();ch=new Chess(f);ended=false;last=null;gelijk(2);merken();hud()},cam,naar,M,S,GEO:()=>GEO,MAT,sc,doe,geenMachine(){eng.quit()},moniP,fit,info:()=>echt.info.render,
   icoon(t,k,n=220){const c=new THREE.PerspectiveCamera(20,1,.1,50),s=new THREE.Scene();s.environment=sc.environment;s.environmentIntensity=1.1;const h=new THREE.HemisphereLight(0xfff4e0,0x8a70c0,1.7),d=new THREE.DirectionalLight(0xffe6c0,3);d.position.set(-3,5,4);const e=new THREE.DirectionalLight(0xa9c0ff,2);e.position.set(4,3,-3);s.add(h,d,e);const m=new THREE.Mesh(GEO[t],MAT[k]);m.rotation.y=t=='n'?-1.15:.3;s.add(m);const y=GEO[t].boundingBox.max.y;c.position.set(0,y*.5+1.5,5.2*1);c.lookAt(0,y*.5,0);c.zoom=Math.min(1.55,1.62/y*1);c.updateProjectionMatrix();const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.1;r.setSize(n,n);const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(es2(),.03).texture;r.render(s,c);const u=r.domElement.toDataURL();r.dispose();return u}},
  dispose(){weg=true;gen++;timers.forEach(clearTimeout);eng.quit();document.removeEventListener('keydown',kd);glo?.weg();echt.toneMapping=oud[0];echt.toneMappingExposure=oud[1];cm.clearViewOffset();sc.environment=null;envT.dispose();S.dispose();if(GEO)for(const g of Object.values(GEO))g.dispose();for(const m of [...Object.values(MAT),...Object.values(SPI)])m.dispose();for(const t of Object.values(T))t.dispose();for(const t of [vlek,straalT,lt,wolkT])t.dispose()}};
 function es2(){const s=new THREE.Scene(),k=new THREE.Mesh(new THREE.BoxGeometry(40,24,40),new THREE.MeshBasicMaterial({color:0x8a7060,side:THREE.BackSide}));s.add(k);for(const [c,q,x,y,z,r] of [['#fff0d0',14,-12,9,8,3],['#9ab8ff',8,14,6,-6,4],['#ffd0a0',7,8,12,12,3]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(q)}));m.position.set(x,y,z);s.add(m)}return s}
}

/* ---------- het scherm ---------- */
G.schaak=el=>{
 const ui=shell3d(el,`<span>Aan zet: <b id="tn">jij</b></span><span>Zet <b id="mvn">0</b></span>`);ui.wrap.classList.add('sc');
 ui.wrap.insertAdjacentHTML('beforeend',`<div class="sc-kn" id="kn" hidden><button id="hint" type="button"><i>${ico('tip')}</i>Tip</button><button id="und" type="button"><i>${ico('terug')}</i>Zet terug</button><button id="nw" type="button"><i>${ico('nieuw')}</i>Nieuw</button></div>`);
 let P=null,me='w',lvl=1,dicht=false;const $$=ui.$$,kn=$$('#kn');
 const hud=({turn,moves,terug,ended})=>{if(!el.isConnected)return;$$('#tn').textContent=turn;$$('#mvn').textContent=moves;$$('#und').disabled=!terug;$$('#hint').disabled=turn!='jij';if(ended)kn.hidden=true};
 const promo=k=>new Promise(res=>{kn.hidden=true;ui.$$('#gb').classList.remove('in');ui.ov.hidden=false;ui.ov.className='sledov';ui.ov.innerHTML=`<div class="sc-pr"><h3>Je pion is aan de overkant! Waar wil je hem in veranderen?</h3>${[['q','Dame','Het sterkste stuk'],['r','Toren','Recht vooruit'],['b','Loper','Schuin'],['n','Paard','Springt in een L']].map(([s,n,d])=>`<button data-p="${s}">${st(s,k)}<b>${n}</b><small>${d}</small></button>`).join('')}</div>`;
  ui.ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ui.ov.hidden=true;kn.hidden=false;res(b.dataset.p)});ui.ov.querySelector('[data-p]').focus();K().ontdek()});
 const done=({res,why,moves})=>{kn.hidden=true;ui.$$('#gb').classList.remove('in');
  const T={gewonnen:['Schaakmat! Jij wint!',3,'Moni zegt: "Wauw, wat een slimme zetten! Ik zag het niet aankomen."'],
   verloren:['Moni zet schaakmat',1,'Moni zegt: "Goed gespeeld! Van elk potje leer je iets." Probeer het nog eens, of kies een makkelijker niveau.'],
   remise:['Remise!',2,`Niemand wint${why?` (${why})`:''}. Dat telt als een gelijkspel.`]}[res];
  ui.ov.className='sledov eind';roundEnd(ui.ov,{title:T[0],stars:T[1],body:`${T[2]}<br>Jullie speelden ${moves} ${moves==1?'zet':'zetten'}.`,nextLabel:'Nog een potje',next:()=>menu()});const uit=document.createElement('div');uit.className='sc-uit';uit.append(...ui.ov.childNodes);ui.ov.append(uit);uit.querySelector('.cta').focus({preventScroll:true});for(let i=0;i<T[1];i++)setTimeout(()=>!dicht&&K().ster(i),200+i*230)};
 try{P=podium(ui.wrap,{hud,done,promo,say:ui.say,onFail:ui.fail,luik:()=>ui.ov.querySelector('.sc-luik')?.offsetHeight})}catch(e){console.error(e)}
 if(!P){ui.fail();return}
 G.schaak._t=P.t;
 function menu(){kn.hidden=true;ui.$$('#gb').classList.remove('in');ui.ov.hidden=false;ui.ov.className='sledov';
  ui.ov.innerHTML=`<div class="sc-luik"><h3>Schaken met Moni</h3><p class="sc-zin">Zet de koning van Moni schaakmat. Tik een stuk aan om te zien waar het heen mag.</p>
  <div class="sc-kl"><button data-c="w">${st('k','w')}<span><b>Wit</b><small>Jij begint</small></span></button><button data-c="b">${st('k','b')}<span><b>Paars</b><small>Moni begint</small></span></button></div>
  <div class="sc-lv">${LV.map((n,i)=>`<button data-l="${i}" aria-label="${n.n}: ${n.d}"><i>${st(n.s,'b')}</i>${n.n}</button>`).join('')}</div><p class="sc-uitleg" aria-live="polite"></p>
  <button class="sc-go">Speel!</button>${P.bezig()?'<button class="sc-terug">Verder met dit potje</button>':''}<p class="sc-bron">Moni speelt met de schaakcomputer Stockfish.</p></div>`;
  const q=s=>ui.ov.querySelectorAll(s),toon=()=>{q('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==me));q('[data-l]').forEach((b,i)=>b.setAttribute('aria-pressed',i==lvl));q('.sc-uitleg')[0].textContent=LV[lvl].d};toon();
  q('[data-c]').forEach(b=>b.onclick=()=>{me=b.dataset.c;K().fx(MED+'tik1.wav',{vol:.5});toon()});q('[data-l]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.l;nt('kalimba',[60,64,67,72,76][lvl],{vol:.6});feel(['blij','blij','denken','knipoog','boos'][lvl],1.2);toon()});
  const weg=()=>{ui.ov.hidden=true;kn.hidden=false};q('.sc-go')[0].onclick=()=>{weg();K().ontdek();window.KL?.track?.('schaak_niveau',{niveau:LV[lvl].n});P.start(me,lvl)};if(q('.sc-terug')[0])q('.sc-terug')[0].onclick=()=>{weg();P.verder()};q('.sc-go')[0].focus({preventScroll:true});P.menu()}
 $$('#hint').onclick=()=>P.hint();$$('#und').onclick=()=>{if(!P.undo())ui.say('Zet terug','Er is nog niets om terug te zetten.','#8a5cf0')};$$('#nw').onclick=()=>{K().klik();menu()};
 menu();P.fit();K().muziek('rustig',{vol:.2});
 return()=>{dicht=true;P.dispose();ui.close()};
};
