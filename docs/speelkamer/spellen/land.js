/* Raad het land: een draaibare aarde, elke dag een geheim land. Kaart: Natural Earth (publiek domein), Nederlands gezichtspunt voor grenzen. */
const {THREE,stage,react,feel}=window.Moni.kit,{G,roundEnd,shell3d}=window.KLX;
const B=new URL('../media/land/',import.meta.url).href,KL=()=>window.KLX.klank,fx=(n,o)=>KL().fx(`${B}geluid/fx-${n}.wav`,o);
const RAD=Math.PI/180,V3=THREE.Vector3,klem=(v,a,b)=>Math.max(a,Math.min(b,v)),rust=matchMedia('(prefers-reduced-motion:reduce)').matches,wacht=ms=>new Promise(r=>setTimeout(r,ms));
const ease={uit:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,veer:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,lin:t=>t};
const WIND=['noorden','noordoosten','oosten','zuidoosten','zuiden','zuidwesten','westen','noordwesten'];
/* ---------- kaartgegevens ---------- */
let KAART=null;
const vec=(lo,la,r=1,o=new V3())=>{const c=Math.cos(la*RAD)*r;return o.set(c*Math.sin(lo*RAD),Math.sin(la*RAD)*r,c*Math.cos(lo*RAD))};
const lonlat=v=>[Math.atan2(v.x,v.z)/RAD,Math.asin(klem(v.y/v.length(),-1,1))/RAD];
async function laadKaart(){
 if(KAART)return KAART;
 const [k,l]=await Promise.all(['aarde/kaart.json','landen.json'].map(f=>fetch(B+f).then(r=>{if(!r.ok)throw new Error('kaart '+r.status);return r.json()})));
 const [sx,sy]=k.s,[tx,ty]=k.t,arcs=k.a.map(a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x*sx+tx,y*sy+ty])}return o}),tel=new Uint8Array(arcs.length);
 const ring=r=>{const o=[];r.forEach((i,n)=>{const j=i<0?~i:i,a=i<0?[...arcs[j]].reverse():arcs[j];tel[j]++;for(let q=n?1:0;q<a.length;q++)o.push(a[q])});return o};
 const landen=k.c.map(c=>{const polys=c.g.map(p=>p.map(ring));let b=[999,999,-999,-999];for(const p of polys)for(const [x,y] of p[0]){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}
  return{id:c.i,n:c.n,w:c.w,p:c.p,r:c.r,k:c.k,h:c.h,o:c.o,polys,b}});
 const op=new Map(landen.map(l=>[l.id,l]));for(const d of l){const c=op.get(d.id);if(c)c.info=d}
 return KAART={arcs,tel,landen,op,geheim:l.map(d=>op.get(d.id)).filter(Boolean)};
}
const inRing=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],d=r[j];if((a[1]>y)!=(d[1]>y)&&x<(d[0]-a[0])*(y-a[1])/(d[1]-a[1])+a[0])c=!c}return c};
function welkLand(lo,la,marge){
 for(const c of KAART.landen){if(lo<c.b[0]||lo>c.b[2]||la<c.b[1]||la>c.b[3])continue;for(const p of c.polys)if(inRing(lo,la,p[0])&&!p.slice(1).some(h=>inRing(lo,la,h)))return c}
 // vlak naast een klein land of eiland getikt: neem het dichtstbijzijnde
 const k=Math.cos(la*RAD);let best=null,bd=marge*marge;for(const c of KAART.landen){if(lo<c.b[0]-marge*2||lo>c.b[2]+marge*2||la<c.b[1]-marge||la>c.b[3]+marge)continue;for(const p of c.polys)for(const q of p[0]){const d=((q[0]-lo)*k)**2+(q[1]-la)**2;if(d<bd){bd=d;best=c}}}return best;
}
const hoek=(a,b)=>{const s=Math.sin,c=Math.cos,d=(b[0]-a[0])*RAD,p=a[1]*RAD,q=b[1]*RAD;return Math.acos(klem(s(p)*s(q)+c(p)*c(q)*c(d),-1,1))};
const rand=c=>c.rand||(c.rand=(()=>{const o=[];for(const p of c.polys){const n=p[0].length,st=Math.max(1,Math.floor(n/(c.polys.length>1&&n<60?6:220)));for(let i=0;i<n;i+=st)o.push(vec(...p[0][i]))}return o})());
/* kortste afstand tussen de randen van twee landen, in km */
function afstand(a,b){let m=-2;for(const u of rand(a))for(const v of rand(b)){const d=u.x*v.x+u.y*v.y+u.z*v.z;if(d>m)m=d}const km=Math.acos(klem(m,-1,1))*6371;return km<45?0:km}
function koers(a,b){const p=a[1]*RAD,q=b[1]*RAD,d=(b[0]-a[0])*RAD;return Math.atan2(Math.sin(d)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(d))}
/* silhouet als svg-pad: alleen het hoofddeel van het land */
function vorm(c){if(c.vorm)return c.vorm;const [L0,P0]=c.p,k=Math.cos(P0*RAD),ps=c.polys.filter(p=>{const a=p[0][0];let d=a[0]-L0;if(d>180)d-=360;if(d<-180)d+=360;return c.id=='USA'?a[0]>-130&&a[1]<50:Math.hypot(d*k,a[1]-P0)<Math.max(9,c.r*4.2)});
 const px=[];let b=[1e9,1e9,-1e9,-1e9];for(const p of ps){px.push(p[0].map(([x,y])=>{let d=x-L0;if(d>180)d-=360;if(d<-180)d+=360;const v=vec(d,y),e=vec(0,P0),X=v.x,Y=v.y*Math.cos(P0*RAD)-v.z*Math.sin(P0*RAD);b=[Math.min(b[0],X),Math.min(b[1],-Y),Math.max(b[2],X),Math.max(b[3],-Y)];return[X,-Y]}))}
 const s=200/Math.max(b[2]-b[0],b[3]-b[1]),ox=(200-(b[2]-b[0])*s)/2,oy=(200-(b[3]-b[1])*s)/2;return c.vorm=px.map(r=>'M'+r.map(([x,y])=>((x-b[0])*s+ox).toFixed(1)+' '+((y-b[1])*s+oy).toFixed(1)).join('L')+'Z').join('')}
