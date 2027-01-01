/* De acht werkjes van de knutseltafel in 3D, gebouwd uit de echte printbladen (tafel/knipvel.webp, gemaakt door scripts/print-spellen/knipvel.mjs).
   Gebruikt door tafel.js (op de pagina) en door scripts/print-spellen/werkbeeld.mjs (de stilstaande plaatjes).
   Elk werkje heeft pose(t): de stand op tijd t. t=0 en t=duur zijn gelijk, dus de truc loopt rond. 1 eenheid = 10 cm. */
import * as THREE from 'three'
import {RoomEnvironment} from '../kit/addons/environments/RoomEnvironment.js'
import K from './tafel/knipvel.js'
const {PI,sin,cos,abs,min,max,floor}=Math,[BW,BH]=K.maat
const ss=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)},lin=(a,b,t)=>min(1,max(0,(t-a)/(b-a)))
const veer=t=>t<=0?0:t>=1?1:1-Math.exp(-6.5*t)*cos(t*15)*(1-t)
const G=()=>new THREE.Group(),zet=(o,x=0,y=0,z=0)=>(o.position.set(x,y,z),o)
const wit='#fffdf8'
let tex=null,papM,achM
const lak=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.8,clearcoatRoughness:.2,...o}),mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,...o})
const staal=()=>new THREE.MeshStandardMaterial({color:'#e9edf5',metalness:.6,roughness:.25}),goud=()=>new THREE.MeshStandardMaterial({color:'#f2c14e',metalness:.75,roughness:.25})
const M=(g,m,schaduw=1)=>{const x=new THREE.Mesh(g,m);x.castShadow=!!schaduw;x.receiveShadow=true;return x}
/* plek op het knipvel voor punt (x,y) in mm binnen stuk n */
const uv=(n,x,y)=>{const [ax,ay,pw,ph,w,h]=K.stuk[n];return[(ax+x/w*pw)/BW,1-(ay+y/h*ph)/BH]}
/* twee kanten: voorkant met druk, achterkant blanco */
const kanten=(geo,achter)=>{const g=G();g.add(M(geo,papM),M(geo,achter?mat(achter,{side:THREE.BackSide}):achM));return g}
/* rechthoekig stuk papier, rechtop in het xy-vlak met het midden op 0. deel=[x,y,w,h] in mm, buig = bolling */
function blad(n,{deel,buig=0,rand=.5,achter}={}){const q=K.stuk[n],[x,y,w,h]=deel||[rand,rand,q[4]-2*rand,q[5]-2*rand],s=buig?16:1,g=new THREE.PlaneGeometry(w/100,h/100,s,s),p=g.attributes.position,u=g.attributes.uv
 for(let i=0;i<p.count;i++){const a=u.getX(i),b=1-u.getY(i);u.setXY(i,...uv(n,x+a*w,y+b*h));if(buig)p.setZ(i,buig*((2*a-1)**2*.6+(2*b-1)**4*.5))}g.computeVertexNormals();return kanten(g,achter)}
/* geknipte vorm: punten in mm binnen het stuk, (cx,cy) wordt het nulpunt */
function vorm(n,P,cx,cy){const s=new THREE.Shape(P.map(([x,y])=>new THREE.Vector2((x-cx)/100,(cy-y)/100))),g=new THREE.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,...uv(n,p.getX(i)*100+cx,cy-p.getY(i)*100));return kanten(g)}
const plat=(o,x,z,draai=0,y=.02)=>{const g=G();o.rotation.x=-PI/2;g.add(o);g.position.set(x,y,z);g.rotation.y=draai;return g}
const schijf=(n,r)=>{const q=K.stuk[n],c=q[4]/2;return vorm(n,Array.from({length:96},(_,i)=>[c+r*cos(i/48*PI),c+r*sin(i/48*PI)]),c,c)}
function mat3(w,d,k,draai=0){const r=.14,s=new THREE.Shape();s.moveTo(-w/2+r,-d/2);s.lineTo(w/2-r,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);s.lineTo(w/2,d/2-r);s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);s.lineTo(-w/2+r,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);s.lineTo(-w/2,-d/2+r);s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2)
 const m=M(new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3,curveSegments:10}),mat(k,{roughness:.9}));m.rotation.x=-PI/2;m.rotation.z=draai;m.position.y=-.035;return m}
