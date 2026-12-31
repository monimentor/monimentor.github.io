/* Bouwstenen voor Rekenraket: lucht, wolken en rook, vuur, vacht, grond en de raket zelf. */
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

/* ---------- vuur ---------- */
export function vlam(r,l,kern='#fff7d0',mid='#ffb02e',rand='#ff5a3c'){
 const g=draai(Array.from({length:19},(_,i)=>{const q=i/18;return[r*(q<.16?.82+q*1.6:1.08*(1-((q-.16)/.84)**1.7)+.0),-q*l]}),24),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0},k:{value:1},a:{value:K(kern)},b:{value:K(mid)},c:{value:K(rand)}},
  vertexShader:`uniform float t,k;varying float q,f;varying vec3 p;void main(){p=position;q=-position.y/${l.toFixed(2)};vec3 o=position;o.y*=k;o.xz*=1.+.12*sin(q*17.-t*31.+atan(position.x,position.z+1e-3)*3.)*q;o.x+=sin(t*17.+q*5.)*.05*q;vec4 e=modelViewMatrix*vec4(o,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-e.xyz)));gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float t,k;uniform vec3 a,b,c;varying float q,f;varying vec3 p;float n(vec2 x){return fract(sin(dot(floor(x),vec2(12.98,78.23)))*43758.5);}float s(vec2 x){vec2 f=fract(x);f=f*f*(3.-2.*f);return mix(mix(n(x),n(x+vec2(1,0)),f.x),mix(n(x+vec2(0,1)),n(x+vec2(1,1)),f.x),f.y);}void main(){float w=atan(p.x,p.z+1e-3)*1.9,z=s(vec2(w,q*5.+t*13.))*.6+s(vec2(w*2.,q*11.+t*22.))*.4;float h=(1.-q)*.9+z*.5-.28;vec3 k3=mix(c,b,smoothstep(.2,.62,h));k3=mix(k3,a,smoothstep(.6,.98,h*(.55+f*.6)));float o=smoothstep(.02,.35,h)*pow(max(f,1e-4),1.25)*smoothstep(0.,.03,q);gl_FragColor=vec4(k3*o*1.25,o);${UIT}}`});
 const o=new THREE.Mesh(g,m);o.renderOrder=4;o.frustumCulled=false;return o}