/* ---------- de aarde ---------- */
const PAL=['#ffd166','#ff9f80','#9be07a','#5fd3bf','#c3a0ff','#ff9fc4','#f2e27a'];
const ZON=new V3(-.5,.55,.78).normalize();
const LICHT=`
uniform vec3 uZon;
vec3 aarde(sampler2D dag,sampler2D eu,vec2 ll){vec2 uv=vec2(ll.x/360.+.5,ll.y/180.+.5);vec3 b=texture2D(dag,uv).rgb;vec2 e=(ll-vec2(-25.,33.))/vec2(70.,39.);float w=min(min(e.x,1.-e.x),min(e.y,1.-e.y));return mix(b,texture2D(eu,clamp(e,0.,1.)).rgb,smoothstep(0.,.04,w));}`;
function maakAarde(TX,hoog){
 const g=new THREE.Group(),{landen,arcs,tel}=KAART;
 // landkleuren op een doek
 const W=hoog?4096:2048,H=W/2,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c2=cv.getContext('2d');
 for(const c of landen){c2.fillStyle=c.id=='ATA'||c.id=='GRL'?'#eaf4ff':PAL[(c.k-1)%7];c2.beginPath();for(const p of c.polys)for(const r of p){r.forEach(([x,y],i)=>c2[i?'lineTo':'moveTo']((x/360+.5)*W,(.5-y/180)*H));c2.closePath()}c2.fill('evenodd')}
 const tint=new THREE.CanvasTexture(cv);tint.colorSpace=THREE.SRGBColorSpace;tint.anisotropy=4;tint.wrapS=THREE.RepeatWrapping;
 const u={dag:{value:TX.dag},eu:{value:TX.europa},nacht:{value:TX.nacht},wolk:{value:TX.wolk},tint:{value:tint},uZon:{value:ZON},uT:{value:0},uDicht:{value:0},uW:{value:0}};
 const bol=new THREE.Mesh(new THREE.SphereGeometry(1,hoog?192:128,hoog?120:80).rotateY(-Math.PI/2),new THREE.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D dag,eu,nacht,tint,wolk;uniform float uT,uDicht,uW;varying vec2 vU;varying vec3 vN,vP;${LICHT}
 float golf(vec2 p){return sin(p.x*1.7+uT*.9)*sin(p.y*2.1-uT*.7)+sin(p.x*3.9-p.y*2.7+uT*1.3)*.5;}
 void main(){vec2 ll=(vU-.5)*vec2(360.,180.);vec3 N=normalize(vN),V=normalize(cameraPosition-vP),b=aarde(dag,eu,ll);
  vec4 t=texture2D(tint,vU);float m=smoothstep(.35,.65,t.a),kust=texture2D(tint,vU,5.).a;vec3 c=t.rgb/max(t.a,.01);float l=dot(b,vec3(.3,.59,.11));
  vec3 land=mix(b*vec3(1.12,1.16,1.),c*(.22+l*1.15),.46);
  vec3 zee=pow(b,vec3(1.5,1.25,1.1))*vec3(.42,.86,1.32);zee=mix(zee,vec3(.10,.62,.78),smoothstep(.05,.55,kust)*.62);
  float g=golf(ll*2.2);vec3 n=normalize(N+(1.-m)*vec3(golf(ll*3.1+4.),g,0.)*.018);float gl=pow(max(dot(reflect(-uZon,n),V),0.),46.)*(1.-m);
  vec3 k=mix(zee,land,m);k*=1.-.32*texture2D(wolk,vU+vec2(uW+.004,-.004)).r*(1.-uDicht*.7);
  float d=dot(N,uZon),dg=smoothstep(-.16,.34,d);
  vec3 st=texture2D(nacht,vU).rgb;float s=smoothstep(.05,.5,st.r);vec3 na=k*vec3(.045,.05,.13)+s*vec3(1.5,.92,.38);
  vec3 o=mix(na,k*(.4+.86*max(d,0.)),dg)+vec3(1.,.93,.78)*gl*.62*dg;
  float f=pow(1.-max(dot(N,V),0.),2.6);o+=vec3(.22,.55,1.)*f*(.12+.95*dg);
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
 }`}));g.add(bol);
 // kusten en grenzen als lijnen van gelijke dikte op het scherm
 const A=[],Bb=[],S=[];arcs.forEach((a,i)=>{for(let q=0;q<a.length-1;q++){const p=a[q],r=a[q+1];if((Math.abs(p[0])>179.9&&Math.abs(r[0])>179.9)||p[1]<-89||r[1]<-89)continue;const n=Math.ceil(Math.hypot(p[0]-r[0],p[1]-r[1])/3);for(let z=0;z<n;z++){const e=z/n,f=(z+1)/n;A.push(...vec(p[0]+(r[0]-p[0])*e,p[1]+(r[1]-p[1])*e).toArray());Bb.push(...vec(p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f).toArray());S.push(tel[i]>1?1:0)}}});
 const lg=new THREE.InstancedBufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));lg.setIndex([0,1,2,0,2,3]);lg.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(A),3));lg.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(Bb),3));lg.setAttribute('s',new THREE.InstancedBufferAttribute(new Float32Array(S),1));lg.instanceCount=S.length;
 const lu={res:{value:new THREE.Vector2(800,600)},dik:{value:1},uZon:{value:ZON}},lijn=new THREE.Mesh(lg,new THREE.ShaderMaterial({uniforms:lu,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec3 a,b;attribute float s;uniform vec2 res;uniform float dik;varying float vF,vS,vY;uniform vec3 uZon;varying float vD;void main(){vec4 A=projectionMatrix*modelViewMatrix*vec4(a*1.0016,1.),B=projectionMatrix*modelViewMatrix*vec4(b*1.0016,1.);vec2 d=(B.xy/B.w-A.xy/A.w)*res;d=length(d)>0.?normalize(d):vec2(1.,0.);vec4 p=mix(A,B,position.x);p.xy+=(vec2(-d.y,d.x)*position.y+d*(position.x-.5)*.6)*dik*(s>.5?1.5:1.15)/res*p.w*2.;gl_Position=p;vec3 w=(modelMatrix*vec4(a,1.)).xyz,n=normalize(mat3(modelMatrix)*a);vF=smoothstep(.02,.4,dot(n,normalize(cameraPosition-w)));vD=smoothstep(-.2,.3,dot(n,uZon));vS=s;vY=position.y;}`,fragmentShader:`varying float vF,vS,vY,vD;void main(){float e=1.-smoothstep(.35,1.,abs(vY));gl_FragColor=vec4(mix(vec3(1.,.99,.94),vec3(1.),vS),e*vF*(vS>.5?.92:.6)*(.22+.78*vD));
  #include <colorspace_fragment>
 }`}));lijn.frustumCulled=false;lijn.renderOrder=2;g.add(lijn);
 // wolken
 const wo=new THREE.Mesh(new THREE.SphereGeometry(1.022,96,64).rotateY(-Math.PI/2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D wolk;uniform float uDicht,uW;uniform vec3 uZon;varying vec2 vU;varying vec3 vN,vP;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float c=texture2D(wolk,vU+vec2(uW,0.)).r,f=1.-max(dot(N,V),0.),d=smoothstep(-.2,.5,dot(N,uZon));gl_FragColor=vec4(mix(vec3(.10,.11,.26),vec3(1.),d),c*mix(.5+.4*f,smoothstep(.22,.8,f)*.85,uDicht)*smoothstep(1.,.86,f));
  #include <colorspace_fragment>
 }`}));wo.renderOrder=6;g.add(wo);
 // dampkring
 const lucht=new THREE.Mesh(new THREE.SphereGeometry(1.2,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uZon:{value:ZON}},vertexShader:`varying vec3 vN,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform vec3 uZon;varying vec3 vN,vP;void main(){float d=-dot(normalize(vN),normalize(cameraPosition-vP)),i=pow(clamp(d/.62,0.,1.),3.2),z=.28+.85*smoothstep(-.5,.7,dot(normalize(vN),uZon));gl_FragColor=vec4(mix(vec3(.45,.25,1.),vec3(.25,.66,1.),z)*i*z*1.15,i);
  #include <colorspace_fragment>
 }`}));g.add(lucht);
 g.userData={u,lu,wo,bol};return g;
}
/* een land dat als puzzelstuk omhoog komt */
function landStuk(c,u,kleur){
 const P=[],L=[],Hh=[],I=[],top=(x,y,h)=>{const v=vec(x,y);P.push(v.x,v.y,v.z);L.push(x,y);Hh.push(h);return Hh.length-1};
 const len=(a,b)=>Math.hypot((a[0]-b[0])*Math.cos((a[1]+b[1])/2*RAD),a[1]-b[1]),max=Math.max(2.2,Math.min(4.5,c.r*1.5)),key=new Map(),idx=p=>{const k=p[0].toFixed(3)+','+p[1].toFixed(3);let i=key.get(k);if(i===undefined)key.set(k,i=top(p[0],p[1],1));return i},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const drie=(a,b,d,n)=>{const x=len(a,b),y=len(b,d),z=len(d,a),m=Math.max(x,y,z);if(m<=max||n>12){I.push(idx(a),idx(b),idx(d));return}if(m==x){const q=mid(a,b);drie(a,q,d,n+1);drie(q,b,d,n+1)}else if(m==y){const q=mid(b,d);drie(a,b,q,n+1);drie(a,q,d,n+1)}else{const q=mid(d,a);drie(a,b,q,n+1);drie(q,b,d,n+1)}};
 for(const p of c.polys){const R=p.map(r=>{let q=r.slice();if(q.length>1&&q[0][0]==q[q.length-1][0]&&q[0][1]==q[q.length-1][1])q.pop();return q.map(([x,y])=>new THREE.Vector2(x,y))});if(R[0].length<3)continue;
  const ho=R.slice(1).filter(r=>r.length>2),al=[...R[0],...ho.flat()].map(v=>[v.x,v.y]);for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(R[0],ho)){const s=(al[b][0]-al[a][0])*(al[d][1]-al[a][1])-(al[d][0]-al[a][0])*(al[b][1]-al[a][1]);s>0?drie(al[a],al[b],al[d],0):drie(al[a],al[d],al[b],0)}
  for(const r of p)for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1];if(Math.abs(a[0])>179.9&&Math.abs(b[0])>179.9)continue;const n=Math.ceil(len(a,b)/3)||1;for(let z=0;z<n;z++){const s=[a[0]+(b[0]-a[0])*z/n,a[1]+(b[1]-a[1])*z/n],e=[a[0]+(b[0]-a[0])*(z+1)/n,a[1]+(b[1]-a[1])*(z+1)/n],o=Hh.length;top(...s,.999);top(...e,.999);top(...s,0);top(...e,0);I.push(o,o+1,o+2,o+1,o+3,o+2)}}}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('ll',new THREE.Float32BufferAttribute(L,2));ge.setAttribute('h',new THREE.Float32BufferAttribute(Hh,1));ge.setIndex(I);
 const mu={dag:u.dag,eu:u.eu,uZon:u.uZon,uH:{value:0},kl:{value:new THREE.Color(kleur)},uM:{value:.72},uL:{value:0},uD:{value:.78}},m=new THREE.Mesh(ge,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:mu,vertexShader:`attribute vec2 ll;attribute float h;uniform float uH;varying vec2 vL;varying vec3 vN,vP;varying float vH;void main(){vL=ll;vH=h;vec4 w=modelMatrix*vec4(position*(1.0009+uH*h),1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D dag,eu;uniform vec3 kl;uniform float uM,uL,uD;varying vec2 vL;varying vec3 vN,vP;varying float vH;${LICHT}void main(){vec3 b=aarde(dag,eu,vL),N=normalize(vN);float l=dot(b,vec3(.3,.59,.11)),d=max(dot(N,uZon),0.);vec3 k=vH>.9985?mix(b*1.15,kl*(.42+l*1.05),uM)*(.55+.72*d):kl*mix(.2,.46,vH);k+=kl*uL;gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
 }`}));m.renderOrder=3;m.frustumCulled=false;m.userData={mu,c,h:0,doel:.014};return m;
}
/* ---------- Monis vliegtuigje ---------- */
function maakVliegtuig(){
 const g=new THREE.Group(),lak=(k,o={})=>new THREE.MeshPhysicalMaterial({color:k,roughness:.3,clearcoat:.8,clearcoatRoughness:.2,side:THREE.DoubleSide,...o}),rood=lak('#ff5f47'),creme=lak('#fff1d6'),geel=lak('#ffc02e'),paars=lak('#7a4be0'),donker=lak('#3a2f5c'),leer=new THREE.MeshStandardMaterial({color:'#8a5230',roughness:.7});
 const add=(ge,m,x=0,y=0,z=0,p=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 // romp: mollig, langs de z-as, met een echte kuip om in te zitten
 const N=40,M=36,pr=t=>{const q=[[0,.02],[.05,.2],[.14,.36],[.3,.5],[.46,.55],[.62,.5],[.78,.36],[.92,.2],[1,.1]];for(let i=1;i<q.length;i++)if(t<=q[i][0]){const e=(t-q[i-1][0])/(q[i][0]-q[i-1][0]),s=e*e*(3-2*e);return q[i-1][1]+(q[i][1]-q[i-1][1])*s}return .1};
 const p=[],ix=[],kl=[],kr=new THREE.Color('#ff5f47'),kc=new THREE.Color('#fff1d6');for(let i=0;i<=N;i++){const t=i/N,z=1.02-t*2.5,r=pr(t);for(let j=0;j<=M;j++){const a=j/M*Math.PI*2;let y=Math.cos(a)*r+(t>.6?(t-.6)*.42:0);const x=Math.sin(a)*r;p.push(x,y*.96,z);const k=Math.cos(a)<-.12?kc:kr;kl.push(k.r,k.g,k.b)}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const t=(i+.5)/N,a=(j+.5)/M*Math.PI*2;if(t>.31&&t<.565&&Math.cos(a)>.42)continue;const o=i*(M+1)+j;ix.push(o,o+M+1,o+1,o+1,o+M+1,o+M+2)}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));rg.setAttribute('color',new THREE.Float32BufferAttribute(kl,3));rg.setIndex(ix);rg.computeVertexNormals();add(rg,lak('#ffffff',{vertexColors:true}));
 // rand van de kuip
 const kp=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,z=-.075+Math.cos(a)*.325,x=Math.sin(a)*.46,t=(1.02-z)/2.5,r=pr(t),xx=klem(x,-r*.93,r*.93);kp.push(new V3(xx,Math.sqrt(Math.max(.01,r*r-xx*xx))*.96+.01,z))}
 add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kp,true),80,.045,10,true),leer);
 const plank=(w,d,h,m,x,y,z,pa=g)=>{const s=new THREE.Shape(),r=d/2;s.moveTo(-w/2+r,-r);s.lineTo(w/2-r,-r);s.absarc(w/2-r,0,r,-Math.PI/2,Math.PI/2);s.lineTo(-w/2+r,r);s.absarc(-w/2+r,0,r,Math.PI/2,Math.PI*1.5);const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:16});e.rotateX(-Math.PI/2);return add(e,m,x,y,z,pa)};
 plank(3.3,.66,.05,rood,0,-.2,.12);for(const s of [-1,1]){add(new THREE.CylinderGeometry(.17,.17,.01,28),creme,s*1.18,-.108,.12);const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.055:.13;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const o=add(new THREE.ShapeGeometry(st),paars,s*1.18,-.1,.12);o.rotation.x=-Math.PI/2;add(new THREE.CapsuleGeometry(.035,.2,6,10),creme,s*1.62,-.17,.12).rotation.x=Math.PI/2}
 plank(1.25,.36,.035,rood,0,.18,-1.3);const vin=new THREE.Shape();vin.moveTo(-.2,0);vin.quadraticCurveTo(-.24,.5,-.02,.56);vin.quadraticCurveTo(.12,.55,.34,0);const vg=new THREE.ExtrudeGeometry(vin,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.02,bevelSegments:3});const vv=add(vg,geel,.025,.24,-1.24);vv.rotation.y=-Math.PI/2;vv.scale.x=-1;vv.position.x=-.025;
 // neus, propeller, wielen
 add(new THREE.TorusGeometry(.375,.05,12,40),geel,0,0,.68);const neus=new THREE.Group();neus.position.set(0,0,1.02);g.add(neus);add(new THREE.SphereGeometry(.13,24,18),geel,0,0,.03,neus);const blad=[];for(let i=0;i<3;i++){const h=new THREE.Group();h.rotation.z=i*2.094;const b=add(new THREE.SphereGeometry(.1,16,12),donker,0,.32,0,h);b.scale.set(.7,3,.22);b.rotation.y=.5;neus.add(h);blad.push(h)}
 const waas=add(new THREE.CircleGeometry(.62,40),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false}),0,0,.03,neus);waas.castShadow=false;
 for(const s of [-1,1]){const w=add(new THREE.TorusGeometry(.11,.06,12,24),donker,s*.36,-.66,.32);w.rotation.y=Math.PI/2;add(new THREE.SphereGeometry(.07,14,10),geel,s*.36,-.66,.32);const q=add(new THREE.CapsuleGeometry(.03,.26,6,10),creme,s*.29,-.5,.3);q.rotation.z=s*.35}
 g.userData={neus,waas};return g;
}
/* ---------- het toneel ---------- */
const lader=new THREE.TextureLoader(),plaat=(n,kleur=true)=>lader.loadAsync(B+n).then(t=>{if(kleur)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t});
function wereld(wrap,TX,L){
 const smal=()=>wrap.clientWidth<620;let S=null,dood=false,W=1,H=1;
 S=stage(wrap,{bg:0x0d0a26,fov:36,sun:3,hemi:1.5,frame,resize:maat,onFail:L.onFail});if(!S)return null;
 const {sc,cm,sun}=S;cm.position.set(0,0,0);cm.near=.05;cm.far=80;cm.updateProjectionMatrix();sc.background=TX.ruimte;KLX.beeld?.omgeving(S,.5);
 const hoog=!KLX.beeld?.zuinig,A=maakAarde(TX,hoog),{u,lu}=A.userData;sc.add(A);
 // vonkende sterren
 const sg=new THREE.BufferGeometry(),sp=[],sa=[];for(let i=0;i<(hoog?420:220);i++){sp.push((Math.random()-.5)*70,(Math.random()-.5)*46,-34-Math.random()*8);sa.push(Math.random()*6.3,Math.random()**3*3.4+1.1)}sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('a',new THREE.Float32BufferAttribute(sa,2));
 const su={uT:{value:0},pr:{value:S.r.getPixelRatio()}},ster=new THREE.Points(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:su,vertexShader:`attribute vec2 a;uniform float uT,pr;varying float v;void main(){v=.45+.55*sin(uT*1.3+a.x*9.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=a.y*pr*1.7;}`,fragmentShader:`varying float v;void main(){vec2 p=gl_PointCoord-.5;float d=length(p),k=max(0.,1.-d*2.);gl_FragColor=vec4(vec3(.9,.92,1.)*pow(k,2.)*v,1.);}`}));sc.add(ster);
 // stand van de aarde: welk punt naar je toe wijst (lo,la) en hoe ver weg (d)
 const st={lo:5,la:30,d:4.2,vx:0,vy:0,ox:0,oy:0,doelx:0,doely:0,auto:true};
 function maat(){W=wrap.clientWidth||1;H=wrap.clientHeight||1;if(!S)return;lu.res.value.set(W,H);const a=W/H,ia=16/9;const t=TX.ruimte;t.repeat.set(a<ia?a/ia:1,a<ia?1:ia/a);t.offset.set(a<ia?(1-a/ia)*.18:0,a<ia?0:(1-ia/a)/2);zetOff();L.maat?.()}
 function zetOff(){cm.setViewOffset(W,H,-st.ox*W,-st.oy*H,W,H)}
 // vliegtuigje vlak voor de camera
 const vl=maakVliegtuig();sc.add(vl);const Vp={x:.6,y:-.5,s:1,k:0,r:0,duik:0,y0:0},MS=.066,plek=new V3(),plek2=new V3();
 S.moni([0,0,-.62],0,MS*1.02);sun.castShadow=true;sc.add(sun.target);Object.assign(sun.shadow.camera,{left:-.16,right:.16,top:.16,bottom:-.16,near:.1,far:2});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0012;sun.shadow.bias=-.0004;sun.shadow.mapSize.set(1024,1024);
 const scherm=(nx,ny,z,o)=>{o.set(nx,ny,.5).unproject(cm);return o.multiplyScalar(z/-o.z)};
 // kleine helpers voor beweging
 const tws=[];const tw=(duur,fn,e='io')=>new Promise(r=>{tws.push({t:0,duur:rust?Math.min(duur,.35):duur,fn,e:ease[e],r})});
 const stukken=new Set(),spoor=[],pijlen=[],vlaggen=[];
 function stuk(c,kleur,doel=.014){const m=landStuk(c,u,kleur);m.userData.doel=doel;A.add(m);stukken.add(m);return m}
 function weg(m){if(!m)return;m.userData.doel=-.001;m.userData.uit=true}
 // spoor van de vlucht
 function boog(a,b){const p=vec(...a),q=vec(...b),h=p.angleTo(q),pts=[];for(let i=0;i<=60;i++){const t=i/60,s=Math.sin(h)||1,v=h<.01?p.clone():p.clone().multiplyScalar(Math.sin((1-t)*h)/s).addScaledVector(q,Math.sin(t*h)/s);pts.push(v.normalize().multiplyScalar(1.02+Math.sin(t*Math.PI)*Math.min(.12,h*.16)))}
  const n=160,ge=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,.0028,6),m=new THREE.Mesh(ge,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:0},uA:{value:1}},vertexShader:'varying vec2 v;varying float z;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uP,uA;varying vec2 v;void main(){if(v.x>uP)discard;float s=step(.42,fract(v.x*26.));gl_FragColor=vec4(1.,.96,.82,uA*s*(.35+.65*v.x/max(uP,.01)));}'}));m.renderOrder=7;A.add(m);spoor.push(m);while(spoor.length>3){const o=spoor.shift();A.remove(o);o.geometry.dispose();o.material.dispose()}spoor.forEach((o,i)=>o.material.uniforms.uA.value=i==spoor.length-1?1:.35);return m}
 // pijl op de aarde
 const pv=new THREE.Shape();pv.moveTo(0,1);pv.lineTo(.62,.22);pv.quadraticCurveTo(.66,.12,.5,.12);pv.lineTo(.24,.12);pv.lineTo(.24,-.75);pv.quadraticCurveTo(0,-.95,-.24,-.75);pv.lineTo(-.24,.12);pv.lineTo(-.5,.12);pv.quadraticCurveTo(-.66,.12,-.62,.22);pv.closePath();const pgeo=new THREE.ExtrudeGeometry(pv,{depth:.12,bevelEnabled:true,bevelSize:.07,bevelThickness:.06,bevelSegments:3});
 function pijl(c,k,kleur,gr){const h=new THREE.Group(),n=vec(...c.p);h.position.copy(n).multiplyScalar(1.02);const no=new V3(0,1,0).addScaledVector(n,-n.y).normalize(),oo=new V3().crossVectors(no,n);h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(oo,no,n));const r=new THREE.Group();r.rotation.z=-k;h.add(r);const wit=new THREE.Mesh(pgeo,new THREE.MeshBasicMaterial({color:'#ffffff'})),m=new THREE.Mesh(pgeo,new THREE.MeshStandardMaterial({color:kleur,emissive:kleur,emissiveIntensity:.45,roughness:.4}));wit.scale.set(1.28,1.2,.5);wit.position.set(0,-.02,-.05);m.position.z=.06;const s=new THREE.Group();s.add(wit,m);r.add(s);s.scale.setScalar(.001);h.userData={s,gr,t:0};A.add(h);pijlen.push(h);return h}
 // vlaggetjes van landen die al in je paspoort staan
 const vlagT=new Map();async function vlag(c,groot){let t=vlagT.get(c.id);if(!t){t=await plaat(`vlag/${c.id}.jpg`);vlagT.set(c.id,t)}if(dood)return;const oud=vlaggen.find(v=>v.userData.c==c);if(oud){if(!groot)return oud;A.remove(oud);vlaggen.splice(vlaggen.indexOf(oud),1)}
  const h=new THREE.Group(),n=vec(...(c.h||c.p));h.position.copy(n).multiplyScalar(1.001);h.quaternion.setFromUnitVectors(new V3(0,1,0),n);const paal=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,2.2,8),new THREE.MeshStandardMaterial({color:'#fff6e0',roughness:.4}));paal.position.y=1.1;const knop=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),new THREE.MeshStandardMaterial({color:'#ffc23c',roughness:.3}));knop.position.y=2.25;
  const doek=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.05,14,1).translate(.78,1.62,0),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:t},uT:u.uT},vertexShader:'uniform float uT;varying vec2 v;varying float s;void main(){v=uv;vec3 p=position;float a=uv.x*5.-uT*5.;p.z+=sin(a)*.13*uv.x;s=cos(a)*uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 v;varying float s;void main(){gl_FragColor=vec4(texture2D(m,v).rgb*(.92+.2*s),1.);\n#include <colorspace_fragment>\n}'}));const dr=new THREE.Group();dr.add(paal,knop,doek);h.add(dr);h.userData={c,dr,maat:groot?.034:.016,nu:0};h.scale.setScalar(.0001);h.renderOrder=4;A.add(h);vlaggen.push(h);return h}
 // ringen (tik in zee, zoekgebied)
 const ringen=[];function ring(p,kleur,gr,duur=1,lus=false){const n=vec(...p),m=new THREE.Mesh(new THREE.RingGeometry(.86,1,56),new THREE.MeshBasicMaterial({color:kleur,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(n).multiplyScalar(1.012);m.quaternion.setFromUnitVectors(new V3(0,0,1),n);m.renderOrder=5;A.add(m);const o={m,gr,duur,lus,t:0};ringen.push(o);return o}
 // vuurwerk boven het land
 const vonk=[];const vkg=new THREE.SphereGeometry(.0055,8,6);function vuur(p,n=26){const c=vec(...p,1.12),kl=['#ffc23c','#ff6b4a','#4fd2ff','#c78bff','#7dff9a','#ff8fb1'][Math.random()*6|0];for(let i=0;i<n;i++){const m=new THREE.Mesh(vkg,new THREE.MeshBasicMaterial({color:kl,transparent:true}));m.position.copy(c);m.renderOrder=8;const v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(.16+Math.random()*.1);A.add(m);vonk.push({m,v,l:.9+Math.random()*.4})}}
 // walvis die opspringt als je in zee tikt
 let walvis=null;const wm=new THREE.MeshPhysicalMaterial({color:'#5b8fd8',roughness:.35,clearcoat:.6}),wb=new THREE.MeshPhysicalMaterial({color:'#eaf4ff',roughness:.4});function maakWalvis(p){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),wm);b.scale.set(.62,.55,1.15);const bu=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),wb);bu.scale.set(.55,.46,1);bu.position.set(0,-.13,.1);const st1=new THREE.Mesh(new THREE.ConeGeometry(.36,1.1,14),wm);st1.rotation.x=-Math.PI/2-.3;st1.position.set(0,.16,-1.3);g.add(b,bu,st1);for(const s of [-1,1]){const f=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),wm);f.scale.set(1,.16,.5);f.position.set(s*.34,.42,-1.85);f.rotation.y=s*.5;const v=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),wm);v.scale.set(1,.18,.5);v.position.set(s*.68,-.2,.25);v.rotation.z=-s*.5;const o=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),new THREE.MeshBasicMaterial({color:'#1b1938'}));o.position.set(s*.52,.1,.66);g.add(f,v,o)}
  const h=new THREE.Group(),n=vec(...p);h.position.copy(n);h.quaternion.setFromUnitVectors(new V3(0,1,0),n);const d=new THREE.Group();d.add(g);h.add(d);d.scale.setScalar(.034*Math.max(.55,Math.min(1.3,st.d-1)));d.rotation.y=Math.random()*6;A.add(h);walvis={h,d,g,t:0}}
 const Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),AX=new V3(1,0,0),AY=new V3(0,1,0);let tk=0,vt=0;
 function frame(dt,t){
  if(!S)return;dt=Math.min(dt,.05);u.uT.value=t;su.uT.value=t;u.uW.value=t*.0011;
  for(let i=tws.length-1;i>=0;i--){const w=tws[i];w.t+=dt;const q=Math.min(1,w.t/w.duur);w.fn(w.e(q),q);if(q>=1){tws.splice(i,1);w.r()}}
  if(!sleep){st.lo+=st.vx*dt;st.la=klem(st.la+st.vy*dt,-78,82);const f=Math.exp(-3.2*dt);st.vx*=f;st.vy*=f;if(st.auto&&!rust){st.lo+=dt*5}}
  const kx=(toets.r||0)-(toets.l||0),ky=(toets.o||0)-(toets.n||0);if(kx||ky){st.auto=false;const s=(st.d-1)*42;st.vx=kx*s/Math.max(.4,Math.cos(st.la*RAD));st.vy=ky*s;L.toets?.()}
  if(toets.in)st.d=Math.max(MIN(),st.d-dt*1.1*(st.d-.8));if(toets.uit)st.d=Math.min(MAX(),st.d+dt*1.1*(st.d-.8));
  st.lo=((st.lo+540)%360)-180;st.ox+=(st.doelx-st.ox)*Math.min(1,dt*5);st.oy+=(st.doely-st.oy)*Math.min(1,dt*5);zetOff();cm.updateMatrixWorld();
  A.position.set(0,0,-st.d);A.quaternion.copy(Q1.setFromAxisAngle(AX,st.la*RAD)).multiply(Q2.setFromAxisAngle(AY,-st.lo*RAD));A.updateMatrixWorld();
  u.uDicht.value=klem((3.4-st.d)/1.1,0,1);lu.dik.value=klem(2.1/(st.d-.4),.75,1.55);ster.rotation.z=st.lo*.0016;
  const tik=Math.round(st.lo/9)+Math.round(st.la/9)*50;if(tik!==tk){tk=tik;if(sleep||Math.abs(st.vx)+Math.abs(st.vy)>14)L.tik?.()}
  for(const m of stukken){const d=m.userData;d.h+=(d.doel-d.h)*Math.min(1,dt*(d.uit?9:6));if(!d.uit&&d.h<d.doel*.98)d.v=1;d.mu.uH.value=Math.max(0,d.h+(d.puls?Math.sin(t*5)*.004:0));d.mu.uL.value=d.puls?.12+.12*Math.sin(t*5):Math.max(0,d.mu.uL.value-dt*.7);if(d.uit&&d.h<.0004){A.remove(m);m.geometry.dispose();m.material.dispose();stukken.delete(m)}}
  for(const p of pijlen){const d=p.userData;d.t=Math.min(1,d.t+dt*2.6);const k=d.gr*klem((st.d-1)*1.05,.55,1.7);d.s.scale.setScalar(Math.max(.001,ease.veer(d.t)*k));d.s.position.y=(1.25+.22*Math.sin(t*4))*k}
  for(const v of vlaggen){const d=v.userData;d.nu=Math.min(1,d.nu+dt*2);v.scale.setScalar(Math.max(.0001,ease.veer(d.nu)*d.maat*klem((st.d-1)*.8,.5,1.5)));d.dr.rotation.y=-(d.c.h||d.c.p)[0]*RAD+st.lo*RAD+.15;const w=vec(...(d.c.h||d.c.p),1,plek2).applyQuaternion(A.quaternion);v.visible=w.z>.12}
  for(let i=ringen.length-1;i>=0;i--){const r=ringen[i];r.t+=dt/r.duur;const q=r.lus?r.t%1:Math.min(1,r.t);r.m.scale.setScalar(r.gr*(.25+.75*ease.uit(q)));r.m.material.opacity=(1-q)*.95;if(!r.lus&&r.t>=1||r.weg){A.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();ringen.splice(i,1)}}
  for(let i=vonk.length-1;i>=0;i--){const v=vonk[i];v.l-=dt;v.v.multiplyScalar(Math.exp(-1.7*dt));v.m.position.addScaledVector(v.v,dt);v.m.scale.setScalar(Math.max(.01,v.l*1.2));v.m.material.opacity=Math.min(1,v.l*2);if(v.l<=0){A.remove(v.m);v.m.material.dispose();vonk.splice(i,1)}}
  if(walvis){walvis.t+=dt/1.5;const q=walvis.t;if(q>=1){A.remove(walvis.h);walvis=null}else{const s=walvis.d.scale.x;walvis.d.position.y=(Math.sin(q*Math.PI)*2.1-1)*s;walvis.g.rotation.x=.9-q*1.9;walvis.g.position.z=(q-.5)*3}}
  // het vliegtuigje deint zachtjes en Moni zit erin
  const e=vl.userData;vt+=dt;e.neus.rotation.z-=dt*(18+Vp.k*30);const z=.62,py=Vp.y+(rust?0:Math.sin(vt*1.3)*.018);scherm(Vp.x,py,z,plek);const s=MS*Vp.s;vl.position.copy(plek);vl.scale.setScalar(s);vl.rotation.set(.12+Vp.duik+Math.sin(vt*1.1)*.025,Vp.r-.62,Math.sin(vt*.9)*.05+Vp.k*.35,'YXZ');vl.updateMatrixWorld();
  sun.target.position.copy(plek);sun.position.copy(plek).addScaledVector(ZON,.9);
  const mo=S.moniObj();if(mo){mo.visible=vl.visible;mo.scale.setScalar(s*zit.s);plek2.set(0,zit.y,zit.z).applyMatrix4(vl.matrixWorld);mo.position.copy(plek2);mo.quaternion.copy(vl.quaternion)}
  L.frame?.(dt,t);
 }
 const zit={y:-.62,z:-.12,s:1.0};
 const MIN=()=>smal()?1.75:1.62,MAX=()=>smal()?6.2:4.6;
 /* ---- vinger, muis, wiel ---- */
 let sleep=null;const vp=new Map(),toets={};let knijp=0;
 const raak=e=>{const b=S.el.getBoundingClientRect(),o=scherm((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,1,plek2).normalize(),c=A.position,k=o.dot(c),q=k*k-c.lengthSq()+1;if(q<0)return null;const p=o.clone().multiplyScalar(k-Math.sqrt(q)).sub(c).applyQuaternion(A.quaternion.clone().invert());return lonlat(p)};
 const dn=e=>{if(!L.mag())return;vp.set(e.pointerId,[e.clientX,e.clientY]);S.el.setPointerCapture?.(e.pointerId);st.auto=false;st.vx=st.vy=0;if(vp.size==1)sleep={x:e.clientX,y:e.clientY,t:performance.now(),weg:0,lx:e.clientX,ly:e.clientY,lt:performance.now()};else{const [a,b]=[...vp.values()];knijp=Math.hypot(a[0]-b[0],a[1]-b[1]);if(sleep)sleep.weg=99}};
 const mv=e=>{if(!vp.has(e.pointerId)||!sleep)return;vp.set(e.pointerId,[e.clientX,e.clientY]);if(vp.size>1){const [a,b]=[...vp.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(knijp)st.d=klem(1+(st.d-1)*knijp/n,MIN(),MAX());knijp=n;return}
  const dx=e.clientX-sleep.lx,dy=e.clientY-sleep.ly,n=performance.now(),dtt=Math.max(8,n-sleep.lt)/1000,k=(st.d-1)*2*Math.tan(18*RAD)/H/RAD*1.08,cx=1/Math.max(.35,Math.cos(st.la*RAD));sleep.weg+=Math.hypot(dx,dy);st.lo-=dx*k*cx;st.la=klem(st.la+dy*k,-78,82);st.vx+=(-dx*k*cx/dtt-st.vx)*.4;st.vy+=(dy*k/dtt-st.vy)*.4;sleep.lx=e.clientX;sleep.ly=e.clientY;sleep.lt=n};
 const up=e=>{if(!vp.delete(e.pointerId)||!sleep)return;if(vp.size)return;const s=sleep;sleep=null;if(performance.now()-s.lt>90)st.vx=st.vy=0;if(s.weg<9&&performance.now()-s.t<700){st.vx=st.vy=0;const p=raak(e);if(p)L.tikOp(p,(st.d-1)*1.5+.25)}};
 const wh=e=>{if(!L.mag())return;e.preventDefault();st.auto=false;st.d=klem(1+(st.d-1)*Math.exp(e.deltaY*.0012),MIN(),MAX())};
 S.el.addEventListener('pointerdown',dn);S.el.addEventListener('pointermove',mv);S.el.addEventListener('pointerup',up);S.el.addEventListener('pointercancel',up);S.el.addEventListener('wheel',wh,{passive:false});S.el.style.cursor='grab';
 maat();
 const api={S,A,st,Vp,vl,zit,toets,tw,stuk,weg,boog,pijl,vlag,ring,vuur,maakWalvis,MIN,MAX,smal,scherm,
  leeg(){for(const m of stukken)weg(m);for(const p of pijlen.splice(0))A.remove(p);for(const p of spoor.splice(0)){A.remove(p);p.geometry.dispose();p.material.dispose()}for(const r of ringen)r.weg=true},
  geenPijl(){for(const p of pijlen.splice(0))A.remove(p)},geenSpoor(){for(const p of spoor.splice(0)){A.remove(p);p.geometry.dispose()}},
  /* draai de aarde zodat p voorop staat */
  naar(p,d=st.d,duur=1.2,hop=0){st.auto=false;st.vx=st.vy=0;const a=vec(st.lo,st.la),b=vec(...p),h=a.angleTo(b),d0=st.d,la0=st.la;let dl=p[0]-st.lo;if(dl>180)dl-=360;if(dl<-180)dl+=360;const lo0=st.lo;return tw(duur,k=>{if(h>.002&&h<2.6){const s=Math.sin(h),v=a.clone().multiplyScalar(Math.sin((1-k)*h)/s).addScaledVector(b,Math.sin(k*h)/s),[x,y]=lonlat(v);st.lo=x;st.la=klem(y,-78,82)}else{st.lo=lo0+dl*k;st.la=la0+(p[1]-la0)*k}st.d=klem(d0+(d-d0)*k+Math.sin(k*Math.PI)*hop,1.55,7)})},
  /* waar op het scherm ligt dit punt? null als het achter de aarde zit */
  punt(p,r=1.03){const v=vec(...p,r,plek2).applyQuaternion(A.quaternion),z=v.z;v.add(A.position);const vis=v.dot(plek.copy(v).sub(A.position))<0&&z>.05;const q=v.project(cm);return{x:(q.x+1)/2*W,y:(1-q.y)/2*H,vis}},
  dispose(){dood=true;tws.length=0;S.el.removeEventListener('pointerdown',dn);S.el.removeEventListener('pointermove',mv);S.el.removeEventListener('pointerup',up);S.el.removeEventListener('pointercancel',up);S.el.removeEventListener('wheel',wh);S.el.style.cursor='';cm.clearViewOffset();sc.background=null;S.dispose()}};
 return api;
}
/* ---------- plaatjes en stijl ---------- */
const ic=(p,vb='0 0 32 32')=>`<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
 foto:ic('<rect x="7" y="4" width="18" height="24" rx="8"/><path d="M8 20c4-5 6-1 8-3s4-3 8 1"/>'),
 geluid:ic('<path d="M5 13v6h4l7 6V7l-7 6z" fill="currentColor"/><path d="M20.500 12q3 4 0 8M24.500 8.500q6 7.500 0 15"/>'),
 dier:ic('<g fill="currentColor" stroke="none"><ellipse cx="16" cy="21" rx="6.500" ry="5.500"/><ellipse cx="6.800" cy="15" rx="2.700" ry="3.600" transform="rotate(-20 6.800 15)"/><ellipse cx="12.400" cy="9" rx="2.700" ry="3.800"/><ellipse cx="19.600" cy="9" rx="2.700" ry="3.800"/><ellipse cx="25.200" cy="15" rx="2.700" ry="3.600" transform="rotate(20 25.200 15)"/></g>'),
 eten:ic('<path d="M9 4v8a3 3 0 0 0 6 0V4M12 15v13M12 4v7M22 28V4c-4 2-5 8-4 13h4"/>'),
 vorm:ic('<path d="M7 9l6-4 5 3 7-2 1 8-3 4 1 6-7 4-5-4-6 1 1-7-3-4z" fill="currentColor" fill-opacity=".35"/>'),
 stad:ic('<path d="M4 28h24M7 28V15h7v13M14 28V8l5-4 5 4v20M10 19h1M10 23h1M18 12h2M18 17h2M18 22h2"/>'),
 vlag:ic('<path d="M8 29V4"/><path d="M8 5c5-3 8 3 16 0v12c-8 3-11-3-16 0z" fill="currentColor" fill-opacity=".35"/>'),
 slot:ic('<rect x="7" y="14" width="18" height="13" rx="3" fill="currentColor"/><path d="M11 14v-3a5 5 0 0 1 10 0v3"/>'),
 pas:ic('<rect x="6" y="4" width="20" height="24" rx="3" fill="currentColor" fill-opacity=".25"/><circle cx="16" cy="14" r="5"/><path d="M11 14h10M16 9c-2.500 3-2.500 7 0 10 2.500-3 2.500-7 0-10M12 24h8"/>'),
 plus:ic('<path d="M16 8v16M8 16h16"/>'),min:ic('<path d="M8 16h16"/>'),kruis:ic('<path d="M9 9l14 14M23 9L9 23"/>'),
 doek:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 22c8-10 14 2 24-4s18-6 24 4c-4 10 4 16-2 26-8 8-16 0-24 6S10 54 8 46c6-8-4-14 0-24z" fill="#ffd34d" stroke="#e39a12" stroke-width="3" stroke-linejoin="round"/><path d="M16 26c8-4 12 3 20-1M15 36c10-5 16 4 30-2M20 46c8-3 12 2 20-1" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
 vlok:ic('<path d="M16 4v24M5.600 10l20.800 12M5.600 22L26.400 10M16 9l-3-3M16 9l3-3M16 23l-3 3M16 23l3 3"/>'),zon:ic('<circle cx="16" cy="16" r="6" fill="currentColor"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M9 23l-2 2"/>'),wolk:ic('<path d="M9 24a5 5 0 0 1 0-10 7 7 0 0 1 13-2 6 6 0 0 1 1 12z" fill="currentColor" fill-opacity=".3"/>'),
 vlieg:ic('<path d="M28 4L3 14l9 4 4 10zM12 18L28 4" fill="currentColor" fill-opacity=".3"/>'),pijl:ic('<path d="M16 26V6M8 14l8-8 8 8"/>')
};
const TEMP=[{t:'Buurland!',k:'#ff3d2e',i:'zon'},{t:'Heet!',k:'#ff6a2b',i:'zon'},{t:'Warm',k:'#ffb01f',i:'zon'},{t:'Lauw',k:'#ffe07a',i:'wolk'},{t:'Koud',k:'#7fd0ff',i:'wolk'},{t:'IJskoud',k:'#5b8dff',i:'vlok'}];
const INKT=[null,{n:'gouden',k:'#d99100',l:'#ffd24a'},{n:'zilveren',k:'#5f7396',l:'#c9d6ea'},{n:'paarse',k:'#7a3fd0',l:'#c9a7ff'}];
document.head.insertAdjacentHTML('beforeend',`<style>
.sledwrap.landw{height:min(calc(100dvh - 128px),680px);background:#0d0a26;font-family:Nunito,sans-serif;color:#fff}
.landw button{font-family:inherit;color:inherit;cursor:pointer}.landw svg{display:block}.landw [hidden]{display:none!important}
.land-hud{position:absolute;z-index:3;left:12px;right:12px;top:12px;display:flex;gap:8px;align-items:center;pointer-events:none}
.land-hud>*{pointer-events:auto}.land-reis{display:flex;gap:6px;align-items:center;background:rgba(18,12,52,.66);border-radius:999px;padding:5px 12px 5px 6px;font-weight:800;font-size:15px;min-height:46px}
.land-reis i{width:34px;height:34px;border-radius:50%;border:2.500px dashed rgba(255,255,255,.5);display:grid;place-items:center;font:700 16px Fredoka,sans-serif;color:#fff}.land-reis i.nu{border-style:solid;border-color:#ffc23c;background:rgba(255,194,60,.24)}.land-reis i.af{border:0}.land-reis i svg{width:34px;height:34px}
.land-inkt{display:flex;align-items:center;gap:6px}.land-inkt svg{width:30px;height:30px}
.land-rond{width:46px;height:46px;border-radius:50%;border:0;background:rgba(18,12,52,.66);display:grid;place-items:center;transition:transform .12s,background .2s}.land-rond svg{width:26px;height:26px}.land-rond:hover{background:rgba(70,44,160,.9)}.land-rond:active{transform:scale(.9)}
.land-hud .vul{flex:1}
.landw :focus-visible{outline:3px solid #ffc23c;outline-offset:3px}
/* raampje */
.land-raam{position:absolute;z-index:4;left:var(--x);top:var(--y);width:var(--w);height:var(--h);transition:left .55s cubic-bezier(.5,1.300,.5,1),top .55s cubic-bezier(.5,1.300,.5,1),width .55s cubic-bezier(.5,1.300,.5,1),height .55s cubic-bezier(.5,1.300,.5,1),opacity .3s;border:0;padding:0;background:none;touch-action:none}
.land-raam .lijst{position:absolute;inset:0;border-radius:42%/36%;background:linear-gradient(150deg,#fff,#dcd6ee 45%,#a89fc9);box-shadow:0 .6em 1.600em rgba(6,2,30,.55),inset 0 0 0 .12em rgba(255,255,255,.9),inset 0 -.5em .8em rgba(80,60,130,.35)}
.land-raam .glas{position:absolute;inset:7%;border-radius:40%/34%;overflow:hidden;background:#cfe3f5;box-shadow:0 0 0 .22em #6f6396,0 0 0 .34em #f7f4ff,inset 0 0 0 2px rgba(0,0,0,.2);isolation:isolate}
.land-raam .glas::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 .5em 1.400em rgba(20,10,60,.55),inset 0 0 .3em rgba(0,0,0,.5);background:linear-gradient(115deg,rgba(255,255,255,.32) 0 12%,transparent 13% 20%,rgba(255,255,255,.16) 21% 25%,transparent 26%);pointer-events:none}
.land-raam img,.land-raam canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;-webkit-user-drag:none}.land-raam canvas{transition:opacity .8s}
.land-raam.groot{z-index:6;cursor:none}.land-raam .doek{position:absolute;width:74px;height:74px;left:50%;top:50%;margin:-37px;pointer-events:none;filter:drop-shadow(0 6px 5px rgba(20,8,50,.45));opacity:0;transition:opacity .2s;z-index:3}.land-raam.groot .doek{opacity:1}.land-raam .doek.wijs{animation:landwijs 1.500s ease-in-out infinite}
@keyframes landwijs{0%,100%{transform:translate(-46px,18px) rotate(-14deg)}50%{transform:translate(46px,-18px) rotate(14deg)}}
.land-raam .meer{position:absolute;right:-6px;top:-6px;min-width:44px;height:44px;border-radius:50%;background:#ffc23c;display:none;place-items:center;box-shadow:0 3px 0 #c98a08}.land-raam .meer svg{width:30px;height:30px}.land-raam.nat:not(.groot) .meer{display:grid;animation:landhup 1.400s infinite}@keyframes landhup{0%,60%,100%{transform:none}30%{transform:translateY(-6px) rotate(-6deg)}}
.land-waas{position:absolute;inset:0;z-index:5;background:radial-gradient(circle at 50% 46%,rgba(24,14,70,.12),rgba(10,5,36,.74) 75%);opacity:0;pointer-events:none;transition:opacity .4s}.land-waas.in{opacity:1;pointer-events:auto}
.land-zeg{position:absolute;z-index:6;left:50%;bottom:24px;transform:translateX(-50%);font:700 clamp(20px,3.400vw,28px)/1.15 Fredoka,sans-serif;text-align:center;text-shadow:0 2px 0 rgba(10,4,40,.7),0 0 18px rgba(10,4,40,.8);width:max-content;max-width:calc(100% - 32px);pointer-events:none;animation:landop .35s both}@keyframes landop{from{opacity:0;translate:0 12px}}
/* tips */
.land-tips{position:absolute;z-index:4;left:12px;right:12px;bottom:78px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;pointer-events:none;transition:opacity .3s,translate .4s}.land-tips.uit{opacity:0;translate:0 30px;pointer-events:none}
.land-tip{position:relative;width:var(--t,64px);height:var(--t,64px);border-radius:22px;border:0;padding:0;background:linear-gradient(#8b63f2,#6233cf);box-shadow:0 4px 0 #3c1c92,inset 0 2px 0 rgba(255,255,255,.35);display:grid;place-items:center;transition:transform .12s}.land-tip:active{transform:translateY(3px);box-shadow:0 1px 0 #3c1c92}.land-tip>svg{width:54%;height:54%}.land-tip:hover{filter:brightness(1.12)}
.land-tip.dicht{pointer-events:auto}@media (prefers-reduced-motion:reduce){.landw .land-tip.dicht.wijs{animation:none;outline:3px solid #fff}}.land-tip.open{display:inline-flex;align-items:center;gap:7px;width:auto;height:44px;padding:0 14px 0 10px;border-radius:16px;background:#fffaf0;color:#3c1c92;box-shadow:0 4px 0 #b9a9e0}.land-tip.open>svg{width:22px;height:22px;flex:none}.land-tip.open img{display:block;height:32px;width:auto;max-width:60px;border-radius:6px}.land-tip.open small{font:700 16px/1.1 Fredoka,sans-serif;text-align:left}
.land-tip.dicht{display:inline-flex;align-items:center;gap:7px;width:auto;height:48px;padding:0 15px 0 11px;border-radius:16px;background:linear-gradient(#ffd45e,#ffb91f);box-shadow:0 4px 0 #c07f00;color:#3a2100;font:700 17px/1 Fredoka,sans-serif}.land-tip.dicht>svg{width:24px;height:24px;flex:none}.land-tip.dicht.wijs{animation:landtip 1.5s ease-in-out infinite}@keyframes landtip{0%,55%,100%{transform:none;box-shadow:0 4px 0 #c07f00}28%{transform:translateY(-7px) scale(1.06);box-shadow:0 11px 0 -2px #c07f00,0 0 0 6px rgba(255,212,94,.35)}}
.land-kop{flex-basis:100%;font:700 18px/1.1 Fredoka,sans-serif;text-shadow:0 2px 0 rgba(10,4,40,.8),0 0 12px rgba(10,4,40,.9)}
.land-kaart{position:absolute;z-index:7;left:50%;top:47%;transform:translate(-50%,-50%);width:min(330px,80%);background:#fffaf0;color:#23214a;border-radius:26px;padding:12px 12px 16px;text-align:center;box-shadow:0 24px 50px rgba(5,0,30,.5);animation:landflip .5s cubic-bezier(.3,1.500,.5,1) both;border:0}@keyframes landflip{from{transform:translate(-50%,-30%) rotateY(80deg) rotate(-8deg) scale(.6);opacity:0}}
.land-kaart img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:17px;display:block}.land-kaart b{display:block;font:700 26px/1.1 Fredoka,sans-serif;margin-top:11px}.land-kaart span{font-weight:700;color:#5b5880;font-size:16px}.land-kaart .v{width:210px;height:210px;margin:8px auto 0;color:#7a4be0;filter:drop-shadow(0 7px 0 #4a24a8)}
.land-kaart .golfjes{height:150px;display:flex;gap:9px;align-items:center;justify-content:center;border-radius:17px;background:linear-gradient(#6b3fd6,#a95fe0)}.golfjes i{width:12px;border-radius:9px;background:#fff;height:24px;animation:landgolf .8s ease-in-out infinite alternate}@keyframes landgolf{to{height:104px}}
.land-kaart .wapper{overflow:hidden;border-radius:17px}.land-kaart .wapper img{animation:landwap 1.800s ease-in-out infinite alternate}@keyframes landwap{from{transform:skewY(-2.500deg) scale(1.06)}to{transform:skewY(2.500deg) scale(1.06)}}
/* kiezen */
.land-kies{position:absolute;z-index:4;display:flex;align-items:center;gap:12px;background:#fffaf0;color:#23214a;border-radius:999px;padding:6px 7px 6px 22px;font:700 clamp(18px,3vw,23px)/1.05 Fredoka,sans-serif;box-shadow:0 6px 0 rgba(8,2,34,.45);left:var(--kx,50%);bottom:var(--kb,20px);transform:translateX(-50%);max-width:calc(100% - 20px);animation:landop .25s both}
.land-kies button{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 20px;border:0;border-radius:999px;background:#ff6b4a;color:#fff;box-shadow:0 4px 0 #c94a2e;font:700 19px Fredoka,sans-serif}.land-kies button:active{transform:translateY(3px);box-shadow:0 1px 0 #c94a2e}.land-kies svg{width:24px;height:24px}
.land-lab{position:absolute;z-index:2;left:0;top:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;white-space:nowrap;font:700 15px/1.05 Fredoka,sans-serif;text-shadow:0 1px 3px rgba(8,2,34,.95),0 0 9px rgba(8,2,34,.9);transition:opacity .2s}.land-lab span{background:var(--k);color:#1c1440;text-shadow:none;border-radius:99px;padding:3px 9px 4px;margin-top:3px;font-size:14px}.land-lab.nieuw{font-size:20px;z-index:3}.land-lab.nieuw span{font-size:17px;padding:4px 12px 5px}
.land-warm{position:absolute;z-index:5;left:var(--gx,50%);top:17%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;font:700 clamp(32px,6vw,54px)/1 Fredoka,sans-serif;color:var(--k);-webkit-text-stroke:7px #1b0f4a;paint-order:stroke fill;animation:landwarm 2.300s both;pointer-events:none;white-space:nowrap}.land-warm svg{width:1.100em;height:1.100em;filter:drop-shadow(0 0 5px #1b0f4a)}@keyframes landwarm{0%{opacity:0;transform:translateX(-50%) scale(.3) rotate(-8deg)}14%{opacity:1;transform:translateX(-50%) scale(1.150) rotate(2deg)}22%,80%{opacity:1;transform:translateX(-50%)}100%{opacity:0;transform:translateX(-50%) translateY(-20px)}}
.land-vlok{position:absolute;z-index:3;top:-20px;width:18px;height:18px;color:#dff3ff;pointer-events:none;animation:landsneeuw linear both}@keyframes landsneeuw{to{transform:translate(40px,110vh) rotate(300deg);opacity:.2}}
.land-bub{position:absolute;z-index:4;background:#fffaf0;color:#23214a;border-radius:20px;padding:9px 15px 10px;font:700 16px/1.2 Nunito,sans-serif;max-width:230px;box-shadow:0 5px 0 rgba(8,2,34,.4);transition:opacity .25s,translate .25s;pointer-events:none}.land-bub.uit{opacity:0;translate:0 8px}.land-bub::after{content:"";position:absolute;right:34px;bottom:-9px;border:10px solid transparent;border-top-color:#fffaf0;border-bottom:0}
/* ansichtkaart */
.land-ans{position:absolute;inset:0;z-index:8;overflow:hidden;background:#0d0a26}.land-ans .f{position:absolute;inset:0;background-size:cover;animation:landin .9s cubic-bezier(.2,.8,.3,1) both,landken 16s ease-out .9s both}@keyframes landin{from{transform:scale(1.7);opacity:0;filter:blur(8px)}}@keyframes landken{from{transform:scale(1)}to{transform:scale(1.09)}}
.land-ans::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 36%,rgba(16,8,48,.42) 58%,rgba(16,8,48,.92));pointer-events:none}.land-ans .t{position:absolute;z-index:2;left:clamp(16px,4vw,40px);right:clamp(16px,4vw,40px);bottom:20px;text-align:left;animation:landop .5s .5s both}.land-ans h3{font:700 clamp(36px,8vw,66px)/.95 Fredoka,sans-serif;margin:0;text-shadow:0 3px 0 rgba(16,8,48,.5)}.land-ans .hs{font:700 clamp(17px,2.600vw,22px) Fredoka,sans-serif;color:#ffd97a;display:flex;gap:8px;align-items:center;margin:6px 0 8px}.land-ans .hs svg{width:24px;height:24px}
.land-ans p{margin:0;font-weight:700;font-size:clamp(16px,2.300vw,20px);line-height:1.4;max-width:33em}.land-ans .rij{display:flex;gap:12px;align-items:center;margin-top:14px;flex-wrap:wrap}.land-ans small{font-size:12px;opacity:.85;font-weight:600;flex:1;min-width:120px}.land-ans small a{color:inherit}
.land-ans .st{position:absolute;z-index:3;right:clamp(12px,5vw,60px);top:clamp(58px,9%,80px);width:clamp(150px,27vw,230px);transform:rotate(-13deg);animation:landstempel .42s 1.150s cubic-bezier(.2,1.400,.4,1) both;filter:drop-shadow(0 2px 0 rgba(0,0,0,.15))}@keyframes landstempel{0%{transform:rotate(12deg) scale(3.200);opacity:0}60%{opacity:1}100%{transform:rotate(-13deg)}}
.land-ans .vl{position:absolute;z-index:3;left:clamp(16px,4vw,40px);top:20px;width:clamp(74px,12vw,112px);border-radius:9px;overflow:hidden;box-shadow:0 5px 14px rgba(0,0,0,.4);border:3px solid #fff}.land-ans .vl img{display:block;width:100%}
.land-schud{animation:landschud .3s 1.420s}@keyframes landschud{25%{transform:translate(5px,-5px)}50%{transform:translate(-5px,4px)}75%{transform:translate(3px,2px)}}
/* start */
.sledov.land-start{background:none;align-items:flex-start;justify-content:center;text-align:left;padding:26px clamp(20px,5vw,46px);gap:12px;pointer-events:none;overflow:hidden;color:#fff}.land-start>*{pointer-events:auto}.land-start h3{font-size:clamp(42px,8vw,72px)!important;line-height:.92;text-shadow:0 4px 0 rgba(20,8,60,.6),0 0 34px rgba(20,8,60,.7)!important}
.land-dag{display:flex;align-items:center;gap:15px;background:linear-gradient(#ff8560,#f4512f);border:0;border-radius:26px;padding:10px 26px 10px 12px;box-shadow:0 6px 0 #b83a1c,0 14px 34px rgba(255,90,50,.35),inset 0 2px 0 rgba(255,255,255,.4);text-align:left;transition:transform .12s}.land-dag:hover{transform:translateY(-2px)}.land-dag:active{transform:translateY(4px);box-shadow:0 2px 0 #b83a1c}.land-dag .q{width:62px;height:62px;border-radius:50%;background:#fff3d6;color:#f4512f;display:grid;place-items:center;font:700 40px Fredoka,sans-serif;border:3px dashed #f4a35f;flex:none}.land-dag .q svg{width:62px;height:62px}.land-dag b{display:block;font:700 23px/1.1 Fredoka,sans-serif}.land-dag small{font-weight:800;font-size:15px;color:#fff}
.land-reizen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;width:min(420px,100%)}.land-reizen button{background:rgba(34,22,92,.8);border:2px solid rgba(255,255,255,.22);border-radius:20px;padding:9px 6px 9px;display:flex;flex-direction:column;align-items:center;gap:4px;font:700 17px/1.1 Fredoka,sans-serif;min-height:92px;justify-content:center;transition:transform .15s,background .2s}.land-reizen button:hover{background:rgba(92,58,200,.92);transform:translateY(-3px)}.land-reizen svg{width:44px;height:38px;color:#ffd97a}.land-reizen small{font:800 13px Nunito,sans-serif;color:#d9cffb}
/* paspoort */
.land-pas{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle at 30% 0,#6b43cf,#1d1250 75%);padding:12px;animation:landop .3s both}.land-boek{position:relative;width:min(840px,100%);flex:1;min-height:0;max-height:590px;background:#fbf1da;border-radius:16px 24px 24px 16px;box-shadow:0 0 0 7px #7d2f3d,0 18px 40px rgba(0,0,0,.45);color:#4a2c5e;padding:14px clamp(10px,3vw,30px);display:flex;flex-direction:column;overflow:hidden;background-image:radial-gradient(circle at 20% 20%,rgba(190,140,90,.12) 0 1px,transparent 1.500px),linear-gradient(90deg,rgba(120,70,60,.24),transparent 5%);background-size:9px 9px,100% 100%}
.land-boek h4{font:700 25px/1.1 Fredoka,sans-serif;margin:0 0 8px;display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding-right:46px}.land-boek h4 small{font:800 15px Nunito,sans-serif}.land-vel{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(88px,16vw,132px),1fr));gap:8px;align-content:start;touch-action:pan-y;padding:4px}
.land-vel button{border:0;background:none;padding:2px;min-height:88px;display:grid;place-items:center;transition:transform .15s}.land-vel button:not(:disabled):hover{transform:scale(1.07) rotate(2deg)}.land-vel svg{width:100%;height:auto}.land-vel button:disabled{cursor:default;color:#cdb795}
.land-tabs{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}.land-tabs button{min-height:46px;padding:0 15px;border-radius:999px;border:0;background:rgba(255,255,255,.16);font:700 16px Fredoka,sans-serif}.land-tabs button[aria-pressed=true]{background:#ffc23c;color:#3b2205}
.land-pas .dicht{position:absolute;right:10px;top:8px;z-index:2;color:#fff;background:#7d2f3d}.sledov.land-eind{background:linear-gradient(180deg,rgba(32,16,92,.25),rgba(24,12,74,.82) 60%)}.land-eind .rijst{display:flex;gap:6px;justify-content:center}.land-eind .rijst svg{width:clamp(92px,17vw,140px);height:auto}.land-eind .rijst span{background:#fbf1da;border-radius:18px;padding:6px;box-shadow:0 5px 0 rgba(10,4,40,.4);transform:rotate(var(--r))}
.land-bron{font-size:12.500px;line-height:1.450;overflow:auto;flex:1;touch-action:pan-y;user-select:text;-webkit-user-select:text}.land-bron a{color:#6a2fb8}
.land-kruis{position:absolute;z-index:3;width:44px;height:44px;margin:-22px;pointer-events:none;border:3px solid #ffc23c;border-radius:50%;box-shadow:0 0 0 2px rgba(20,8,60,.6)}.land-kruis::before{content:"";position:absolute;inset:16px;border-radius:50%;background:#ffc23c}
@media(max-width:619px){.sledwrap.landw{height:min(calc(100dvh - 118px),660px)}.sledov.land-start{justify-content:space-between;align-items:stretch;padding:14px 12px 12px}.land-start h3{text-align:center}.land-start .onder{display:grid;gap:9px}.land-reizen button{min-height:78px;font-size:15px}.land-reizen svg{height:30px}.land-dag{width:100%}.land-ans .st{top:64px}.land-bub{max-width:190px;font-size:15px}.land-kies{padding-left:16px;gap:9px}}
@media(prefers-reduced-motion:reduce){.landw *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}}
</style>`);
/* ---------- stempel ---------- */
const ruis=`<filter id="landinkt" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.200 2.450" result="m"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.500" result="d"/><feComposite in="d" in2="m" operator="in"/></filter>`;
let nr=0;
function stempel(c,inkt,datum,donker){const id='ls'+(++nr),s=[...c.id].reduce((a,x)=>a*7+x.charCodeAt(0),3)%5,k=donker?INKT[inkt].l:INKT[inkt].k,N=c.n.toUpperCase(),ro=[-6,5,-3,7,2][s],d=datum?datum.split('-').reverse().join('.'):'';
 const kader=['<circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="84" stroke-width="2"/>','<rect x="10" y="26" width="180" height="148" rx="18"/><rect x="18" y="34" width="164" height="132" rx="12" stroke-width="2"/>','<path d="M56 12h88l44 44v88l-44 44H56l-44-44V56z"/><path d="M60 21h80l39 39v80l-39 39H60l-39-39V60z" stroke-width="2"/>','<ellipse cx="100" cy="100" rx="95" ry="78"/><ellipse cx="100" cy="100" rx="87" ry="70" stroke-width="2"/>','<circle cx="100" cy="100" r="90" stroke-dasharray="3 9" stroke-width="9"/><circle cx="100" cy="100" r="82" stroke-width="3"/>'][s];
 const f=Math.min(24,150/N.length*1.500),y=s==1?56:s==3?60:52;
 return `<svg viewBox="0 0 200 200" role="img" aria-label="Stempel van ${c.n}"><defs>${ruis.replace('landinkt',id)}</defs><g filter="url(#${id})" transform="rotate(${ro} 100 100)" fill="none" stroke="${k}" stroke-width="5">${kader}<svg x="58" y="${y+8}" width="84" height="84" viewBox="-6 -6 212 212"><path d="${vorm(c)}" fill="${k}" stroke="${k}" stroke-width="5" stroke-linejoin="round" fill-rule="evenodd"/></svg><text x="100" y="${y}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${f}" fill="${k}" stroke="none" letter-spacing="1">${N}</text><text x="100" y="${s==1?160:s==3?162:166}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="14" fill="${k}" stroke="none">${d}</text></g></svg>`}
const leegVak=c=>`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="9 11"/><text x="100" y="124" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="70" fill="currentColor">?</text></svg>`;
const vormSvg=(c,kl='v')=>`<svg class="${kl}" viewBox="-4 -4 208 208" aria-hidden="true"><path d="${vorm(c)}" fill="currentColor" fill-rule="evenodd"/></svg>`;
/* ---------- geheim land van de dag: voor iedereen hetzelfde ---------- */
const vandaag=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function dagLand(dag=vandaag()){const [y,m,d]=dag.split('-').map(Number),n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2027,0,1))/864e5),L=KAART.geheim.slice().sort((a,b)=>a.id<b.id?-1:1),len=L.length,r=((n%len)+len)%len;let s=20270101;const R=()=>(s=(s*48271)%2147483647)/2147483647;for(let i=len-1;i>0;i--){const j=R()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L[r]}
/* ---------- texturen laden (één keer) ---------- */
let TX=null;
async function laadTex(){
 if(TX)return TX;
 const [dag,europa,nacht,wolk,ruimte]=await Promise.all(['aarde/dag.jpg','aarde/europa.jpg','aarde/nacht.jpg','aarde/wolk.jpg','aarde/ruimte.jpg'].map((n,i)=>plaat(n,i<2||i==4)));
 return TX={dag,europa,nacht,wolk,ruimte};
}
/* ---------- hulpjes voor het spel ---------- */
const kompas=deg=>WIND[Math.round(((deg%360)+360)%360/45)%8];
const warmte=km=>km===0?0:km<1500?1:km<4000?2:km<8000?3:km<13000?4:5;
const HINTS=[{k:'dier',ic:'dier',t:'Dier'},{k:'eten',ic:'eten',t:'Eten'},{k:'naam_nl',ic:'foto',t:'Plek'},{k:'vlag',ic:'vlag',t:'Vlag'}];
const TOETSEN={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'n',w:'n',W:'n',ArrowDown:'o',s:'o',S:'o','+':'in','=':'in','-':'uit'};
/* ---------- het spel: elke dag één geheim land ---------- */
G.land=el=>{
 const ui=shell3d(el,`<span>Dag: <b id="ld-dag"></b></span><span>Paspoort: <b id="ld-p">0</b>/40</span>`),wrap=ui.wrap,ov=ui.ov;
 wrap.classList.add('landw');wrap.tabIndex=0;
 let sv={pas:{}};try{Object.assign(sv,JSON.parse(localStorage.getItem('kl-land'))||{})}catch{}
 const bewaar=()=>{try{localStorage.setItem('kl-land',JSON.stringify(sv))}catch{}};
 let M=null,land=null,dood=false,fase='laden',open=new Set(),fouten=0,confettiFn=null,zegT=null;
 const kd=e=>{if(!M||fase!=='spel')return;const k=TOETSEN[e.key];if(k){M.toets[k]=1;e.preventDefault();return}if(e.key===' '||e.key=='Enter'){e.preventDefault();gokMidden()}};
 const ku=e=>{if(!M)return;const k=TOETSEN[e.key];if(k)M.toets[k]=0};
 function zeg(t){const o=wrap.querySelector('.land-zeg');if(o)o.remove();const z=document.createElement('div');z.className='land-zeg';z.textContent=t;wrap.appendChild(z);clearTimeout(zegT);zegT=setTimeout(()=>z.remove(),3200)}
 function hudUpdate(){const hud=wrap.querySelector('.land-hud');if(!hud)return;const i=open.size<=1&&fouten===0?1:(open.size<=2&&fouten<=2)?2:3;hud.querySelector('.land-inkt').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${INKT[i].k}" d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z"/></svg><span>${INKT[i].n} stempel</span>`;ui.$$('#ld-p').textContent=Object.keys(sv.pas).length}
 function opbouwHud(){if(wrap.querySelector('.land-hud'))return;const hud=document.createElement('div');hud.className='land-hud';hud.innerHTML=`<span class="land-inkt"></span><span class="vul"></span><button class="land-rond" type="button" aria-label="Paspoort">${IC.pas}</button>`;wrap.appendChild(hud);hud.querySelector('button').onclick=()=>{if(fase!=='spel')return;KL().klik();openPas('spel')};hudUpdate()}
 function toonTips(){let t=wrap.querySelector('.land-tips');if(!t){t=document.createElement('div');t.className='land-tips';wrap.appendChild(t)}
  const eerst=HINTS.find(h=>!open.has(h.k))?.k;t.innerHTML=(open.size<4?`<span class="land-kop">${open.size?'Nog een hint?':'Tik op een hint'}</span>`:'')+HINTS.map(h=>{const klaar=open.has(h.k);if(!klaar)return `<button type="button" class="land-tip dicht${h.k==eerst&&(!open.size||fouten>open.size)?' wijs':''}" data-k="${h.k}" aria-label="Hint: ${h.t}">${IC[h.ic]}${h.t}</button>`;
   const inhoud=h.k=='vlag'?`<img src="${B}vlag/${land.id}.jpg" alt="">`:`${IC[h.ic]}<small>${land.info[h.k]}</small>`;
   return `<span class="land-tip open" role="img" aria-label="${h.t}: ${h.k=='vlag'?'vlag getoond':land.info[h.k]}">${inhoud}</span>`}).join('');
  t.querySelectorAll('.dicht').forEach(b=>b.onclick=()=>openHint(b.dataset.k))}
 function openHint(k){if(fase!=='spel'||open.has(k))return;open.add(k);KL().papier();feel('denken',1);toonTips();hudUpdate();if(k=='naam_nl')toonRaam();zeg(open.size==4?'Alle hints open. Tik op het land!':'Weet je het al? Tik op de bol!')}
 function raamLayout(){const r=wrap.querySelector('.land-raam');if(!r)return;const W=wrap.clientWidth||300,H=wrap.clientHeight||300;
  if(r.classList.contains('groot')){const w=Math.min(340,W*.8),h=w*.74;r.style.setProperty('--w',w+'px');r.style.setProperty('--h',h+'px');r.style.setProperty('--x',((W-w)/2)+'px');r.style.setProperty('--y',Math.max(56,(H-h)/2)+'px')}
  else{const w=W<620?74:92,h=Math.round(w*.76);r.style.setProperty('--w',w+'px');r.style.setProperty('--h',h+'px');r.style.setProperty('--x',(W-w-14)+'px');r.style.setProperty('--y','64px')}}
 function toonRaam(){let r=wrap.querySelector('.land-raam');if(r)return;r=document.createElement('button');r.type='button';r.className='land-raam nat';r.setAttribute('aria-label','Foto uit het vliegtuigraam, tik om te vergroten');
  r.innerHTML=`<span class="lijst"></span><span class="glas"><img src="${B}${land.info.foto}" alt="" style="filter:blur(15px) saturate(.5)"></span><span class="meer">${IC.plus}</span>`;
  wrap.appendChild(r);r.onclick=()=>{const img=r.querySelector('img');if(r.classList.contains('nat')){r.classList.remove('nat');img.style.transition='filter .6s';img.style.filter='none';KL().veeg()}else KL().klik();r.classList.toggle('groot');raamLayout()};raamLayout()}
 function warm(idx){const o=wrap.querySelector('.land-warm');if(o)o.remove();const w=document.createElement('div');w.className='land-warm';w.style.setProperty('--k',TEMP[idx].k);w.innerHTML=`${IC[TEMP[idx].i]}<span>${TEMP[idx].t}</span>`;wrap.appendChild(w);setTimeout(()=>w.remove(),2300)}
 function onjuist(c){fouten++;const km=afstand(c,land),idx=warmte(km);KL().mis();M.ring(c.p,TEMP[idx].k,.05,.9);M.pijl(c,koers(c.p,land.p),TEMP[idx].k,.055);warm(idx);zeg(idx===0?'Buurland! Je bent er bijna.':`${TEMP[idx].t}${/[!.]$/.test(TEMP[idx].t)?"":"."} Ga naar het ${kompas(koers(c.p,land.p)*180/Math.PI)}.`);hudUpdate();if(open.size<4)toonTips()}
 function toonAns(c,alleenKijken,naVerder){const g=sv.pas[c.id],el2=document.createElement('div');el2.className='land-ans landschud';
  el2.innerHTML=`<div class="f" style="background-image:url('${B}${c.info.foto}')"></div><div class="vl"><img src="${B}vlag/${c.id}.jpg" alt="Vlag van ${c.n}"></div><div class="st">${stempel(c,g?.inkt||3,g?.datum||vandaag())}</div>
   <div class="t"><h3>${c.n}</h3><div class="hs">${IC.stad}<span>${c.info.naam_nl}</span></div><p>${c.info.weetje}</p>
   <div class="rij"><button class="cta" type="button">${alleenKijken?'Sluiten':'Verder'}</button><small>Dier: ${c.info.dier} &nbsp;·&nbsp; Eten: ${c.info.eten}<br>Bron: <a href="${c.info.bron}" target="_blank" rel="noopener noreferrer">wikipedia.org</a></small></div></div>`;
  wrap.appendChild(el2);const b=el2.querySelector('button');b.onclick=()=>{el2.remove();naVerder?.()};b.focus()}
 function openPas(terug){fase='pas';const continenten=[...new Set(KAART.geheim.map(c=>c.w))];let actief=KAART.geheim.find(c=>sv.pas[c.id])?.w||continenten[0];
  const el2=document.createElement('div');el2.className='land-pas';wrap.appendChild(el2);
  const teken=()=>{const lijst=KAART.geheim.filter(c=>c.w==actief);
   el2.innerHTML=`<div class="land-boek"><h4>Paspoort <small>${Object.keys(sv.pas).length}/${KAART.geheim.length} landen</small></h4>
    <div class="land-tabs" role="tablist">${continenten.map(w=>`<button type="button" aria-pressed="${w==actief}">${w}</button>`).join('')}</div>
    <div class="land-vel">${lijst.map(c=>sv.pas[c.id]?`<button type="button" data-id="${c.id}" aria-label="${c.n}, bekijk">${stempel(c,sv.pas[c.id].inkt,sv.pas[c.id].datum)}</button>`:`<button type="button" disabled aria-label="Nog niet gevonden">${leegVak(c)}</button>`).join('')}</div></div>
    <button class="land-rond dicht" type="button" aria-label="Paspoort sluiten">${IC.kruis}</button>`;
   el2.querySelectorAll('.land-tabs button').forEach((b,i)=>b.onclick=()=>{actief=continenten[i];KL().klik();teken()});
   el2.querySelectorAll('.land-vel [data-id]').forEach(b=>b.onclick=()=>{KL().klik();const c=KAART.op.get(b.dataset.id);el2.hidden=true;toonAns(c,true,()=>{el2.hidden=false})});
   el2.querySelector('.dicht').onclick=()=>{el2.remove();if(terug=='spel'){fase='spel';wrap.focus({preventScroll:true})}else toonStart()}};
  teken();el2.querySelector('.dicht').focus()}
 function correct(c){fase='winnen';KL().win();react('win');M.stuk(c,'#ffd34d',.016);M.vlag(c,true);M.vuur(c.h||c.p,34);
  confettiFn=KLX.beeld?.confetti?.(M.S,{plek:new THREE.Vector3(0,1.3,-1.2),breed:3,duur:3})||null;M.naar(c.p,1.65,1.5,.35);
  const inkt=open.size<=1&&fouten===0?1:(open.size<=2&&fouten<=2)?2:3;sv.pas[c.id]={datum:vandaag(),inkt};bewaar();ui.$$('#ld-p').textContent=Object.keys(sv.pas).length;
  setTimeout(()=>{if(dood)return;fase='ans';toonAns(c,false,()=>{const stars=inkt==1?3:inkt==2?2:1;
   roundEnd(ov,{title:'Land gevonden!',stars,body:`Je ontdekte ${c.n} met ${open.size} hint${open.size==1?'':'s'} en ${fouten} misser${fouten==1?'':'s'}.`,nextLabel:'Paspoort bekijken',next:()=>openPas('klaar')})})},1700)}
 function gok(c){if(fase!=='spel'||!c)return;c.id==land.id?correct(c):onjuist(c)}
 function gokMidden(){if(fase!=='spel')return;const marge=(M.st.d-1)*1.5+.25;gok(welkLand(M.st.lo,M.st.la,marge))}
 function begin(){fase='spel';fouten=0;open=new Set();opbouwHud();toonTips();KL().muziek?.('speels');zeg(`Welkom in ${land.w}! Welk land zoek je?`)}
 function toonStart(){fase='start';ov.classList.add('land-start');ov.hidden=false;const gedaan=sv.pas[land.id]&&sv.pas[land.id].datum==vandaag();
  const recent=Object.entries(sv.pas).sort((a,b)=>(b[1].datum||'').localeCompare(a[1].datum||'')).slice(0,6).map(([id])=>KAART.op.get(id)).filter(Boolean);
  ov.innerHTML=`<h3>Raad het land</h3>
   ${gedaan?`<button class="land-dag" type="button" data-herbekijk><span class="q">${IC.foto}</span><div><b>Al gevonden vandaag!</b><small>Bekijk je ansichtkaart</small></div></button>`
   :`<button class="land-dag" type="button" data-start><span class="q">?</span><div><b>Land van vandaag</b><small>Tik om te beginnen</small></div></button>`}
   ${recent.length?`<div class="land-reizen">${recent.map(c=>`<button type="button" data-bekijk="${c.id}">${vormSvg(c)}<small>${c.n}</small></button>`).join('')}</div>`:''}
   <div class="land-tabs"><button type="button" data-pas>Paspoort</button></div>`;
  ov.querySelector('[data-start]')?.addEventListener('click',()=>{ov.hidden=true;ov.classList.remove('land-start');begin()});
  ov.querySelector('[data-herbekijk]')?.addEventListener('click',()=>{ov.hidden=true;ov.classList.remove('land-start');fase='ans';toonAns(land,true,()=>toonStart())});
  ov.querySelector('[data-pas]')?.addEventListener('click',()=>{ov.hidden=true;ov.classList.remove('land-start');openPas('start')});
  ov.querySelectorAll('[data-bekijk]').forEach(b=>b.onclick=()=>{const c=KAART.op.get(b.dataset.bekijk);ov.hidden=true;ov.classList.remove('land-start');fase='ans';toonAns(c,true,()=>toonStart())});
  ov.querySelector('button').focus()}
 const L={onFail:e=>ui.fail(e),mag:()=>fase=='spel',maat:()=>raamLayout(),tik:()=>KL().tik(),toets(){},
  tikOp(p,marge){if(fase!=='spel')return;const c=welkLand(p[0],p[1],marge);if(!c){KL().plop();M.ring(p,'#4fb0ec',.8,.9);return}gok(c)},
  frame(dt){if(confettiFn&&!confettiFn(dt))confettiFn=null}};
 (async()=>{try{await laadKaart();await laadTex()}catch(e){ui.fail(e);return}
  if(dood)return;
  land=dagLand();M=wereld(wrap,TX,L);if(!M)return;
  ui.$$('#ld-dag').textContent=new Date().toLocaleDateString('nl-NL',{day:'numeric',month:'short'});ui.$$('#ld-p').textContent=Object.keys(sv.pas).length;
  wrap.addEventListener('keydown',kd);wrap.addEventListener('keyup',ku);
  toonStart()})();
 G.land._t={land:()=>land,punt:id=>M.punt(KAART.op.get(id).p),fase:()=>fase,open:k=>openHint(k),gok:id=>gok(KAART.op.get(id)),start:()=>wrap.querySelector('[data-start]')?.click(),pas:()=>openPas('spel'),sv:()=>sv};
 return()=>{dood=true;clearTimeout(zegT);try{KL().stop()}catch{}wrap.removeEventListener('keydown',kd);wrap.removeEventListener('keyup',ku);M?.dispose();ui.close()}
};
