/* Gevoelens-memory: een magische tafel in een dekenhut vol lampjes. Op de kaarten staat Moni zelf (opnamen van het 3D-model).
   Vind je een paar, dan doet Moni het gevoel voor en springt er een lichtje aan in een potje. */
const {THREE,stage,canvasTex,feel,bot}=window.Moni.kit,{G,roundEnd,shell3d}=window.KLX,B=()=>window.KLX.beeld,K=()=>window.KLX.klank;
const MED=new URL('../media/memory/',import.meta.url).href,RUST=matchMedia('(prefers-reduced-motion:reduce)').matches;
const klem=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glad=x=>{x=klem(x);return x*x*(3-2*x)},R=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
const GEVOEL={
 blij:{t:'Blij',c:'#ffc23c',tip:'Waar word jij blij van? Ik van buiten spelen en samen lachen!'},
 boos:{t:'Boos',c:'#ff6b4a',tip:'Boos zijn mag. Wat helpt jou? Diep ademhalen of even iets anders doen.'},
 verdrietig:{t:'Verdrietig',c:'#4fb0ec',tip:'Als ik verdrietig ben, praat ik met iemand die ik vertrouw.'},
 bang:{t:'Bang',c:'#b35bd9',tip:'Zie je online iets engs? Klik het weg en praat erover met een volwassene die je vertrouwt.'},
 verbaasd:{t:'Verbaasd',c:'#3fc4a0',tip:'Wow! Niet alles wat je online ziet is echt. Even checken.'},
 moe:{t:'Moe',c:'#8a86c8',tip:'Moe? Dan is het tijd voor pauze. Ook van schermen.'},
 denken:{t:'Nadenken',c:'#ff8fb1',tip:'Eerst even nadenken, dan pas iets delen of klikken.'},
 gek:{t:'Gek doen',c:'#7dd35a',tip:'Samen gek doen is leuk, als iedereen het grappig vindt!'}
};
const ALLE=Object.keys(GEVOEL);
document.querySelector('#me-css')||document.head.insertAdjacentHTML('beforeend',`<style id="me-css">
.me{background:#3a1c2c!important}
.me .gbub{left:clamp(10px,3vw,44px);top:clamp(10px,3vh,34px);max-width:min(340px,34vw);background:linear-gradient(#fffdf6,#fff1d8);border:0;border-radius:24px;padding:14px 18px 15px;box-shadow:0 0 0 3px var(--c),0 0 0 6px #fff6dc,0 14px 34px rgba(40,5,30,.45);font-size:17px;line-height:1.35;transform:translateY(-14px) scale(.94);transform-origin:80% 100%;transition:opacity .25s,transform .4s cubic-bezier(.2,1.7,.4,1)}
.me .gbub.in{transform:none}.me .gbub b{font-size:25px;line-height:1.15;color:#3a1450;filter:none}.me .gbub b:before{content:"";display:inline-block;width:15px;height:15px;border-radius:50%;background:var(--c);margin-right:9px;box-shadow:0 0 12px var(--c),inset 0 2px 3px rgba(255,255,255,.7)}
.me .sledov{inset:auto 0 clamp(10px,2.4vh,24px);margin:auto;width:min(620px,calc(100% - 20px));max-height:calc(100% - 20px);padding:16px 20px 18px;gap:7px;border-radius:30px;color:#3a1450;background:linear-gradient(#fffdf6,#ffeecd);box-shadow:0 0 0 4px #f3b93c,0 0 0 8px #fff3c9,0 20px 50px rgba(40,5,30,.55);animation:me-op .55s cubic-bezier(.2,1.5,.4,1) both}
@keyframes me-op{from{opacity:0;transform:translateY(60px) scale(.94)}}
.me .sledov h3{text-shadow:none;font-size:clamp(23px,4.6vw,32px);line-height:1.1;color:#5b2390}.me .sledov p{margin:0;font-size:16.5px;max-width:520px}.me .bigstars{font-size:42px;color:#e8d3b4}.me .bigstars .on{color:#ffb91f;text-shadow:0 3px 0 #c97a00,0 0 16px rgba(255,190,40,.7);display:inline-block;animation:me-st .6s cubic-bezier(.2,2,.4,1) both}.me .bigstars span:nth-child(2){animation-delay:.18s!important}.me .bigstars span:nth-child(3){animation-delay:.36s!important}
@keyframes me-st{from{transform:scale(0) rotate(-90deg)}}.me .sledov .yawn{background:#efe2ff;color:#3a1450}
.me-rij{display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin:7px 0 2px}.me-rij button{width:54px;height:54px;border-radius:50%;border:3px solid var(--k);background-size:172%;background-position:50% 43%;box-shadow:0 4px 0 color-mix(in srgb,var(--k) 60%,#3a1450);transition:transform .18s cubic-bezier(.2,1.8,.4,1);cursor:pointer}.me-rij button:hover{transform:translateY(-4px)}.me-rij button[aria-pressed=true]{transform:scale(1.2);box-shadow:0 0 0 4px #fff,0 0 18px 6px var(--k)}
.me .ovrow{margin-top:5px}.me .sledov .me-zeg{min-height:44px;display:grid;place-items:center;font-size:16px;line-height:1.3}
@media (max-width:760px) and (min-height:481px){.me .gbub{left:10px;right:10px;top:10px;max-width:none;padding:9px 14px 10px;font-size:15.5px}.me .gbub b{font-size:20px}.me-rij{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;width:100%}.me-rij button{width:100%;height:auto;aspect-ratio:1;min-height:0;border-width:2px}.me .sledov{padding:12px 12px 14px}.me .ovrow{flex-wrap:nowrap}.me .ovrow button{font-size:16px;padding:0 15px;white-space:nowrap}}
@media (max-width:430px) and (min-height:481px){.me-rij{grid-template-columns:repeat(4,56px);justify-content:center;gap:7px 12px}}
@media (max-height:480px){.me .gbub{max-width:30vw;font-size:13.5px;padding:8px 12px;border-radius:18px}.me .gbub b{font-size:18px}.me .sledov{inset:8px 8px 8px auto;margin:0;width:min(404px,52%);padding:8px 12px;gap:4px;justify-content:safe center;overflow:auto}.me .sledov h3{font-size:21px}.me .sledov p{font-size:14px}.me .bigstars{font-size:26px}.me-rij{margin:2px 0;display:grid;grid-template-columns:repeat(8,44px);gap:3px}.me-rij button{width:44px;height:44px;border-width:2px}.me-rij button[aria-pressed=true]{transform:scale(1.08)}.me .sledov .me-zeg{min-height:36px;font-size:13.5px}.me .ovrow button{min-height:44px;font-size:15px;padding:0 14px}}
@media (prefers-reduced-motion:reduce){.me .sledov,.me .bigstars .on{animation:none}}
</style>`);