let gT=null;export const gloedTex=()=>gT??=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(.6,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
export const halo=(c,s,a=1)=>{const x=new THREE.Sprite(new THREE.SpriteMaterial({map:gloedTex(),color:c,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false}));x.scale.setScalar(s);x.renderOrder=3;return x};

/* ---------- vacht: dunne laagjes over elkaar, zoals Moni zelf ook pluizig is ---------- */
export function vacht(g,kleur,punt,{lagen=14,lang=.16,dicht=46,hang=.25}={}){
 const n=lagen,ig=new THREE.InstancedBufferGeometry();if(g.index)ig.index=g.index;for(const k in g.attributes)ig.setAttribute(k,g.attributes[k]);ig.setAttribute('laag',new THREE.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>i/(n-1)),1));ig.instanceCount=n;
 const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.9});const u={ft:{value:0},k1:{value:K(kleur)},k2:{value:K(punt)}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float laag;uniform float ft;varying float vl;varying vec3 vq;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vl=laag;vq=position;transformed+=normal*laag*${lang.toFixed(3)};transformed.y-=laag*laag*${(lang*hang).toFixed(3)};transformed.x+=sin(ft*2.+position.y*5.)*laag*laag*${(lang*.18).toFixed(3)};`);
  s.fragmentShader='uniform vec3 k1,k2;varying float vl;varying vec3 vq;float hh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}\n'+s.fragmentShader.replace('#include <color_fragment>',`vec3 c=vq*${dicht.toFixed(1)};vec3 ic=floor(c),fc=fract(c)-.5;float r=hh(ic);if(vl>.01&&(r<vl*.92||dot(fc,fc)>.34*(1.15-vl)))discard;diffuseColor.rgb=mix(k1*.72,k2,.15+.85*vl)*(.86+.24*hh(ic+7.));`)};
 m.customProgramCacheKey=()=>'vacht'+lang+dicht+hang;const o=new THREE.Mesh(ig,m);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.userData.tik=t=>{u.ft.value=t};return o}

/* ---------- grond die aan de rand oplost in de achtergrond ---------- */
export function grond({R=26,kleur='#fff',kleur2='#ccc',hoog=()=>0,tex=null,bump=null,bs=1,rep=.22,rand=[.5,.98],ruw=.9,nat=0,gl=null,glK='#fff'}){
 const nr=46,na=110,P=[],U=[],C=[],I=[],a=K(kleur),b=K(kleur2),N=ruis(128,6,4,5);for(let i=0;i<=nr;i++){const r=R*(i/nr)**1.5;for(let j=0;j<=na;j++){const h=j/na*2*PI,x=cos(h)*r,z=sin(h)*r;P.push(x,hoog(x,z),z);U.push(x*rep,z*rep);const q=klem((N[(floor(z*5+640)%128)*128+floor(x*5+640)%128]-.35)*2.6);C.push(lerp(a.r,b.r,q),lerp(a.g,b.g,q),lerp(a.b,b.b,q))}}
 for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const p=i*(na+1)+j,q=p+na+1;I.push(p,p+1,q,q,p+1,q+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:ruw,clearcoat:nat,clearcoatRoughness:.35,map:tex,bumpMap:bump,bumpScale:bs,transparent:true});if(gl){m.emissiveMap=gl;m.emissive=K(glK)}
 m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position.xz;');s.fragmentShader='varying vec2 vR;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat rr=length(vR)/${R.toFixed(1)};rr+=.03*sin(atan(vR.y,vR.x)*9.+rr*20.);diffuseColor.a*=1.-smoothstep(${rand[0].toFixed(2)},${rand[1].toFixed(2)},rr);`)};
 m.customProgramCacheKey=()=>'grond'+R+rand;const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.renderOrder=-5;return o}

