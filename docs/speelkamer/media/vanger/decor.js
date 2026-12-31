/* Bouwstenen voor Knikkerregen: lucht, wolken, lak en licht. */
const {THREE,canvasTex}=window.Moni.kit,{sin,cos,PI,min,max,floor,hypot,random:rnd,exp}=Math;
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),K=c=>new THREE.Color(c),lerp=(a,b,q)=>a+(b-a)*q,klem=(x,a=0,b=1)=>min(b,max(a,x)),zacht=q=>{q=klem(q);return q*q*(3-2*q)};
const UIT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
/* herhaalbare getallen, zodat elke planeet er steeds hetzelfde uitziet */
export const zaad=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* naadloze ruis */
export function ruis(n,cel,oct,z=1){const r=zaad(z),o=new Float32Array(n*n);let a=1,som=0;for(let k=0;k<oct;k++,a*=.5){const c=cel<<k,g=Float32Array.from({length:c*c},r);som+=a;for(let y=0;y<n;y++){const v=y/n*c,y0=floor(v),fy=v-y0,sy=fy*fy*(3-2*fy);for(let x=0;x<n;x++){const u=x/n*c,x0=floor(u),fx=u-x0,sx=fx*fx*(3-2*fx),X=(x0+1)%c,Y=(y0+1)%c;o[y*n+x]+=a*lerp(lerp(g[y0*c+x0],g[y0*c+X],sx),lerp(g[Y*c+x0],g[Y*c+X],sx),sy)}}}for(let i=0;i<o.length;i++)o[i]/=som;return o}
export function ruisTex(n,cel,oct,z,f=v=>v,rep=1){const r=ruis(n,cel,oct,z),d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){d[i*4]=d[i*4+1]=d[i*4+2]=klem(f(r[i],i%n/n,(i/n|0)/n))*255;d[i*4+3]=255}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/* losse vormen samenvoegen tot één: [vorm, kleur, {p,r,s}] */
export function samen(l){const P=[],N=[],C=[],U=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),n3=new THREE.Matrix3(),v=V(),k=K(0);for(const [g0,c,o={}] of l){const g=g0.index?g0.toNonIndexed():g0,s=o.s??1;m.compose(V(...(o.p||[0,0,0])),q.setFromEuler(e.set(...(o.r||[0,0,0]))),typeof s=='number'?V(s,s,s):V(...s));n3.getNormalMatrix(m);const a=g.attributes;k.set(c);const k2=o.c2?K(o.c2):null;g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i);const h=k2?klem((v.y-b.min.y)/(b.max.y-b.min.y)):0;v.applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(k2?lerp(k.r,k2.r,h):k.r,k2?lerp(k.g,k2.g,h):k.g,k2?lerp(k.b,k2.b,h):k.b);U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0)}}
 const g=new THREE.BufferGeometry();for(const [n,d,s] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(d,s));return g}
export const lak=(o={})=>new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.35,clearcoat:.8,clearcoatRoughness:.2,...o});
export const mesh=(g,m,o={})=>{const x=new THREE.Mesh(g,m);x.castShadow=o.sch??true;x.receiveShadow=o.ont??true;if(o.p)x.position.set(...o.p);if(o.r)x.rotation.set(...o.r);if(o.s!=null)typeof o.s=='number'?x.scale.setScalar(o.s):x.scale.set(...o.s);return x};
export const bol=(r=1,a=24,b=16)=>new THREE.SphereGeometry(r,a,b),cil=(a,b,h,n=20,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),ring=(r,d,a=12,b=48)=>new THREE.TorusGeometry(r,d,a,b),kist=(x,y,z)=>new THREE.BoxGeometry(x,y,z),draai=(p,n=48,s=0)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n,s);
/* glad profiel door een paar punten */
export const profiel=(p,n=40)=>new THREE.SplineCurve(p.map(a=>new THREE.Vector2(...a))).getPoints(n).map(v=>[max(0,v.x),v.y]);

