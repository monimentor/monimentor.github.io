/* Rekenraket: los sommen, vul de tank met knikkers en vlieg met Moni van planeet naar planeet.
   Raket en licht: media/rekenen/decor.js · lanceerplek en planeten: media/rekenen/wereld.js */
import {V,K,lerp,klem,zacht,maakLucht,pluis,halo,planeet,maakRaket,ruisTex,samen,bol,lak,mesh,RUIT} from '../media/rekenen/decor.js';
import {wereld} from '../media/rekenen/wereld.js';
const {THREE,stage,feel}=window.Moni.kit,{G,roundEnd,shell3d}=window.KLX,{sin,cos,PI,min,max,exp,abs,tan,random:rnd}=Math;
const PAD=new URL('../media/rekenen/',import.meta.url).href,RUSTIG=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=['Knikkerplaneet','Wolkenplaneet','Sterrenplaneet','Snoepplaneet','IJsplaneet'],KN=()=>KLX.klank,fx=(n,o)=>KN().fx(PAD+'fx/'+n+'.wav',o);
const KL=['#ff6b4a','#ffc23c','#4fe08f','#4fb0ec','#c77bff','#ff7fb8','#ffa13c','#5fe0e0'];
document.head.insertAdjacentHTML('beforeend',`<style>
.rrk{background:#1a1238 url(${PAD}start.webp) 42% 50%/cover}.rrk canvas{transition:opacity .5s}.rrk.laadt canvas{opacity:0}.rrk .gpop{display:none}
.rr-dash{position:absolute;z-index:2;left:50%;bottom:0;width:min(1080px,100%);transform:translateX(-50%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:16px;padding:34px 28px 22px;border-radius:52px 52px 0 0;background:radial-gradient(circle at 58px 17px,#ffd98a 0 4px,#8a5a1c 4.500px 6px,#0000 6.500px),radial-gradient(circle at calc(100% - 58px) 17px,#ffd98a 0 4px,#8a5a1c 4.500px 6px,#0000 6.500px),linear-gradient(#8d63ec,#6338c4 34%,#432291);box-shadow:inset 0 4px 0 #c3a8ff,inset 0 0 0 5px #ff6b4a,inset 0 9px 0 #ffb59f55,0 -14px 44px #12063a88;transition:transform .5s cubic-bezier(.3,1.25,.5,1)}
.rr-dash.weg{transform:translate(-50%,calc(100% + 50px));visibility:hidden;transition:transform .4s ease-in,visibility 0s .4s}
.rr-tank{position:absolute;left:50%;top:-21px;transform:translateX(-50%);display:flex;gap:5px;padding:6px 14px;border-radius:99px;background:linear-gradient(#2a1866,#1a0e47);border:4px solid #ffc23c;box-shadow:0 5px 0 #b97a14,inset 0 5px 9px #0008}
.rr-tank i{width:22px;height:22px;border-radius:50%;background:#ffffff14;box-shadow:inset 0 2px 4px #0009}.rr-tank i.v{background:radial-gradient(circle at 34% 28%,#fff 0 9%,#fff6 17%,#0000 34%),radial-gradient(circle at 50% 50%,var(--k) 40%,color-mix(in srgb,var(--k),#200a50 45%));box-shadow:0 0 12px var(--k);animation:rrin .45s cubic-bezier(.3,1.9,.5,1)}@keyframes rrin{from{transform:scale(0)}}
.rr-scherm{display:grid;place-content:center;justify-items:center;min-height:98px;padding:8px 14px;border-radius:24px;background:repeating-linear-gradient(#ffffff07 0 2px,#0000 2px 5px),radial-gradient(ellipse at 50% 0,#2f5a86,#122547 62%,#0b1530);border:5px solid #2b1566;box-shadow:0 0 0 3px #a98af5,inset 0 6px 16px #000a;color:#fff6dc;text-align:center;overflow:hidden}
.rr-scherm p{margin:0;font:600 clamp(38px,4.6vw,58px)/1.05 Fredoka,sans-serif;text-shadow:0 0 18px #7fd4ff88;white-space:nowrap}.rr-scherm p.lang{font-size:clamp(17px,1.75vw,23px);line-height:1.28;white-space:normal;text-wrap:balance}.rr-scherm p.op{animation:rrop .3s ease-out}@keyframes rrop{from{opacity:0;transform:translateY(12px)}}
.rr-scherm small{font:800 15px/1.2 Nunito,sans-serif;color:#bfe6ff;min-height:0}.rr-scherm.ja{background:repeating-linear-gradient(#ffffff07 0 2px,#0000 2px 5px),radial-gradient(ellipse at 50% 0,#2fa07c,#125c4c 65%,#0b3a34)}
.rr-knop{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;padding:0 6px}
.rr-knop button{position:relative;min-height:98px;border:0;border-radius:24px;padding:0 0 8px;color:#3a1c10;font:700 clamp(28px,3.300vw,42px)/1 Fredoka,sans-serif;background:radial-gradient(ellipse at 50% -10%,#fffbe0 0,#ffe08a 34%,#ffc02e 70%,#f7a81d);box-shadow:inset 0 3px 2px #fffc,inset 0 -9px 0 #e08a12,0 0 0 5px #2b1566,0 0 0 7px #a98af5,0 9px 14px 5px #0005;transition:transform .09s,filter .2s,box-shadow .09s;touch-action:manipulation}
.rr-knop button small{position:absolute;left:10px;top:8px;width:21px;height:21px;border-radius:50%;background:#3a1c1022;font:800 12.500px/21px Nunito,sans-serif}
.rr-knop button:hover{filter:brightness(1.07)}.rr-knop button:active,.rr-knop button.in{transform:translateY(5px);box-shadow:inset 0 3px 2px #fff9,inset 0 -3px 0 #e08a12,0 0 0 5px #2b1566,0 0 0 7px #a98af5}.rr-knop button:focus-visible{outline:5px solid #fff;outline-offset:4px}
.rr-knop button.ja{color:#fff;background:radial-gradient(ellipse at 50% -10%,#dffff0,#4fd6a4 45%,#1f9f77);box-shadow:inset 0 3px 2px #fff9,inset 0 -5px 0 #14785a,0 0 0 5px #2b1566,0 0 0 7px #8fffd4,0 0 34px #4fffb8}.rr-knop button.nee{color:#fff3ec;background:linear-gradient(#a08cc4,#75619e);box-shadow:inset 0 -5px 0 #54427c,0 0 0 5px #2b1566,0 0 0 7px #a98af5;animation:rrnee .4s}@keyframes rrnee{25%{transform:translateX(-7px)}60%{transform:translateX(6px)}85%{transform:translateX(-3px)}}
.rr-knop button::after{content:"";position:absolute;right:8px;top:7px;width:25px;height:25px;border-radius:50%;display:none;background:#fff center/17px no-repeat}.rr-knop button.ja::after{display:block;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2314785a' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 13l5 5L20 6'/%3E%3C/svg%3E")}.rr-knop button.nee::after{display:block;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' stroke='%2354427c' stroke-width='5' stroke-linecap='round'%3E%3Cpath d='M5 5l14 14M19 5L5 19'/%3E%3C/svg%3E")}
.rr-vlieg{position:absolute;z-index:3;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 34% 28%,#fff 0 9%,#fff6 17%,#0000 34%),radial-gradient(circle,var(--k) 40%,color-mix(in srgb,var(--k),#200a50 45%));box-shadow:0 0 22px var(--k)}
.rrk .sledov{background:none;justify-content:flex-end;padding:18px 18px 24px;overflow:auto}
.rr-titel{position:absolute;left:max(26px,5vw);top:clamp(16px,5vh,52px);text-align:start;color:#fff6e6}.rrk .rr-titel h3{font:700 clamp(42px,6.200vw,88px)/.95 Fredoka,sans-serif;color:#fff6e6;text-shadow:0 .055em 0 #ff6b4a,0 .11em 0 #6d2fc0,0 .2em .3em #1a064888;letter-spacing:-.01em}.rrk .rr-titel p{margin:16px 0 0;font:800 clamp(16px,1.500vw,21px)/1.300 Nunito,sans-serif;text-shadow:0 2px 8px #2a0a40,0 0 3px #2a0a40}
.rr-kies{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;width:min(980px,100%)}
.rr-kies button{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:16px;text-align:start;padding:14px 18px 20px 14px;border:0;border-radius:28px;color:#fff6e6;background:linear-gradient(#8d63ec,#5a30b8 60%,#47249b);box-shadow:inset 0 3px 0 #c3a8ff,inset 0 -7px 0 #331a78,0 12px 26px #12063a88;transition:transform .16s cubic-bezier(.3,1.700,.5,1),filter .2s}.rr-kies button.gek{outline:5px solid #ffc23c;outline-offset:3px}.rr-kies button:hover{transform:translateY(-7px);filter:brightness(1.08)}.rr-kies button:active{transform:translateY(3px)}.rr-kies button:focus-visible{outline:5px solid #ffc23c;outline-offset:3px}
.rr-kies i{grid-row:1/3;display:grid;place-items:center;width:104px;height:78px;border-radius:18px;font:600 27px/1 Fredoka,sans-serif;color:#fff6dc;background:radial-gradient(ellipse at 50% 0,#2f5a86,#122547 62%,#0b1530);border:4px solid #2b1566;box-shadow:0 0 0 3px #ffc23c;text-shadow:0 0 14px #7fd4ffaa}.rr-kies b{text-wrap:balance;font:600 21px/1.120 Fredoka,sans-serif;align-self:end}.rr-kies small{font:800 15px/1.300 Nunito,sans-serif;color:#ffe0a0;align-self:start;margin-top:3px}
.rrk .sledov.rr-eind{padding:0;justify-content:flex-end}.rr-eind>*{z-index:1}.rr-eind::before{content:"";position:absolute;z-index:0;left:50%;bottom:0;width:min(760px,100%);height:var(--eh,230px);transform:translateX(-50%);border-radius:52px 52px 0 0;background:linear-gradient(#8d63ec,#6338c4 34%,#432291);box-shadow:inset 0 4px 0 #c3a8ff,inset 0 0 0 5px #ff6b4a,0 -14px 44px #12063a88;animation:rrup .5s cubic-bezier(.3,1.300,.5,1)}@keyframes rrup{from{transform:translate(-50%,60%)}}
.rrk .rr-eind h3{font-size:clamp(26px,3vw,38px);padding:0 14px}.rr-eind .bigstars{position:relative;order:-1;margin-bottom:2px;font-size:62px;color:#2b1566;-webkit-text-stroke:3px #ffe9b0;filter:drop-shadow(0 6px 0 #2b156688)}.rr-eind .bigstars .on{color:#ffc23c;text-shadow:none;display:inline-block;animation:rrster .6s cubic-bezier(.3,1.900,.5,1) backwards}.rr-eind .bigstars span:nth-child(2){font-size:1.250em;animation-delay:.18s}.rr-eind .bigstars span:nth-child(3){animation-delay:.36s}@keyframes rrster{from{transform:scale(0) rotate(-90deg)}}.rrk .rr-eind p{max-width:600px;padding:0 16px}.rr-eind .ovrow{padding:2px 12px max(22px,env(safe-area-inset-bottom))}
@media(max-width:700px){.rr-dash{grid-template-columns:1fr;gap:13px;padding:30px 16px 18px;border-radius:38px 38px 0 0}.rr-scherm{min-height:86px}.rr-scherm p{font-size:46px}.rr-scherm p.lang{font-size:18px}.rr-knop{gap:13px}.rr-knop button{min-height:76px;font-size:29px;border-radius:20px}.rr-knop button small{left:5px;top:5px;width:18px;height:18px;font-size:11px;line-height:18px}.rr-knop button::after{right:4px;top:4px;width:20px;height:20px;background-size:13px}.rr-kies{grid-template-columns:1fr;gap:10px}.rr-kies button{padding:9px 14px 14px 11px;border-radius:24px}.rr-kies i{width:92px;height:56px;font-size:23px}.rr-kies b{font-size:19px}.rrk .sledov{padding:12px 12px 16px}.rr-titel{left:20px;top:14px}}
@media(max-height:480px) and (min-width:560px){.rr-dash{left:auto;right:0;top:0;bottom:0;width:48%;transform:none;grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;gap:16px;padding:44px 18px 18px 22px;border-radius:38px 0 0 38px}.rr-dash.weg{transform:translateX(calc(100% + 40px))}.rr-tank{top:8px;padding:3px 10px;border-width:3px;box-shadow:inset 0 5px 9px #0008}.rr-tank i{width:16px;height:16px}.rr-scherm{min-height:0}.rr-scherm p{font-size:44px}.rr-scherm p.lang{font-size:17.500px}.rr-knop{gap:15px;padding:0 4px}.rr-knop button{min-height:84px;font-size:28px;border-radius:18px}.rr-knop button small{left:5px;top:5px;width:18px;height:18px;font-size:11px;line-height:18px}.rr-knop button::after{right:4px;top:4px;width:20px;height:20px;background-size:13px}.rrk .sledov{align-items:flex-end;justify-content:center;padding:10px 14px}.rr-kies{grid-template-columns:1fr;gap:9px;width:46%}.rr-kies button{padding:8px 12px 13px 9px;border-radius:22px}.rr-kies i{width:84px;height:50px;font-size:21px;border-width:3px}.rr-kies b{font-size:18px}.rr-titel{left:22px;top:12px}.rr-titel h3{font-size:46px!important}.rrk .rr-titel p{margin-top:9px;font-size:15px}.rrk .sledov.rr-eind{align-items:center;justify-content:center;padding:6px 12px 6px 53%;gap:6px}.rr-eind::before{left:auto;right:0;top:0;width:48%;height:100%;transform:none;border-radius:38px 0 0 38px}@keyframes rrup{from{transform:translateX(60%)}}.rrk .rr-eind h3{font-size:25px}.rr-eind .bigstars{font-size:48px}.rrk .rr-eind p{font-size:15px;margin:0 0 4px}.rr-eind .ovrow{padding:0}}
@media(max-width:700px),(max-height:480px){.rrk .gbub{padding:5px 13px 6px;font-size:14px}.rrk .gbub b{display:none}}
@media(prefers-reduced-motion:reduce){.rr-dash,.rr-tank i.v,.rr-knop button,.rr-eind::before,.rr-eind .bigstars .on,.rr-scherm p.op{animation:none!important;transition:none}}
</style>`);
/* ---------- plaatjes ---------- */
const TX=new Map(),lader=new THREE.TextureLoader(),beeldje=n=>{if(!TX.has(n))TX.set(n,lader.loadAsync(PAD+n+'.webp').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t}));return TX.get(n)};
/* ---------- het toneel ---------- */
async function toneel(wrap,L){
 const Z=KLX.beeld.zuinig;let S=null,dood=false,T=0,live=false;
 S=stage(wrap,{bg:0x1a1238,fov:38,frame,onFail:L.onFail,resize:()=>{pas()}});if(!S)return null;
 const echt=S.r,oud=[echt.toneMapping,echt.toneMappingExposure];echt.toneMapping=THREE.NeutralToneMapping;echt.toneMappingExposure=1;
 const {sc,cm,sun}=S,hemi=sc.children.find(x=>x.isHemisphereLight),vul=sc.children.find(x=>x.isDirectionalLight&&x!==sun);cm.far=400;
 KLX.beeld.omgeving(S,.45);if(Z)sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-7,far:34});sun.shadow.normalBias=.04;
 let gl=null;if(!Z){gl=KLX.beeld.gloed(S,{sterkte:.3,straal:.6,drempel:1});gl.composer.renderTarget1.samples=gl.composer.renderTarget2.samples=4}
 const lucht=maakLucht(sc),vuurL=new THREE.PointLight('#ff9a3c',0,16,1.6);vuurL.position.set(0,.6,1.2);sc.add(vuurL);const cabL=new THREE.PointLight('#fff2e6',6,3.4,1.2);
 const R=maakRaket(),rk=R.rk;sc.add(rk);cabL.position.set(-.25,.1,1.95);rk.add(cabL);
 const rook=pluis(sc,Z?90:200,{licht:'#fff4e4',schaduw:'#8a76b8',orde:2}),wolkjes=pluis(sc,Z?70:150,{licht:'#ffffff',schaduw:'#9f8fe0',orde:5});
 /* ---------- ruimte ---------- */
 const rm=new THREE.Group();sc.add(rm);rm.visible=false;const as=V(0,1,0);
 // sterren die strepen worden als je vaart maakt
 const ns=Z?260:560,sg=new THREE.InstancedBufferGeometry(),vk=new THREE.PlaneGeometry(1,1);sg.index=vk.index;sg.setAttribute('position',vk.attributes.position);sg.setAttribute('uv',vk.attributes.uv);const sp=new Float32Array(ns*4),sk=new Float32Array(ns*3),kk=K(0);for(let i=0;i<ns;i++){sp.set([rnd()*70,rnd()*70,-42+rnd()*44,.05+rnd()**3*.17],i*4);kk.set(['#ffffff','#ffe9b8','#bfe6ff','#ffc4dc'][i%4]).toArray(sk,i*3)}sg.setAttribute('iP',new THREE.InstancedBufferAttribute(sp,4));sg.setAttribute('iK',new THREE.InstancedBufferAttribute(sk,3));sg.instanceCount=ns;
 const su={d:{value:as},r:{value:0},l:{value:0},t:{value:0},o:{value:0}},ster=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:su,vertexShader:'attribute vec4 iP;attribute vec3 iK;uniform vec3 d;uniform float r,l,t;varying vec2 v;varying vec3 k;varying float a;void main(){v=uv;vec2 p=mod(iP.xy-d.xy*r,70.)-35.;vec2 z=vec2(d.y,-d.x);float s=iP.w;vec2 q=position.x*z*s*2.+position.y*d.xy*(s*2.+l*(.6+s*3.));k=iK*(.65+.35*sin(t*2.+iP.x*9.));a=1./(1.+l*.25);gl_Position=projectionMatrix*viewMatrix*vec4(p+q,iP.z,1.);}',fragmentShader:'uniform float o;varying vec2 v;varying vec3 k;varying float a;void main(){vec2 q=(v-.5)*2.;float e=max(0.,1.-abs(q.x))*max(0.,1.-abs(q.y));gl_FragColor=vec4(k*pow(e,1.7)*2.*o*(.4+.6*a),1.);\n#include <colorspace_fragment>\n}'}));ster.frustumCulled=false;ster.renderOrder=-8;rm.add(ster);
 // planetoïden
 const ag=j=>{const g=bol(1,44,30),p=g.attributes.position,v=V();const kr=Array.from({length:9},(_,i)=>V(sin(i*7.1+j),cos(i*4.3+j*2),sin(i*2.7+j*5)).normalize());for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let h=1+.16*sin(v.x*2.6+j)*cos(v.y*2.2+j*3)+.09*sin(v.z*5+v.x*4+j);kr.forEach((k,q)=>{const d=v.distanceTo(k)/(.22+(q%4)*.09);if(d<1.25)h+=d<1?-.11*(1-d*d):.045*(1-(d-1)/.25)});v.multiplyScalar(h);p.setXYZ(i,v.x*1.15,v.y*.9,v.z)}g.computeVertexNormals();return g};
 const am=new THREE.MeshStandardMaterial({color:'#fff',roughness:.95,bumpMap:ruisTex(128,9,4,5),bumpScale:3}),AS=[],AM=[0,1,2].map(j=>{const n=Z?8:14,m=new THREE.InstancedMesh(ag(j*3+1),am,n);m.frustumCulled=false;for(let i=0;i<n;i++){const voor=i%7==6;AS.push({m,i,x:(rnd()-.5)*60,y:(rnd()-.5)*46,z:voor?3.4+rnd()*1.4:-7-rnd()*24,s:voor?.16+rnd()*.14:.35+rnd()**2*1.7,a:rnd()*6,w:(rnd()-.5)*1.4,q:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize()});m.setColorAt(i,kk.set(['#a48bc0','#8d7aa8','#c79a9a','#7f86b8'][(i+j)%4]))}rm.add(m);return m});let astA=0,astD=0;
 // voorbijkomende planeten, een komeet en een ruimtekwalletje
 const voorbij=[],pas1=(o,x,z,s,na)=>{o.scale.setScalar(s);rm.add(o);o.visible=false;voorbij.push({o,x,z,s,na,r:0,aan:false})};
 let doel=null,doelP=0,doelD=0;const D3=new THREE.Object3D();
 const kwal=k=>{const g=new THREE.Group(),m=new THREE.MeshPhysicalMaterial({color:k,emissive:k,emissiveIntensity:.55,transparent:true,opacity:.72,roughness:.15,clearcoat:1,side:THREE.DoubleSide}),h=mesh(new THREE.SphereGeometry(.7,32,18,0,2*PI,0,PI*.56),m,{sch:false});g.add(h);const ogen=[];for(const q of [-1,1]){const e=mesh(bol(.12,16,12),new THREE.MeshPhysicalMaterial({color:'#2a1a44',roughness:.08,clearcoat:1}),{p:[q*.23,.12,.63],s:[1,1.25,.5],sch:false}),w=mesh(bol(.04,10,8),new THREE.MeshBasicMaterial({color:'#fff'}),{p:[q*.23+.04,.18,.71],sch:false});g.add(e,w);ogen.push(e)}const lc=mesh(new THREE.TorusGeometry(.09,.02,8,16,PI),new THREE.MeshBasicMaterial({color:'#4a2244'}),{p:[0,-.03,.68],r:[0,0,PI],sch:false});g.add(lc);const tn=[];for(let i=0;i<7;i++){const a=i/7*6.283,t=[];for(let j=0;j<6;j++){const b=mesh(bol(.075-j*.008,10,8),m,{sch:false});g.add(b);t.push(b)}tn.push([a,t])}g.add(halo(k,3.2,.3));g.userData.loop=t=>{const p=sin(t*2.4);h.scale.set(1+p*.07,1-p*.09,1+p*.07);for(const [a,l] of tn)l.forEach((b,j)=>b.position.set(cos(a)*(.46-j*.03)+sin(t*2.4-j*.6+a)*.05*j,-.2-j*.17-p*.02*j,sin(a)*(.46-j*.03)))};return g};
 const kw=[kwal('#ff8fd0'),kwal('#7fe0ff')];const komeet=new THREE.Group();komeet.add(mesh(bol(.4,20,14),new THREE.MeshStandardMaterial({color:'#dff6ff',emissive:'#9fe8ff',emissiveIntensity:1.2}),{sch:false}),halo('#9fe8ff',3,.9));
 const kst=new THREE.Mesh(new THREE.PlaneGeometry(9,1.3),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float x=clamp(v.x,.0001,1.),a=pow(x,1.6)*pow(max(0.,1.-abs(v.y-.5)*2./(1.1-x*.55)),1.5);gl_FragColor=vec4(mix(vec3(.4,.5,1.),vec3(.8,1.,1.),x)*a*.9,1.);\n#include <colorspace_fragment>\n}'}));kst.position.x=-4.4;komeet.add(kst);komeet.rotation.z=-.42;
 const P2=[1,2,4,0,3].map(i=>planeet(i,40));
 pas1(P2[0],-1,-34,5.2,1);pas1(kw[0],1,-3.2,1,2);pas1(P2[1],1,-46,8,3);pas1(P2[2],-1,-22,1.7,5);pas1(kw[1],-1,-4.5,1.15,5);
 /* ---------- werelden ---------- */
 let W=null,W2=null,wi=-1;const gG=new THREE.Group();sc.add(gG);const stof=pluis(gG,Z?110:260,{licht:'#fff0dc',schaduw:'#7a68a8',orde:2,grens:-.05});stof.m.uniforms.gr.value=-1e4;
 const ruimOp=w=>{if(!w)return;gG.remove(w.g);w.g.traverse(x=>{x.geometry?.dispose?.();const m=x.material;if(m)(Array.isArray(m)?m:[m]).forEach(q=>{for(const k of ['map','bumpMap','emissiveMap'])q[k]?.dispose?.();q.dispose()})})};
 const bouw=async i=>{const w=wereld(i);w.beeldT=await beeldje(i<0?'start':'p'+i);w.g.visible=false;gG.add(w.g);echt.initTexture(w.beeldT);return w};
 const doelL={s:K('#fff'),hs:K('#fff'),hg:K('#fff'),v:K('#fff'),I:2,hi:1,env:.4,p:V()},ruimteL={sun:'#fff2e0',I:3,pos:[-6,7,7],hs:'#a9b8ff',hg:'#c56aa8',hi:.8,vul:'#5fd6ff',env:.42};
 const licht=(l,nu)=>{doelL.s.set(l.sun);doelL.hs.set(l.hs);doelL.hg.set(l.hg);doelL.v.set(l.vul);doelL.I=l.I;doelL.hi=l.hi;doelL.env=l.env;doelL.p.set(...l.pos);if(nu)lichtLoop(1)},lichtLoop=q=>{sun.color.lerp(doelL.s,q);hemi.color.lerp(doelL.hs,q);hemi.groundColor.lerp(doelL.hg,q);vul.color.lerp(doelL.v,q);vul.intensity=1.5;sun.intensity=lerp(sun.intensity,doelL.I,q);hemi.intensity=lerp(hemi.intensity,doelL.hi,q);sc.environmentIntensity=lerp(sc.environmentIntensity,doelL.env,q);sun.position.lerp(doelL.p,q)};
 L.open?.(weg);W=await bouw(-1);if(dood)return null;W.g.visible=true;const nev=[await beeldje('nevel1'),await beeldje('nevel2')];if(dood)return null;lucht.u.A.value=W.beeldT;lucht.u.B.value=nev[0];licht(W.licht,true);
 /* ---------- toestand ---------- */
 let st='grond',tt=0,alt=0,altV=0,v=0,reis=0,prog=0,progD=0,boost=0,hap=0,tril=0,tilt=0,zicht=0,onder=0,onderD=0,sq=0,sqV=0,luikD=0,mx=0,mxD=0,my=0,myD=0,confetti=null,klaarF=null,rkY=0,aankomst=0;
 /* Moni: in de raket, of met een sprong ernaast */
 const mP={q:0,d:0,uit:0};let mq=0;S.moni([0,1.4,.2],0,1.38);const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),Y=V(0,1,0),ZA=V(0,0,1),pi=V(),pu=V(),VO=new THREE.Vector2();
 const smal=()=>(wrap.clientWidth-(L.zij()?onder:0))/wrap.clientHeight<.85,tiltD=()=>st=='ruimte'||st=='aan'?(smal()?-.3:-.6):0;
 function pas(){if(!live)return;onderD=L.onder?.()||0;if(!onder)onder=onderD;zoom()}
 function zoom(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;const zij=L.zij(),vrij=zij?h:max(120,h-onder),wv=zij?w-onder:w,tn=tan(cm.fov*PI/360),q=zicht,uit=mP.q,Hn=lerp(lerp(7.9,7.5,uit),smal()?7.9:7.9,q),Wn=lerp(lerp(4.7,5.6,uit),5.4,q),d=max(Hn*(h/vrij)/(2*tn),Wn*w/wv/(2*tn*w/h));
  cm.position.set(mx*lerp(1.4,2.2,q),lerp(2.5,3.1,q)+my*.6,d);const cy=lerp(3.15,3.05,q);cm.lookAt(mx*.25,cy,0);cm.setViewOffset(w,h,zij?onder/2:0,zij?0:onder/2,w,h);}
 const horizon=()=>{pi.set(cm.position.x,cm.position.y,cm.position.z-1000).project(cm);return(pi.y+1)/2};
 const schud=k=>{tril=max(tril,RUSTIG?k*.15:k)};
 function poef(n,k,o={}){for(let i=0;i<n;i++){pi.set((rnd()-.5)*.5,-RUIT+.1-rnd()*.5,(rnd()-.5)*.5).applyQuaternion(rk.quaternion).add(rk.position);rook.stoot({x:pi.x,y:pi.y,z:pi.z,vx:-as.x*(2+rnd()*3)+(rnd()-.5)*1.6,vy:-as.y*(2+rnd()*3)+(rnd()-.5)*1.6,vz:(rnd()-.5)*1.6,s:.5+rnd()*.5,kleur:k,duur:1+rnd()*.7,a:.8,groei:2,...o})}}
 function frame(dt,t){
  if(!live)return;T=t;dt=min(dt,.05);tt+=dt;const k=x=>1-exp(-x*dt);
  mx+=(mxD-mx)*k(3);my+=(myD-my)*k(3);onder+=(onderD-onder)*k(6);lichtLoop(k(2.2));
  let kr=0,rij=0;
  if(st=='grond'){alt=0;v=0;zicht+=(0-zicht)*k(4);if(aankomst>0)aankomst-=dt}
  else if(st=='start'){
   // ontsteken, rook, en dan los
   kr=tt<.9?tt/.9*.8:1.5;schud(tt<.9?tt*.05:max(0,.075-alt*.002));if(tt>.85){altV+=(tt<1.5?5:17)*dt;alt+=altV*dt}zicht=zacht((alt-6)/40);
   if(alt<15)for(let i=0;i<(Z?2:5);i++){const a=rnd()*6.283,s=(3.5+rnd()*5)*(tt<.9?.6:1);stof.stoot({x:cos(a)*.7,y:.25+rnd()*.3,z:sin(a)*.7,vx:cos(a)*s,vz:sin(a)*s*.8,vy:.5+rnd()*1.3,rem:1.3,s:.8+rnd()*.7,groei:2.6,duur:2+rnd()*1.3,a:.85})}
   if(alt>1)poef(Z?1:2,'#fff1dc',{s:.7+rnd()*.4,duur:.9});
   if(alt>12&&alt<50&&rnd()<dt*26)wolkjes.stoot({x:(rnd()-.5)*26,y:17,z:rnd()<.2?4.5:-5-rnd()*9,s:3+rnd()*3.5,groei:.1,duur:2.4,a:.62});
   if(alt>78){st='ruimte';tt=0;W.g.visible=false;stof.leeg();licht(ruimteL);KN().sfeer(PAD+'fx/motor.wav',{vol:.13})}}
  else if(st=='ruimte'){zicht+=(1-zicht)*k(3);alt=100;const vD=hap>0?.8:boost>0?(RUSTIG?9:30):3.4;v+=(vD-v)*k(boost>0?5:2.4);kr=boost>0?1.55:.62}
  else if(st=='aan'){ // versnellen naar de planeet
   v+=((RUSTIG?10:44)-v)*k(2.6);kr=1.7;zicht+=(1-zicht)*k(3);if(rnd()<dt*(tt>.9?70:12)*(Z?.5:1))wolkjes.stoot({x:as.x*13+(rnd()-.5)*16,y:3+as.y*12+(rnd()-.5)*9,z:1+rnd()*5,s:3+rnd()*4,vx:-as.x*14,vy:-as.y*14,kleur:W2.licht.hs,groei:.2,duur:1.1,a:.85,rem:0});
   lucht.u.wit.value=klem((tt-1.25)/.45);if(tt>1.75){ruimOp(W);W=W2;W2=null;W.g.visible=true;lucht.u.A.value=W.beeldT;lucht.u.wk.value.set(W.licht.hs);st='daal';tt=0;tilt=0;zicht=.55;licht(W.licht,true);doelD=doelP=0;fx('suis',{vol:.4,toon:.7})}}
  else if(st=='daal'){const q=klem(tt/3.1);alt=36*(1-q)**2.35;rij=q;zicht=.55*(1-zacht(q));v=(1-q)*20;kr=.55+.95*zacht((q-.1)/.5);lucht.u.wit.value=max(0,1-tt/.7);schud(.012+.03*zacht((q-.5)/.4));
   if(alt<7)for(let i=0;i<(Z?2:4);i++){const a=rnd()*6.283,s=3+rnd()*4;stof.stoot({x:cos(a)*.9,y:.2,z:sin(a)*.9,vx:cos(a)*s,vz:sin(a)*s*.8,vy:.4+rnd()*.8,rem:1.5,s:.7+rnd()*.6,groei:2.2,duur:1.4+rnd(),a:.75,kleur:W.stof})}
   if(q>=1){st='grond';tt=0;sqV=-4.6;fx('land',{vol:.75});KN().noot('timpani','C2',{vol:.6});schud(.12);W.feest(4.5);aankomst=1;L.geland?.()}}
  boost=max(0,boost-dt);hap=max(0,hap-dt);
  // lucht
  const inR=st=='ruimte'||st=='aan'?1:st=='start'?zacht((alt-16)/46):st=='daal'?0:0,m=lucht.u.m;m.value=st=='daal'||st=='grond'?0:st=='aan'?1-0*tt:inR;
  prog+=(progD-prog)*k(1.6);zoom();if(tril>0){tril=max(0,tril-dt*.16);const a=tril*2.4;cm.position.x+=(rnd()-.5)*a;cm.position.y+=(rnd()-.5)*a}
  const fv=38+(RUSTIG?0:klem((v-4)/30)*5);if(abs(fv-cm.fov)>.05){cm.fov+=(fv-cm.fov)*k(5);cm.updateProjectionMatrix()}cm.updateMatrixWorld();
  const asp=wrap.clientWidth/wrap.clientHeight,B=W.beeld;lucht.zet(lucht.u.a.value,asp,{fx:B.fx+mx*.012,zoom:1.12,hor:B.hor,opY:horizon()-alt*.011});lucht.zet(lucht.u.b.value,asp,{fx:.36+prog*.3+mx*.01,fy:.36+prog*.3,zoom:1.3});
  gG.position.y=-alt;if(W.g.visible)W.loop(dt,t);stof.loop(dt);
  // raket
  tilt+=(tiltD()-tilt)*k(2.2);as.set(sin(-tilt),cos(tilt),0);sqV+=(-sq*190-sqV*13)*dt;sq+=sqV*dt;
  const fl=st=='grond'?0:1,hb=hap>0?sin(t*38)*.05*min(1,hap):0;rkY+=((st=='start'?min(.25,alt*.05)*(1-zicht):0)-rkY)*k(4);const bo=boost>0?sin(min(1,(1.3-boost)/1.3)*PI)*.45:0;
  rk.position.set(as.x*bo+sin(t*1.1)*.08*fl*zicht,RUIT+as.y*bo+rkY+sin(t*1.9)*.07*fl*zicht+(st=='start'&&tt<.9?(rnd()-.5)*.03:0)-(hap>0?sin(hap*3)*.25:0),0);
  qa.setFromAxisAngle(ZA,tilt+sin(t*.9)*.025*fl*zicht+hb);qb.setFromAxisAngle(Y,(sin(t*.6)*.13+mx*.16)*(.25+.75*zicht));rk.quaternion.copy(qa).multiply(qb);rk.scale.set(1-sq*.5,1+sq,1-sq*.5);rk.position.y+=sq*RUIT;
  R.kracht(kr);R.loop(dt,t,hap);vuurL.intensity=R.nu()*(alt<12?26:5)*(1+sin(t*37)*.15);vuurL.position.set(rk.position.x-as.x*3.3,rk.position.y-as.y*3.3+.35,1.3);
  luikD+=(((mP.q>.03&&mP.q<.97)||mP.open?1:0)-luikD)*k(9);R.luik.rotation.y=-luikD*1.9;
  if(boost>.2&&rnd()<dt*40)poef(1,'#ffe2b0',{s:.35,duur:.6,groei:1.4});if(hap>.25&&rnd()<dt*34)poef(1,'#9a8cb4',{s:.45,duur:1.2,groei:2});
  const wv=st=='ruimte'||st=='aan'?v*.5:st=='start'?altV:st=='daal'?-v*.4:0;rook.loop(dt,-as.x*wv,-as.y*wv);wolkjes.loop(dt,0,st=='start'?-altV*1.1:st=='ruimte'?-26:0);
  // ruimte om de raket heen
  rm.visible=inR>.02||st=='aan';if(rm.visible){const vv=st=='start'?altV:v;reis+=vv*dt;su.r.value=reis*.45;su.l.value+=(max(0,vv-4)*.11-su.l.value)*k(6);su.t.value=t;su.o.value=inR;
   astA+=(astD-astA)*k(1.4);for(const a of AS){a.x-=as.x*vv*dt*.62;a.y-=as.y*vv*dt*.62;if(a.y<-26||a.x<-34){const u=rnd();a.x=as.x*30+(u-.5)*50*as.y;a.y=as.y*28+(rnd()-.5)*30*as.x+3;if(a.z<0&&a.z>-12&&abs(a.x*as.y-a.y*as.x)<4)a.z-=9}a.a+=a.w*dt;D3.position.set(a.x,a.y,a.z);D3.quaternion.setFromAxisAngle(a.q,a.a);D3.scale.setScalar(a.s*astA+1e-4);D3.updateMatrix();a.m.setMatrixAt(a.i,D3.matrix)}for(const x of AM){x.instanceMatrix.needsUpdate=true;x.visible=astA>.02}
   // elke goede som komt er iets nieuws voorbij
   for(const p of voorbij){if(!p.aan)continue;const f=p.z<-15?.32:.42,br=abs(p.z)*.42+4.5;p.r+=max(vv,1.2)*dt*f;const L0=max(14,-p.z*.72+p.s+9),u=L0-p.r;p.o.position.set(as.x*u+as.y*p.x*br*(smal()?.42:.78),3+as.y*u-as.x*p.x*br*(smal()?.5:.7),p.z);p.o.visible=true;if(p.o.userData.u)p.o.rotation.y=t*.12;p.o.userData.loop?.(t+p.x);if(p.o.userData.loop)p.o.rotation.z=sin(t*.8)*.2;if(u<-L0*1.5){p.aan=false;p.o.visible=false}}
   if(komeet.parent){kT+=dt;komeet.position.set(-24+kT*15,13-kT*6,-13);komeet.rotation.z=-.38;if(kT>3.6)rm.remove(komeet)}
   if(doel){doelD=st=='aan'?1+zacht(tt/1.6)*1.7:progD;doelP+=(doelD-doelP)*k(st=='aan'?4:1.5);const q=doelP,af=lerp(29,9.5,min(1,q)),s=lerp(1.9,5.6,min(1,q))+max(0,q-1)*13;doel.position.set(as.x*af*(smal()?.62:1.22)-max(0,q-1)*2,3+as.y*af*(smal()?1.05:.62)+(smal()?.6:0),-19+max(0,q-1)*3);doel.scale.setScalar(s*(smal()?.72:1));doel.children[0].rotation.y=t*.09;doel.visible=true}}
  // Moni
  mP.q=mP.d?min(1,mP.q+dt/.95):max(0,mP.q-dt/.8);const mo=S.moniObj();if(mo){const q=zacht(mP.q);pi.set(0,1.42-RUIT,.3);rk.localToWorld(pi);if(mP.q>0){const sm=smal();pu.set(sm?1.2:2.55,W.H(2.5,2)*0,sm?2.9:2.3);const e=q;pi.lerp(pu,e);pi.y+=sin(e*PI)*1.5;pi.z+=sin(e*PI)*1.1}mo.position.copy(pi);qb.setFromAxisAngle(Y,mP.q>0?lerp(0,smal()?-.05:-.16,q):sin(t*.7)*.16+mx*.3);mo.quaternion.copy(rk.quaternion).slerp(qa.identity(),q).multiply(qb);if(mP.q>=1&&mq<1){fx('hop',{vol:.3});stof.stoot({x:pu.x,y:.15,z:pu.z,s:.7,a:.5,duur:.7,kleur:W.stof});L.buiten?.()}mq=mP.q}
  if(confetti&&!confetti(dt))confetti=null;
 }
 var kT=9;
 function pm(e){const b=wrap.getBoundingClientRect();mxD=klem((e.clientX-b.left)/b.width*2-1,-1,1)*(RUSTIG?.3:1);myD=klem(1-(e.clientY-b.top)/b.height*2,-1,1)*(RUSTIG?.3:1)}wrap.addEventListener('pointermove',pm);
 const wacht=(s,f)=>{const i=setTimeout(()=>{if(!dood)f()},s*1000);return i};
 /* één keer klein tekenen: shaders en plaatjes staan dan klaar en de vlucht hapert niet */
 function warm(w){const z=[...voorbij.map(p=>p.o),w?.g,rm,komeet].filter(Boolean).map(o=>[o,o.visible]),k=!komeet.parent,rt=new THREE.WebGLRenderTarget(32,32,{type:THREE.HalfFloatType,samples:gl?4:0});z.forEach(([o])=>{o.visible=true});if(k)rm.add(komeet);try{echt.setRenderTarget(gl?rt:null);echt.render(sc,cm)}catch{}echt.setRenderTarget(null);if(k)rm.remove(komeet);z.forEach(([o,v])=>{o.visible=v});rt.dispose()}
 W2=await bouw(0);if(dood)return null;W2.n=0;warm(W2);wrap.classList.remove('laadt');live=true;pas();
 return{S,pas,
  /* volgende planeet klaarzetten; Moni springt weer naar binnen */
  async planeet(i){const n=i%5;if(W2&&W2.n!==n){ruimOp(W2);W2=null}for(const p of voorbij){p.aan=false;p.r=0;p.o.visible=false}prog=progD=0;R.tank(0);if(doel){rm.remove(doel);doel=null}
   if(mP.d){feel('blij',1.5);mP.d=0;fx('hop',{vol:.35});wacht(.75,()=>fx('luik',{vol:.4}))}
   doel=planeet(n,64);doelP=doelD=0;rm.add(doel);const nw=!W2,w=W2||await bouw(n);if(dood)return;w.n=n;w.stof=['#ffd9a8','#ffffff','#c9b0ff','#ffd6ea','#f2faff'][n];W2=w;lucht.u.B.value=nev[(i+0)%2];lucht.u.kB.value.set(['#ffffff','#ffffff','#d8c8ff','#ffd8ec','#c8f4ff'][n]);
   if(nw)warm(w)},
  goed(n){R.tank(n);S.cheer(1.2);feel('juichen',1.3);progD=(n-1)/7;astD=n>=3&&n<=6?1:0;
   if(st=='grond'){st='start';tt=0;altV=alt=0;fx('grom',{vol:.85,wissel:0});wacht(.7,()=>fx('suis',{vol:.55}));KN().muziek('avontuur',{vol:.3})}
   else{boost=1.3;fx('suis',{vol:.3,toon:1.15+n*.03});schud(.03);for(const p of voorbij)if(p.na==n-1&&!p.aan){p.aan=true;p.r=0}if(n==5){kT=0;rm.add(komeet)}}},
  mis(){hap=1.15;S.shake();feel('oeps',2);fx('sputter',{vol:.5});wacht(.35,()=>fx('puf',{vol:.4,toon:.9}));poef(8,'#9a8cb4',{s:.45,groei:2.2});if(st=='grond')sqV=-1.6},
  land(){st='aan';tt=0;progD=1;S.cheer(1.6);lucht.u.wk.value.set(W2.licht.hs);fx('grom',{vol:.5,toon:1.2,wissel:0})},
  uit(){mP.open=true;fx('luik',{vol:.45});wacht(.35,()=>{mP.d=1;mP.open=false;fx('hop',{vol:.45})})},
  feest(){feel('juichen',4);S.cheer(2.6);W.feest(3.5);confetti=RUSTIG?null:KLX.beeld.confetti(S,{plek:V(0,7,1.5),breed:smal()?6:14,n:Z?90:190,duur:4.5})},
  _:{toestand:()=>({st,alt,v,prog,tt,moni:mP.q,frames:0}),spring(n){alt=n},S,get W(){return W},R},
  dispose:weg}
 function weg(){if(dood)return;dood=true;wrap.removeEventListener('pointermove',pm);echt.toneMapping=oud[0];echt.toneMappingExposure=oud[1];ruimOp(W2);gl?.weg();S.dispose()}
}
/* ---------- sommen ---------- */
const Rn=n=>Math.floor(rnd()*n),NIV=[{n:'Plus en min tot 20',d:'7-8 jaar',v:'8 + 5'},{n:'De tafels',d:'8-10 jaar',v:'6 × 7'},{n:'Mix: tafels, delen en tot 100',d:'10-11 jaar',v:'56 ÷ 8'}];
function maakSom(lvl,qn){
 if(qn%4==0){ // knikkerpot-sommen
  if(lvl==0){const a=10+Rn(11),b=1+Rn(a-2);return{q:`Moni heeft ${a} knikkers in zijn pot. Er ${b==1?'rolt':'rollen'} er ${b} uit. Hoeveel blijven er over?`,a:a-b,s:`${a} − ${b} = ${a-b}`}}
  if(lvl==1){const a=2+Rn(5),b=2+Rn(8);return{q:`Moni krijgt elke dag ${a} knikkers. Hoeveel heeft hij na ${b} dagen?`,a:a*b,s:`${b} × ${a} = ${a*b}`}}
  const b=5*(2+Rn(15));return{q:`De pot heeft 100 knikkers. Moni heeft er al ${b} gebruikt. Hoeveel zijn er nog over?`,a:100-b,s:`100 − ${b} = ${100-b}`}}
 if(lvl==0){if(Rn(2)){const a=1+Rn(12),b=1+Rn(20-a);return{q:`${a} + ${b} = ?`,a:a+b,s:`${a} + ${b} = ${a+b}`}}const a=5+Rn(16),b=1+Rn(a);return{q:`${a} − ${b} = ?`,a:a-b,s:`${a} − ${b} = ${a-b}`}}
 if(lvl==1){const a=2+Rn(9),b=1+Rn(10);return{q:`${a} × ${b} = ?`,a:a*b,s:`${a} × ${b} = ${a*b}`}}
 const t=Rn(3);if(t==0){const a=2+Rn(9),b=2+Rn(9);return{q:`${a} × ${b} = ?`,a:a*b,s:`${a} × ${b} = ${a*b}`}}
 if(t==1){const a=2+Rn(9),b=2+Rn(9);return{q:`${a*b} ÷ ${b} = ?`,a,s:`${a*b} ÷ ${b} = ${a}`}}
 const a=10+Rn(60),b=5+Rn(min(35,96-a));return Rn(2)?{q:`${a} + ${b} = ?`,a:a+b,s:`${a} + ${b} = ${a+b}`}:{q:`${a+b} − ${b} = ?`,a,s:`${a+b} − ${b} = ${a}`}
}
function maakOpties(a){const o=new Set([a]),d=[1,-1,2,-2,10,-10,3,-3,5];while(o.size<4){const v=a+d[Rn(d.length)];if(v>=0)o.add(v)}const l=[...o];for(let i=3;i>0;i--){const j=Rn(i+1);[l[i],l[j]]=[l[j],l[i]]}return l}
/* ---------- het spel ---------- */
G.rekenen=el=>{
 const ui=shell3d(el,`<span>Planeet <b id="pl">1</b></span><span>Goed: <b id="gd">0</b>/8</span><span>Foutjes: <b id="ft">0</b></span>`),$=ui.$$,wrap=ui.wrap;wrap.classList.add('rrk','laadt');
 wrap.insertAdjacentHTML('beforeend',`<div class="rr-dash weg" id="rq"><div class="rr-tank" role="img" aria-label="Brandstof">${KL.map(k=>`<i style="--k:${k}"></i>`).join('')}</div><div class="rr-scherm" id="rs" aria-live="polite"><p id="rqq"></p><small id="rqs"></small></div><div class="rr-knop" id="rqa">${[1,2,3,4].map(i=>`<button type="button"><small aria-hidden="true">${i}</small><span></span></button>`).join('')}</div></div>`);
 const rq=$('#rq'),rs=$('#rs'),qq=$('#rqq'),kn=[...$('#rqa').children],tank=[...wrap.querySelectorAll('.rr-tank i')],tm=new Set();
 const zij=()=>matchMedia('(max-height:480px) and (min-width:560px)').matches;let ruim=null,wil=0,M=null,dicht=false,lvl=0,pl=0,good=0,mist=0,queue=[],cur=null,lock=true,qn=0,gehad=new Set(),pname='';
 const na=(ms,f)=>{const i=setTimeout(()=>{tm.delete(i);if(!dicht)f()},ms);tm.add(i)};
 const hud=()=>{$('#pl').textContent=pl+1;$('#gd').textContent=good;$('#ft').textContent=mist;tank.forEach((t,i)=>t.classList.toggle('v',i<good))};
 const onder=()=>{if(zij())return ui.ov.hidden&&rq.classList.contains('weg')?0:wrap.clientWidth*.48;if(!ui.ov.hidden){const l=ui.ov.classList.contains('rr-eind')?parseFloat(ui.ov.style.getPropertyValue('--eh'))||200:(ui.ov.querySelector('.rr-kies')?.offsetHeight||0)+30;return l}return rq.classList.contains('weg')?0:rq.offsetHeight};
 const paneel=aan=>{rq.classList.toggle('weg',!aan);M?.pas()};
 function kies(){
  // een som die fout ging komt na twee andere sommen terug, en altijd nog vóór de landing
  queue.forEach(x=>x.w--);const i=queue.findIndex(x=>x.w<=0||8-good<=queue.length);if(i>=0&&!(queue[i].som===cur&&queue.length>1))return queue.splice(i,1)[0].som;
  let s,t=0;qn++;do{s=maakSom(lvl,qn)}while(gehad.has(s.s)&&t++<25);gehad.add(s.s);if(gehad.size>24)gehad.clear();return s}
 function vraag(){cur=kies();rs.classList.remove('ja');qq.textContent=cur.q;const lang=cur.q.length>18;qq.className=lang?'lang':'';void qq.offsetWidth;qq.classList.add('op');$('#rqs').textContent='';const o=maakOpties(cur.a);kn.forEach((b,i)=>{b.className='';b.dataset.v=o[i];b.children[1].textContent=o[i]});lock=false;paneel(true)}
 function knikker(b,i){if(RUSTIG)return;const w=wrap.getBoundingClientRect(),a=b.getBoundingClientRect(),c=tank[i].getBoundingClientRect(),d=document.createElement('div');d.className='rr-vlieg';d.style.setProperty('--k',KL[i]);const x=a.left+a.width/2-w.left,y=a.top-w.top+20,X=c.left+c.width/2-w.left,Y=c.top+c.height/2-w.top;wrap.append(d);d.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${(x+X)/2}px,${min(y,Y)-90}px) scale(1.4)`,offset:.5,easing:'ease-in'},{transform:`translate(${X}px,${Y}px) scale(.75)`}],{duration:430,easing:'ease-out'}).onfinish=()=>d.remove()}
 function antwoord(b){
  if(lock||!M)return;lock=true;const v=+b.dataset.v;
  if(v===cur.a){const i=good++;b.classList.add('ja');rs.classList.add('ja');qq.textContent=cur.s;qq.className=cur.s.length>18?'lang':'';KN().goed(i);knikker(b,i);na(RUSTIG?0:400,()=>{hud();KN().munt(i)});M.goed(good);
   if(good>=8){na(1000,()=>{paneel(false);M.land()});return}
   if(good==1){na(800,()=>paneel(false));na(3000,vraag)}else na(1050,vraag)}
  else{mist++;b.classList.add('nee');kn.forEach(x=>{if(+x.dataset.v===cur.a)x.classList.add('ja')});qq.textContent=cur.s;qq.className='';$('#rqs').textContent='Bijna! Deze komt straks nog een keer.';KN().mis();M.mis();queue.push({som:cur,w:3});hud();na(2300,vraag)}
 }
 kn.forEach(b=>b.onclick=()=>antwoord(b));
 const geland=()=>{KN().sfeer(PAD+'fx/ruimte.wav',{vol:.05});na(550,()=>M.uit())},buiten=()=>{KN().win();M.feest();na(1900,()=>{const stars=mist==0?3:mist<=2?2:1;ui.ov.className='sledov rr-eind';
   roundEnd(ui.ov,{title:`Geland op de ${pname}!`,stars,body:`8 sommen goed${mist?` en ${mist} foutje${mist>1?'s':''}. Daar leer je van.`:', zonder foutjes!'}`,nextLabel:'Naar de volgende planeet',next:()=>{pl++;start()}});
   const eh=()=>{const h=[...ui.ov.children].filter(x=>!x.classList.contains('bigstars')).reduce((s,x)=>s+x.offsetHeight+8,0)+34;ui.ov.style.setProperty('--eh',h+'px')};eh();M.pas();for(let i=0;i<stars;i++)na(120+i*180,()=>KN().ster(i))})};
 async function start(){lock=true;good=0;mist=0;queue=[];cur=null;pname=N[pl%5];hud();M.pas();const t=M.planeet(pl);ui.say('Op weg!',`Naar de ${pname}. Vul de tank!`,'#ff6b4a');await t;if(dicht)return;na(450,vraag)}
 function menu(){ui.ov.hidden=false;ui.ov.className='sledov';ui.ov.innerHTML=`<div class="rr-titel"><h3>Rekenraket</h3><p>Elke goede som geeft brandstof.</p></div><div class="rr-kies">${NIV.map((n,i)=>`<button type="button" data-l="${i}"><i aria-hidden="true">${n.v}</i><b>${n.n}</b><small>${n.d}</small></button>`).join('')}</div>`;
  ui.ov.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.l;KN().klik();if(!M){wil=1;b.classList.add('gek');return}ui.ov.hidden=true;start()});ui.ov.querySelector('[data-l]').focus({preventScroll:true})}
 const kd=e=>{if(lock||rq.classList.contains('weg')||e.repeat)return;const n=+e.key;if(n>=1&&n<=4){const b=kn[n-1];b.classList.add('in');setTimeout(()=>b.classList.remove('in'),120);b.click()}};document.addEventListener('keydown',kd);
 menu();KN().laad('marimba','kalimba','glockenspiel');for(const f of ['grom','suis','sputter','puf','land','hop','luik','motor'])KN().halen(PAD+'fx/'+f+'.wav');KN().muziek('rustig',{vol:.28});
 toneel(wrap,{onFail:ui.fail,onder,zij,open:f=>{ruim=f},geland,buiten}).then(m=>{if(!m)return dicht||ui.fail();if(dicht)return m.dispose();M=m;t.M=m;if(wil){ui.ov.hidden=true;start()}}).catch(e=>{console.error(e);dicht||ui.fail(e)});
 const t=G.rekenen._t={get som(){return cur},get klaar(){return!lock},ga(n){pl=n;ui.ov.hidden=true;return start()},landen(){good=8;lock=true;paneel(false);M.goed(8);M.land()},get stand(){return{lvl,pl,good,mist,rij:queue.length}},goed(){kn.find(b=>+b.dataset.v===cur.a).click()},fout(){kn.find(b=>+b.dataset.v!==cur.a).click()},maakSom,maakOpties,M:null};
 return()=>{dicht=true;ruim?.();tm.forEach(clearTimeout);document.removeEventListener('keydown',kd);KN().stop();M?.dispose();ui.close()}
};