/* ---------- een planeet van veraf ---------- */
export const VER=[{k:['#ff8a5c','#ffd08a','#b8406a'],l:'#ffd9a0',r:'#ffc23c',s:0},{k:['#7cc8f4','#ffffff','#4b8fd8'],l:'#c9f0ff',r:null,s:1},{k:['#5b34b8','#8d5cf0','#2a1668'],l:'#c9a4ff',r:'#ffe066',s:2},{k:['#ff8ccb','#fff0f6','#7fdcb4'],l:'#ffc4e6',r:'#9ff0c4',s:3},{k:['#8fdcff','#f4feff','#2f7fd0'],l:'#b8f4ff',r:'#7fc8f4',s:4}];
export function planeet(i,seg=48){const p=VER[i],g=new THREE.Group(),u={k1:{value:K(p.k[0])},k2:{value:K(p.k[1])},k3:{value:K(p.k[2])},l:{value:K(p.l)},s:{value:p.s},t:{value:0},op:{value:1}};
 const m=new THREE.ShaderMaterial({transparent:true,uniforms:u,vertexShader:'varying vec3 p,n,e;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform vec3 k1,k2,k3,l;uniform float t,s,op;varying vec3 p,n,e;float h(vec3 x){return fract(sin(dot(x,vec3(12.98,78.23,45.16)))*43758.5);}float v(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float b(vec3 x){return v(x)*.5+v(x*2.1)*.27+v(x*4.3)*.15+v(x*8.7)*.08;}
  void main(){vec3 q=normalize(p),c;float a=b(q*2.6+3.),g=0.;if(s<.5){float w=sin(q.y*9.+a*13.+q.x*3.);c=mix(k1,k2,smoothstep(-.3,.7,w));c=mix(c,k3,smoothstep(.62,.8,b(q*4.+9.)));}else if(s<1.5){float w=b(vec3(q.x*2.,q.y*5.,q.z*2.)+a*2.);c=mix(k3,k1,smoothstep(.3,.5,w));c=mix(c,k2,smoothstep(.45,.64,w));}else if(s<2.5){c=mix(k3,k1,smoothstep(.3,.55,a));c=mix(c,k2,smoothstep(.55,.72,b(q*5.)));vec3 z=q*24.,zi=floor(z);g=step(.96,h(zi))*smoothstep(.3,.12,length(fract(z)-.5))*1.6+.6*smoothstep(.02,.0,abs(b(q*3.+20.)-.5));}else if(s<3.5){float w=sin(atan(q.x,q.z+1e-3)*4.+q.y*7.+a*3.);c=mix(k1,k2,smoothstep(-.12,.12,w));c=mix(c,k3,smoothstep(.6,.66,b(q*3.+5.)));}else{c=mix(k3,k1,smoothstep(.28,.5,a));c=mix(c,k2,smoothstep(.46,.6,b(q*3.4+1.)));c=mix(c,k3,.55*smoothstep(.03,.0,abs(b(q*4.)-.48)));}
  float d=dot(n,normalize(vec3(-.55,.62,.55))),r=clamp(1.-dot(n,e),.0001,1.);vec3 o=c*(.13+1.05*smoothstep(-.25,.9,d));o+=vec3(1.,.8,.3)*g*1.4;o+=l*pow(r,2.6)*(.25+.95*smoothstep(-.5,.7,d));gl_FragColor=vec4(o,op);${UIT}}`});
 g.add(new THREE.Mesh(bol(1,seg,seg*.7|0),m));const at=halo(p.l,2.75,.36);g.add(at);
 if(p.r){const rt=canvasTex(256,8,(c,w)=>{const r=zaad(i+3);for(let x=0;x<w;x++){const q=x/w,a=sin(q*PI)**.5*(.35+.6*r())*(q>.56&&q<.62?.08:1);c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(x,0,1,8)}}),rg=new THREE.RingGeometry(1.38,2.15,90,1),uv=rg.attributes.uv,ps=rg.attributes.position;for(let j=0;j<uv.count;j++)uv.setXY(j,(hypot(ps.getX(j),ps.getY(j))-1.38)/.77,.5);const rm=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:rt,color:p.r,transparent:true,side:THREE.DoubleSide,depthWrite:false}));rm.rotation.set(1.22,.32,0);g.add(rm);g.userData.ring=rm}
 g.userData.u=u;return g}

/* ---------- de raket: 6,3 hoog, staat op zijn vinnen, ruit op hoogte 3 ---------- */
export const RUIT=3;
export function maakRaket(){
 const rk=new THREE.Group(),b=new THREE.Group();b.position.y=-RUIT;rk.add(b);const W=2048,H=1024;
 // lak met naden, klinknagels, strepen en sterren
 const teken=(g,w,h,hoogte)=>{const Y=y=>h-(y-.75)/(4.75-.75)*h,wit=hoogte?'#8c8c8c':'#fff6e6';g.fillStyle=wit;g.fillRect(0,0,w,h);
  if(!hoogte){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fffaf0');q.addColorStop(.6,'#fff1dc');q.addColorStop(1,'#e9cfc4');g.fillStyle=q;g.fillRect(0,0,w,h);
   g.fillStyle='#6d3fd1';g.fillRect(0,Y(1.72),w,Y(1.18)-Y(1.72));g.fillStyle='#ffc23c';g.fillRect(0,Y(1.82),w,Y(1.72)-Y(1.82));g.fillRect(0,Y(1.18),w,Y(1.08)-Y(1.18));g.fillStyle='#ff6b4a';g.fillRect(0,0,w,Y(4.42));g.fillStyle='#ffc23c';g.fillRect(0,Y(4.42),w,12);
   const ster=(x,y,r,k)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,s=i%2?r*.46:r;g.lineTo(x+cos(a)*s*.92,y+sin(a)*s)}g.fill()};
   for(let i=0;i<12;i++)ster((i+.5)/12*w,Y(1.45),34,'#ffd76a');
   for(const x of [.27,.73]){for(const [k,o] of [['#4fb0ec',0],['#ff6b4a',30],['#ffc23c',60]]){g.strokeStyle=k;g.lineWidth=22;g.beginPath();const s=x<.5?1:-1;g.moveTo(x*w-s*(150-o),Y(2.05));g.bezierCurveTo(x*w-s*(150-o),Y(3),x*w+s*(60+o),Y(3.1),x*w+s*(60+o),Y(4.4));g.stroke()}}}
  g.strokeStyle=hoogte?'#1c1c1c':'rgba(90,50,60,.34)';g.lineWidth=hoogte?6:3.5;for(const y of [2.05,3.95])g.strokeRect(-9,Y(y),w+18,0);for(let i=0;i<8;i++){const x=(i+.5)/8*w;g.beginPath();g.moveTo(x,Y(i%2?3.95:4.42));g.lineTo(x,Y(1.86));g.stroke()}
  for(const y of [2.12,1.98,4.02,3.88])for(let i=0;i<96;i++){const x=(i+.5)/96*w;g.fillStyle=hoogte?'#fff':'rgba(120,70,70,.35)';g.beginPath();g.arc(x,Y(y),hoogte?5:4,0,7);g.fill()}
  if(!hoogte)for(let i=0;i<90;i++){const x=rnd()*w,y=Y(.75+rnd()*1.4),q=g.createLinearGradient(0,y,0,y+90);q.addColorStop(0,'rgba(90,40,50,0)');q.addColorStop(1,'rgba(90,40,50,.07)');g.fillStyle=q;g.fillRect(x,y,8+rnd()*26,90)}};
 const map=canvasTex(W,H,(g,w,h)=>teken(g,w,h,0)),bump=canvasTex(W,H,(g,w,h)=>teken(g,w,h,1));bump.colorSpace=THREE.NoColorSpace;map.wrapS=bump.wrapS=THREE.RepeatWrapping;map.anisotropy=8;
 const pr=profiel([[.86,.75],[1.2,1.25],[1.47,2.1],[1.55,3],[1.42,3.95],[1.1,4.75]],36),rg=draai(pr,72,PI);{const uv=rg.attributes.uv,ps=rg.attributes.position;for(let i=0;i<uv.count;i++)uv.setY(i,(ps.getY(i)-.75)/4)}
 const gat=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');s.fragmentShader='varying vec3 vG;\n'+s.fragmentShader.replace('void main() {',`void main() {if(vG.z>0.&&length(vG.xy-vec2(0.,${RUIT}.))<1.06)discard;`)};return m};
 const romp=mesh(rg,gat(new THREE.MeshPhysicalMaterial({map,bumpMap:bump,bumpScale:2.2,roughness:.32,clearcoat:.9,clearcoatRoughness:.16,side:THREE.DoubleSide})));romp.customDepthMaterial=gat(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));b.add(romp);
 const goud=new THREE.MeshStandardMaterial({color:'#ffc04a',metalness:.92,roughness:.24}),staal=new THREE.MeshStandardMaterial({color:'#b9b4cf',metalness:.95,roughness:.32}),donker=new THREE.MeshStandardMaterial({color:'#3a3052',metalness:.8,roughness:.42});
 // neus
 b.add(mesh(draai(profiel([[1.13,4.72],[1,5.05],[.68,5.55],[.3,5.9],[.13,6]],24),56),lak({vertexColors:false,color:'#ff5f43',roughness:.28,clearcoat:1})),mesh(ring(1.12,.075),goud,{p:[0,4.74,0],r:[PI/2,0,0]}),mesh(draai([[.16,5.95],[.13,6.05],[.05,6.12],[.045,6.42]],20),goud));
 const top=mesh(bol(.12),new THREE.MeshPhysicalMaterial({color:'#4fb0ec',emissive:'#4fb0ec',emissiveIntensity:1.5,roughness:.1,clearcoat:1}),{p:[0,6.5,0]});b.add(top);
 // cabine achter de ruit
 const kus=canvasTex(512,512,(g,w)=>{g.fillStyle='#7a4fd0';g.fillRect(0,0,w,w);for(let y=-1;y<9;y++)for(let x=-1;x<9;x++){const X=(x+(y&1)*.5)*64,Y=y*64,q=g.createRadialGradient(X+32,Y+28,2,X+32,Y+32,40);q.addColorStop(0,'#a77cf2');q.addColorStop(.7,'#8257dc');q.addColorStop(1,'#5b35a8');g.fillStyle=q;g.beginPath();g.moveTo(X+32,Y-30);g.lineTo(X+64,Y+32);g.lineTo(X+32,Y+94);g.lineTo(X,Y+32);g.fill();g.fillStyle='#ffc23c';g.beginPath();g.arc(X+32,Y-30,5,0,7);g.fill()}});kus.wrapS=kus.wrapT=THREE.RepeatWrapping;kus.repeat.set(3,1.5);
 const cab=mesh(new THREE.SphereGeometry(1.32,40,28),new THREE.MeshStandardMaterial({map:kus,side:THREE.BackSide,roughness:.7,emissive:'#ffffff',emissiveMap:kus,emissiveIntensity:.5}),{p:[0,RUIT,-.05],s:[1,1,.8],sch:false,ont:false});b.add(cab);
 b.add(mesh(draai([[1.02,.72],[1.03,1.3],[1.05,1.52],[1.12,1.62],[1.22,1.62],[1.3,1.52],[1.34,1.3],[1.36,.72]],64),lak({vertexColors:false,color:'#6d3fd1',roughness:.3,clearcoat:1,side:THREE.DoubleSide}),{p:[0,RUIT,0],r:[PI/2,0,0]}),mesh(ring(1.09,.06,14,72),goud,{p:[0,RUIT,1.6]}));
 // acht knikkers in de rand: de brandstof
 const KL=['#ff6b4a','#ffc23c','#4fe08f','#4fb0ec','#c77bff','#ff7fb8','#ffa13c','#5fe0e0'],lamp=[];for(let i=0;i<8;i++){const a=PI*(.5+.125+i*.25)*-1+PI,m=new THREE.MeshPhysicalMaterial({color:'#4a3b78',emissive:KL[i],emissiveIntensity:0,roughness:.12,clearcoat:1}),x=mesh(bol(.115,18,12),m,{p:[cos(a)*1.23,RUIT+sin(a)*1.23,1.56],sch:false});b.add(x);const h=halo(KL[i],.75,0);h.position.set(cos(a)*1.23,RUIT+sin(a)*1.23,1.66);b.add(h);lamp.push({m,h,v:0,k:K(KL[i])})}
 // ruit met spiegeling, scharniert open
 const glans=canvasTex(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.save();g.beginPath();g.arc(128,128,124,0,7);g.clip();const q=g.createRadialGradient(128,128,70,128,128,126);q.addColorStop(0,'rgba(190,225,255,0)');q.addColorStop(1,'rgba(190,225,255,.32)');g.fillStyle=q;g.fillRect(0,0,w,w);g.strokeStyle='rgba(255,255,255,.75)';g.lineCap='round';g.lineWidth=11;g.beginPath();g.arc(128,128,103,PI*1.08,PI*1.36);g.stroke();g.beginPath();g.arc(128,128,103,PI*1.42,PI*1.47);g.stroke();g.lineWidth=6;g.strokeStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(128,128,104,PI*.12,PI*.33);g.stroke();g.restore()});
 const luik=new THREE.Group();luik.position.set(-1.08,RUIT,1.58);const kap=new THREE.Mesh(new THREE.SphereGeometry(1.5,40,16,0,2*PI,0,.79),new THREE.MeshPhysicalMaterial({color:'#dff2ff',transparent:true,opacity:.05,roughness:.02,clearcoat:1,envMapIntensity:.5,depthWrite:false}));kap.rotation.x=PI/2;kap.position.set(1.08,0,-1.055);kap.renderOrder=3;const gl=new THREE.Mesh(new THREE.CircleGeometry(1.05,48),new THREE.MeshBasicMaterial({map:glans,transparent:true,depthWrite:false}));gl.position.set(1.08,0,.3);gl.renderOrder=4;luik.add(kap,gl);b.add(luik);
 // vinnen met lampje en voetje
 const vs=new THREE.Shape();vs.moveTo(0,1.45);vs.bezierCurveTo(.62,1.2,1.05,.65,1.12,-.62);vs.quadraticCurveTo(1.13,-.8,.95,-.8);vs.lineTo(.78,-.8);vs.quadraticCurveTo(.62,-.1,0,.02);const vg=new THREE.ExtrudeGeometry(vs,{depth:.16,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:4,curveSegments:16});vg.translate(0,0,-.08);
 const vm=lak({vertexColors:false,color:'#ff5f43',roughness:.28,clearcoat:1}),voet=[];for(const a of [0,PI,PI/2]){const f=new THREE.Group();f.rotation.y=a+(a==PI/2?0:a?.32:-.32);const v=mesh(vg,vm,{p:[1.02,.92,0]});f.add(v,mesh(draai([[0,-.0],[.2,0],[.2,.1],[.1,.16],[.09,.3]],20),goud,{p:[1.9,0,0]}),mesh(bol(.09,14,10),top.material,{p:[2.04,1.02,0],sch:false}));b.add(f);voet.push(f)}
 // straalpijpen
 const pijp=(r)=>draai([[r*.62,.42],[r*.7,.1],[r*.95,-.24],[r*1.12,-.42],[r*1.04,-.42],[r*.86,-.2],[r*.5,.2]],36);b.add(mesh(draai([[.4,.55],[.88,.78],[.9,.86]],44),donker),mesh(pijp(.62),staal,{p:[0,.5,0]}),mesh(ring(.6,.045),goud,{p:[0,.36,0],r:[PI/2,0,0]}));
 for(const s of [-1,1]){const t=new THREE.Group();t.position.set(s*1.1,1.1,-.95);t.add(mesh(new THREE.CapsuleGeometry(.3,.85,10,22),lak({vertexColors:false,color:'#fff1dc'}),{p:[0,.35,0]}),mesh(cil(.312,.312,.14,28),vm,{p:[0,.62,0]}),mesh(cil(.312,.312,.1,28),goud,{p:[0,.12,0]}),mesh(pijp(.26),staal,{p:[0,-.38,0]}));b.add(t)}
 // vuur
 const v1=vlam(.52,3.1),v2=vlam(.3,2,'#ffffff','#fff0a0','#ffb02e'),vz=[-1,1].map(s=>{const v=vlam(.2,1.5);v.position.set(s*1.1,.62,-.95);b.add(v);return v});v1.position.y=v2.position.y=.16;b.add(v1,v2);const vh=halo('#ff9a3c',4.6,.6);vh.position.set(0,-.35,0);b.add(vh);
 let kr=0,krD=0;
 return{rk,b,luik,lamp,KL,
  kracht(v){krD=v},nu:()=>kr,
  tank(n){lamp.forEach((l,i)=>l.d=i<n?1:0)},
  loop(dt,t,hap){kr+=(krD-kr)*(1-exp(-6*dt));const f=hap>0?(sin(t*47)>.1?.85:.12):1,k=max(.001,kr*f);for(const [v,s] of [[v1,1],[v2,.95],[vz[0],.9],[vz[1],.9]]){v.material.uniforms.t.value=t;v.material.uniforms.k.value=k*s*(1+sin(t*39+s*9)*.06);v.visible=k>.03;v.scale.set(min(1,.35+k*.75),1,min(1,.35+k*.75))}vh.material.opacity=min(.8,k*.55)*(1+sin(t*33)*.08);
   for(const l of lamp){l.v+=((l.d||0)-l.v)*(1-exp(-7*dt));l.m.emissiveIntensity=l.v*(1.5+sin(t*3)*.25);l.m.color.set('#4a3b78').lerp(l.k,l.v);l.h.material.opacity=l.v*.55}
   top.material.emissiveIntensity=1+sin(t*3.4)*.9}}}
