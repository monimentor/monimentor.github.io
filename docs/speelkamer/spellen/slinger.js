/* Knikkerslinger: schuif Moni op zijn glazen bol tot hij botst en laat op elk vakje een knikker achter.
   Vier zwevende eilanden, elk vijf levels. De levels en regels zijn die van het oude spel. */
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const {THREE,stage,feel,bot}=window.Moni.kit,{G,roundEnd}=window.KLX;
const kl=()=>window.KLX.klank,BE=window.KLX.beeld,MED=new URL('../media/slinger/',import.meta.url).href;
const RUSTIG=matchMedia('(prefers-reduced-motion:reduce)').matches,ZUINIG=BE.zuinig;
const R=Math.random,TAU=Math.PI*2,V3=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t,kap=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=kap((x-a)/(b-a),0,1);return x*x*(3-2*x)},veer=x=>x<=0?0:x>=1?1:1-Math.pow(2,-9*x)*Math.cos(x*8);
const C=h=>new THREE.Color(h);

const SL=[["#######", "#.....#", "#..#S.#", "##....#", "#.#...#", "#...###", "#######"], ["########", "#....###", "#.#....#", "#.#.#..#", "#.#....#", "#.#..S.#", "#......#", "########"], ["#########", "#.......#", "#.S#....#", "#....#..#", "#.#...###", "#...#..##", "#....#.##", "#..#...##", "#########"], ["#########", "##......#", "#.....#.#", "#.#.#...#", "#.......#", "#..#.##.#", "#..#..S.#", "##......#", "#########"], ["##########", "#.......##", "#.S.....##", "#...##..##", "#.##.....#", "#.....##.#", "###.#....#", "###...#..#", "##########"], ["##########", "#...######", "#.S......#", "#....###.#", "###...#..#", "###.#...##", "#......###", "#.##.#.###", "#......###", "##########"], ["##############", "##...........#", "#..##..#####.#", "#.###...####.#", "#.....#.###..#", "##..#...###.##", "#...#.###...##", "#.#....##....#", "#....#..#....#", "#..#.##...#..#", "#..#.###..#..#", "####.######.S#", "####........##", "##############"], ["###########", "###########", "###......##", "#...##...##", "#......####", "#..S#.....#", "#.....###.#", "#..#......#", "##...######", "##...######", "###########"], ["###############", "##...........##", "##...##..###.##", "##...##......##", "##......#..####", "##..##.....####", "##..##.....####", "##..#..##..#..#", "#####.#....#.S#", "###...#.##...##", "##..###...#..##", "##.#####.....##", "##.......#...##", "###############"], ["############", "#..##....###", "#...#.S..###", "#.#.#......#", "#.#..####..#", "#.##......##", "#..####...##", "##.###..#.##", "##.....#...#", "#####....#.#", "#####......#", "############"], ["##########", "##......##", "#...S...##", "#.#....#.#", "#....#.#.#", "##...#.#.#", "#..#.....#", "#.#...#.##", "#...#...##", "##########"], ["##############", "#.......######", "#..#..#..#..##", "##..S.##.#..##", "##....##....##", "##.#..#.....##", "##...#..##..##", "##.....###..##", "#...######..##", "#.#.........##", "#.#########.##", "#..########.##", "##..........##", "##############"], ["#############", "#####.......#", "#.....##....#", "#......#.#..#", "######.#.####", "######.#...##", "#####..#....#", "##........#.#", "#..#..S.#...#", "#.###...#.###", "#.....#...###", "#..##...#####", "#############"], ["############", "####..######", "###..##...##", "###.#...#.##", "###...###..#", "####..#..S.#", "####....#..#", "####.#....##", "##.....#...#", "##.##....#.#", "##....##...#", "############"], ["##############", "#.........#..#", "#.#####......#", "#...###.##...#", "###.###....#.#", "###.###..#...#", "#...#....#..##", "#......#######", "######......##", "####...#.S#.##", "##...#...#..##", "##.........###", "##############"], ["###########", "###########", "##........#", "#..######.#", "#...#..S..#", "#.#.#....##", "#.#....#..#", "#...##....#", "#.......#.#", "#..####...#", "###########"], ["############", "###...#...##", "###.#...#.##", "###....#..##", "###..#....##", "###..#..#.##", "#....##...##", "#.##....S..#", "#........#.#", "#..#####...#", "############"], ["###########", "###..#....#", "###....#..#", "#...##...##", "#.#.......#", "#....##.#.#", "#S.#.##...#", "#.....#..##", "#...#....##", "###########"], ["#############", "#....########", "#.S.........#", "#.#.#######.#", "#.#..##.....#", "#.##.##...###", "#....####..##", "#..#........#", "##......###.#", "##..#.#.....#", "###.#....####", "###....######", "#############"], ["#############", "###..########", "##...##..####", "#..#.....####", "#.#..###..###", "#.#.....#..##", "#...#......##", "#.....##....#", "#.##.#...##.#", "#....#.S....#", "#..###....###", "#############"]];
let slLv=-1,slMax=0;try{slMax=+localStorage.getItem('kl-slinger2')||0}catch{}

/* vier werelden van vijf levels */
const WER=[
 {n:'Bloesemtuin',steen:'#f3dcc0',rand:'#f2cfa0',muur:'#6a8f45',kap:'#79b04c',rots:'#c49a80',leeg:'#f7dcbc',pad:['#ff4f93','#ff8a3c','#ffc928','#ff5f6d','#c558e8'],goud:'#ffc861',zon:['#ffe0b0',2.35,[-6,11,3]],hemel:['#ffe4e6','#b0705c',.85],licht:'#ffd9a0',stof:'#ffd3e0',mist:'#ffc9ab'},
 {n:'Blauwe lagune',steen:'#f3fffb',rand:'#7fe0d4',muur:'#f2dcae',kap:'#f8e8c4',rots:'#c9a77c',leeg:'#8fded6',pad:['#ff6a3c','#ffc21f','#ff4f86','#a45cf0','#ff8a4a'],goud:'#ffd27a',zon:['#fff2cc',2.4,[5,12,4]],hemel:['#d5f6ff','#3f9c98',.85],licht:'#fff0c0',stof:'#e8ffff',mist:'#8fe9e4'},
 {n:'Maannacht',steen:'#8f9fe0',rand:'#5a6cc4',muur:'#2f5a7a',kap:'#3f7a92',rots:'#4a5590',leeg:'#5566b8',pad:['#ffc93c','#ff7a4a','#ff5fa8','#b07cff','#4fd8ff'],goud:'#ffc65c',zon:['#bcd0ff',2.1,[4,12,-4]],hemel:['#a9bcff','#2c3a86',1.0],licht:'#ffb860',stof:'#ffd58a',mist:'#33509a'},
 {n:'Sterrenzee',steen:'#c9b0ff',rand:'#8a63e0',muur:'#5a36a8',kap:'#7448c8',rots:'#6a4ab0',leeg:'#8d6bea',pad:['#3fe8d4','#4fa8ff','#ff62d2','#ffc84a','#7dffa0'],goud:'#ffd98a',zon:['#ffe2ff',2.0,[-5,12,2]],hemel:['#e0c8ff','#4a2a9a',.95],licht:'#ff9af0',stof:'#d8c0ff',mist:'#6a3fc0'}];