const knik=(k,r=.11,x=0,z=0)=>{const g=G(),c=document.createElement('canvas');c.width=128;c.height=64;const q=c.getContext('2d');q.fillStyle=k;q.fillRect(0,0,128,64);q.strokeStyle='rgba(255,255,255,.85)';q.lineWidth=9;for(const y of [14,42]){q.beginPath();for(let i=0;i<=128;i+=4)q.lineTo(i,y+7*sin(i/128*4*PI));q.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=M(new THREE.SphereGeometry(r,32,24),lak('#fff',{map:t,roughness:.08,clearcoat:1,clearcoatRoughness:.03}));m.rotation.set(.5,x*3,.4);g.add(m);return zet(g,x,r+.02,z)}
/* potlood: punt op 0, staat rechtop */
function potlood(k,L=1.25){const g=G(),r=.052;const a=(o,y)=>(o.position.y=y,g.add(o));a(M(new THREE.CylinderGeometry(r,r,L,6),lak(k,{flatShading:true})),.17+L/2);const h=M(new THREE.ConeGeometry(r,.17,24),mat('#f0c793'));h.rotation.x=PI;a(h,.085);const p=M(new THREE.ConeGeometry(.02,.062,16),mat(k));p.rotation.x=PI;a(p,.031);a(M(new THREE.CylinderGeometry(r*1.04,r*1.04,.1,24),goud()),.17+L+.05);a(M(new THREE.CapsuleGeometry(r*.9,.05,6,18),mat('#ff8fb1')),.17+L+.12);return g}
/* tekening die streek voor streek verschijnt. L: [{k kleur, d dikte, p punten in mm}] */
function tekening(w,h,L){const S=8,c=document.createElement('canvas');c.width=w*S;c.height=h*S;const q=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8
 const m=M(new THREE.PlaneGeometry(w/100,h/100),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.85,depthWrite:false}),0);let tot=0;for(const l of L){l.a=tot;for(let i=1;i<l.p.length;i++)tot+=Math.hypot(l.p[i][0]-l.p[i-1][0],l.p[i][1]-l.p[i-1][1]);tot+=6;l.b=tot}
 let was=-1,punt=[0,0],kleur=L[0].k;q.lineCap=q.lineJoin='round'
 return{m,teken(f){const d=f*tot;if(abs(f-was)<.0005)return[punt,kleur];was=f;q.clearRect(0,0,c.width,c.height);for(const l of L){if(d<=l.a)break;q.strokeStyle=l.k;q.lineWidth=l.d*S;q.beginPath();let r=d-l.a;punt=l.p[0];kleur=l.k;q.moveTo(punt[0]*S,punt[1]*S);for(let i=1;i<l.p.length&&r>0;i++){const [a,b]=l.p[i-1],[e,g]=l.p[i],n=Math.hypot(e-a,g-b)||1e-6,u=min(1,r/n);punt=[a+(e-a)*u,b+(g-b)*u];q.lineTo(punt[0]*S,punt[1]*S);r-=n}q.stroke()}t.needsUpdate=true;return[punt,kleur]}}}
const boog=(x,y,rx,ry,a=0,b=2*PI,n=28)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+rx*cos(t),y+ry*sin(t)]})
/* potlood: 0 = schrijven, 1 = liggen */
const Q0=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.35,0,-.62)),Q1=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(.1,.01,-1).normalize()),leg=(o,f)=>o.quaternion.slerpQuaternions(Q0,Q1,ss(.25,1,f))
const krabbel=(x,y,rx,ry,n=13)=>Array.from({length:n},(_,i)=>{const t=-.92+1.84*i/(n-1),b=Math.sqrt(1-t*t)*rx*.9;return[x+(i%2?b:-b),y+t*ry]})