/* ---------- lucht: twee geschilderde beelden die in elkaar overlopen, vast aan het scherm ---------- */
export function maakLucht(sc){
 const u={A:{value:null},B:{value:null},m:{value:0},a:{value:new THREE.Vector4(1,1,0,0)},b:{value:new THREE.Vector4(1,1,0,0)},kA:{value:K('#fff')},kB:{value:K('#fff')},wit:{value:0},wk:{value:K('#fff')}};
 const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform sampler2D A,B;uniform float m,wit;uniform vec4 a,b;uniform vec3 kA,kB,wk;varying vec2 v;void main(){vec3 x=texture2D(A,v*a.xy+a.zw).rgb*kA,y=texture2D(B,v*b.xy+b.zw).rgb*kB;float l=dot(y,vec3(.3,.6,.1));float q=smoothstep(0.,1.,clamp(m*1.5-.25+(l-.25)*.5*(1.-abs(m*2.-1.)),0.,1.));gl_FragColor=vec4(mix(mix(x,y,q),wk,wit),1.);${UIT}}`});
 const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);o.frustumCulled=false;o.renderOrder=-20;sc.add(o);
 /* hoeveel van het beeld past er op het scherm, en waar komt de horizon */
 const zet=(w,asp,{fx=.5,zoom=1,hor=.4,opY=.4,fy=null})=>{const i=16/9,sx=(asp<i?asp/i:1)/zoom,sy=(asp<i?1:i/asp)/zoom;w.set(sx,sy,klem(fx-sx/2,0,1-sx),klem(fy!=null?fy-sy/2:hor-opY*sy,0,1-sy))};
 return{u,o,zet}}

/* ---------- pluis: zachte bolle vlokken voor wolken, rook en stof ---------- */
let pT=null;
const pluisTex=()=>pT??=canvasTex(128,128,(g,w)=>{g.clearRect(0,0,w,w);const r=zaad(7);for(let i=0;i<46;i++){const a=r()*6.283,d=Math.sqrt(r())*30,x=64+cos(a)*d,y=64+sin(a)*d,R=13+r()*17,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(.6,'rgba(255,255,255,.14)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}});
export function pluis(sc,n,{licht='#ffffff',schaduw='#8c7fc4',L=[-.5,.75,.45],grens=-1e4,orde=2,optel=false}={}){
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const P=new Float32Array(n*4),C=new Float32Array(n*4),R=new Float32Array(n),at=(n2,a,s)=>{const b=new THREE.InstancedBufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n2,b);return b},aP=at('iP',P,4),aC=at('iC',C,4),aR=at('iR',R,1);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:optel?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{T:{value:pluisTex()},l:{value:K(licht)},s:{value:K(schaduw)},L:{value:V(...L).normalize()},gr:{value:grens}},
  vertexShader:'attribute vec4 iP,iC;attribute float iR;varying vec2 v,w;varying vec4 c;varying float y;void main(){v=uv;c=iC;float a=iR,s=sin(a),k=cos(a);w=mat2(k,s,-s,k)*position.xy;vec4 p=modelMatrix*vec4(iP.xyz,1.);y=p.y+w.y*iP.w;vec4 e=viewMatrix*p;e.xy+=w*iP.w*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*e;}',
  fragmentShader:`uniform sampler2D T;uniform vec3 l,s,L;uniform float gr;varying vec2 v,w;varying vec4 c;varying float y;void main(){float a=texture2D(T,v).a;a*=c.a*smoothstep(gr-.02,gr+.55,y);if(a<.004)discard;vec2 q=w*2.2;float z=sqrt(max(0.,1.-dot(q,q)));float d=clamp(dot(vec3(q,z),L)*.62+.42,0.,1.);d=mix(d,d*texture2D(T,v).a+.1,.35);gl_FragColor=vec4(mix(s,l,smoothstep(.1,.95,d))*c.rgb,a);${UIT}}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=orde;g.instanceCount=0;sc.add(o);
 const D=[],k=K(0);let vast=0;const schrijf=(i,p)=>{P[i*4]=p.x;P[i*4+1]=p.y;P[i*4+2]=p.z;P[i*4+3]=p.s;C[i*4]=p.r;C[i*4+1]=p.g;C[i*4+2]=p.b;C[i*4+3]=p.a;R[i]=p.h};
 const klaar=c=>{g.instanceCount=c;aP.needsUpdate=aC.needsUpdate=aR.needsUpdate=true};
 return{o,m,D,
  /* vaste wolk: bolletjes rond een punt */
  wolk(x,y,z,b,h,a,kleur='#fff',alfa=.95,r=rnd){k.set(kleur);for(let i=0;i<a&&vast<n;i++){const t=r()*2-1,q=1-t*t*.75;D.push({x:x+t*b,y:y+(r()*r())*h*q,z:z+(r()-.5)*b*.5,s:(h*.75+r()*h*.75)*(.55+q*.6),r:k.r,g:k.g,b:k.b,a:alfa,h:r()*6.3});vast++}},
  zet(){D.sort((a,b)=>a.z-b.z);D.forEach((p,i)=>schrijf(i,p));klaar(D.length)},
  /* levend deeltje */
  stoot(p){if(D.length>=n)D.shift();k.set(p.kleur||'#fff');D.push({vx:0,vy:0,vz:0,groei:1.2,rem:1,draai:(rnd()-.5)*1.4,h:rnd()*6.3,t:0,duur:1.4,s0:p.s||.6,a0:p.a??.8,...p,r:k.r,g:k.g,b:k.b,a:0})},
  loop(dt,wx=0,wy=0){for(let i=D.length-1;i>=0;i--){const p=D[i];p.t+=dt;const q=p.t/p.duur;if(q>=1){D.splice(i,1);continue}const f=exp(-p.rem*dt);p.vx*=f;p.vy*=f;p.vz*=f;p.x+=(p.vx+wx)*dt;p.y+=(p.vy+wy)*dt;p.z+=p.vz*dt;p.h+=p.draai*dt;p.s=p.s0*(1+p.groei*(1-(1-q)*(1-q)));p.a=p.a0*min(1,q*9)*(1-q)**1.15}D.forEach((p,i)=>schrijf(i,p));klaar(D.length)},
  leeg(){D.length=0;vast=0;klaar(0)}}}

/* ---------- zachte lichtvlek ---------- */
let gT=null;export const gloedTex=()=>gT??=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(.6,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
export const halo=(c,s,a=1)=>{const x=new THREE.Sprite(new THREE.SpriteMaterial({map:gloedTex(),color:c,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}));x.scale.setScalar(s);x.renderOrder=3;return x};