/* ---------- Moni's lijf: elk gevoel een eigen houding, met een duidelijk gezicht ---------- */
const GEZ={blij:'mouthSmile 1.5,jawOpen_ .5,browInnerUp_ .5,cheekSquint .8,browOuterUp .6',boos:'browDown 1.25,noseSneer 1.6,mouthFrown 1.7,mouthStretch .8,eyeSquint 1.3,jawForward_ .3,mouthShrugLower_ .6,eyeBlink .3',verdrietig:'mouthFrown 2.1,browInnerUp_ 2.2,mouthShrugLower_ 1,eyeLookDown .7,eyeBlink .25,mouthPucker_ .3',bang:'eyeWide 1.8,mouthStretch 1.8,mouthFrown .8,browInnerUp_ 2,jawOpen_ .35',verbaasd:'eyeWide 1.8,browOuterUp 1.8,browInnerUp_ 1.8,jawOpen_ 1.2,mouthFunnel_ .9',moe:'eyeBlink .68,jawOpen_ .5,mouthFunnel_ .4,browInnerUp_ 1.2',denken:'eyeLookUp 1,mouthPucker_ .9,mouthLeft_ 1.2,browDownLeft_ 1.4,browOuterUpRight_ 1.8,eyeLookOutRight_ .6,eyeLookInLeft_ .6',gek:'mouthSmile 1.2,tongueOut_ 1.4,jawOpen_ .75,eyeBlinkLeft_ 1,eyeWideRight_ 1.2,browOuterUpRight_ 1.6',juich:'mouthSmile 1.4,jawOpen_ 1,browInnerUp_ .8,browOuterUp 1,cheekSquint .6'};
for(const k in GEZ){const o={};for(const d of GEZ[k].split(',')){const [n,v]=d.split(' ');if(n.endsWith('_'))o[n.slice(0,-1)]=+v;else o[n+'Left']=o[n+'Right']=+v}GEZ[k]=o}
function lijf(){
 const oor={},NUL=()=>({ol:0,or:0,lo:0,lv:0,le:0,ro:0,rv:0,re:0,x:0,y:0,z:0,dy:0,h:0,s:0}),nu=NUL(),fing={L:[],R:[]},koppen=[],D=new THREE.Matrix4(),M=new THREE.Matrix4(),I=new THREE.Matrix4(),v=new THREE.Vector3(),E=new THREE.Euler(0,0,0,'YXZ'),H={L:new THREE.Matrix4(),R:new THREE.Matrix4()};let bekend=null,gez=0,gezK='blij',wens=null;
 const lees=m=>{if(bekend===m)return;bekend=m;const re=/^DEF-(f_|thumb|palm)/;m.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences)koppen.push(o);if(o.isBone&&re.test(o.name)&&!re.test(o.parent?.name||'')){const s=/L$/.test(o.name)?'L':/R$/.test(o.name)?'R':0;if(s)fing[s].push(o)}const e=/^DEF-ear\.?([LR])$/.exec(o.name);if(e)oor[e[1]]=[o,o.quaternion.clone()]})};
 return{los(){for(const s in oor)oor[s][0].quaternion.copy(oor[s][1])},gezicht(k){wens=k;if(k)gezK=k},
  /* doel: lo ro = arm opzij omhoog, lv rv = arm naar voren, le re = elleboog, x y z = lijf, dy = omhoog, h = hurken, s = uitrekken */
  zet(dt,doel,m,plek,draai,schaal,snel=11){lees(m);const q=1-Math.exp(-snel*dt);for(const k in nu)nu[k]+=((doel[k]||0)-nu[k])*(k=='dy'||k=='s'?1-Math.exp(-24*dt):q);
   const {B:b,rot,LAT,FWD}=bot;m.position.set(plek.x,plek.y+nu.dy*schaal-nu.h*.12*schaal,plek.z);m.quaternion.setFromEuler(E.set(nu.x,draai+nu.y,nu.z));m.scale.set(schaal*(1-nu.s*.5),schaal*(1+nu.s),schaal*(1-nu.s*.5));m.updateMatrixWorld(true);
   for(const s of 'LR')H[s].copy(b['hd'+s].matrixWorld);
   for(const [s,o,vo,e] of [['L',nu.lo,nu.lv,nu.le],['R',nu.ro,nu.rv,nu.re]]){rot(b['ar'+s],FWD,o*b['ar'+s].side);rot(b['ar'+s],LAT,vo);rot(b['fa'+s],LAT,e)}
   for(const s in oor){oor[s][0].quaternion.copy(oor[s][1]);rot(oor[s][0],FWD,-(s=='L'?nu.ol:nu.or)*b['ar'+s].side)}
   if(nu.h>.01){rot(b.thL,LAT,-.95*nu.h);rot(b.thR,LAT,-.95*nu.h);rot(b.shL,LAT,1.5*nu.h);rot(b.shR,LAT,1.5*nu.h)}
   for(const s of 'LR'){const h=b['hd'+s];h.updateWorldMatrix(true,false);D.copy(H[s]).invert().premultiply(h.matrixWorld);for(const f of fing[s]){f.updateWorldMatrix(true,false);M.multiplyMatrices(D,f.matrixWorld);I.copy(f.parent.matrixWorld).invert();M.premultiply(I);M.decompose(f.position,f.quaternion,v)}}
   gez+=((wens?1:0)-gez)*(1-Math.exp(-8*dt));if(gez>.01){const X=GEZ[gezK];for(const o of koppen){const d=o.morphTargetDictionary,f=o.morphTargetInfluences;for(const n in d){const i=d[n];f[i]=f[i]*(1-gez*(n in X||!/Blink/.test(n)?1:.0))+(X[n]||0)*gez}}}}}
}
/* bewegingen bij elk gevoel, u = seconden sinds het begin */
const DOE={
 blij:u=>({ol:Math.sin(u*10.4)*.12,or:Math.sin(u*10.4)*.12,lo:1.35+Math.sin(u*9)*.2,ro:1.35-Math.sin(u*9)*.2,le:-.5,re:-.5,dy:Math.abs(Math.sin(u*5.2))*.2,z:Math.sin(u*5.2)*.09,s:Math.sin(u*10.4+1)*.03}),
 boos:u=>({ol:.4+Math.sin(u*18)*.05,or:.4-Math.sin(u*18)*.05,lo:.5,lv:.25-Math.max(0,Math.sin(u*9))*.5,le:-1.9,ro:.5,rv:.25-Math.max(0,-Math.sin(u*9))*.5,re:-1.9,x:.02,y:Math.sin(u*4.5)*.18,z:Math.sin(u*9)*.05,dy:Math.max(0,Math.sin(u*9))*.07,h:.15}),
 verdrietig:u=>({ol:.85,or:.85,lo:-.15,ro:-.15,lv:-.3,rv:-.3,le:-.3,re:-.3,x:.04+Math.max(0,Math.sin(u*7))*.03,z:Math.sin(u*1.5)*.08,dy:-.03,s:-.03}),
 bang:u=>({ol:1.05+Math.sin(u*40)*.04,or:1.05+Math.sin(u*37)*.04,lo:.1,ro:.1,lv:-1.1,rv:-1.1,le:-1.95,re:-1.95,x:-.08,y:Math.sin(u*1.8)*.3,z:Math.sin(u*46)*.018,dy:Math.sin(u*39)*.008-.05,h:.35}),
 verbaasd:u=>({ol:-.28,or:-.28,lo:.45,ro:.45,lv:-.85,rv:-.85,le:-1.9,re:-1.9,x:-.2,dy:u<.5?Math.sin(u/.5*PI)*.42:0,s:u<.5?.1:0}),
 moe:u=>({ol:.6,or:.75,lo:-.1,ro:.1,rv:-1.1*glad(Math.sin(u*1.1)*2),re:-.2-1.7*glad(Math.sin(u*1.1)*2),z:Math.sin(u*1.3)*.17,x:-.02+Math.max(0,Math.sin(u*2.6))*.06,dy:-.06,h:.2}),
 denken:u=>({ol:.4,or:-.12,ro:.05,rv:-1.12,re:-1.9+Math.sin(u*7)*.07,lo:-.1,le:-.4,z:-.17,y:-.28+Math.sin(u*1.2)*.12}),
 gek:u=>({ol:.5+Math.sin(u*14)*.5,or:.5-Math.sin(u*14)*.5,lo:.9+Math.sin(u*13)*.6,ro:.9-Math.sin(u*13)*.6,le:-1+Math.sin(u*15)*.5,re:-1-Math.sin(u*15)*.5,z:Math.sin(u*8)*.24,y:u<.9?glad(u/.9)*PI*2:Math.sin(u*6)*.3+PI*2,dy:Math.abs(Math.sin(u*8))*.14}),
 juich:u=>{const m=(u/1.6|0)%3;return{lo:m==1?.4+Math.sin(u*8)*1:1.35+Math.sin(u*12)*.15,ro:m==1?.4-Math.sin(u*8)*1:1.35-Math.sin(u*12)*.15,le:m==2?-1.6:-.5,re:m==2?-1.6:-.5,dy:Math.abs(Math.sin(u*6))*(m==0?.36:.16),z:Math.sin(u*6)*.13,y:m==2?Math.sin(u*4)*.6:0,s:Math.sin(u*12+1)*.035}},
 mis:u=>({lo:.45,ro:.45,lv:-.2,rv:-.2,le:-1.5,re:-1.5,y:Math.sin(u*9)*.2*klem(1-u),z:.05}),
 zwaai:u=>({ro:1.45,re:-.7-Math.sin(u*11)*.35,lo:.1,z:.06,dy:Math.abs(Math.sin(u*4))*.05}),
 geef:u=>({lo:.6,ro:.6,lv:-.9+Math.sin(u*22)*.18,rv:-.9-Math.sin(u*22)*.18,le:-.7,re:-.7,x:.06}),
 rust:u=>({lo:.06+Math.sin(u*1.7)*.03,ro:.06+Math.sin(u*1.7)*.03,le:-.25,re:-.25,z:Math.sin(u*.9)*.025,s:Math.sin(u*1.9)*.008})
};
/* elk gevoel een eigen klankje */
const KLINK={
 blij:n=>[72,76,79,84].forEach((m,i)=>n('marimba',m,{na:i*.09,vol:.7})),
 boos:n=>{n('timpani','C2',{vol:.6});n('timpani','C2',{na:.18,vol:.6});n('acoustic_bass','E2',{na:.36,vol:.7})},
 verdrietig:n=>[76,74,71,69].forEach((m,i)=>n('pan_flute',m,{na:i*.24,vol:.3,duur:.3})),
 bang:n=>{for(let i=0;i<9;i++)n('pizzicato_strings',i%2?64:63,{na:i*.07,vol:.3+i*.03})},
 verbaasd:n=>[60,64,67,72,76,79,84,88].forEach((m,i)=>n('orchestral_harp',m,{na:i*.035,vol:.5})),
 moe:n=>[72,67,64,60].forEach((m,i)=>n('celesta',m,{na:i*.33,vol:.5})),
 denken:n=>[67,70,69,74].forEach((m,i)=>n('vibraphone',m,{na:i*.2,vol:.45})),
 gek:n=>{K().fx('a_spring_08',{vol:.5});[72,66,79,61,84].forEach((m,i)=>n('marimba',m,{na:.15+i*.1,vol:.55}))}
};