/* ---------- vormen ---------- */
const verf=(g,h)=>{g=g.index?g.toNonIndexed():g;const c=C(h),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const zet=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g};
const glad=g=>{g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);g.computeVertexNormals();return g};
const cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),bol=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
const buis=(p,r,s=12,q=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v=>new V3(...v))),s,r,q);
const bult=(r,k=.12,f=4)=>{const g=new THREE.IcosahedronGeometry(r,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,a=1+k*(Math.sin(x*f+z*2)*Math.cos(y*f*.9+x)+.5*Math.sin(z*f*2.1+y*3));p.setXYZ(i,p.getX(i)*a,p.getY(i)*a,p.getZ(i)*a)}return glad(g)};
/* blok met ronde hoeken en een zachte rand; bovenkant op y=0 */
function steen(b,h,r=.12,bv=.045){const q=b/2-bv,s=new THREE.Shape();s.moveTo(-q+r,-q);s.lineTo(q-r,-q);s.absarc(q-r,-q+r,r,-Math.PI/2,0);s.lineTo(q,q-r);s.absarc(q-r,q-r,r,0,Math.PI/2);s.lineTo(-q+r,q);s.absarc(-q+r,q-r,r,Math.PI/2,Math.PI);s.lineTo(-q,-q+r);s.absarc(-q+r,-q+r,r,Math.PI,Math.PI*1.5);
 const pt=s.getPoints(5).filter((p,i,a)=>p.distanceTo(a[(i+1)%a.length])>1e-4),g=new THREE.ExtrudeGeometry(new THREE.Shape(pt),{depth:h-bv*2,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:3,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h+bv,0);return g}
/* rotspunt onder het eiland */
function rotsGeo(){const g=new THREE.CylinderGeometry(.74,.16,1,8,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i),a=1+.16*Math.sin(x*9+y*7)*Math.cos(z*8-y*5);p.setXYZ(i,x*a,y,z*a)}g.translate(0,-.5,0);g.computeVertexNormals();return g}
/* sierstukken per wereld: [laag, hoog]; laag staat overal, hoog alleen waar hij geen vakje verbergt */
const bloem=(x,z,k,h='#ffd84a',s=1,y=0)=>{const l=[verf(zet(bol(.035*s,8,6),x,y+.09*s,z),h)];for(let i=0;i<5;i++){const a=i/5*TAU;l.push(verf(zet(bol(.045*s,8,6),x+Math.cos(a)*.06*s,y+.075*s,z+Math.sin(a)*.06*s,0,0,0,1,.45,1),k))}return l};
const gras=(k,n=9)=>Array.from({length:n},(_,i)=>{const a=i*2.4,r=.1+.035*i;return verf(zet(new THREE.ConeGeometry(.022,.13+(i%3)*.04,4),Math.cos(a)*r,.07,Math.sin(a)*r,Math.sin(a)*.3,0,-Math.cos(a)*.3),k)});
const SIER=[
 ()=>[[mergeGeometries([...bloem(-.16,.08,'#ff9cc4'),...bloem(.17,-.05,'#ffffff','#ffc23c',.9),...bloem(.02,.2,'#ffb36b','#fff2b0',.8),...gras('#5f9f4c')]),mergeGeometries([verf(zet(bult(.2),.1,.1,.05,0,0,0,1,.8,1),'#7dbb5c'),verf(zet(bult(.15),-.17,.08,-.04,0,1,0,1,.8,1),'#94cf6b'),...bloem(.12,.08,'#ff8fb9','#fff0a0',.8,.17),...bloem(-.17,-.02,'#fff','#ffc23c',.7,.12)])],
  [mergeGeometries([verf(buis([[0,-.02,0],[.05,.3,.02],[-.03,.55,0],[.04,.8,0]],.065),'#8a5a44'),verf(buis([[.0,.5,0],[.18,.7,.05],[.28,.86,.05]],.035,8,5),'#8a5a44'),verf(zet(bult(.36,.16,5),.02,1.0,0,0,0,0,1.1,.8,1.05),'#ff9ec2'),verf(zet(bult(.26,.16,5),.32,.92,.08,0,1,0),'#ffb9d2'),verf(zet(bult(.25,.16,5),-.27,.9,-.05,0,2,0),'#ff8ab5'),verf(zet(bult(.2,.16,5),.05,1.24,-.02),'#ffd3e2')]),
   mergeGeometries([verf(zet(cyl(.17,.2,.1,6),0,.05,0),'#e9d6c0'),verf(zet(cyl(.07,.09,.34,8),0,.26,0),'#f6e6d2'),verf(zet(cyl(.15,.12,.07,6),0,.46,0),'#e9d6c0'),verf(zet(cyl(.1,.1,.17,6),0,.57,0),'#ffd98a'),verf(zet(new THREE.ConeGeometry(.27,.18,6),0,.74,0),'#d9826a'),verf(zet(bol(.045),0,.86,0),'#ffc861')])]],
 ()=>[[mergeGeometries([0,1,2,3,4,5].map(i=>{const a=i/6*TAU+.3,r=.1;return verf(buis([[Math.cos(a)*.04,0,Math.sin(a)*.04],[Math.cos(a)*r,.13,Math.sin(a)*r],[Math.cos(a+.4)*r*1.9,.25+(i%2)*.07,Math.sin(a+.4)*r*1.9]],.032,8,6),i%2?'#ff7f9a':'#ff9db0')}).concat([verf(zet(bol(.05),.24,.05,.2),'#fff4e2')])),
   mergeGeometries([verf(zet(bult(.17,.08),-.1,.06,.05,0,0,0,1,.7,1),'#d9c6a4'),verf(zet(bult(.12,.08),.14,.05,-.08,0,1,0,1,.7,1),'#c7b08c'),verf(zet(bol(.075,14,10),.12,.09,.17),'#fffaf2'),...[0,1,2,3,4].map(i=>verf(zet(new THREE.ConeGeometry(.04,.13,5),-.1+Math.cos(i/5*TAU)*.07,.17,.05+Math.sin(i/5*TAU)*.07,Math.PI/2*Math.sin(i/5*TAU),0,-Math.PI/2*Math.cos(i/5*TAU)),'#ff9a5c'))])],
  [mergeGeometries([verf(buis([[0,-.02,0],[.05,.35,0],[.14,.7,0],[.26,.98,0]],.055,14,7),'#b98a5c'),...[0,1,2,3,4,5,6].map(i=>{const a=i/7*TAU,g=new THREE.PlaneGeometry(.17,.62,2,6),p=g.attributes.position;for(let j=0;j<p.count;j++){const v=p.getY(j)/.62+.5,x=p.getX(j)*Math.sin(Math.PI*Math.min(.96,v*.9+.1));p.setXYZ(j,x,.1*Math.sin(v*2.4)-v*v*.27-Math.abs(x)*.5,v*.6)}g.computeVertexNormals();g.rotateY(a);g.translate(.27,1.0,0);return verf(g,i%2?'#3fae72':'#57c77f')}),...[0,1,2].map(i=>verf(zet(bol(.05),.27+Math.cos(i*2.1)*.07,.94,Math.sin(i*2.1)*.07),'#8a5a3c'))]),
   mergeGeometries([0,1,2,3,4,5,6,7].map(i=>{const a=i/8*TAU,r=.14+(i%2)*.06;return verf(buis([[0,0,0],[Math.cos(a)*r*.7,.24,Math.sin(a)*r*.7],[Math.cos(a+.3)*r*1.7,.5+(i%3)*.08,Math.sin(a+.3)*r*1.7]],.045,9,6),['#ff8f6b','#ffb07a','#ff7a7a'][i%3])}))]],
 ()=>[[mergeGeometries([...bloem(-.14,.1,'#bcd0ff','#fff6c0'),...bloem(.16,0,'#e3ebff','#ffe08a',1.1),...bloem(.0,-.16,'#a9b8ff','#fff6c0',.8),...gras('#4c93a0')]),mergeGeometries([verf(zet(bult(.21),0,.1,0,0,0,0,1,.85,1),'#4f95a0'),...bloem(.06,.08,'#e8f0ff','#ffe08a',.8,.2),...bloem(-.1,.02,'#c4d4ff','#ffe08a',.7,.18)])],
  [mergeGeometries([verf(zet(cyl(.05,.07,.12,8),0,.05,0),'#5b4a70'),verf(zet(bult(.25,.06),0,.32,0),'#3f8a94'),verf(zet(bult(.19,.06),0,.62,0),'#4f9fa6'),verf(zet(bult(.12,.06),0,.85,0),'#66b8ba')]),
   mergeGeometries([verf(zet(cyl(.035,.05,.8,8),0,.4,0),'#3a3462'),verf(buis([[0,.78,0],[.06,.92,0],[.22,.92,0],[.26,.8,0]],.022,10,5),'#ffc65c'),verf(zet(cyl(.06,.06,.03,10),.26,.79,0),'#ffc65c')])]],
 ()=>[[mergeGeometries([[0,0,.26,0],[.14,.05,.17,.4],[-.12,.08,.2,-.35],[.02,-.13,.15,.2]].map(([x,z,h,r],i)=>verf(zet(new THREE.CylinderGeometry(0,.055,h,6).translate(0,h/2,0),x,0,z,r*.6,i,r),['#8ff6ea','#ffa6f0','#b9a4ff','#8ff6ea'][i]))),mergeGeometries([verf(zet(bult(.15,.18),.05,.06,0,0,0,0,1,.7,1),'#8a62d8'),verf(zet(bult(.1,.18),-.15,.04,.09),'#6f49c4'),verf(zet(new THREE.OctahedronGeometry(.07),-.03,.2,.03,0,.4,0,1,1.5,1),'#ffe9a8')])],
  [mergeGeometries([[0,0,.85,0,.13],[.2,.05,.55,.38,.09],[-.17,.08,.62,-.32,.1],[.04,-.18,.45,.1,.08],[-.05,.2,.36,-.15,.07]].flatMap(([x,z,h,r,b],i)=>{const k=['#7ff4e6','#ff95ec','#a894ff','#8fd0ff','#ffc6f6'][i];return[verf(zet(new THREE.CylinderGeometry(b,b*.8,h*.72,6).translate(0,h*.36,0),x,0,z,r*.4,i,r),k),verf(zet(new THREE.CylinderGeometry(0,b,h*.28,6).translate(0,h*.86,0),x,0,z,r*.4,i,r),'#ffffff')]})),
   mergeGeometries([verf(zet(cyl(.12,.17,.14,8),0,.07,0),'#8a63e0'),verf(zet(bol(.2,20,14),0,.62,0),'#ffb98a'),verf(zet(new THREE.TorusGeometry(.32,.035,8,30),0,.62,0,1.25,.3,0,1,1,.5),'#ffe9c0')])]]
];
/* korrelig kleed voor de muurtjes: gras, zand of sterrenmos */
function korrel(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#cfcfcf';x.fillRect(0,0,256,256);let z=5;const r=()=>(z=z*16807%2147483647,(z%1000)/1000);x.lineCap='round';for(let i=0;i<2600;i++){const a=r()*256,b=r()*256,v=120+r()*135|0,h=r()*7+2,s=r()*4-2;x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=1+r()*1.6;for(const [p,q] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){x.beginPath();x.moveTo(a+p,b+q);x.lineTo(a+p+s,b+q-h);x.stroke()}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
/* sierlijk motief voor de tegels: r = lichtsterkte van het patroon */
function motief(w){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#8c8c8c';x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,128,10,128,128,150);g.addColorStop(0,'#b4b4b4');g.addColorStop(1,'#707070');x.fillStyle=g;x.fillRect(0,0,256,256);x.translate(128,128);x.strokeStyle='#f4f4f4';x.fillStyle='#f4f4f4';x.lineWidth=7;x.lineCap='round';x.lineJoin='round';
 x.beginPath();x.roundRect(-104,-104,208,208,34);x.stroke();const n=[5,8,6,4][w];
 if(w==0)for(let i=0;i<n;i++){x.rotate(TAU/n);x.beginPath();x.moveTo(0,-10);x.bezierCurveTo(-42,-34,-30,-80,0,-66);x.bezierCurveTo(30,-80,42,-34,0,-10);x.fill()}
 if(w==1){for(let i=0;i<3;i++){x.beginPath();for(let q=-70;q<=70;q+=5){const y=(i-1)*40+Math.sin(q*.09)*13;q==-70?x.moveTo(q,y):x.lineTo(q,y)}x.lineWidth=12;x.stroke()}}
 if(w==2){x.beginPath();x.arc(0,0,64,.6,TAU-.9);x.arc(24,-6,50,TAU-1.2,.9,true);x.fill();for(const [a,b] of [[44,-34],[54,14]]){x.beginPath();for(let i=0;i<8;i++){const r=i%2?5:15,t=i/8*TAU;x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r)}x.fill()}}
 if(w==3){x.beginPath();for(let i=0;i<8;i++){const r=i%2?22:76,t=i/8*TAU-Math.PI/2;x.lineTo(Math.cos(t)*r,Math.sin(t)*r)}x.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t}

/* ---------- het eiland in 3D ---------- */
function eiland(wrap,L){
 const D=[[0,-1],[1,0],[0,1],[-1,0]],YAW=[Math.PI,Math.PI/2,0,-Math.PI/2],HB=.34,MS=.66;
 let W2=1,H2=1,smal=false,laag=false,t=0,lv=null,w=-1,T=WER[0],gereed=false;
 const S=stage(wrap,{fov:26,bg:0x222244,hemi:1.4,sun:3,frame,resize:(a,b)=>{W2=a;H2=b;smal=a/b<.8;laag=b<430;stoot=1;if(gereed)dek()},onFail:L.onFail,pose:houding});
 if(!S)return null;
 var stoot=1;const {sc,cm,sun}=S,echt=S.r,oud=[echt.toneMapping,echt.toneMappingExposure,echt.getPixelRatio()];
 echt.toneMapping=THREE.NeutralToneMapping;echt.toneMappingExposure=1;sc.background=null;cm.far=200;
 const hemi=sc.children.find(o=>o.isHemisphereLight),fill=sc.children.find(o=>o.isDirectionalLight&&o!==sun);fill.intensity=.4;
 sun.shadow.mapSize.setScalar(ZUINIG?1024:2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=5;
 BE.omgeving(S,.42);
 let gl=null,pr=ZUINIG?Math.min(1.75,devicePixelRatio):oud[2];if(ZUINIG)echt.setPixelRatio(pr);
 if(!ZUINIG){gl=BE.gloed(S,{sterkte:.24,straal:.5,drempel:.96});for(const q of [gl.composer.renderTarget1,gl.composer.renderTarget2])q.samples=4}
 const lader=new THREE.TextureLoader(),tex=(n,kleur,herhaal)=>{const q=lader.load(MED+n);if(kleur)q.colorSpace=THREE.SRGBColorSpace;if(herhaal)q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=8;return q};

 /* geschilderde diepte achter het eiland, met heel langzaam bewegende lucht of water */
 const beelden=[];const beeld=i=>beelden[i]??=tex(`w${i+1}.webp`,true);
 const gU={a:{value:beeld(0)},b:{value:beeld(0)},m:{value:1},s:{value:new THREE.Vector2(1,1)},o:{value:new THREE.Vector2()},t:{value:0},w:{value:0}};
 const doek=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:gU,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 q;uniform sampler2D a,b;uniform float m,t,w;uniform vec2 s,o;
void main(){vec2 u=(q-.5)*s+.5+o;float k=w>.5&&w<1.5?.0028:.0042;vec2 v=u+k*vec2(sin(u.y*17.+t*.5)+sin(u.y*31.-t*.37+u.x*9.),cos(u.x*19.+t*.42)+sin(u.x*27.+t*.3+u.y*11.))*(1.-smoothstep(.3,.62,length(u-.5))*.6);vec3 c=mix(texture2D(a,v).rgb,texture2D(b,v).rgb,smoothstep(0.,1.,m+(length(q-.5)-.35)*.6*(1.-m)*m*4.));
if(w>.5&&w<1.5){float z=pow(max(0.,sin(u.x*60.+sin(u.y*40.+t)*2.+t*1.1)*sin(u.y*52.+sin(u.x*36.-t*.8)*2.-t*.9)),6.);c+=z*.16;}
if(w>1.5){float n=fract(sin(dot(floor(u*vec2(120.,68.)),vec2(12.9898,78.233)))*43758.5453);vec2 f=fract(u*vec2(120.,68.))-.5;c+=step(.985,n)*exp(-dot(f,f)*60.)*(.5+.5*sin(t*2.+n*900.))*.9;}
c*=1.-.32*pow(length((q-.5)*vec2(1.,.9))*1.25,3.);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));doek.frustumCulled=false;doek.renderOrder=-10;sc.add(doek);
 function dek(){const A=16/9,v=W2/H2;gU.s.value.set(v>A?1:v/A,v>A?A/v:1).multiplyScalar(.96)}gereed=true;dek();

 /* materialen */
 const marmer=tex('marmer.webp',true,true),rots=tex('rots.webp',true,true),rotsN=tex('rots_n.webp',false,true);
 const mSteen=new THREE.MeshPhysicalMaterial({map:marmer,roughness:.34,clearcoat:.55,clearcoatRoughness:.25}),mMuur=new THREE.MeshStandardMaterial({map:marmer,roughness:.75}),mKap=new THREE.MeshStandardMaterial({map:korrel(),roughness:.95}),mRots=new THREE.MeshStandardMaterial({map:rots,normalMap:rotsN,roughness:.95}),
  mSier=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}),mGoud=new THREE.MeshStandardMaterial({color:0xffc861,metalness:.95,roughness:.22,emissive:0x5a2c00}),mLamp=new THREE.MeshBasicMaterial({color:0xffd9a0});
 // uv in wereldmaat, zodat het marmer doorloopt over de tegels
 for(const [m,k] of [[mSteen,.23],[mMuur,.31],[mKap,.55]])m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\n#ifdef USE_MAP\nvec4 wq=instanceMatrix*vec4(position,1.);vMapUv=(wq.xz+vec2(wq.y*.7,wq.y*.4))*${k.toFixed(2)};\n#endif`)};
 const lichtA=new THREE.InstancedBufferAttribute(new Float32Array(260),1).setUsage(THREE.DynamicDrawUsage),mot=[0,1,2,3].map(motief);
 const mTegel=new THREE.MeshPhysicalMaterial({map:mot[0],roughness:.16,clearcoat:1,clearcoatRoughness:.08});
 mTegel.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aL;varying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <map_fragment>','float pt=texture2D(map,vMapUv).r;diffuseColor.rgb*=.5+pt*.72;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vL*(.16+smoothstep(.62,.95,pt)*1.15);')};
 const gSteen=steen(.985,.42),gMuur=steen(.985,.62,.1,.05),gTegel=(()=>{const g=steen(.78,.06,.13,.02),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.78+.5,.5-p.getZ(i)/.78);return g})(),gKap=(()=>{const g=steen(.93,.14,.16,.055);return g})(),gRots=rotsGeo();
 const gGoud=(()=>{const g=steen(.86,.05,.15,.018);return g})();
 const siers=[];const sier=i=>siers[i]??=SIER[i]();

 /* zachte schaduw onder het eiland, wolkjes en stofjes */
 const zacht=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;return q})();
 const slag=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:zacht,color:0x14083a,transparent:true,opacity:.5,depthWrite:false}));slag.position.y=-3.4;slag.renderOrder=-5;sc.add(slag);
 const wolkjes=[];for(let i=0;i<16;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:zacht,transparent:true,opacity:.0,depthWrite:false}));m.userData={h:R()*TAU,r:.75+R()*.4,s:2.6+R()*3,v:(R()-.5)*.05,y:-1.6-R()*1.6};sc.add(m);wolkjes.push(m)}
 const quad=new THREE.PlaneGeometry(2,2);
 const vonk=(()=>{const N=420,g=new THREE.InstancedBufferGeometry();g.index=quad.index.clone();g.setAttribute('position',quad.attributes.position.clone());g.setAttribute('uv',quad.attributes.uv.clone());const P=new Float32Array(N*4),K=new Float32Array(N*4),bp=new THREE.InstancedBufferAttribute(P,4).setUsage(THREE.DynamicDrawUsage),bk=new THREE.InstancedBufferAttribute(K,4).setUsage(THREE.DynamicDrawUsage);g.setAttribute('aP',bp);g.setAttribute('aK',bk);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 aP,aK;varying vec2 q;varying vec4 k;void main(){q=uv*2.-1.;k=aK;vec4 m=viewMatrix*vec4(aP.xyz,1.);m.xy+=position.xy*aP.w;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 q;varying vec4 k;void main(){vec2 p=abs(q);float s=max(0.,1.-length(q))*exp(-min(p.x,p.y)*9.)+exp(-dot(q,q)*22.);gl_FragColor=vec4(k.rgb*s*k.a*1.3,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=9;sc.add(m);
  const Q=Array.from({length:N},()=>({l:0,L:1,p:new V3(),v:new V3(),s:.1,g:3,k:new THREE.Color()}));let ix=0;const kk=new THREE.Color();
  return{nieuw(x,y,z,vx,vy,vz,o){const d=Q[ix=(ix+1)%N];d.p.set(x,y,z);d.v.set(vx,vy,vz);d.l=d.L=o.l??.7;d.s=o.s??.12;d.g=o.g??3;d.k.copy(kk.set(o.k??'#fff'))},stap(dt){for(let i=0;i<N;i++){const d=Q[i];if(d.l<=0){P[i*4+3]=0;continue}d.l-=dt;d.v.y-=d.g*dt;d.p.addScaledVector(d.v,dt);const f=Math.max(0,d.l/d.L);P[i*4]=d.p.x;P[i*4+1]=d.p.y;P[i*4+2]=d.p.z;P[i*4+3]=d.s*(.4+.6*f);K[i*4]=d.k.r;K[i*4+1]=d.k.g;K[i*4+2]=d.k.b;K[i*4+3]=Math.min(1,f*2.5)}bp.needsUpdate=bk.needsUpdate=true}}})();
 const knal=(x,y,z,k,n,v=2,s=.16,g=4)=>{for(let i=0;i<n;i++){const a=R()*TAU,b=R();vonk.nieuw(x,y,z,Math.cos(a)*v*b,(.4+R())*v,Math.sin(a)*v*b,{l:.45+R()*.5,s:s*(.5+R()*.8),k,g})}};

 /* de glazen knikkers van de slinger */
 const knikT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#c9c9c9';x.fillRect(0,0,512,256);for(let i=0;i<14;i++){x.strokeStyle=i%3==0?'rgba(255,255,255,.95)':i%3==1?'rgba(95,95,95,.5)':'rgba(255,255,255,.4)';x.lineWidth=10+i%4*9;x.beginPath();for(let q=-20;q<=532;q+=14){const y=(i*41)%256+Math.sin(q/512*TAU*2+i)*34;q<0?x.moveTo(q,y):x.lineTo(q,y)}x.stroke()}const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.wrapS=THREE.RepeatWrapping;return q})();
 const rand=(m,k)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);totalEmissiveRadiance+=diffuseColor.rgb*(.12+fr*${k});`)};return m};
 const mKnik=rand(new THREE.MeshPhysicalMaterial({map:knikT,roughness:.06,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5}),'.75');
 const MAX=130,knik=new THREE.InstancedMesh(new THREE.SphereGeometry(.27,28,20),mKnik,MAX),koord=new THREE.InstancedMesh(cyl(.055,.055,1,10),mGoud,MAX);for(const q of [knik,koord]){q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false;q.count=0;sc.add(q)}
 for(let i=0;i<MAX;i++)knik.setColorAt(i,C('#fff'));const krans=new THREE.InstancedMesh(new THREE.TorusGeometry(.13,.035,8,20).rotateX(Math.PI/2),mGoud,MAX);krans.frustumCulled=false;krans.count=0;sc.add(krans);
 const bal=new THREE.Mesh(new THREE.SphereGeometry(HB,40,28),rand(new THREE.MeshPhysicalMaterial({map:knikT,color:0xff6fa8,roughness:.04,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.7}),'.9'));bal.castShadow=true;sc.add(bal);
 /* pijlen: waarheen kan Moni nu? */
 const pijlG=(()=>{const s=new THREE.Shape();s.moveTo(0,.2);s.lineTo(.2,-.03);s.lineTo(.2,-.17);s.lineTo(0,.03);s.lineTo(-.2,-.17);s.lineTo(-.2,-.03);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.rotateX(-Math.PI/2);return g})();
 const schijf=cyl(.29,.31,.07,32);
 const pijlen=D.map(([a,b],i)=>{const m=new THREE.Mesh(pijlG,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35,roughness:.3,transparent:true})),sch=new THREE.Mesh(schijf,new THREE.MeshStandardMaterial({color:0x6a35e0,emissive:0x4a1fc0,emissiveIntensity:.5,roughness:.35,transparent:true}));sch.position.y=-.05;m.add(sch);m.rotation.y=-i*Math.PI/2;m.visible=false;m.userData={a,b,o:0,sch};sc.add(m);return m});

 /* ---------- een level opbouwen ---------- */
 let groep=null,oudG=null,stukken=[],vak=[],licht=null,px,pz,start0=0,kopP=new V3(),wissel=1,LT=[],klr=[];const d0=new THREE.Object3D(),kC=new THREE.Color(),kD=new THREE.Color();
 const X=i=>i%lv.W-px,Z=i=>((i/lv.W)|0)-pz;
 function reeks(g,m,l,{schaduw=true,ontvang=true}={}){if(!l.length)return null;const q=new THREE.InstancedMesh(g,m,l.length);q.castShadow=schaduw;q.receiveShadow=ontvang;q.frustumCulled=false;l.forEach((o,i)=>{if(o.k)q.setColorAt(i,kC.set(o.k))});groep.add(q);stukken.push({q,l});return q}
 const plaats=(q,i,o,y=0,s=1)=>{d0.position.set(o.x,(o.y||0)+y,o.z);d0.rotation.set(0,o.r||0,0);d0.scale.set((o.s||1)*s,(o.sy||o.s||1)*s,(o.s||1)*s);d0.updateMatrix();q.setMatrixAt(i,d0.matrix)};
 function bouw(L0,wereld){
  if(oudG)ruim(oudG);oudG=groep;if(oudG){oudG.userData.t=0;oudG.userData.st=stukken}
  lv=L0;const nw=wereld!=w;if(nw){gU.a.value=w<0?beeld(wereld):beeld(w);w=wereld;T=WER[w];gU.b.value=beeld(w);gU.m.value=0;gU.w.value=w;kleed()}
  groep=new THREE.Group();sc.add(groep);stukken=[];wissel=0;const {W,H,g}=lv;let x0=99,x1=0,z0=99,z1=0;g.forEach((f,i)=>{if(f){x0=Math.min(x0,i%W);x1=Math.max(x1,i%W);z0=Math.min(z0,(i/W)|0);z1=Math.max(z1,(i/W)|0)}});px=(x0+x1)/2;pz=(z0+z1)/2;lv.b=(x1-x0)/2+1.45;lv.d=(z1-z0)/2+1.45;
  const vrij=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&g[z*W+x],vl=[],mu=[],ro=[],dec=[[],[],[],[]],lamp=[];vak=[];let rz=7+lv.nr*13;const rn=()=>(rz=(rz*16807+11)%2147483647,(rz%1000)/1000);const S0=lv.start;
  for(let i=0;i<W*H;i++){const cx=i%W,cz=(i/W)|0;if(g[i]){const dl=Math.hypot(cx-S0%W,cz-((S0/W)|0))*.035;vl.push({x:cx-px,z:cz-pz,i,dl,k:kC.set(T.steen).offsetHSL(0,0,(rn()-.5)*.05).getHex()});vak[i]=vl.length-1;continue}
   let buur=false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(vrij(cx+a,cz+b))buur=true;if(!buur)continue;
   const hoek=!vrij(cx+1,cz)&&!vrij(cx-1,cz)&&!vrij(cx,cz+1)&&!vrij(cx,cz-1),binnen=cx>x0-1&&cx<x1+1&&cz>z0-1&&cz<z1+1,o={x:cx-px,z:cz-pz,y:.2,dl:Math.hypot(cx-S0%W,cz-((S0/W)|0))*.035+.12,k:kC.set(T.muur).offsetHSL((rn()-.5)*.02,0,(rn()-.5)*.06).getHex()};mu.push(o);
   const achter=vrij(cx,cz-1)||vrij(cx,cz-2),q=rn();if(!achter&&q<(hoek?.6:.42)){const s=rn()<.6?2:3;dec[s].push({...o,y:.27,s:.8+rn()*.35,r:s==3&&w!=1?0:rn()*6,dl:o.dl+.25,k:0});if(w==2&&s==3)lamp.push({x:o.x+.26*.95,y:.27+.66,z:o.z,dl:o.dl+.25});else if(w==0&&s==3)lamp.push({x:o.x,y:.27+.57,z:o.z,dl:o.dl+.25})}else if(q<.78)dec[rn()*2|0].push({...o,y:.27,s:.85+rn()*.4,r:rn()*6,dl:o.dl+.25,k:0})}
  // rotsen eronder: naar het midden toe dieper
  for(const o of [...vl,...mu]){const r=Math.max(Math.abs(o.x)/lv.b,Math.abs(o.z)/lv.d),h=.7+(1-r)*2.4+rn()*.7;ro.push({x:o.x,z:o.z,y:-.34,s:1,sy:h,r:rn()*6,dl:o.dl+.05,k:kC.set(T.rots).offsetHSL(0,0,(rn()-.5)*.08).getHex()})}
  reeks(gSteen,mSteen,vl);reeks(gGoud,mGoud,vl.map(o=>({...o,y:.012,k:0})),{schaduw:false});licht=reeks(gTegel,mTegel,vl.map(o=>({...o,y:.03,k:T.leeg})),{schaduw:false});licht.geometry=gTegel.clone();licht.geometry.setAttribute('aL',lichtA);lichtA.array.fill(0);
  reeks(gMuur,mMuur,mu);reeks(gKap,mKap,mu.map((o,i)=>({...o,y:.27,k:kC.set(T.kap).offsetHSL((rn()-.5)*.03,0,(rn()-.5)*.07).getHex()})));reeks(gRots,mRots,ro,{schaduw:false});
  const s4=sier(w);dec.forEach((l,i)=>reeks(s4[i>>1][i%2],mSier,l));if(lamp.length)reeks(new THREE.CapsuleGeometry(w==2?.085:.07,.07,5,12),mLamp,lamp.map(o=>({...o,k:0})),{schaduw:false,ontvang:false});
  LT=vl.map(()=>({l:0,d:0,k:new THREE.Color(T.leeg)}));slag.scale.set(lv.b*3.4,1,lv.d*3.6);const N=vl.length;klr=Array.from({length:N+2},(_,i)=>{const p=i/N*(T.pad.length-1),a=Math.min(T.pad.length-2,p|0);return C(T.pad[a]).lerp(C(T.pad[a+1]),p-a)});
  groot=kap(.72+Math.max(lv.b,lv.d)*.055,1,1.2);introT=0;zettenKlaar=false;api.herstel();stoot=nw?1:0;const s=Math.max(lv.b,lv.d)+1.5;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s});sun.shadow.camera.updateProjectionMatrix()}
 let introT=0,zettenKlaar=false,groot=1;const spot=new THREE.PointLight('#fff0dc',5,4.2,1.3);sc.add(spot);
 function zetten(){let alles=true;for(const {q,l} of stukken){l.forEach((o,i)=>{const u=RUSTIG?1:kap((introT-o.dl)/.6,0,1);if(u<1)alles=false;const v=veer(u);plaats(q,i,o,(1-v)*-2.2,.001+Math.min(1.12,.35+.65*v)*Math.min(1,u*5))});q.instanceMatrix.needsUpdate=true}zettenKlaar=alles}
 function ruim(g){sc.remove(g);g.traverse(o=>{if(o.isInstancedMesh){o.dispose();if(o.geometry.attributes.aL)o.geometry.dispose()}});if(oudG==g)oudG=null}
 function kleed(){sun.color.set(T.zon[0]);sun.intensity=T.zon[1];sun.position.set(...T.zon[2]);hemi.color.set(T.hemel[0]);hemi.groundColor.set(T.hemel[1]);hemi.intensity=T.hemel[2];fill.color.set(T.licht);mGoud.color.set(T.goud);mTegel.map=mot[w];mTegel.needsUpdate=true;mLamp.color.set(T.licht).multiplyScalar(1.7);mSier.emissive.set(w==3?'#4a2a90':w==2?'#1c2c5a':'#000');mSier.emissiveIntensity=.55;for(const q of wolkjes){q.material.color.set(T.mist).lerp(C('#fff'),w==0?.45:w==2?.12:.2);q.material.opacity=w==1?0:w==3?.16:.42}}

 /* ---------- stand van het spel tonen ---------- */
 let st={trail:[0],hx:0,hz:0,dir:2,beweegt:false,vrij:[]},yaw=0,ph=0,wk=0,schud=0,won=0,golf=-1,stil=0,juich=0,vorX=0,vorZ=0,ver=1,vorN=0,eindS=false;const qR=new THREE.Quaternion(),as=new V3(),M4=new THREE.Matrix4(),Q0=new THREE.Quaternion(),UP=new V3(0,1,0),vA=new V3(),vB=new V3(),vC=new V3();
 function houding(dt,tt,m){const hop=won>0?Math.abs(Math.sin(won*5.2))*.3:0,wieb=Math.sin(tt*2.1)*.03;m.scale.setScalar(MS);m.position.set(kopP.x,HB*2-.03+hop+kopP.y,kopP.z);const mee=Math.max(0,Math.cos(yaw))*(1-wk);m.scale.setScalar(MS*groot);m.rotation.set(st.beweegt?.16:-.34*mee,yaw,wieb+Math.sin(schud*26)*.18*schud,'YXZ');
  bot.pose(ph,Math.max(.12,wk)*.75,0,false);const arm=won>0?1.15+.25*Math.sin(tt*11):.55+.35*wk+.1*Math.sin(tt*2.6);bot.rot(bot.B.arL,bot.FWD,arm*(bot.B.arL?.side||1));bot.rot(bot.B.arR,bot.FWD,arm*(bot.B.arR?.side||-1));if(won>0){bot.rot(bot.B.faL,bot.LAT,-.35*Math.sin(tt*11));bot.rot(bot.B.faR,bot.LAT,.35*Math.sin(tt*11))}}
 S.moni(new V3(0,0,0),0,MS);

 /* ---------- camera: het eiland past altijd in de vrije ruimte tussen de knoppen ---------- */
 const cd={d:16,ox:0,oy:0,h:1.0};const pts=[];for(let i=0;i<12;i++)pts.push(new V3());
 function doel(){if(!lv)return;const H=1.02+(eindS?-.12:0),[l,b,r,o]=L.ruimte(W2,H2,smal,laag,eindS);const lb=lv.b,ld=lv.d;let n=0;for(const x of [-lb,lb])for(const z of [-ld,ld])for(const y of [-.5,.35])pts[n++].set(x,y,z);for(let i=0;i<4;i++)if(pts[i].z<0)pts[i].y=1.05;pts[8].set(0,1.5,-ld+1.45);pts[9].set(-lb+.5,1.25,-ld+.5);pts[10].set(lb-.5,1.25,-ld+.5);
  const cp=new V3(),f=Math.tan(cm.fov*Math.PI/360),cs=Math.cos(H),sn=Math.sin(H),kader=d=>{let a=1e9,b2=-1e9,c=1e9,e=-1e9;for(let i=0;i<11;i++){const p=pts[i],zz=d-(p.z*cs+p.y*sn),yy=p.y*cs-p.z*sn,s=H2/2/(f*zz);const X2=p.x*s,Y=-yy*s;a=Math.min(a,X2);b2=Math.max(b2,X2);c=Math.min(c,Y);e=Math.max(e,Y)}return[a,b2,c,e]};
  let lo=4,hi=80;for(let i=0;i<22;i++){const m=(lo+hi)/2,[a,b2,c,e]=kader(m);if(b2-a>W2-l-r||e-c>H2-b-o)lo=m;else hi=m}const [a,b2,c,e]=kader(hi);cd.D=hi;cd.X=(a+b2)/2-((l+W2-r)/2-W2/2);cd.Y=(c+e)/2-((b+H2-o)/2-H2/2);cd.H=H}
 function camera(dt){doel();const k=stoot?1:1-Math.exp(-4.5*dt);stoot=0;cd.d+=(cd.D-cd.d)*k;cd.ox+=(cd.X-cd.ox)*k;cd.oy+=(cd.Y-cd.oy)*k;cd.h+=(cd.H-cd.h)*k;const zw=RUSTIG?0:Math.sin(t*.22)*.012+(won>0?Math.sin(won*.8)*.06:0),d=cd.d*(1+(1-ss(0,1,introT/1.1))*.05);
  cm.position.set(Math.sin(zw)*Math.cos(cd.h)*d,Math.sin(cd.h)*d,Math.cos(zw)*Math.cos(cd.h)*d);cm.lookAt(0,0,0);cm.setViewOffset(W2,H2,cd.ox,cd.oy,W2,H2);gU.o.value.set(Math.sin(t*.05)*.012+(kopP.x/40)*.02,Math.cos(t*.043)*.008-(kopP.z/40)*.02)}

 let fn=0,fps=0,traag=0,kw=0,rijp=0;
 function meet(dt){rijp+=dt;if(rijp<4||dt>.09){fn=fps=0;return}fn++;fps+=dt;if(fps<2.5)return;const g=fps/fn;fn=fps=0;traag=g>.0235?traag+1:Math.max(0,traag-1);if(traag>=3&&kw<3){traag=0;kw++;if(kw==1&&gl){gl.weg();gl=null}else if(kw<=2){echt.setPixelRatio(Math.min(pr,1.25));sun.shadow.mapSize.setScalar(1024);sun.shadow.map?.dispose();sun.shadow.map=null}else echt.setPixelRatio(1);S.size()}}
 function frame(dt){t+=dt;gU.t.value=RUSTIG?0:t;if(!lv)return;meet(dt);introT+=dt;if(!zettenKlaar)zetten();if(gU.m.value<1)gU.m.value=Math.min(1,gU.m.value+dt/1.1);
  if(oudG){const u=oudG.userData;u.t+=dt;oudG.position.y=-ss(0,.45,u.t)*5;oudG.scale.setScalar(1-ss(0,.45,u.t)*.7);if(u.t>.45||RUSTIG)ruim(oudG)}
  const drijf=RUSTIG?0:Math.sin(t*.9)*.05;groep.position.y=drijf;
  // Moni op zijn bol
  const wx=st.hx-px,wz=st.hz-pz,dx=wx-vorX,dz=wz-vorZ,len=Math.hypot(dx,dz);if(len>1e-4&&len<3){as.set(dz,0,-dx).normalize();qR.setFromAxisAngle(as,len/HB);bal.quaternion.premultiply(qR)}vorX=wx;vorZ=wz;
  const val=RUSTIG?1:kap((introT-.25)/.5,0,1),valY=(1-val*val)*5;kopP.set(wx,valY+drijf,wz);if(schud>0){const b=Math.sin(Math.min(1,schud)*Math.PI)*.12*(st.stoot||0);kopP.x+=D[st.dir][0]*b;kopP.z+=D[st.dir][1]*b;schud=Math.max(0,schud-dt*2.6)}
  bal.position.set(kopP.x,HB+.05+kopP.y+(won>0?Math.abs(Math.sin(won*5.2))*.3*.35:0),kopP.z);bal.material.color.copy(klr[Math.min(klr.length-1,st.trail.length-1)]);
  spot.position.set(kopP.x+.3,kopP.y+2.1,kopP.z+1.5);
  stil=st.beweegt?0:stil+dt;wk+=((st.beweegt?1:0)-wk)*(1-Math.exp(-12*dt));ph+=dt*(st.beweegt?20:2.2);let ty=stil>.7||won>0?0:YAW[st.dir];let dy=((ty-yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;yaw+=dy*(1-Math.exp(-(stil>.7?4:16)*dt));if(won>0)won+=dt;
  // knikkers en koord
  const T2=st.trail,n=T2.length-1;knik.count=krans.count=Math.min(MAX,n);let kd=0;
  for(let i=0;i<n;i++){const x=X(T2[i]),z=Z(T2[i]);let y=.32+drijf;if(golf>=0){const u=golf*26-i;if(u>0&&u<7)y+=Math.sin(u/7*Math.PI)*.42}const leeft=Math.min(1,(t-(lt[i]||0))/.28),s=leeft<1?.55+.45*veer(leeft):1;M4.compose(vA.set(x,y,z),Q0.setFromAxisAngle(UP,i*1.7),vB.setScalar(s));knik.setMatrixAt(i,M4);knik.setColorAt(i,klr[i]);M4.compose(vA.set(x,.075+drijf,z),Q0.identity(),vB.set(1.35,1,1.35));krans.setMatrixAt(i,M4);
   const a=i+1<n?null:kopP,bx=a?a.x:X(T2[i+1]),bz=a?a.z:Z(T2[i+1]),l=Math.hypot(bx-x,bz-z);if(l>.02){vA.set((x+bx)/2,.3+drijf,(z+bz)/2);Q0.setFromUnitVectors(UP,vC.set(bx-x,0,bz-z).normalize());M4.compose(vA,Q0,vB.set(1,l,1));koord.setMatrixAt(kd++,M4)}}
  koord.count=kd;for(const q of [knik,krans,koord])q.instanceMatrix.needsUpdate=true;if(knik.instanceColor)knik.instanceColor.needsUpdate=true;
  // tegels die oplichten
  if(golf>=0){golf+=dt;const i=Math.floor(golf*26);while(gi<=i&&gi<T2.length){const v=vak[T2[gi]];LT[v].l=2.4;if(gi%2==0)knal(X(T2[gi]),.5,Z(T2[gi]),'#'+klr[gi].getHexString(),4,2.2,.15);L.noot?.(gi,T2.length);gi++}if(golf>T2.length/26+.5)golf=-1}
  let wijz=false;for(let i=0;i<LT.length;i++){const o=LT[i],doelL=o.d?.62+.1*Math.sin(t*1.6+i):0;if(Math.abs(o.l-doelL)>.002||o.d){o.l+=(doelL-o.l)*(1-Math.exp(-(o.l>doelL?4.5:14)*dt));lichtA.array[i]=o.l;wijz=true}}if(wijz)lichtA.needsUpdate=true;
  for(const [i,m] of pijlen.entries()){const u=m.userData,aan=st.vrij[i]&&!st.beweegt&&won==0&&introT>.8;u.o+=((aan?1:0)-u.o)*(1-Math.exp(-(aan?7:20)*dt));m.visible=u.o>.03;const w2=.78+Math.sin(t*4)*.06;m.position.set(wx+u.a*w2,.2+drijf,wz+u.b*w2);m.scale.setScalar(.85*u.o+.001);m.material.opacity=u.sch.material.opacity=u.o}
  for(const q of wolkjes){const u=q.userData;u.h+=dt*u.v*(RUSTIG?0:1);q.position.set(Math.cos(u.h)*(lv.b+1.4)*u.r*1.15,u.y,Math.sin(u.h)*(lv.d+1.4)*u.r*1.1);q.scale.set(u.s*1.7,u.s,1)}
  if(!RUSTIG&&R()<dt*(w==2?7:4))vonk.nieuw((R()-.5)*lv.b*2.6,-.5+R()*1.5,(R()-.5)*lv.d*2.6,(R()-.5)*.3,.25+R()*.35,(R()-.5)*.3,{l:2.4+R()*2,s:.05+R()*.06,k:T.stof,g:-.03});
  if(won>.9&&won<3.4&&R()<dt*5){const a=R()*TAU,r=2+R()*2,k=T.pad[R()*3|0];for(let q=0;q<26;q++){const b=R()*TAU,c=R()*2-1,s=Math.sqrt(1-c*c)*2.6;vonk.nieuw(Math.cos(a)*r,2+R()*.1,Math.sin(a)*r-1,Math.cos(b)*s,c*2.6+.6,Math.sin(b)*s,{l:.7+R()*.5,s:.13,k,g:2.4})}L.knal?.()}
  vonk.stap(dt);camera(dt)}
 let gi=0;const lt=[];
 const api={S,bouw,
  zet(s){st=s},
  /* een vakje gevuld of weer leeg */
  vul(c,n){const v=vak[c];LT[v].d=1;LT[v].l=1.9;lt[n]=t;licht.setColorAt(v,kD.copy(klr[n]).lerp(C('#fff'),.12));licht.instanceColor.needsUpdate=true;if(n)knal(X(c),.25,Z(c),'#'+klr[n].getHexString(),ZUINIG?2:3,1.3,.12)},
  leeg(c){const v=vak[c];LT[v].d=0;licht.setColorAt(v,kD.set(T.leeg));licht.instanceColor.needsUpdate=true},
  stoot(){schud=1;st.stoot=1},vast(){schud=1.3;st.stoot=0},
  win(){won=.001;golf=0;gi=0},herstel(){won=0;golf=-1;gi=0;schud=0;stil=1;lt.length=0;yaw=0;eindS=false},einde(v){eindS=v},
  prik(e){const h=S.el.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-h.left)/h.width*2-1,1-(e.clientY-h.top)/h.height*2),rc=new THREE.Raycaster();rc.setFromCamera(p,cm);const o=rc.ray,k=-(o.origin.y-.1)/o.direction.y,x=o.origin.x+o.direction.x*k+px,z=o.origin.z+o.direction.z*k+pz;return[x,z]},
  t:{kw:()=>kw,get fps(){return rijp?Math.round(1/Math.max(.001,fps/Math.max(1,fn))):0}},
  dispose(){if(gl)gl.weg();gl=null;const m=S.moniObj?.();if(m){m.rotation.order='XYZ';m.rotation.set(0,0,0)}cm.clearViewOffset();if(oudG)ruim(oudG);
   for(const q of [gSteen,gMuur,gTegel,gKap,gRots,gGoud,quad,pijlG,...siers.flat(3).filter(Boolean)])q.dispose?.();for(const q of [marmer,rots,rotsN,zacht,knikT,...mot,...beelden.filter(Boolean)])q.dispose();for(const m2 of [mSteen,mMuur,mKap,mRots,mSier,mGoud,mLamp,mTegel])m2.dispose();knik.dispose();koord.dispose();krans.dispose();
   S.dispose();echt.toneMapping=oud[0];echt.toneMappingExposure=oud[1];echt.setPixelRatio(oud[2])}};
 return api}

/* ---------- spel en knoppen ---------- */
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,lijn='fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"';
const IC={terug:sv(`<path d="M8.500 5L3.500 10l5 5" ${lijn}/><path d="M4 10h10a5.500 5.500 0 0 1 0 11H9" ${lijn}/>`),nieuw:sv(`<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500" ${lijn}/><path d="M20 2.800v4.700h-4.700" ${lijn}/>`),
 kaart:sv('<circle cx="6" cy="6.500" r="3.400" fill="currentColor"/><circle cx="18" cy="6.500" r="3.400" fill="currentColor"/><circle cx="6" cy="17.500" r="3.400" fill="currentColor"/><circle cx="18" cy="17.500" r="3.400" fill="currentColor"/>'),
 pijl:sv(`<path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),slot:sv('<rect x="5" y="10.500" width="14" height="10" rx="3" fill="currentColor"/><path d="M8.200 10.500V8a3.800 3.800 0 0 1 7.600 0v2.500" fill="none" stroke="currentColor" stroke-width="2.400"/>'),
 vink:sv(`<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`),kruis:sv(`<path d="M6 6l12 12M18 6L6 18" ${lijn}/>`)};
const CSS=`.sgx{position:relative;overflow:hidden;touch-action:none;background:#2a1a5e;user-select:none;-webkit-user-select:none}
.sgx button{font-family:Fredoka,sans-serif;cursor:pointer;border:0;color:#fff;-webkit-tap-highlight-color:transparent}.sgx button:focus-visible{outline:4px solid #ffc23c;outline-offset:3px}
.sgx .sgk{position:absolute;z-index:3;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;padding:9px;border-radius:32px;background:rgba(38,20,96,.42);box-shadow:inset 0 0 0 2px rgba(255,255,255,.22),0 14px 34px rgba(20,8,60,.35);backdrop-filter:blur(10px)}
.sgx .sgk button{display:flex;align-items:center;gap:9px;min-height:54px;padding:0 22px 0 17px;border-radius:24px;font-size:19px;font-weight:600;background:linear-gradient(#9a78ff,#6c42dd);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 5px 0 #46259f;transition:transform .12s,box-shadow .12s}.sgx .sgk button svg{width:26px;height:26px}
.sgx .sgk button:active{transform:translateY(4px);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 1px 0 #46259f}.sgx .sgk button:disabled{opacity:.5;cursor:default}
.sgx .sgk #un.hulp{background:linear-gradient(#ff9a72,#f4573a);box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 5px 0 #b5321d;animation:sghp 1s ease-in-out infinite}@keyframes sghp{50%{transform:translateY(-6px) scale(1.05)}}
.sgx .pad4{position:absolute;z-index:3;right:max(22px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));width:158px;height:158px;margin:0;display:block;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.2),rgba(38,20,96,.4));box-shadow:inset 0 0 0 2px rgba(255,255,255,.25),0 12px 30px rgba(20,8,60,.3)}
.sgx .pad4 button{position:absolute;width:52px;height:52px;padding:11px;border-radius:50%;color:#fff;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55);transition:background .15s,opacity .2s,transform .1s;opacity:.45}.sgx .pad4 button.kan{opacity:1;background:rgba(255,255,255,.9);color:#5a2fb5}.sgx .pad4 button:active{transform:scale(.9)}.sgx .pad4 svg{display:block;width:100%;height:100%}
.sgx .pad4 .d0{left:53px;top:2px}.sgx .pad4 .d1{right:2px;top:53px}.sgx .pad4 .d2{left:53px;bottom:2px}.sgx .pad4 .d3{left:2px;top:53px}.sgx .d1 svg{transform:rotate(90deg)}.sgx .d2 svg{transform:rotate(180deg)}.sgx .d3 svg{transform:rotate(-90deg)}
.sgx .msg{position:absolute;z-index:4;left:50%;top:16px;transform:translate(-50%,-16px);margin:0;width:max-content;max-width:min(90%,460px);padding:12px 24px;border-radius:24px;background:rgba(255,255,255,.95);color:#3a1f8a;font:600 20px/1.25 Fredoka,sans-serif;text-align:center;box-shadow:0 10px 26px rgba(20,8,60,.35);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}.sgx .msg.in{opacity:1;transform:translate(-50%,0)}
.sgx .titel{position:absolute;z-index:3;left:50%;top:32%;transform:translate(-50%,-50%);pointer-events:none;text-align:center;font:700 clamp(38px,7vw,82px)/1 Fredoka,sans-serif;color:#fff;text-shadow:0 3px 0 #c9b8ff,0 6px 0 #6a45c0,0 14px 34px rgba(30,10,90,.6);opacity:0;white-space:nowrap}.sgx .titel.in{animation:sgti 2.1s both}@keyframes sgti{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}18%,70%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(-50%,-80%)}}
.sgx .sglv{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:safe center;padding:22px max(16px,calc(50% - 480px));overflow:auto;touch-action:pan-y;background:rgba(30,14,84,.62);backdrop-filter:blur(9px)}.sgx .sglv[hidden]{display:none}
.sgx .sglv .kop{display:flex;width:100%;align-items:center;justify-content:space-between}.sgx .sglv h3{margin:0;font:700 clamp(28px,4vw,42px)/1 Fredoka,sans-serif;color:#fff;text-shadow:0 2px 0 #c9b8ff,0 4px 0 #6a45c0}.sgx .sglv .dichtb{width:52px;height:52px;padding:13px;border-radius:50%;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
.sgx .lvls{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;margin:0;max-width:none}.sgx .wk{position:relative;border-radius:28px;overflow:hidden;background-size:cover;background-position:center;box-shadow:inset 0 0 0 3px rgba(255,255,255,.55),0 12px 26px rgba(20,8,60,.4);padding:16px 18px 20px;min-height:158px;display:flex;flex-direction:column;justify-content:space-between;gap:12px}.sgx .wk b{font:700 25px/1 Fredoka,sans-serif;color:#fff;text-shadow:0 2px 10px rgba(20,8,60,.85),0 1px 2px rgba(20,8,60,.8)}.sgx .wk>div{display:flex;gap:10px;justify-content:space-between}
.sgx .lvls .wk button{position:relative;flex:0 1 68px;width:68px;height:auto;aspect-ratio:1;min-width:44px;padding:0;margin:0;display:grid;place-items:center;border-radius:50%;font-size:23px;font-weight:700;background:radial-gradient(circle at 34% 26%,rgba(255,255,255,.95) 0 9%,rgba(255,255,255,.25) 22%,transparent 40%),radial-gradient(circle at 50% 60%,var(--k1),var(--k2));box-shadow:inset 0 -5px 10px rgba(30,8,80,.35),0 5px 12px rgba(20,8,60,.45);text-shadow:0 1px 4px rgba(40,10,90,.7);transition:transform .15s}.sgx .lvls .wk button:not(:disabled):hover{transform:translateY(-4px) scale(1.05)}.sgx .lvls .wk button:disabled{--k1:#8d86ab!important;--k2:#57507c!important;opacity:.82;cursor:default}.sgx .lvls .wk button:disabled svg{width:44%;opacity:.85}
.sgx .lvls .wk button.on{outline:5px solid #ffc23c;outline-offset:3px}.sgx .lvls .wk button i{position:absolute;right:-3px;bottom:-3px;width:24px;height:24px;padding:4px;border-radius:50%;background:#23b07a;box-shadow:0 0 0 2px #fff}.sgx .lvls .wk button i svg{display:block}
.sgx .sledov{z-index:4;justify-content:flex-end!important;gap:8px;padding:0 20px clamp(20px,4.5vh,46px);background:none;pointer-events:none}.sgx .sledov>*{pointer-events:auto;position:relative}.sgx .sledov:before{content:"";position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(0deg,rgba(38,20,104,.9),rgba(48,26,120,.62) 55%,transparent)}
.sgx .sledov h3{font:700 clamp(30px,5vw,54px)/1.05 Fredoka,sans-serif;text-shadow:0 2px 0 #c9b8ff,0 4px 0 #6a45c0,0 9px 18px rgba(30,10,90,.55)}.sgx .sledov .bigstars{font-size:66px;display:flex;gap:6px}.sgx .bigstars span{animation:sgst .5s cubic-bezier(.3,.1,.4,1.7) both}.sgx .bigstars span:nth-child(2){animation-delay:.18s;font-size:1.15em}.sgx .bigstars span:nth-child(3){animation-delay:.36s}@keyframes sgst{from{transform:scale(0) rotate(-50deg)}}
.sgx .sledov p{max-width:560px;font-size:18px;text-shadow:0 1px 6px rgba(30,10,80,.6)}.sgx .ovrow{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}.sgx .ovrow button{min-height:58px;padding:0 28px;border-radius:28px;font-size:20px;font-weight:600;background:linear-gradient(#9a78ff,#6c42dd);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 5px 0 #46259f;color:#fff}.sgx .ovrow .cta{background:linear-gradient(#ff9a72,#f4573a);box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 5px 0 #b5321d}
.sgx.klaar .sgk,.sgx.klaar .pad4{opacity:0;pointer-events:none;transition:opacity .3s}
@media(max-width:640px){.sgx .sgk{left:14px;bottom:max(18px,env(safe-area-inset-bottom));transform:none;flex-direction:column;gap:8px;padding:8px;border-radius:28px}.sgx .sgk button{min-height:44px;font-size:16px;padding:0 16px 0 12px;border-radius:20px;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #46259f}.sgx .sgk button svg{width:21px;height:21px}.sgx .pad4{right:16px}.sgx .msg{font-size:17px;padding:10px 18px;top:10px}.sgx .lvls{grid-template-columns:1fr;gap:11px}.sgx .wk{min-height:0;padding:12px 14px 14px;border-radius:24px;gap:9px}.sgx .wk b{font-size:20px}.sgx .lvls .wk button{flex-basis:54px;font-size:20px}.sgx .sglv{padding:14px;gap:11px;justify-content:flex-start}.sgx .sledov p{font-size:16px}.sgx .ovrow button{min-height:52px;font-size:18px;padding:0 22px}.sgx .sledov .bigstars{font-size:56px}}
@media(max-height:480px){.sgx .sgk{left:14px;bottom:auto;top:50%;transform:translateY(-50%);flex-direction:column;gap:8px;padding:8px}.sgx .sgk button{min-height:44px;font-size:16px;padding:0 14px 0 11px;border-radius:19px}.sgx .sgk button svg{width:21px;height:21px}.sgx .pad4{bottom:auto;top:50%;margin-top:-79px;right:14px}.sgx .msg{font-size:16px;padding:8px 18px;top:8px}.sgx .lvls{grid-template-columns:1fr 1fr;gap:10px}.sgx .wk{min-height:0;padding:9px 14px 11px;gap:7px;border-radius:20px}.sgx .wk b{font-size:17px}.sgx .lvls .wk button{flex-basis:46px;font-size:18px}.sgx .sglv{padding:8px max(14px,env(safe-area-inset-left));gap:8px}.sgx .sglv .dichtb{width:44px;height:44px;padding:11px}
 .sgx .sledov{justify-content:center!important;padding:0 18px 0 50%;gap:5px}.sgx .sledov:before{height:100%;background:linear-gradient(270deg,rgba(38,20,104,.88),rgba(48,26,120,.62) 45%,transparent 70%)}.sgx .sledov h3{font-size:27px}.sgx .sledov .bigstars{font-size:42px}.sgx .sledov p{font-size:15px;margin:0 0 4px}.sgx .ovrow button{min-height:46px;font-size:17px;padding:0 20px}}
@media(prefers-reduced-motion:reduce){.sgx *{animation-duration:.01s!important}}`;
const D=[[0,-1],[1,0],[0,1],[-1,0]],LAD=[0,2,4,7,9],TOON=['C','D','F','A'],LETTER={C:60,D:62,F:65,A:57};

G.slinger=(el,opnieuw)=>{
 el.closest('.box')?.classList.add('wide');
 if(!document.querySelector('#sgcss')){const s=document.createElement('style');s.id='sgcss';s.textContent=CSS;document.head.append(s)}
 el.innerHTML=`<div class="stat"><span>Level <b id="ln">1</b>/${SL.length}</span><span id="nvw"><b id="nv">0</b> te gaan</span></div>
 <div class="sledwrap g3 sgx" aria-label="Speelveld: veeg, tik op een vakje of gebruik de pijltjes"><div class="titel" id="tt"></div><div class="msg" id="mg" role="status"></div>
 <div class="sgk"><button id="un">${IC.terug}Terug</button><button id="rs">${IC.nieuw}Opnieuw</button><button id="lk">${IC.kaart}Levels</button></div>
 <div class="pad4">${[0,3,1,2].map(d=>`<button data-d="${d}" class="d${d}" aria-label="${['Omhoog','Rechts','Omlaag','Links'][d]}">${IC.pijl}</button>`).join('')}</div>
 <div class="sglv" id="lvo" hidden></div><div class="sledov" id="go" hidden></div></div>`;
 const $$=s=>el.querySelector(s),wrap=$$('.sledwrap'),ov=$$('#go'),lvo=$$('#lvo'),mg=$$('#mg'),timers=new Set();let dicht=false,mt=0;
 const straks=(f,ms)=>{const i=setTimeout(()=>{timers.delete(i);if(!dicht)f()},ms);timers.add(i);return i};
 const zeg=(s,ms=2600)=>{mg.textContent=s;mg.classList.add('in');clearTimeout(mt);timers.delete(mt);if(ms)mt=straks(()=>mg.classList.remove('in'),ms)},zwijg=()=>mg.classList.remove('in');
 if(slLv<0)slLv=slMax>=SL.length?0:slMax;
 let lv=0,W=0,H=0,g=[],tot=0,trail=[],filled,hist=[],anim=null,queue=null,done=false,dir=2,undo=0,E3=null,raf=0,beurt=0,tik=0;
 try{E3=eiland(wrap,{onFail:e=>{E3=null;stuk(e)},ruimte:(w,h,smal,laag,eind)=>laag?eind?[14,8,w*.5,8]:[150,10,186,10]:smal?eind?[10,14,10,h*.44]:[8,18,8,194]:eind?[30,16,30,h*.49]:[w<1150?40:60,20,w<1150?40:60,102],
  noot:(i,n)=>{const q=i/n*14|0;if(i%Math.max(1,Math.round(n/16))==0)kl().noot('glockenspiel',LETTER[TOON[lv/5|0]]+12+LAD[q%5]+12*(q/5|0),{vol:.3})},knal:()=>kl().fx('b_air_03',{vol:.16,toon:.8+R()*.5})})}catch(e){console.error(e)}
 function stuk(e){ov.hidden=false;ov.innerHTML=`<h3>Oeps</h3><p>3D lukte niet op dit apparaat${e?.message?' ('+e.message+')':''}.</p>`}
 if(!E3){stuk();return()=>{dicht=true}}
 kl().laad('kalimba','marimba','glockenspiel');kl().muziek('rustig',{vol:.2});
 const free=(i,d)=>{const cx=i%W,cy=(i/W)|0,nx=cx+D[d][0],ny=cy+D[d][1];if(nx<0||ny<0||nx>=W||ny>=H)return -1;const n=ny*W+nx;return g[n]&&!filled[n]?n:-1};
 const kop=()=>trail[trail.length-1];
 const stand=()=>{$$('#nv').textContent=tot-trail.length;$$('#un').disabled=!hist.length&&!anim;const vrij=[0,1,2,3].map(d=>!done&&!anim&&free(kop(),d)>=0);el.querySelectorAll('.pad4 [data-d]').forEach(b=>b.classList.toggle('kan',vrij[+b.dataset.d]));return vrij};let vrijNu=[];
 function laad(n,{titel=true}={}){
  const vw=slLv;slLv=lv=n;const rows=SL[lv];H=rows.length;W=rows[0].length;g=[];tot=0;let start=0;rows.forEach((r,y)=>[...r].forEach((c,i)=>{const f=c!='#';g.push(f);if(f)tot++;if(c=='S')start=y*W+i}));
  trail=[start];filled=new Uint8Array(W*H);filled[start]=1;hist=[];anim=queue=null;done=false;dir=2;undo=0;beurt++;ov.hidden=true;lvo.hidden=true;wrap.classList.remove('klaar');$$('#un').classList.remove('hulp');zwijg();
  $$('#ln').textContent=lv+1;E3.bouw({W,H,g,start,nr:lv},lv/5|0);E3.vul(start,0);vrijNu=stand();E3.zet({trail,hx:start%W,hz:(start/W)|0,dir,beweegt:false,vrij:vrijNu});
  if(titel){const tt=$$('#tt');tt.textContent=lv%5==0?WER[lv/5|0].n:`Level ${lv+1}`;tt.classList.remove('in');void tt.offsetWidth;tt.classList.add('in')}
  kl().fx('b_air_02',{vol:.25});if(lv==0&&slMax==0)straks(()=>{if(trail.length==1)zeg('Vul elk vakje. Je schuift door tot je botst.',5200)},1900)}
 function move(d){
  if(done||!lvo.hidden||!ov.hidden)return;if(anim){queue=d;return}
  const cells=[];let h=kop(),n;while((n=free(h,d))>=0){cells.push(n);h=n;filled[n]=1}cells.forEach(c=>filled[c]=0);
  dir=d;if(!cells.length){E3.stoot();feel('verbaasd',.6);kl().fx('drop_002',{vol:.35,toon:.8});return}
  zwijg();$$('#un').classList.remove('hulp');hist.push(trail.length);anim={cells,t:0};kl().fx('b_air_02',{vol:.16,toon:1.1})}
 function terug(){if(done||!hist.length)return;if(anim){return}const n=hist.pop(),cells=trail.slice(n-1).reverse();undo++;$$('#un').classList.remove('hulp');zwijg();feel('blij',.5);kl().fx('b_air_02',{vol:.2,toon:.75});anim={cells,t:0,om:true,n}}
 function klaarMet(){
  if(trail.length==tot){done=true;stand();zwijg();$$('#nvw').firstElementChild.textContent=0;E3.win();feel('juichen',4);kl().goed(4);straks(()=>kl().win(),Math.min(1500,tot*38));
   const eerste=slMax<lv+1;slMax=Math.max(slMax,lv+1);try{localStorage.setItem('kl-slinger2',slMax)}catch{}
   const stars=undo==0?3:undo<=3?2:1,laatste=lv+1>=SL.length,b=beurt,nw=!laatste&&(lv+1)%5==0?WER[(lv+1)/5].n:'';
   straks(()=>{if(b==beurt){wrap.classList.add('klaar');E3.einde(true)}},1500);
   straks(()=>{if(b!=beurt)return;for(let q=0;q<stars;q++)straks(()=>kl().ster(q),q*180);roundEnd(ov,{title:laatste?'Alle levels gehaald!':`Level ${lv+1} gehaald!`,stars,body:`${undo?`${undo}× teruggedaan. `:'Zonder terug te gaan, knap! '}Vooruit denken helpt: eerst kijken, dan pas schuiven. Online werkt dat ook zo.${nw&&eerste?`<br><b>Nieuw eiland: ${nw}!</b>`:''}`,nextLabel:laatste?'Nog een keer':'Volgend level',next:()=>{kl().klik();laad(laatste?lv:lv+1);wrap.focus({preventScroll:true})}})},2500);return}
  if([0,1,2,3].every(d=>free(kop(),d)<0)){zeg('Vast! Tik op Terug of Opnieuw.',0);$$('#un').classList.add('hulp');E3.vast();feel('oeps',2.2);kl().mis()}}
 let last=0;const loop=tm=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(tm-(last||tm))/1000);last=tm;if(!E3)return;
  if(anim){anim.t+=dt*(anim.om?26:15);
   if(anim.om){while(anim.t>=1&&anim.cells.length>1){const c=anim.cells.shift();trail.pop();filled[c]=0;E3.leeg(c);anim.t-=1}if(anim.cells.length<=1){anim=null;vrijNu=stand()}}
   else{while(anim.t>=1&&anim.cells.length){const c=anim.cells.shift();trail.push(c);filled[c]=1;E3.vul(c,trail.length-1);anim.t-=1;if(tik++%2==0){const q=(trail.length/tot*13)|0;kl().noot('kalimba',LETTER[TOON[lv/5|0]]+LAD[q%5]+12*(q/5|0),{vol:.4})}$$('#nv').textContent=tot-trail.length}
    if(!anim.cells.length){anim=null;kl().fx('glass_003',{vol:.2,toon:.9+R()*.25});vrijNu=stand();klaarMet()}}
   if(!anim&&queue!=null){const q=queue;queue=null;move(q)}if(anim&&vrijNu.some(Boolean))vrijNu=stand()}
  const h=kop();let hx=h%W,hz=(h/W)|0;if(anim){const c=anim.om?anim.cells[1]:anim.cells[0];if(c!=null){hx+=(c%W-hx)*Math.min(1,anim.t);hz+=(((c/W)|0)-hz)*Math.min(1,anim.t)}}
  E3.zet({trail,hx,hz,dir,beweegt:!!anim,vrij:vrijNu,stoot:1})};
 raf=requestAnimationFrame(loop);
 function levels(){kl().klik();lvo.innerHTML=`<div class="kop"><h3>Kies een level</h3><button class="dichtb" aria-label="Terug naar het spel">${IC.kruis}</button></div><div class="lvls">${WER.map((q,w)=>`<div class="wk" style="background-image:url(${MED}k${w+1}.webp);--k1:${q.pad[1]};--k2:${q.pad[2]}"><b>${q.n}</b><div>${[0,1,2,3,4].map(j=>{const i=w*5+j,open=i<=slMax;return `<button data-l="${i}" ${open?'':'disabled'} class="${i==lv?'on':''}" aria-label="Level ${i+1}${open?i<slMax?', gehaald':'':', nog op slot'}">${open?i+1:IC.slot}${i<slMax?`<i>${IC.vink}</i>`:''}</button>`}).join('')}</div></div>`).join('')}</div>`;
  lvo.hidden=false;lvo.querySelector('.dichtb').onclick=sluitL;(lvo.querySelector('.on')||lvo.querySelector('[data-l]')).focus()}
 const sluitL=()=>{kl().klik();lvo.hidden=true;$$('#lk').focus({preventScroll:true})};
 lvo.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled){kl().plop();laad(+b.dataset.l);speel()}});
 $$('.pad4').onclick=e=>{const b=e.target.closest('[data-d]');if(b)move(+b.dataset.d)};
 const speel=()=>wrap.focus({preventScroll:true});$$('#un').onclick=()=>{terug();speel()};$$('#rs').onclick=()=>{if(done&&!ov.hidden)return;kl().klik();laad(lv,{titel:false});speel()};$$('#lk').onclick=()=>{if(!done)levels()};
 // vegen (mag in één beweging meerdere kanten op) of op een vakje tikken
 let p=null;const pd=e=>{if(e.target.closest('button,.sglv,.sledov'))return;p={x:e.clientX,y:e.clientY,d:-1,id:e.pointerId};try{wrap.setPointerCapture(e.pointerId)}catch{}};
 const pm=e=>{if(!p||e.pointerId!=p.id)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<22||Math.abs(Math.abs(dx)-Math.abs(dy))<6)return;const d=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);if(d!=p.d){p.d=d;move(d)}p.x=e.clientX;p.y=e.clientY};
 const pu=e=>{if(!p||e.pointerId!=p.id)return;const q=p;p=null;if(q.d>=0||anim||done||!E3)return;const [x,z]=E3.prik(e),h=kop(),dx=x-h%W,dz=z-((h/W)|0),a=Math.abs(dx),b=Math.abs(dz);if(Math.max(a,b)<.55)return;if(a>b*1.4)move(dx>0?1:3);else if(b>a*1.4)move(dz>0?2:0)};
 wrap.addEventListener('pointerdown',pd);wrap.addEventListener('pointermove',pm);wrap.addEventListener('pointerup',pu);wrap.addEventListener('pointercancel',()=>p=null);
 const kd=e=>{if(!lvo.hidden){if(e.key=='Escape'){e.preventDefault();e.stopPropagation();sluitL()}return}if(!ov.hidden)return;const k=e.key.toLowerCase(),m={arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3}[k];if(m!==undefined){e.preventDefault();if(!e.repeat)move(m)}else if(k=='z'||e.key=='Backspace'){e.preventDefault();terug()}};
 addEventListener('keydown',kd,true);
 laad(Math.min(slLv,SL.length-1));wrap.tabIndex=-1;wrap.style.outline='none';straks(()=>wrap.focus({preventScroll:true}),80);
 G.slinger._t={get E3(){return E3},laad,move,terug,levels,get stand(){return{lv,rest:tot-trail.length,done,anim:!!anim,undo,slMax}},set max(v){slMax=v}};
 return()=>{dicht=true;cancelAnimationFrame(raf);timers.forEach(clearTimeout);removeEventListener('keydown',kd,true);kl().stop?.();kl().muziek(null);E3?.dispose();E3=null};
};