const MAAK={
 'rondje-knikkers'(){const g=G();g.add(mat3(3.25,2.38,'#1fae90',.03),plat(blad('bord',{deel:[4,4,289,202],buig:.03}),0,0))
  const plek=i=>{const [x,y]=K.pad[(i+30)%30];return[(x-148.5)/100,(y-105)/100]}
  const pion=i=>{const t=G();for(const z of [0,1]){const b=blad('pion'+i),h=G();b.position.y=.21;h.add(b);h.rotation.x=-.3;const o=G();h.position.z=.124;o.add(h);o.rotation.y=z*PI;t.add(o)}t.scale.setScalar(1.35);return t}
  const moni=pion(0);g.add(moni);[[1,10],[2,16],[3,24]].forEach(([i,p])=>{const o=pion(i),[x,z]=plek(p);zet(o,x,.03,z);o.rotation.y=(i-2)*.25;g.add(o)})
  const vlak=n=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle=wit;q.fillRect(0,0,128,128);q.strokeStyle='#8a62dd';q.lineWidth=5;q.strokeRect(3,3,122,122);q.fillStyle=n==1?'#ff6b4a':'#8a62dd';const a=34,b=64,e=94;({1:[[b,b]],2:[[a,a],[e,e]],3:[[a,a],[b,b],[e,e]],4:[[a,a],[e,a],[a,e],[e,e]],5:[[a,a],[e,a],[b,b],[a,e],[e,e]],6:[[a,a],[e,a],[a,b],[e,b],[a,e],[e,e]]})[n].forEach(([x,y])=>{q.beginPath();q.arc(x,y,12,0,7);q.fill()});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return mat('#fff',{map:t,roughness:.6})}
  const d=M(new THREE.BoxGeometry(.3,.3,.3),[1,6,4,3,2,5].map(vlak));g.add(d)
  ;['#4fb0ec','#3fc4a0','#ffc23c','#ff6b4a','#a77cf0'].forEach((k,i)=>g.add(knik(k,.105,-.52+i*.25,1.0+(i%2)*.07)))
  return{g,duur:5.2,kijk:{h:50,r:7.75,y:.06},pose(t){const q=lin(.1,1.2,t),h=q<1?abs(sin(q*q*3*PI))*(1-q)*1.5:0;d.position.set(.95-.35*sin(q*PI),.18+h,.28);d.rotation.set((1-ss(0,1,q))*(q>0?-4*PI:0),.35,(1-ss(0,1,q))*(q>0?2*PI:0))
   const s=min(4,max(0,(t-1.45)/.5)),i=floor(s),f=s-i,[a,b]=plek(2+i),[e,c]=plek(3+i),j=ss(0,1,f),T=ss(4,4.9,t),[hx,hz]=plek(2);let x=a+(e-a)*j,z=b+(c-b)*j,y=.03+sin(f*PI)*.28;if(s>=4)[x,z]=plek(6),y=.03;if(T>0){x+=(hx-x)*T;z+=(hz-z)*T;y=.03+sin(T*PI)*.8}zet(moni,x,y,z);moni.rotation.y=T*2*PI-.1}}},
 speurtocht(){const g=G();g.add(mat3(2.75,2.3,'#7a4fd8',-.03));const V=plat(blad('verdacht',{buig:.02}),0,.48,.03);g.add(V)
  const kaart=(n,x,z,dr)=>{const o=G(),b=blad(n);b.position.y=.66;const h=G();h.add(b);h.rotation.x=-.2;o.add(h);const s=blad(n,{achter:wit});s.children[0].visible=false;s.rotation.y=0;s.position.set(0,.64,-.26);s.rotation.x=.2;o.add(s);zet(o,x,.02,z);o.rotation.y=dr;return o};g.add(kaart('spiegel',-.62,-.55,.2),kaart('cijfers',.58,-.62,-.18))
  const L=G(),R=.34,c=new THREE.CircleGeometry(R,48),glas=M(c,new THREE.MeshStandardMaterial({map:tex,roughness:.2}),0);glas.rotation.x=-PI/2;L.add(glas);const ring=M(new THREE.TorusGeometry(R,.04,16,60),goud());ring.rotation.x=PI/2;L.add(ring)
  const st=M(new THREE.CapsuleGeometry(.055,.55,8,20),lak('#ff6b4a'));st.rotation.z=PI/2;const hs=G();st.position.x=R+.36;hs.add(st);hs.rotation.y=-.75;L.add(hs);const sch=M(new THREE.CircleGeometry(R*.8,40),new THREE.MeshPhysicalMaterial({transparent:true,opacity:.16,color:'#fff',roughness:.02,clearcoat:1}),0);sch.rotation.x=-PI/2;sch.position.y=.01;L.add(sch);g.add(L)
  const P=[[1,0],[2,0],[3,1],[1,1],[0,0],[1,0]].map(([i,r])=>[23+i*48,23+r*50]),p0=c.attributes.position,u=c.attributes.uv
  g.add(knik('#ffc23c',.1,-1.14,-.02),knik('#4fb0ec',.1,1.16,-.1))
  return{g,duur:6,kijk:{h:44,r:6.5,y:.3,z:-.05},pose(t){const s=min(4.9999,t/1.2),i=floor(s),f=ss(.25,.95,s-i),a=P[i],b=P[i+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;zet(L,(x-96)/100,.3+.04*sin(f*PI),(y-51)/100+.48);const Z=1.75;for(let k=0;k<u.count;k++)u.setXY(k,...uv('verdacht',min(191,max(1,x+p0.getX(k)*100/Z)),min(101,max(1,y-p0.getY(k)*100/Z))));u.needsUpdate=true}}},
 stripverhaal(){const g=G();g.add(mat3(2.3,2.42,'#ff7456',.04));const V=plat(blad('strip',{buig:.02}),0,0,0);g.add(V)
  const gr='#3fb58f',bl='#35305f',T=tekening(43,40,[{k:gr,d:1.5,p:[[8,38],...boog(21,22,14,15,PI*.8,PI*2.2),[35,38],[30,34],[26,38],[21,34],[16,38],[12,34],[8,38]]},{k:'#7fd9ba',d:2.6,p:krabbel(21,22,13,14,19)},{k:gr,d:1.5,p:[[12,11],[7,3],[16,8]]},{k:gr,d:1.5,p:[[27,8],[35,3],[31,12]]},{k:'#fff',d:5,p:boog(16,18,1.6,1.6)},{k:'#fff',d:5,p:boog(27,18,1.6,1.6)},{k:bl,d:1,p:boog(16,18,4,4)},{k:bl,d:1,p:boog(27,18,4,4)},{k:bl,d:2.6,p:boog(17,19,.7,.7)},{k:bl,d:2.6,p:boog(26,19,.7,.7)},{k:bl,d:1.1,p:boog(21.5,26,6.5,5,0,PI)},{k:'#ff6b4a',d:1.4,p:[[17,28.8],[18.5,31.5],[20,30]]},{k:gr,d:1.7,p:[[7,24],[2,18],[1,12]]},{k:gr,d:1.7,p:[[36,24],[40,17],[42,11]]}])
  const X=(152.8-8+21.5-97)/100,Z=(139.6-60+32-108)/100;const d=plat(T.m,X,Z,0,.04);g.add(d)
  const PK=['#3fb58f','#ff6b4a','#35305f'],hou=potlood('#3fb58f',1.15);g.add(hou)
  PK.slice(1).forEach((k,i)=>{const p=potlood(k,1.05);p.rotation.set(PI/2,0,-.25-i*.16);const o=G();o.add(p);zet(o,-1.02+i*.24,.085,1.08+i*.05);p.rotation.set(0,0,-PI/2+.0);o.rotation.y=.12-i*.2;g.add(o)})
  return{g,duur:7,kijk:{h:58,r:6.25,y:0,z:.02},pose(t){const f=t<.01||t>6.2?1:lin(.5,5.6,t),[[x,y]]=T.teken(t<.5&&t>=.01?1-ss(0,.35,t):f),op=t<.5?1-ss(.1,.5,t):ss(5.6,6.6,t);zet(hou,X+(x-21.5)/100+(.33-(x-21.5)/100)*op,.04+.02*op+sin(op*PI)*.2,Z+(y-20)/100+(.5-(y-20)/100)*op);leg(hou,op)}}},
 geheimschrift(){const g=G();g.add(mat3(2.5,2.2,'#2f2a68',-.04));const D=G();D.add(plat(schijf('groot',87),0,0,0,.02));const k=plat(schijf('klein',65),0,0,0,.045);D.add(k);const pin=M(new THREE.SphereGeometry(.085,32,16,0,2*PI,0,PI/2),goud());pin.scale.y=.7;pin.position.y=.045;D.add(pin);zet(D,-.14,0,-.12);g.add(D)
  const br=G();br.add(M(new THREE.BoxGeometry(.86,.02,.56),mat('#ffe1b0')));const fl=new THREE.Shape([[-.43,0],[.43,0],[0,-.34]].map(q=>new THREE.Vector2(...q))),fm=M(new THREE.ShapeGeometry(fl),mat('#ffd08a'));fm.rotation.x=-PI/2;zet(fm,0,.016,-.28);br.add(fm);const zg=M(new THREE.CylinderGeometry(.085,.095,.035,32),lak('#e5484d'));zg.position.set(0,.03,.05);br.add(zg);br.scale.setScalar(.82);zet(br,-.84,.035,.88);br.rotation.y=.25;g.add(br)
  const v=plat(blad('voorbeeld'),.9,.78,-.16,.06);v.scale.setScalar(1.08);g.add(v)
  const S=2*PI/26,ST=[3,8,-4,3];return{g,duur:5.4,kijk:{h:57,r:5.95,y:0,z:.02},pose(t){let h=3;for(let i=0;i<3;i++)h+=(ST[i+1]-ST[i])*veer(lin(i*1.75,i*1.75+1.35,t)*.999+(t>=i*1.75+1.35?.001:0));k.rotation.y=-h*S}}},
 winterbingo(){const g=G();g.add(mat3(2.35,2.3,'#2f8fdc',.04));const pl=G();pl.add(M(new THREE.BoxGeometry(1.5,.06,1.95),mat('#b9793f',{roughness:.55})));pl.position.y=.05;g.add(pl);pl.add(plat(blad('bingo'),0,.08,0,.036))
  const kl=M(new THREE.BoxGeometry(.56,.05,.17),staal());zet(kl,0,.07,-.86);pl.add(kl);const kb=M(new THREE.CylinderGeometry(.05,.05,.5,20),staal());kb.rotation.z=PI/2;zet(kb,0,.1,-.9);pl.add(kb);const og=M(new THREE.TorusGeometry(.07,.022,12,30),staal());og.rotation.x=PI/2;zet(og,0,.07,-.99);pl.add(og)
  const L=[];for(let i=0;i<4;i++){const x=2+32.5*(i+.5),y=12+37.5*(i+.5)-2;L.push({k:'#e5484d',d:2.1,p:boog(x,y,13,14.5,-1.9,4.7,30)})}L.push({k:'#8a5cf0',d:3,p:[[9,20],[126,155]]});const T=tekening(134,164.5,L),d=plat(T.m,0,.08,0,.04);pl.add(d)
  const pot=potlood('#e5484d',1.05);g.add(pot)
  const dk=G(),sg=new THREE.SphereGeometry(.075,12,8);sg.scale(1,.38,1.25);const im=new THREE.InstancedMesh(sg,mat('#fff',{roughness:.85}),110),o=new THREE.Object3D(),kk=new THREE.Color();for(let i=0;i<110;i++){const q=i/109,a=i*2.39996,r=.2*Math.pow(sin(PI*(.12+q*.84)),.8);o.position.set(cos(a)*r,.05+q*.52,sin(a)*r);o.rotation.set(0,-a+PI/2,0);o.rotateX(-.45-q*.5);o.scale.setScalar(.75+.5*sin(PI*q));o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,kk.set(i%3?'#a8703c':'#cf9a62'))}im.castShadow=im.receiveShadow=true;dk.add(im);dk.rotation.z=1.25;dk.rotation.y=.5;zet(dk,1.02,.2,-.62);g.add(dk)
  const bs=G();for(const [x,z] of [[0,0],[.15,.07],[.05,.17]]){const b=M(new THREE.SphereGeometry(.085,24,16),lak('#e5484d'));zet(b,x,.09,z);bs.add(b)}const ls=new THREE.Shape();ls.moveTo(0,0);ls.quadraticCurveTo(.16,.16,0,.46);ls.quadraticCurveTo(-.16,.16,0,0);for(const a of [.9,2.1]){const l=M(new THREE.ExtrudeGeometry(ls,{depth:.012,bevelEnabled:false}),mat('#2f9b6c',{side:THREE.DoubleSide}));l.rotation.set(-PI/2,0,a);l.position.y=.04;bs.add(l)}zet(bs,-1.0,.0,.82);g.add(bs)
  return{g,duur:6,kijk:{h:56,r:6.3,y:0},pose(t){const f=t<.01||t>5.2?1:lin(.5,4.4,t),[[x,y]]=T.teken(t<.5&&t>=.01?1-ss(0,.35,t):f),op=t<.5?1-ss(.1,.5,t):ss(4.6,5.7,t),X=(x-67)/100,Z=(y-82)/100+.08;zet(pot,X+(.93-X)*op,.11-.05*op+sin(op*PI)*.25,Z+(.72-Z)*op);leg(pot,op)}}},
 'balans-vleermuis'(){const g=G();g.add(mat3(2.1,1.75,'#ffbf33',.03));const rol=G();{const s=new THREE.Shape();s.absarc(0,0,.34,0,2*PI);const h=new THREE.Path();h.absarc(0,0,.2,0,2*PI,true);s.holes.push(h);const r=M(new THREE.ExtrudeGeometry(s,{depth:.24,bevelSize:.01,bevelThickness:.01,curveSegments:40}),lak('#3fc4a0'));r.rotation.x=-PI/2;rol.add(r);const k=M(new THREE.CylinderGeometry(.2,.2,.24,40),mat('#c99a63'));k.position.y=.12;rol.add(k)}g.add(rol)
  const pot=potlood('#4fb0ec',.98);pot.rotation.x=PI;pot.position.y=1.34;g.add(pot)
  const B=G(),F=20,clip=(P,k)=>{const in_=p=>k*p[0]>=k*k*0+F-1e-9;return P.reduce((o,p,i)=>{const q=P[(i+1)%P.length],a=in_(p),b=in_(q);if(a)o.push(p);if(a!=b){const u=(k*F-p[0])/(q[0]-p[0]);o.push([k*F,p[1]+(q[1]-p[1])*u])}return o},[])},mid=P=>{for(const k of [1,-1])P=P.reduce((o,p,i)=>{const q=P[(i+1)%P.length],a=k*p[0]<=F,b=k*q[0]<=F;if(a)o.push(p);if(a!=b){const u=(k*F-p[0])/(q[0]-p[0]);o.push([k*F,p[1]+(q[1]-p[1])*u])}return o},[]);return P}
  const P=K.vleer,cx=93,cy=32,sch=L=>L.map(([x,y])=>[x+cx,y+cy]),lijf=vorm('vleer',sch(mid(P)),cx,cy);lijf.rotation.x=-PI/2;B.add(lijf);const vl=[1,-1].map(k=>{const w=vorm('vleer',sch(clip(P,k)),cx+k*F,cy),h=G();w.rotation.x=-PI/2;h.add(w);h.position.x=k*F/100;const m=M(new THREE.CylinderGeometry(.106,.106,.02,40),new THREE.MeshStandardMaterial({color:'#c9774a',metalness:.6,roughness:.3}));zet(m,k*.56,-.016,-.06);h.add(m);B.add(h);return h})
  B.scale.setScalar(1.18);zet(B,0,1.345,0);g.add(B)
  return{g,duur:6.4,kijk:{h:31,r:6.05,y:.7},pose(t){const q=sin(PI*t/6.4),w=sin(t/6.4*2*PI*5)*q;B.rotation.set(.1+.1*sin(t/6.4*2*PI*3)*q,2*PI*ss(.2,6.2,t)+.28,.13*w,'YXZ');vl.forEach((h,i)=>h.rotation.z=(i?1:-1)*(.2+.16*q*sin(t/6.4*2*PI*8)))}}},
 springkaart(){const g=G();g.add(mat3(2.5,1.95,'#ff7fa6',.02));const V=148.5,grond=G();{const f=blad('kaart',{deel:[0,V,210,V-.5]});f.rotation.x=-PI/2;zet(f,0,.0,V/200);grond.add(f)}
  const wand=G();{const f=blad('kaart',{deel:[0,.5,210,V-.5]});f.position.y=V/200;wand.add(f)}
  const KA=G();KA.add(grond,wand);const fig=[],FG=[['moni',100,0,0],['boom',0,0,0],['kado',0,0,0]];const D=K.blok.map((b,i)=>{const top=blad('kaart',{deel:[b.x,V-b.h,b.w,b.d]}),vr=blad('kaart',{deel:[b.x,V-b.h+b.d,b.w,b.h]}),x=(b.x+b.w/2-105)/100;KA.add(top,vr);let f;if(i==0){const q=K.stuk.moni;f=vorm('moni',K.moni,q[4]/2,q[5]-3)}else if(i==1)f=vorm('boom',[[24,-1],[47.5,43],[44,47.5],[32,47.5],[32,53.5],[16,53.5],[16,47.5],[4,47.5],[.5,43]].map(([x,y])=>[x,max(.5,y)]),24,53.5);else{f=blad('kado');f.children.forEach(c=>c.geometry=c.geometry.clone().translate(0,.225,0))}const o=G();o.add(f);KA.add(o);return{b,top,vr,f:o,x}})
  zet(KA,0,.03,-.62);g.add(KA);g.add(knik('#3fc4a0',.1,-1.16,.78),knik('#ffc23c',.1,1.16,.6))
  const stand=th=>{const s=sin(th),c=cos(th);wand.rotation.x=PI/2-th;for(const {b,top,vr,f,x} of D){const h=b.h/100,d=b.d/100;top.position.set(x,h*s,h*c+d/2);top.rotation.x=-PI/2;vr.position.set(x,h*s/2,d+h*c/2);vr.rotation.x=PI/2-th;f.position.set(x,s*.004,d+.012+c*.004);f.rotation.x=PI/2-th}}
  return{g,duur:4,kijk:{h:27,r:5.95,y:.6},pose(t){const q=t<1.3?1-ss(.1,1,t):veer(lin(1.5,3.6,t));stand((6+87*q)*PI/180)}}},
 'topo-duo'(){const g=G();g.add(mat3(3,1.75,'#6b46c9',-.03));const C=[];const O=[['00','12','01','13'],['10','02','11','03']];O.forEach((R,r)=>R.forEach((n,i)=>{const b=blad('topo'+n,{achter:'#ffe7ad'}),o=G(),d=G();b.rotation.x=-PI/2;d.add(b);o.add(d);zet(o,(i-1.5)*.71,.03,(r-.5)*.76);o.rotation.y=sin(i*3+r*5)*.05;g.add(o);C.push({n,o,d})}))
  const kies=n=>C.find(c=>c.n==n),paar=[['01','11'],['02','12']].map(p=>p.map(kies))
  return{g,duur:5.6,kijk:{h:54,r:7,y:0},pose(t){paar.forEach((p,i)=>{const a=i*2.6;p.forEach((c,j)=>{const weg=ss(a+.05,a+.45,t),op=ss(a+.8+j*.45,a+1.25+j*.45,t),q=weg-op,l=sin(weg*PI)+sin(op*PI)*(op<1?1:0),sp=abs(sin(lin(a+1.85,a+2.5,t)*2*PI))*.2;c.d.rotation.z=(weg+op)*PI;c.o.position.y=.03+max(0,l)*.34+sp+(q>.5?.004:0)})})}}}
}
/* licht en schaduw, voor alle werkjes gelijk */
export async function podium(r){
 r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=.98;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap
 if(!tex){tex=await new THREE.TextureLoader().loadAsync(new URL('./tafel/knipvel.webp',import.meta.url).href);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;papM=new THREE.MeshStandardMaterial({map:tex,roughness:.82});achM=mat(wit,{side:THREE.BackSide})}
 const sc=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.62;pm.dispose()
 const zon=new THREE.DirectionalLight('#fff0d6',2.3);zon.position.set(-3,6.5,3.2);zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);Object.assign(zon.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:1,far:14});zon.shadow.bias=-.0005;zon.shadow.normalBias=.012;zon.shadow.radius=5;sc.add(zon)
 const vl=M(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({color:'#3c1700',opacity:.42}),0);vl.rotation.x=-PI/2;vl.position.y=-.05;sc.add(vl)
 const cm=new THREE.PerspectiveCamera(24,1,.5,30),W={}
 return{W,haal:id=>W[id]??=(w=>{w.rig=G();w.rig.add(w.g);w.rig.visible=false;sc.add(w.rig);return w})(MAAK[id]()),
  /* teken werkje id op tijd t; dx, dy = hoe ver gedraaid; ruim = hoeveel meer er om het werkje heen in beeld is */
  teken(id,t,b,h,dx=0,dy=0,zoom=1,ruim=1){const w=this.haal(id),{kijk:k}=w;for(const q in W)W[q].rig.visible=q==id;w.pose(t%w.duur);w.rig.rotation.y=dx;const e=min(1.45,max(.12,k.h*PI/180+dy)),a=b/h,R=k.r*zoom*max(1,1.1/a);cm.aspect=a;cm.fov=2*Math.atan(Math.tan(12*PI/180)*ruim)*180/PI;cm.position.set(0,k.y+sin(e)*R,(k.z||0)+cos(e)*R);cm.lookAt(0,k.y,k.z||0);cm.updateProjectionMatrix();r.render(sc,cm)}}}
export const ids=Object.keys(MAAK)