function tafel(wrap,L){
 let S=null,dood=false,t0=0,kaarten=[],open=[],slot=true,zetten=0,gevonden=0,paren=6,ronde=0,KOL=6,RIJ=2,modus='wacht',kies=-1,toets=false,muis=null,zweef=null,doe='rust',doeT=0,doeTot=0,licht=0,lichtK=new THREE.Color('#ffc27a'),conf=[],paneel=null,tl=[],deel=0,wis=0,laatst=0,uitgelegd=false;
 const na=(ms,f)=>{const i=setTimeout(()=>{tl=tl.filter(x=>x!=i);if(!dood)f()},ms);tl.push(i);return i};
 S=stage(wrap,{bg:0x3a1c2c,fov:30,hemi:.72,sun:1.35,frame,pose:moni,resize:()=>indeling(true),onFail:L.onFail});if(!S)return null;
 const echt=S.r,oud=[echt.toneMapping,echt.toneMappingExposure];echt.toneMapping=THREE.NeutralToneMapping;echt.toneMappingExposure=1;
 const {sc,cm,sun}=S,b=B(),zuinig=b.zuinig;b.omgeving(S,.4);const glo=zuinig?null:b.gloed(S,{sterkte:.2,straal:.55,drempel:1.02});if(glo)for(const x of [glo.composer.renderTarget1,glo.composer.renderTarget2])x.samples=4;
 sun.color.set('#ffe1b4');sun.position.set(-4.5,11,5);sun.shadow.mapSize.setScalar(zuinig?1024:2048);sun.shadow.radius=6;Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.camera.updateProjectionMatrix();
 const gevL=new THREE.PointLight('#ffc27a',0,14,1.4);sc.add(gevL);const lant=new THREE.PointLight('#ff9d4a',5,9,1.6);sc.add(lant);
 const TL=new THREE.TextureLoader(),laad=n=>new Promise(k=>TL.load(MED+n+'.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;k(t)},undefined,()=>k(null)));
 const vlek=canvasTex(128,128,(g,w)=>{const v=g.createRadialGradient(64,64,1,64,64,64);v.addColorStop(0,'#fff');v.addColorStop(.2,'rgba(255,255,255,.55)');v.addColorStop(.55,'rgba(255,255,255,.13)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,w)});
 const add=(g,m,x=0,y=0,z=0,p=sc,sch=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sch;p.add(o);return o};
 const gloei=(k,m,a,p=sc)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:vlek,color:k,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(m);p.add(s);return s};
 const goud=new THREE.MeshStandardMaterial({color:'#f4b740',metalness:.85,roughness:.26,emissive:'#6b3a00',emissiveIntensity:.25}),hout=new THREE.MeshStandardMaterial({color:'#7a3f22',roughness:.5});
 /* de hut: geschilderd, met lampjes die fonkelen */
 const achterM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},v:{value:new THREE.Vector4(1,1,0,0)},t:{value:0},k:{value:new THREE.Color('#fff')},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',fragmentShader:`uniform sampler2D m;uniform vec4 v;uniform float t,a;uniform vec3 k;varying vec2 u;void main(){vec2 q=(u-.5)*v.xy+.5+v.zw;q=clamp(q,vec2(.001),vec2(.999));vec3 c=texture2D(m,q).rgb;float l=dot(c,vec3(.3,.6,.1));float f=smoothstep(.55,.95,l);c*=1.+f*(.32*sin(t*2.1+sin(q.x*70.)*2.4+sin(q.y*44.)*2.)+.1);c=mix(c,c*k*1.35+k*.035,a);float w=smoothstep(1.15,.3,length((u-.5)*vec2(1.25,1.)));c*=mix(.62,1.,w);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const achter=new THREE.Mesh(new THREE.PlaneGeometry(1,1),achterM);achter.frustumCulled=false;achter.renderOrder=-10;achter.visible=false;sc.add(achter);
 /* tafel */
 const blad=new THREE.Group();sc.add(blad);
 const rr=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s};
 const uvs=(g,w,h)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
 function kleed(w,d){return canvasTex(1024,Math.round(1024*d/w),(g,W,H)=>{const q=W/w,v=g.createRadialGradient(W/2,H*.5,20,W/2,H*.5,W*.62);v.addColorStop(0,'#1f8d92');v.addColorStop(.55,'#126a78');v.addColorStop(1,'#0a4058');g.fillStyle=v;g.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){g.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,20,40,.06)';g.fillRect(Math.random()*W,Math.random()*H,R(1,3),R(3,9))}
  const go='#f2c25a',st=(x,y,r,n=5,i=.44)=>{g.beginPath();for(let j=0;j<n*2;j++){const a=j*PI/n-PI/2,l=j%2?r*i:r;g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}g.closePath();g.fill()},maan=(x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.arc(0,0,r,.5,PI*2-.5);g.quadraticCurveTo(-r*.55,0,r*Math.cos(.5),r*Math.sin(.5));g.fill();g.restore()};
  g.strokeStyle=go;g.fillStyle=go;g.shadowColor='rgba(0,20,40,.7)';g.shadowBlur=4;g.shadowOffsetY=2;for(const [i,l] of [[.16,.05],[.25,.02],[.5,.018]]){g.lineWidth=l*q;g.beginPath();g.roundRect(i*q,i*q,W-2*i*q,H-2*i*q,(.55-i*.5)*q);g.stroke()}
  const n=Math.round(w/.42);for(let s=0;s<2;s++)for(let i=1;i<n;i++){const x=i*W/n;i%2?st(x,s?H-.375*q:.375*q,.075*q):(g.beginPath(),g.arc(x,s?H-.375*q:.375*q,.03*q,0,7),g.fill())}const n2=Math.round(d/.42);for(let s=0;s<2;s++)for(let i=1;i<n2;i++){const y=i*H/n2;i%2?st(s?W-.375*q:.375*q,y,.075*q):(g.beginPath(),g.arc(s?W-.375*q:.375*q,y,.03*q,0,7),g.fill())}
  g.globalAlpha=.3;g.lineWidth=.022*q;for(const r of [.95,1.06,.42]){g.beginPath();g.arc(W/2,H/2,r*q,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i*PI/6;g.save();g.translate(W/2+Math.cos(a)*.7*q,H/2+Math.sin(a)*.7*q);g.rotate(a);i%2?st(0,0,.13*q):maan(0,0,.12*q,0);g.restore()}st(W/2,H/2,.36*q,8,.5);g.globalAlpha=1})}
 let bladM=[],TW=0,TD=0,Zm=0;
 function maakTafel(){for(const o of [...blad.children]){blad.remove(o);o.geometry?.dispose();if(o.userData.weg)o.material.map?.dispose(),o.material.dispose()}
  const top=add(uvs(new THREE.ShapeGeometry(rr(TW,TD,.6),10),TW,TD),new THREE.MeshStandardMaterial({map:kleed(TW,TD),roughness:.82}),0,.002,0,blad);top.rotation.x=-PI/2;top.castShadow=false;top.userData.weg=1;
  const rand=add(new THREE.ExtrudeGeometry(rr(TW+.1,TD+.1,.65),{depth:.2,bevelEnabled:true,bevelSize:.09,bevelThickness:.07,bevelSegments:5,curveSegments:12}),hout,0,-.075,0,blad);rand.rotation.x=PI/2;
  const bies=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rr(TW+.02,TD+.02,.62).getPoints(12).slice(0,-1).map(p=>new THREE.Vector3(p.x,0,p.y)),true,'catmullrom',.02),160,.045,8,true),goud,0,.012,0,blad);
  // kwastjes langs de voorkant
  const n=Math.round((TW-1)/.2),kw=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.24,8),goud,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(-TW/2+.55+i*(TW-1.1)/(n-1),-.4,TD/2+.13);o.updateMatrix();kw.setMatrixAt(i,o.matrix)}blad.add(kw);
  // lantaarns in de hoeken
  lantaarn.forEach((l,i)=>l.position.set((i?1:-1)*(TW/2-.42),0,-TD/2+.42));lant.position.set(-TW/2+.5,1,-TD/2+1)}
 const lantaarn=[0,1].map(()=>{const g=new THREE.Group();sc.add(g);add(new THREE.CylinderGeometry(.2,.24,.07,20),goud,0,.035,0,g);add(new THREE.CylinderGeometry(.17,.17,.42,20,1,true),b.glas('#ffe6b8',{opacity:.3}),0,.28,0,g,false);add(new THREE.ConeGeometry(.25,.2,20),goud,0,.59,0,g);add(new THREE.TorusGeometry(.07,.017,8,20),goud,0,.74,0,g);add(new THREE.CylinderGeometry(.09,.1,.17,16),new THREE.MeshStandardMaterial({color:'#fff1d6',emissive:'#ff9a3c',emissiveIntensity:.5}),0,.15,0,g);
  const v=add(new THREE.SphereGeometry(.05,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.7,.5)}),0,.31,0,g,false);v.scale.y=1.9;const s=gloei('#ff9d3c',1.3,.4,g);s.position.y=.32;g.userData={v,s};return g});
 /* potjes: voor elk gevonden paar een lichtje */
 const potG=new THREE.LatheGeometry([[0,0],[.13,0],[.155,.03],[.155,.24],[.11,.3],[.11,.34]].map(p=>new THREE.Vector2(...p)),24),glasM=b.glas('#dff6ff',{opacity:.34}),potten=[];
 for(let i=0;i<8;i++){const g=new THREE.Group();sc.add(g);const p=add(potG,glasM,0,0,0,g,false);p.renderOrder=3;add(new THREE.CylinderGeometry(.125,.125,.06,20),goud,0,.36,0,g);const l=add(new THREE.SphereGeometry(.1,18,14),new THREE.MeshBasicMaterial({color:'#fff'}),0,.15,0,g,false),s=gloei('#fff',1,0,g);s.position.y=.16;l.scale.setScalar(.001);g.userData={l,s,aan:0,w:0};potten.push(g)}
 /* stofjes in het licht */
 const NS=zuinig?40:110,sp=new Float32Array(NS*3),sd=[...Array(NS)].map(()=>[R(-6,6),R(.2,4.5),R(-4,3),R(0,9)]),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const stof=new THREE.Points(sg,new THREE.PointsMaterial({map:vlek,color:'#ffd58a',size:.1,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));stof.frustumCulled=false;sc.add(stof);
 /* vonken en gevoelsdingetjes (traan, Z, vraagteken, wolkje, ster) */
 const teken=(k)=>canvasTex(128,128,g=>{g.translate(64,64);g.lineJoin=g.lineCap='round';const L=(t,k,r)=>{g.font='700 104px Fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=20;g.strokeStyle=r;g.strokeText(t,0,6);g.fillStyle=k;g.fillText(t,0,6)},st=(n,i,k)=>{g.beginPath();for(let j=0;j<n*2;j++){const a=j*PI/n-PI/2,l=j%2?54*i:54;g.lineTo(Math.cos(a)*l,Math.sin(a)*l)}g.closePath();g.fillStyle=k;g.fill()};
  if(k=='ster')st(4,.3,'#fff');if(k=='vijf')st(5,.48,'#fff');
  if(k=='traan'){g.beginPath();g.moveTo(0,-56);g.bezierCurveTo(16,-24,36,-8,36,16);g.arc(0,16,36,0,PI);g.bezierCurveTo(-36,-8,-16,-24,0,-56);const v=g.createLinearGradient(0,-50,0,50);v.addColorStop(0,'#e4f8ff');v.addColorStop(1,'#2c90e6');g.fillStyle=v;g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(-13,14,7,13,.3,0,7);g.fill()}
  if(k=='z')L('z','#e6e4ff','#5a55b0');if(k=='vraag')L('?','#fff','#d2437c');if(k=='uitroep')L('!','#ffe27a','#0b8468');
  if(k=='wolk'){for(const [x,y,r] of [[0,8,34],[-26,14,24],[26,14,24],[-10,-16,24],[14,-12,22]]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='rgba(255,240,230,.95)';g.fill()}}
  if(k=='krul'){g.strokeStyle='#fff';g.lineWidth=13;g.beginPath();for(let i=0;i<50;i++){const a=i*.26,l=i;g.lineTo(Math.cos(a)*l,Math.sin(a)*l)}g.stroke()}});
 const TEK={};for(const k of ['ster','vijf','traan','z','vraag','uitroep','wolk','krul'])TEK[k]=teken(k);
 const poel=[];for(let i=0;i<(zuinig?50:110);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=6;sc.add(s);poel.push({s,l:0,v:new THREE.Vector3()})}let pi=0;
 function stuk(k,p,o={}){const q=poel[pi=(pi+1)%poel.length];q.s.material.map=TEK[k]||vlek;q.s.material.blending=o.licht?THREE.AdditiveBlending:THREE.NormalBlending;q.s.material.color.set(o.k||'#fff');q.s.material.needsUpdate=true;q.s.position.copy(p);q.v.set(o.vx||0,o.vy||0,o.vz||0);q.l=q.d=o.d||1;q.g=o.g||0;q.m=o.m||.3;q.w=o.w||0;q.zw=o.zw||0;q.s.material.rotation=o.r||0;q.s.visible=true}
 const knal=(p,k,n=22,v=3)=>{for(let i=0;i<(zuinig?n*.6:n);i++){const a=R(0,6.28),r=R(.4,1)*v;stuk(i%3?'ster':'vijf',p,{k:i%4?k:'#fff3c0',licht:1,vx:Math.cos(a)*r,vz:Math.sin(a)*r*.6,vy:R(1,3.4),g:5,d:R(.6,1.2),m:R(.12,.34),w:R(-5,5)})}};
 /* kaarten */
 const CW=1,CH=1.19,DIK=.075,vorm=rr(CW,CH,.105),lijfG=new THREE.ExtrudeGeometry(rr(CW-.03,CH-.03,.095),{depth:DIK,bevelEnabled:true,bevelSize:.017,bevelThickness:.017,bevelSegments:3,curveSegments:8});lijfG.translate(0,0,-DIK/2);const vlakG=uvs(new THREE.ShapeGeometry(vorm,8),CW,CH);
 const halo=canvasTex(160,184,(g,w,h)=>{g.shadowColor='#fff';g.shadowBlur=26;g.fillStyle='#fff';for(let i=0;i<3;i++){g.beginPath();g.roundRect(30,30,w-60,h-60,14);g.fill()}}),haloG=new THREE.PlaneGeometry(CW*1.52,CH*1.42);
 const T={value:0},glans=m=>{m.onBeforeCompile=s=>{s.uniforms.T=T;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float T;varying vec3 wP;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat bn=wP.x*.8-wP.z*.6+wP.y*.5-mod(T*4.2,26.)+13.;float go=smoothstep(.12,.5,diffuseColor.r-diffuseColor.b);totalEmissiveRadiance+=diffuseColor.rgb*(exp(-bn*bn*3.)*(.35+1.8*go)+exp(-pow(bn+1.1,2.)*9.)*.5);')};return m};
 const papier=t=>glans(new THREE.MeshPhysicalMaterial({map:t,color:'#d9d6de',roughness:.62,clearcoat:.12,clearcoatRoughness:.3,envMapIntensity:.18,emissive:'#fff',emissiveMap:t,emissiveIntensity:0}));let rugM=null;const voorM={},tex=[];
 function maakKaart(k,i){const g=new THREE.Group(),f=new THREE.Group();g.add(f);const l=add(lijfG,goud,0,0,0,f);l.receiveShadow=false;const v=add(vlakG,voorM[k],0,0,DIK/2+.0185,f),r=add(vlakG,rugM,0,0,-DIK/2-.0185,f);r.rotation.y=PI;v.castShadow=r.castShadow=false;
  const h=add(haloG,new THREE.MeshBasicMaterial({map:halo,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,0,0,f,false);h.renderOrder=1;
  g.userData={k,i,f,h,r:PI,rv:0,doel:PI,klaar:false,hef:0,til:0,ph:R(0,6),wacht:0,bij:0,huis:new THREE.Vector3(),qx:0,qy:0,wieb:0,pop:0,halo:new THREE.Color('#ffe08a')};sc.add(g);return g}
 /* ---------- indeling en camera ---------- */
 const KANT=-.24,rq=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-PI/2-KANT*-1),cam={p:new THREE.Vector3(0,8,8),d:new THREE.Vector3()},camD={p:new THREE.Vector3(),d:new THREE.Vector3()};let eerste=true;
 const GX=1.17,GY=1.47;
 /* zoekt de camera waarmee alle punten binnen het vak (in -1..1) vallen */
 const pc=new THREE.PerspectiveCamera(),vv=new THREE.Vector3();
 function kader(pts,ri,[l,r,o,bo],uit){pc.fov=cm.fov;pc.aspect=cm.aspect;pc.near=.1;pc.far=100;pc.updateProjectionMatrix();const tg=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),tn=Math.tan(pc.fov*PI/360);for(const p of pts)tg.add(p);tg.divideScalar(pts.length);let d=12;
  for(let i=0;i<16;i++){pc.position.copy(tg).addScaledVector(ri,d);pc.lookAt(tg);pc.updateMatrixWorld();let a=9,b2=-9,c=9,e=-9;for(const p of pts){vv.copy(p).project(pc);a=Math.min(a,vv.x);b2=Math.max(b2,vv.x);c=Math.min(c,vv.y);e=Math.max(e,vv.y)}X.setFromMatrixColumn(pc.matrixWorld,0);Y.setFromMatrixColumn(pc.matrixWorld,1);const s=Math.max((b2-a)/(r-l),(e-c)/(bo-o));tg.addScaledVector(X,((a+b2)/2-(l+r)/2)*d*tn*pc.aspect).addScaledVector(Y,((c+e)/2-(o+bo)/2)*d*tn);d*=1+(s-1)*.9}
  uit.p.copy(tg).addScaledVector(ri,d);uit.d.copy(tg);return d}
 const punten=()=>{const x=TW/2-.32,z=TD/2-.3,q=[];for(const s of [-1,1])q.push(new THREE.Vector3(s*x,0,z),new THREE.Vector3(s*x,0,-z+.6),new THREE.Vector3(s*.62,MH,Zm));return q};
 const MS=1.75,MH=2.5;let MY=-1.02;
 const ri=new THREE.Vector3(0,.76,.66).normalize(),rich=new THREE.Vector3();
 function proef(k){KOL=k;RIJ=Math.ceil(paren*2/k);TW=KOL*GX+1.05;TD=RIJ*GY+1.85;Zm=-TD/2-.32;return kader(punten(),rich,vak(),camD)}
 const plat=()=>wrap.clientHeight<480;
 function vak(){const h=wrap.clientHeight||1;if(modus=='eind'&&paneel){return plat()?[-.98,1-2*(paneel.offsetWidth+16)/wrap.clientWidth,-.86,.9]:[-.94,.94,-1+2*(paneel.offsetHeight+26)/h,.93]}return cm.aspect<1?[-.96,.96,-.95,1-2*84/h]:[-.97,.97,-.955,.95]}
 function indeling(vers){if(!S||dood||!wrap.clientWidth)return;const a=cm.aspect;rich.copy(ri);if(a>1.4)rich.set(0,.68,.73).normalize();
  if(modus=='eind'){const p=[],r=ringR();for(let i=0;i<8;i++)p.push(new THREE.Vector3(Math.cos(i*PI/4)*(r+.3),i%2?.35:2.75,Math.sin(i*PI/4)*r*.8));p.push(new THREE.Vector3(0,3.6,0));rich.set(0,.32,.95).normalize();kader(p,rich,vak(),camD)}
  else{const opt=paren==6?[3,4,6]:[4,8],oudK=KOL,oudW=TW;let best=1e9,wie=opt[0];for(const k of opt){const d=proef(k);if(d<best){best=d;wie=k}}proef(wie);if(oudK!=wie||oudW!=TW||!blad.children.length)maakTafel();kaarten.forEach(plaats)}
  // potjes netjes naast Moni op de achterrand
  potten.forEach((p,i)=>{p.visible=i<paren;const h=paren/2,s=i<h?-1:1,j=i<h?h-1-i:i-h,st=Math.min(.46,(TW/2-1.55)/Math.max(1,h-1));p.position.set(s*(.95+j*st),0,-TD/2+.36)});
  const ba=1920/1080,sx=a>ba?1:a/ba,sy=a>ba?ba/a:1;achterM.uniforms.v.value.set(sx*.94,sy*.94,0,a>1.2?-.12:-.03);if(modus=='eind')achterM.uniforms.v.value.w=0;
  if(vers===true&&eerste){cam.p.copy(camD.p).multiplyScalar(1.25);cam.d.copy(camD.d);eerste=false}}
 const ringR=()=>cm.aspect<.8?1.5:2.5;
 function plaats(c){const u=c.userData,n=paren*2,kol=u.i%KOL,r=u.i/KOL|0;u.huis.set((kol-(KOL-1)/2)*GX,.27,(r-(RIJ-1)/2)*GY+.42)}
 /* ---------- spel ---------- */
 const stand=()=>L.hud?.({moves:zetten,found:gevonden,pairs:paren,round:ronde+1});
 function gevoel(k,sec=3.4){doe=k;doeT=0;doeTot=sec;ziel.gezicht(k in GEZ?k:null);if(GEVOEL[k]){licht=1;lichtK.set(GEVOEL[k].c)}}
 function delen(){for(const c of kaarten){sc.remove(c);c.userData.h.material.dispose()}kaarten=[];open=[];gevonden=zetten=0;paren=ronde%2?8:6;modus='deel';slot=true;kies=-1;paneel=null;potten.forEach(p=>p.userData.aan=0);
  const s=ALLE.slice().sort(()=>Math.random()-.5).slice(0,paren),dek=[...s,...s];for(let i=dek.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[dek[i],dek[j]]=[dek[j],dek[i]]}
  kaarten=dek.map((k,i)=>maakKaart(k,i));indeling();kaarten.forEach((c,i)=>{const u=c.userData;u.wacht=.35+i*.075;u.bij=0;c.position.set(0,1.1,Zm+.5);c.scale.setScalar(.001);na(350+i*75,()=>K().fx(MED+'kaart.wav',{vol:.34,toon:.92+i*.02}))});
  gevoel('geef',.35+kaarten.length*.075);na(700+kaarten.length*75,()=>{modus='speel';slot=false;if(!uitgelegd){uitgelegd=true;gevoel('zwaai',1.6);L.zeg?.('Zoek twee dezelfde!','Tik op een kaart.','#ffc23c')}});stand()}
 function draai(c){const u=c?.userData;if(slot||dood||modus!='speel'||!u||u.klaar||open.includes(c))return;u.doel=0;u.rv-=3;open.push(c);laatst=t0;K().fx(MED+'draai.wav',{vol:.5,toon:open.length>1?1.12:1});K().noot('kalimba',GEVOEL[u.k]?[60,62,64,67,69,72,74,76][ALLE.indexOf(u.k)]+12:72,{na:.12,vol:.5});
  for(let i=0;i<6;i++)stuk('ster',c.position,{licht:1,k:'#ffe39a',vx:R(-1.3,1.3),vy:R(.8,2.4),vz:R(-.6,.6),g:3,d:R(.4,.8),m:R(.1,.2)});
  if(open.length<2)return stand();zetten++;slot=true;const [a,d]=open;stand();
  if(a.userData.k==d.userData.k)na(430,()=>raak(a,d));
  else na(420,()=>{K().mis();gevoel('mis',.8);a.userData.wieb=d.userData.wieb=1;na(620,()=>{a.userData.doel=d.userData.doel=PI;K().fx(MED+'draai.wav',{vol:.3,toon:.85});open=[];slot=false})})}
 function raak(a,d){const k=a.userData.k,g=GEVOEL[k],kl=new THREE.Color(g.c);gevonden++;open=[];slot=false;for(const c of [a,d]){const u=c.userData;u.klaar=true;u.pop=1;u.halo.copy(kl);knal(c.position.clone().setY(.7),g.c,16,2.6)}
  K().goed(gevonden-1);na(320,()=>KLINK[k]((i,m,o)=>K().noot(i,m,o)));gevoel(k);L.zeg?.(g.t,g.tip,g.c);stand();
  const p=potten[gevonden-1],doel=p.position.clone().setY(.2);p.userData.l.material.color.copy(kl).multiplyScalar(1.05);p.userData.s.material.color.copy(kl);
  for(const c of [a,d])for(let i=0;i<8;i++)na(i*28,()=>{const s=c.position,z=.62;stuk('ster',s.clone().setY(.6),{licht:1,k:g.c,vx:(doel.x-s.x)/z,vy:(doel.y-.6)/z+1.9,vz:(doel.z-s.z)/z,g:6.1,d:z,m:.3-.02*i})});
  na(640,()=>{p.userData.aan=1;knal(p.position.clone().setY(.3),g.c,8,1.3);K().munt(gevonden-1)});
  if(gevonden==paren){slot=true;const gz=zetten;na(2300,()=>feest(gz))}}
 function feest(gz){modus='eind';ringT=0;for(const c of kaarten){c.userData.doel=0;c.userData.klaar=true}gevoel('juich',1e9);K().win();if(!RUST)conf.push(b.confetti(S,{n:zuinig?70:170,plek:new THREE.Vector3(0,4.5,0),breed:7,duur:4.5}));L.stil?.();indeling();
  na(1500,()=>{L.done?.({moves:gz,pairs:paren,round:ronde+1});paneel=wrap.querySelector('.sledov');indeling()})}
 function volgende(){ronde++;L.stil?.();wis=.001;K().veeg();modus='veeg';doe='geef';ziel.gezicht(null);licht=0;for(const c of kaarten)c.userData.doel=PI;indeling();na(750,()=>{wis=0;delen()})}
 let ringT=0;const ziel=lijf(),mp=new THREE.Vector3(),mdoel=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler();let sprong=0,opT=false,kijk=0;
 /* ---------- elke tel ---------- */
 function moni(dt,t,m){const o=modus=='eind';mdoel.set(0,o?0:MY,o?0:Zm-.25);if(o!=opT){opT=o;sprong=1}if(mp.lengthSq()==0)mp.copy(mdoel);mp.lerp(mdoel,1-Math.exp(-6*dt));sprong=Math.max(0,sprong-dt*1.5);doeT+=dt;if(doeT>doeTot&&doe!='rust'){doe='rust';doeT=0;ziel.gezicht(null)}
  let kd=0;const f=open.at(-1)||zweef;if(f&&doe=='rust')kd=Math.atan2(f.position.x-mp.x,f.position.z-mp.z+2);kijk+=(kd-kijk)*(1-Math.exp(-7*dt));const d=DOE[doe](doeT);if(doe=='rust'&&f)d.x=.09;d.dy=(d.dy||0)+Math.sin(sprong*PI)*.9;d.x=(d.x||0)-(o?0:.23);if(RUST){d.dy*=.3;if(doe=='gek')d.y=0}
  // een hele draai eindigt weer gewoon voor
  if(doe!='gek'&&laatsteDoe=='gek')ziel.draaiTerug=true;laatsteDoe=doe;ziel.zet(dt,d,m,mp,kijk,MS,doe=='gek'?20:12);uiting(dt,m)}
 let laatsteDoe='',ut=0;const kopP=new THREE.Vector3();
 function uiting(dt,m){ut-=dt;if(ut>0||!GEVOEL[doe])return;kopP.set(mp.x,mp.y+1.32*MS,mp.z+.55);const p=(x,y,z=0)=>kopP.clone().add(vv.set(x,y,z));
  if(doe=='blij'){ut=.11;stuk('vijf',p(R(-1.1,1.1),R(-.3,1),-.2),{k:'#ffd84a',vy:.7,d:.8,m:R(.14,.32),w:R(-3,3)})}
  if(doe=='boos'){ut=.17;for(const s of [-1,1])stuk('wolk',p(s*.75,.35),{vx:s*1.5,vy:.6,d:.7,m:.34,gr:1})}
  if(doe=='verdrietig'){ut=.24;for(const s of [-1,1])stuk('traan',p(s*.33,-.22,.35),{vx:s*.45,vy:.75,g:4.4,d:.95,m:.21})}
  if(doe=='bang'){ut=.2;const s=Math.random()<.5?-1:1;stuk('traan',p(s*.8,.55),{vx:s*1,vy:1,g:4,d:.7,m:.17,r:-s*.6})}
  if(doe=='verbaasd'){ut=doeT<.3?.05:.5;const s=doeT<.3?R(-1,1):Math.sin(doeT*20)>0?1:-1;stuk(doeT<.3?'ster':'uitroep',p(s*1.05,.75),{vx:s*.4,vy:.5,d:1,m:.5,r:-s*.2})}
  if(doe=='moe'){ut=.5;stuk('z',p(.5,.6),{vx:.35,vy:.65,d:1.9,m:.36,zw:.25})}
  if(doe=='denken'){ut=.62;stuk('vraag',p(R(-.9,.9),.85),{vy:.5,d:1.4,m:.4,zw:.12,r:R(-.3,.3)})}
  if(doe=='gek'){ut=.12;stuk(Math.random()<.5?'krul':'vijf',p(R(-1,1),R(-.2,1)),{k:['#ff5fa0','#ffd23c','#62c8ff','#8be04e'][Math.random()*4|0],vx:R(-1,1),vy:R(.5,1.6),d:.9,m:R(.2,.38),w:R(-7,7)})}}
 const rc=new THREE.Raycaster(),pt=new THREE.Vector2();
 const prik=e=>{const r=S.el.getBoundingClientRect();pt.set((e.x-r.left)/r.width*2-1,1-(e.y-r.top)/r.height*2);rc.setFromCamera(pt,cm);const h=rc.intersectObjects(kaarten,true)[0];let o=h?.object;while(o&&!kaarten.includes(o))o=o.parent;return o||null};
 let px=0,py=0;
 function frame(dt,t){t0=t;T.value=t;achterM.uniforms.t.value=RUST?0:t;
  licht=Math.max(0,licht-dt/3.6);const lw=glad(licht*2.2);achterM.uniforms.a.value+=(lw*.38-achterM.uniforms.a.value)*(1-Math.exp(-6*dt));achterM.uniforms.k.value.copy(lichtK);gevL.color.copy(lichtK);gevL.intensity=lw*5;gevL.position.set(0,2.4,Zm+1.9);
  lant.intensity=4.5+Math.sin(t*9)*.7+Math.sin(t*13.7)*.6;lantaarn.forEach((l,i)=>{const f=1+Math.sin(t*11+i*3)*.08+Math.sin(t*17+i)*.06;l.userData.v.scale.y=1.9*f;l.userData.s.material.opacity=.36*f});
  if(muis){zweef=modus=='speel'?prik(muis):null;muis=null;const ok=zweef&&!zweef.userData.klaar&&!open.includes(zweef);S.el.style.cursor=ok?'pointer':'default'}
  const v=1-Math.exp(-9*dt),ringt=modus=='eind'?(ringT+=dt,ringT):0,n=kaarten.length;
  kaarten.forEach((c,i)=>{const u=c.userData;
   if(u.wacht>0){u.wacht-=dt;return}u.bij=Math.min(1,u.bij+dt*2.1);
   // omdraaien met een veer
   u.rv+=((u.doel-u.r)*150-u.rv*17)*dt;u.r+=u.rv*dt;const om=Math.sin(klem(u.r/PI)*PI);
   const wijs=(zweef===c||(toets&&kies==i))&&!u.klaar&&!slot;u.til+=((wijs?1:0)-u.til)*(1-Math.exp(-14*dt));u.pop=Math.max(0,u.pop-dt*.75);u.wieb=Math.max(0,u.wieb-dt*1.7);
   let x=u.huis.x,y=u.huis.y,z=u.huis.z;q1.setFromEuler(e1.set(-PI/2-KANT,0,0));let s=1;
   if(modus=='eind'){const a=i/n*PI*2+(RUST?0:ringt*.45),r=ringR(),q=glad(ringt*1.1-i*.03);x+=(Math.sin(a)*r-x)*q;z+=(Math.cos(a)*r*.8-z)*q;y+=(1.3+(i%2?.72:-.42)-Math.max(0,Math.cos(a))*(i%2?1.45:.45)+Math.max(0,-Math.cos(a))*.6+Math.sin(t*1.7+i)*.1-y)*q+Math.sin(q*PI)*1;q2.setFromEuler(e1.set(-.06,Math.sin(a)*.75,Math.sin(t*1.3+i)*.05));q1.slerp(q2,q);s=1-.32*q*(cm.aspect<.8?1.25:1)}
   else if(modus=='veeg'){x=0;y=1.2;z=Zm+.8;s=.02}
   else{y+=Math.sin(t*1.25+u.ph)*.022+u.til*.16+(open.includes(c)?.2:0)+om*.62;const p=Math.sin(glad(1-u.pop)*PI);if(u.pop>0){y+=p*.55;s=1+p*.16}z-=om*.05;const w=Math.sin(u.wieb*26)*u.wieb*.09;q2.setFromEuler(e1.set(u.til*.12,0,w));q1.multiply(q2)}
   if(u.bij<1&&modus!='eind'){const q=1-Math.pow(1-u.bij,3);x=x*q;z=(Zm+.6)*(1-q)+z*q;y=y+Math.sin(q*PI)*1.3;s*=Math.min(1,u.bij*3);q2.setFromEuler(e1.set(0,0,(1-q)*5));q1.multiply(q2);c.position.set(x,y,z)}
   else{c.position.x+=(x-c.position.x)*v;c.position.z+=(z-c.position.z)*v;c.position.y+=(y-c.position.y)*(1-Math.exp(-20*dt))}
   c.quaternion.slerp(q1,1-Math.exp(-18*dt));c.scale.setScalar(c.scale.x+(s-c.scale.x)*(1-Math.exp(-14*dt)));
   u.f.rotation.y=u.r+(u.pop>0&&!RUST?glad(1-u.pop)*PI*2:0);u.h.material.color.copy(u.halo);const ho=u.klaar?.3+Math.sin(t*2.4+u.ph)*.1+u.pop*.5:u.til*.75+(open.includes(c)?.45:0);u.h.material.opacity+=(ho-u.h.material.opacity)*v});
  potten.forEach((p,i)=>{const u=p.userData;u.w+=(u.aan-u.w)*(1-Math.exp(-5*dt));u.l.scale.setScalar(Math.max(.001,u.w*(1+Math.sin(t*3+i)*.07)));u.l.position.y=.15+Math.sin(t*2+i)*.018*u.w;u.s.material.opacity=u.w*.75});
  for(let i=0;i<NS;i++){const d=sd[i];sp[i*3]=d[0]+Math.sin(t*.3+d[3])*.6;sp[i*3+1]=(d[1]+t*.09*(1+d[3]*.1))%4.6;sp[i*3+2]=d[2]+Math.cos(t*.23+d[3])*.4}sg.attributes.position.needsUpdate=true;stof.material.opacity=.55+Math.sin(t*1.3)*.15;
  for(const q of poel){if(!q.s.visible)continue;q.l-=dt;if(q.l<=0){q.s.visible=false;continue}q.v.y-=q.g*dt;q.s.position.addScaledVector(q.v,dt);if(q.zw)q.s.position.x+=Math.cos(q.l*4)*q.zw*dt*2;q.s.material.rotation+=q.w*dt;const f=q.l/q.d;q.s.scale.setScalar(q.m*Math.min(1,(1-f)*7+.2)*(.55+.45*f));q.s.material.opacity=Math.min(1,f*3)}
  conf=conf.filter(f=>f(dt));
  // camera
  const kc=eerste?1:1-Math.exp(-(modus=='eind'?2.6:3.4)*dt);cam.p.lerp(camD.p,kc);cam.d.lerp(camD.d,kc);const zo=RUST?0:lw*.03;cm.position.copy(cam.p);if(!RUST){cm.position.x+=Math.sin(t*.35)*.1+px*.28;cm.position.y+=Math.sin(t*.27)*.05-py*.14}cm.position.lerp(vv.set(0,1.6,Zm),zo);cm.lookAt(cam.d);achterM.uniforms.v.value.z=RUST?0:px*.012+Math.sin(t*.35)*.004}
 /* ---------- bediening ---------- */
 const down=e=>{toets=false;kies=-1;const c=prik({x:e.clientX,y:e.clientY});if(c)draai(c)},move=e=>{if(e.pointerType=='touch')return;muis={x:e.clientX,y:e.clientY};const r=S.el.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1;toets=false},weg=()=>{zweef=null;px=py=0};
 const kd=e=>{if(modus!='speel'||e.ctrlKey||e.metaKey||e.altKey)return;const st={ArrowLeft:-1,ArrowRight:1,ArrowUp:-KOL,ArrowDown:KOL}[e.key],kn=e.target.closest?.('button,a');if(st){e.preventDefault();document.activeElement?.blur?.();toets=true;kies=kies<0?0:klem(kies+st,0,kaarten.length-1);K().tik()}else if((e.key=='Enter'||e.key==' ')&&toets&&kies>=0&&!kn){e.preventDefault();if(!e.repeat)draai(kaarten[kies])}};
 S.el.addEventListener('pointerdown',down);S.el.addEventListener('pointermove',move);S.el.addEventListener('pointerleave',weg);document.addEventListener('keydown',kd);
 S.moni([0,MY,-3],0,MS);
 Promise.all([laad('hut'),laad('rug'),...ALLE.map(laad)]).then(([h,r,...f])=>{if(dood){[h,r,...f].forEach(x=>x?.dispose());return}tex.push(h,r,...f);achterM.uniforms.m.value=h;achter.visible=!!h;rugM=papier(r);ALLE.forEach((k,i)=>voorM[k]=papier(f[i]));delen()});
 for(const n of ['kaart','draai'])K().halen(MED+n+'.wav');K().laad('kalimba','marimba','glockenspiel','celesta').then(()=>K().laad('pan_flute','orchestral_harp','vibraphone','pizzicato_strings','timpani','string_ensemble_1','acoustic_bass'));K().muziek('rustig',{vol:.2});
 return{next:volgende,gevoel:k=>{gevoel(k,4);KLINK[k]((i,m,o)=>K().noot(i,m,o));na(4100,()=>{if(modus=='eind'&&doe=='rust')gevoel('juich',1e9)})},herkader:()=>{if(modus=='eind')indeling()},
  test:{kaarten:()=>kaarten.map(c=>{const p=c.position.clone().project(cm),r=S.el.getBoundingClientRect();return{k:c.userData.k,klaar:c.userData.klaar,x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}}),stand:()=>({modus,slot,zetten,gevonden,paren,ronde,KOL,open:open.length}),S,gevoel,cm,verberg(v){potten.forEach(p=>p.visible=!v)}},
  dispose(){dood=true;tl.forEach(clearTimeout);S.el.removeEventListener('pointerdown',down);S.el.removeEventListener('pointermove',move);S.el.removeEventListener('pointerleave',weg);document.removeEventListener('keydown',kd);ziel.los();S.el.style.cursor='';K().stop();glo?.weg();echt.toneMapping=oud[0];echt.toneMappingExposure=oud[1];sun.shadow.map?.dispose();for(const x of [...tex,vlek,halo,...Object.values(TEK)])x?.dispose();for(const m of [rugM,...Object.values(voorM)])m?.dispose();S.dispose()}};
}

G.memory=el=>{
 const ui=shell3d(el,`<span>Ronde <b id="rd">1</b></span><span>Zetten: <b id="mv">0</b></span><span>Paren: <b id="pr">0</b>/<b id="pt">6</b></span>`);ui.wrap.classList.add('me');
 const hud=({moves,found,pairs,round})=>{if(!el.isConnected)return;ui.$$('#rd').textContent=round;ui.$$('#mv').textContent=moves;ui.$$('#pr').textContent=found;ui.$$('#pt').textContent=pairs};let M=null;
 const done=({moves,pairs,round})=>{if(!el.isConnected)return;const ex=moves-pairs,stars=ex<=pairs*.6?3:ex<=pairs*1.3?2:1;[0,1,2].slice(0,stars).forEach(i=>setTimeout(()=>ui.ov.isConnected&&!ui.ov.hidden&&K().ster(i),i*180));
  roundEnd(ui.ov,{title:`Ronde ${round} klaar!`,stars,body:`Alle ${pairs} gevoelens gevonden in ${moves} zetten.<br><b class="me-zeg">Welk gevoel had jij vandaag?</b><span class="me-rij">${ALLE.map(k=>`<button type="button" data-g="${k}" aria-pressed="false" aria-label="${GEVOEL[k].t}" title="${GEVOEL[k].t}" style="--k:${GEVOEL[k].c};background-image:url(${MED}${k}.webp)"></button>`).join('')}</span>`,next:()=>M?.next()});
  const zeg=ui.ov.querySelector('.me-zeg');ui.ov.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ui.ov.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b));zeg.textContent=GEVOEL[b.dataset.g].tip;M?.gevoel(b.dataset.g);M?.herkader()})};
 const stil=()=>ui.$$('#gb')?.classList.remove('in');
 try{M=tafel(ui.wrap,{hud,done,zeg:ui.say,stil,onFail:ui.fail})}catch(e){console.error(e)}
 if(!M){ui.fail();return}
 G.memory._t=M.test;
 return()=>{M?.dispose();M=null;ui.close()};
};
