/* Moni's Arrensleerit: van een besneeuwde heuvel af, langs kerstballen, knikkers, pakjes en vriendjes.
   De baan buigt in de vertex-shader (buig), de wereld herhaalt zich elke 200 meter (SPAN), zodat bijna niets op de processor hoeft. */
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const {THREE,stage,feel,bot}=window.Moni.kit,{G,roundEnd,shuffle}=window.KLX;
const kl=()=>window.KLX.klank,BE=window.KLX.beeld,MED=new URL('../media/slee/',import.meta.url).href;
const RUSTIG=matchMedia('(prefers-reduced-motion:reduce)').matches,ZUINIG=BE.zuinig;
const R=Math.random,TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,kap=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=kap((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const V3=THREE.Vector3,SPAN=200,KS=TAU/SPAN;
const fx=(n,o)=>kl().fx(n.includes('.')?MED+n:n,o);

/* ---------- de zes werelden ---------- */
const WERELD={
 oefen:{img:'oefen',hz:.52,mist:'#7a72bd',near:30,far:150,sneeuw:'#e9e4ff',baan:'#d3cbf6',schaduw:'#6d63c4',zon:['#ffc9a0',2.7,[-9,6,-3]],hemi:['#cfc0ff','#8f8be0',1.25],lamp:'#ffb350',paal:'lantaarn',poort:'krans',vlok:[1,.25,900],bocht:[7,3,4,7,1.0,4,.5,9],berm:[.75,.13,1.1],boom:['#2d6a63','#f4eeff'],bomen:92,lichtboom:.42,huizen:13,hek:10,env:.75,slinger:1},
 bos:{img:'bos',hz:.36,mist:'#2f8b8b',near:18,far:118,sneeuw:'#eefaff',baan:'#c2dff0',schaduw:'#2b7f98',zon:['#e2fff4',1.9,[7,10,-5]],hemi:['#9fd8e8','#2f7f8c',.95],lamp:'#ffc45a',paal:'lantaarn',poort:'hout',vlok:[.7,.15,700],bocht:[7,4,4,9,1.0,5,.5,11],berm:[.75,.2,1.4],boom:['#17685a','#f2fdff'],bomen:190,lichtboom:.3,huizen:2,vuurvlieg:90,env:.7,slinger:0,hoog:1.5},
 ijs:{img:'ijs',hz:.45,mist:'#86bfdc',near:34,far:165,sneeuw:'#dff2ff',baan:'#bfe2f7',schaduw:'#3d86b8',zon:['#a8ffe0',1.6,[-5,11,-8]],hemi:['#8feedd','#3f78c0',1.0],lamp:'#7ff0ff',paal:'kristal',poort:'ijs',vlok:[.35,.1,500],bocht:[9,3,0,7,.35,3,.2,8],berm:[.16,.012,.12],boom:['#1f5a7a','#eafaff'],bomen:54,lichtboom:.25,huizen:2,iglos:8,ijs:1,kristallen:46,env:1.15,slinger:0},
 storm:{img:'storm',hz:.38,mist:'#aaa6c2',near:6,far:46,sneeuw:'#eceaf8',baan:'#d9d5ec',schaduw:'#8983b0',zon:['#ffe3b0',1.5,[2,9,-10]],hemi:['#dcd8f2','#a19bc4',1.35],lamp:'#ffb13d',paal:'baken',poort:'hout',vlok:[3.4,3.6,2300],bocht:[8,3,3,9,.9,5,.5,9],berm:[.8,.15,1.2],boom:['#4a6278','#f3f1ff'],bomen:110,lichtboom:.12,huizen:1,env:.7,slinger:0,wind:1},
 berg:{img:'berg',hz:.42,mist:'#26215c',near:26,far:140,sneeuw:'#e2e0ff',baan:'#b9b2f2',schaduw:'#4334ae',zon:['#d5dcff',2.3,[9,9,-3]],hemi:['#8b7bff','#4a35a8',.75],lamp:'#ffcf6a',paal:'zuurstok',poort:'zuurstok',vlok:[.8,.35,800],bocht:[7,4,4,8,1.4,5,.6,11],berm:[.8,.2,1.6],boom:['#1d5a70','#eceaff'],bomen:96,lichtboom:.85,huizen:5,env:.9,slinger:1,sterren:1},
 wolk:{img:'wolk',hz:.52,mist:'#e9a9c4',near:60,far:230,sneeuw:'#fbeefc',baan:'#dcc4f0',schaduw:'#9a6fd0',zon:['#ffd8a0',2.3,[7,6,-5]],hemi:['#e0c8ff','#a98be0',.95],lamp:'#ffe07a',paal:'ster',poort:'ster',vlok:[.4,.12,500],bocht:[7,4,4,9,1.3,4,.6,9],berm:[.5,-.5,.5],boom:['#2f7f8f','#fff4fb'],bomen:26,lichtboom:.9,huizen:0,env:1,slinger:0,wolken:150,sterren:1}
};

/* ---------- buigen in de shader ---------- */
const v4=()=>({value:new THREE.Vector4()});
const U={uS:{value:0},uT:{value:0},uB:{value:.0007},uX:v4(),uXp:v4(),uY:v4(),uYp:v4(),uW:{value:0}};
const GL=`uniform float uS,uT,uB,uW;uniform vec4 uX,uXp,uY,uYp;
float pad4(vec4 a,vec4 p,float d){return a.x*(p.x*(cos(a.y*d)-1.)+p.y*(sin(a.y*d)-a.y*d))+a.z*(p.z*(cos(a.w*d)-1.)+p.w*(sin(a.w*d)-a.w*d));}
vec3 buig(vec3 w){float d=-w.z;w.x+=pad4(uX,uXp,d);w.y+=pad4(uY,uYp,d)-uB*d*max(d,0.);return w;}
float rondom(float z){return 14.-mod(14.-z-uS,${SPAN}.);}
`;
const padJs=(a,p,d)=>a.x*(p.x*(Math.cos(a.y*d)-1)+p.y*(Math.sin(a.y*d)-a.y*d))+a.z*(p.z*(Math.cos(a.w*d)-1)+p.w*(Math.sin(a.w*d)-a.w*d));
const buigJs=v=>{const d=-v.z;v.x+=padJs(U.uX.value,U.uXp.value,d);v.y+=padJs(U.uY.value,U.uYp.value,d)-U.uB.value*d*Math.max(d,0);return v};
/* elk materiaal buigt mee. rond: schuift per stuk mee met de baan; wind: wuift */
function B(m,{rond=0,wind=0,plat=0,extra}={}){
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=GL+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
vec4 wP=modelMatrix*mvPosition;float wz=0.;vec3 wuif=vec3(0.);
${rond?'float z0=instanceMatrix[3].z;wz=rondom(z0)-z0;wP.z+=wz;':''}
${wind?'wuif.x=(uW*.5+.12)*sin(uT*(1.3+uW*2.)+z0*1.7)*position.y*position.y*.018*instanceMatrix[1].y+uW*position.y*position.y*.02;wP.xyz+=wuif;':''}
${plat?'':'wP.xyz=buig(wP.xyz);'}
mvPosition=viewMatrix*wP;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
worldPosition.z+=wz;worldPosition.xyz+=wuif;
#endif`);extra?.(s)};
 const key=`slee${rond}${wind}${plat}${extra?extra.name:''}`;m.customProgramCacheKey=()=>key;return m}
const dicht=new Map();
const schaduwMat=(rond,wind)=>{const k=rond+'.'+wind;if(!dicht.has(k))dicht.set(k,B(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),{rond,wind,plat:1}));return dicht.get(k)};

/* hoogte van het land naast de baan; dezelfde formule staat in de shader */
const landJs=(b,x,s)=>{const a=Math.abs(x),o=Math.max(a-5,0),g=x<0?-1:1;
 return ss(3.25,4.7,a)*b.x+(b.y<0?b.y*Math.max(a-7,0):o*b.y*(1+.45*Math.sin(s*KS*4+g*1.7)))+Math.min(o/5,1)*b.z*(.6*Math.sin(s*KS*7+x*.33)+.4*Math.sin(s*KS*11-x*.47))};
const LAND=`uniform vec4 uBe;float land(float x,float s){float a=abs(x),o=max(a-5.,0.),g=x<0.?-1.:1.;
return smoothstep(3.25,4.7,a)*uBe.x+(uBe.y<0.?uBe.y*max(a-7.,0.):o*uBe.y*(1.+.45*sin(s*${(KS*4).toFixed(6)}+g*1.7)))+min(o/5.,1.)*uBe.z*(.6*sin(s*${(KS*7).toFixed(6)}+x*.33)+.4*sin(s*${(KS*11).toFixed(6)}-x*.47));}
`;

/* ---------- vormen ---------- */
const C=h=>new THREE.Color(h);
const verf=(g,h)=>{g=g.index?g.toNonIndexed():g;const c=C(h),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const zet=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g};
const plak=l=>mergeGeometries(l),glad=g=>{g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);g.computeVertexNormals();return g};
const buis=(pts,r,seg=24,rs=8,dicht=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),dicht),seg,r,rs,dicht);
const cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),bol=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b),blok=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
/* iglo: ringen van sneeuwblokken met een warm verlichte ingang */
function igloGeo(){const l=[],K=['#eef8ff','#cfe8fb','#dff1ff'],R0=1.6;
 for(let r=0;r<6;r++){const a0=r/6*Math.PI/2*1.02,a1=(r+1)/6*Math.PI/2*1.02,am=(a0+a1)/2,n=Math.max(5,Math.round(15*Math.cos(am))),br=TAU*R0*Math.cos(am)/n*.95,h=(a1-a0)*R0*.94;
  for(let i=0;i<n;i++){const b=(i+(r%2)*.5)/n*TAU,g=blok(br,h,.32);g.rotateX(-am);g.translate(0,Math.sin(am)*R0,Math.cos(am)*R0);g.rotateY(b);if(r<2&&Math.abs(Math.atan2(Math.sin(b),Math.cos(b)))<.4)continue;l.push(verf(g,K[(i*7+r*5)%3]))}}
 l.push(verf(zet(bol(R0-.1,20,14),0,0,0),'#a9cfee'));
 for(let z=0;z<3;z++)for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI,g=blok(.32,.24,.34);g.rotateZ(a-Math.PI/2);g.translate(Math.cos(a)*.66,Math.sin(a)*.72+.12,1.45+z*.36);l.push(verf(g,K[(i+z)%3]))}
 l.push(verf(zet(new THREE.CircleGeometry(.62,18),0,.14,1.9),'#ff9a35'),verf(zet(new THREE.CircleGeometry(.36,16),0,.1,1.92),'#ffe39a'));
 l.push(verf(zet(cyl(.03,.03,.9,6),0,2,0),'#7a4a30'),verf(zet(blok(.5,.3,.03),.27,2.25,0),'#ff5c7a'));return plak(l)}
/* houten hek met een laagje sneeuw */
function hekGeo(){const l=[];for(const z of [0,-2.05,-4.1])l.push(verf(zet(cyl(.08,.1,1.15,7),0,.5,z,.03),'#6b4433'),verf(zet(bol(.14,9,6),0,1.09,z,0,0,0,1,.6,1),'#f6f3ff'));
 for(const y of [.42,.82])l.push(verf(zet(blok(.07,.13,4.4),0,y,-2.05,(y>.5?.012:-.015)),'#835640'),verf(zet(blok(.1,.05,4.36),0,y+.085,-2.05,(y>.5?.012:-.015)),'#f6f3ff'));return plak(l)}
/* sneeuwspar: takkenlagen met een dik sneeuwkussen en donkergroene punten */
function sparGeo(lagen=7,h=5.2,br=1.7,n=13,zaad=1){
 let q=zaad*77.7;const rn=()=>{q=(q*16807)%2147483647;return(q%1000)/1000};
 const P=[],K=[],tri=(a,b,c,k1,k2,k3)=>{P.push(...a,...b,...c);K.push(...k1,...(k2||k1),...(k3||k1))};
 const g1=[.10,.30,.27],g2=[.03,.12,.13],w=[.92,.93,1],wm=[.72,.77,.96],w2=[.6,.66,.93],st=[.28,.16,.1];
 for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,A=[Math.cos(a)*.17,-.3,Math.sin(a)*.17],B2=[Math.cos(b)*.17,-.3,Math.sin(b)*.17],D=[Math.cos(b)*.13,1.1,Math.sin(b)*.13],E=[Math.cos(a)*.13,1.1,Math.sin(a)*.13];tri(A,D,B2,st);tri(A,E,D,st)}
 for(let l=0;l<lagen;l++){const t=l/lagen,y=.75+(h-.75)*Math.pow(t,.93),r=br*Math.pow(1-t,.82)+.1,lh=(h-.75)/lagen*1.75,tw=rn()*3;
  const ring=(f,dy,z=0)=>Array.from({length:n},(_,i)=>{const a=tw+i/n*TAU,j=(i%2?.86:1)+z*(Math.sin(i*5.3+l*2.1)*.07);return[Math.cos(a)*r*f*j,y+dy-(i%2?0:.1*r*f),Math.sin(a)*r*f*j]});
  const top=[0,y+lh,0],m=ring(.42,lh*.62),mm=ring(.7,lh*.34),s=ring(.89,.1,1),sl=ring(.95,-.03,1),pt=ring(1.1,-.2,1),bi=ring(.3,.12);
  for(let i=0;i<n;i++){const k=(i+1)%n;
   tri(top,m[k],m[i],wm);tri(m[i],m[k],mm[k],wm,wm,w);tri(m[i],mm[k],mm[i],wm,w,w);tri(mm[i],mm[k],s[k],w);tri(mm[i],s[k],s[i],w);tri(s[i],s[k],sl[k],w2);tri(s[i],sl[k],sl[i],w2);
   tri(sl[i],sl[k],pt[k],g1,g1,g1);tri(sl[i],pt[k],pt[i],g1);tri(pt[i],pt[k],bi[k],g2);tri(pt[i],bi[k],bi[i],g2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
 // zachte normalen per hoekpunt, maar sneeuw en groen apart
 g.computeVertexNormals();const N=g.attributes.normal,som=new Map(),key=i=>`${P[i*3].toFixed(2)},${P[i*3+1].toFixed(2)},${P[i*3+2].toFixed(2)},${K[i*3]>.5?1:0}`;
 for(let i=0;i<N.count;i++){const k=key(i),v=som.get(k)||[0,0,0];v[0]+=N.getX(i);v[1]+=N.getY(i);v[2]+=N.getZ(i);som.set(k,v)}
 for(let i=0;i<N.count;i++){const v=som.get(key(i)),l=Math.hypot(...v)||1;N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}
 return g}
function huisTex(gloei){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 x.fillStyle=gloei?'#000':'#7a4a30';x.fillRect(0,0,512,512);
 if(!gloei){for(let i=0;i<13;i++){x.fillStyle=`rgba(${i%2?'255,205,150':'30,10,20'},.13)`;x.fillRect(0,i*40,512,20);x.fillStyle='rgba(30,10,20,.4)';x.fillRect(0,i*40+36,512,4)}x.fillStyle='#4a2a24';for(const a of [0,488])x.fillRect(a,0,24,512)}
 const raam=(a,b,w,h)=>{if(!gloei){x.fillStyle='#fff3e0';x.fillRect(a-10,b-10,w+20,h+20)}const g=x.createLinearGradient(a,b,a,b+h);g.addColorStop(0,'#ffb347');g.addColorStop(1,'#ffe59a');x.fillStyle=g;x.fillRect(a,b,w,h);x.fillStyle=gloei?'#000':'#fff3e0';x.fillRect(a+w/2-4,b,8,h);x.fillRect(a,b+h/2-4,w,8)};
 raam(60,290,100,110);raam(352,290,100,110);raam(206,90,100,96);
 x.fillStyle=gloei?'#000':'#b8354a';x.beginPath();x.roundRect(206,300,100,212,[50,50,0,0]);x.fill();if(!gloei){x.strokeStyle='#ffd27a';x.lineWidth=8;x.beginPath();x.arc(256,366,24,0,7);x.strokeStyle='#2f7a55';x.lineWidth=14;x.stroke();x.fillStyle='#ffc23c';x.beginPath();x.arc(290,430,7,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function huisGeo(){const w=1.6,h=1.7,d=2.1,n=3.1;// muren met plaatje, dak met dikke sneeuw
 const s=new THREE.Shape([[-w,0],[w,0],[w,h],[0,n],[-w,h]].map(p=>new THREE.Vector2(...p))),v=new THREE.ShapeGeometry(s);{const u=v.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+w)/(2*w),u.getY(i)/n)}
 const voor=v.clone().translate(0,0,d),achter=v.clone().rotateY(Math.PI).translate(0,0,-d),zij=[1,-1].map(k=>{const p=new THREE.PlaneGeometry(2*d,h).translate(0,h/2,0);const u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*h/n);return p.rotateY(k*Math.PI/2).translate(k*w,0,0)});
 const muren=plak([voor,achter,...zij].map(g=>g.toNonIndexed()));
 const L=Math.hypot(w+.45,n-h+.35),a=Math.atan2(n-h,w),dak=[];
 for(const k of [1,-1]){dak.push(zet(verf(blok(L,.12,2*d+.9),'#4a2a30'),k*(w/2+.12),h+(n-h)/2+.02,0,0,0,-k*a));
  const sn=new THREE.CapsuleGeometry(.24,2*d+.6,4,12).rotateX(Math.PI/2);for(let i=0;i<9;i++)dak.push(zet(verf(sn.clone(),i>7?'#cfc8f4':'#f4f0ff'),k*(i*.235),n+.13-i*.235*Math.tan(a)+(i%3)*.012,0,0,0,0,1.2,.95,1))}
 dak.push(zet(verf(blok(.42,.9,.42),'#8a4a4a'),.8,n+.05,-.8),zet(verf(blok(.55,.2,.55),'#f7f4ff'),.8,n+.55,-.8));
 return[muren,plak(dak)]}
/* lantaarnpalen langs de baan */
function paalGeo(soort){const hout='#4b2c2a',sn='#f3efff';
 if(soort=='zuurstok'){const l=[];const pts=[[0,-.2,0],[0,.6,0],[0,1.4,0],[0,2.2,0],[.12,2.62,0],[.5,2.8,0],[.86,2.6,0],[.95,2.25,0]],g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),44,.13,10);const n=g.toNonIndexed(),u=n.attributes.uv,c=new Float32Array(n.attributes.position.count*3);for(let i=0;i<c.length/9;i++){const k=(u.getX(i*3)+u.getX(i*3+1)+u.getX(i*3+2))/3,q=(u.getY(i*3)+u.getY(i*3+1)+u.getY(i*3+2))/3,r=((k*13+q)%1)<.5?C('#e8293f'):C('#fff6f2');for(let j=0;j<3;j++)c.set([r.r,r.g,r.b],i*9+j*3)}n.setAttribute('color',new THREE.BufferAttribute(c,3));n.deleteAttribute('uv');l.push(n,zet(verf(bol(.34,12,8),sn),0,.02,0,0,0,0,1,.45,1),verf(cyl(.02,.02,.35,5).translate(.95,2.05,0),'#3a2320'),zet(verf(cyl(.12,.2,.1,8),'#b57a22'),.95,1.9,0));return plak(l)}
 if(soort=='kristal'){const l=[];for(const [x,y,z,h,r,rz,rx] of [[0,.8,0,1.9,.24,0,0],[.25,.45,.1,1.1,.17,-.4,.2],[-.26,.4,0,1,.16,.42,-.1],[.05,.35,.27,.8,.14,0,.45]]){l.push(zet(verf(cyl(r,r*.8,h*.7,6),'#9fe6ff'),x,y-.1,z,rx,0,rz),zet(verf(new THREE.ConeGeometry(r,h*.36,6),'#e4fbff'),x-Math.sin(rz)*h*.5,y-.1+Math.cos(rz)*Math.cos(rx)*h*.52,z+Math.sin(rx)*h*.5,rx,0,rz))}l.push(zet(verf(bol(.55,12,8),sn),0,.02,0,0,0,0,1,.35,1));return plak(l)}
 if(soort=='ster'){const l=[verf(cyl(.05,.07,2.7,8).translate(0,1.25,0),'#e8b13a'),zet(verf(bol(.36,12,8),sn),0,.02,0,0,0,0,1,.45,1),zet(verf(new THREE.TorusGeometry(.12,.03,6,14),'#e8b13a'),0,2.45,0,Math.PI/2)];return plak(l)}
 if(soort=='baken'){const l=[];for(let i=0;i<6;i++)l.push(verf(cyl(.09,.09,.5,10).translate(0,.25+i*.5,0),i%2?'#fff3ea':'#e2543f'));l.push(verf(cyl(.05,.2,.18,8).translate(0,3.72,0),'#3a2320'),zet(verf(cyl(.2,.2,.05,8),'#3a2320'),0,3.05,0),zet(verf(bol(.2,10,6),sn),0,3.8,0,0,0,0,1,.5,1),zet(verf(bol(.45,12,8),sn),0,.02,0,0,0,0,1,.5,1));for(const [x,z] of [[.16,.16],[-.16,.16],[.16,-.16],[-.16,-.16]])l.push(verf(cyl(.015,.015,.56,4).translate(x,3.34,z),'#3a2320'));return plak(l)}
 const l=[verf(cyl(.07,.1,2.9,8).translate(0,1.25,0),hout),zet(verf(cyl(.045,.045,.95,7),hout),.34,2.42,0,0,0,Math.PI/2),zet(verf(cyl(.03,.03,.5,6),hout),.2,2.18,0,0,0,.8),zet(verf(bol(.13,8,6),sn),0,2.72,0,0,0,0,1,.7,1),zet(verf(new THREE.CapsuleGeometry(.06,.7,3,8),sn),.36,2.49,0,0,0,Math.PI/2),zet(verf(bol(.4,12,8),sn),0,.02,0,0,0,0,1,.45,1),
  verf(cyl(.015,.015,.2,4).translate(.72,2.3,0),'#241a2c'),verf(new THREE.ConeGeometry(.23,.17,6).translate(.72,2.15,0),'#2c2036'),zet(verf(bol(.17,8,6),sn),.72,2.22,0,0,0,0,1,.45,1),verf(cyl(.17,.17,.05,6).translate(.72,1.66,0),'#2c2036')];
 for(let i=0;i<6;i++){const a=i/6*TAU;l.push(verf(cyl(.012,.012,.42,4).translate(.72+Math.cos(a)*.15,1.87,Math.sin(a)*.15),'#2c2036'))}return plak(l)}
const LAMPJE={lantaarn:[.72,1.87,0,.11,.36],zuurstok:[.95,1.74,0,.13,.26],kristal:[0,1.75,0,.06,.1],ster:[0,2.85,0,.3,.3],baken:[0,3.34,0,.14,.5]};
const sterVorm=(r,r2=r*.45,n=5)=>{const s=new THREE.Shape();for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU+Math.PI/2,q=i%2?r2:r;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}return s};
const sterGeo=(r,d=.1)=>{const g=new THREE.ExtrudeGeometry(sterVorm(r),{depth:d,bevelEnabled:true,bevelSize:d*.5,bevelThickness:d*.5,bevelSegments:2});g.translate(0,0,-d/2);return g};
/* poorten over de baan */
const BOOG=Array.from({length:15},(_,i)=>{const a=Math.PI*i/14;return[Math.cos(a)*4.35,1.15+Math.sin(a)*3.35,0]});BOOG.unshift([4.35,-.3,0]);BOOG.push([-4.35,-.3,0]);
function poortGeo(soort){const l=[];
 if(soort=='zuurstok'){for(const k of [1,-1]){const g=paalGeo('zuurstok');g.scale(k*2.05,1.75,2.05);if(k<0){const p=g.attributes.position.array,c=g.attributes.color.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=9)for(const a of [p,c,n])for(let j=0;j<3;j++){const t=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=t}}g.translate(-k*4.3,0,0);l.push(g)}l.push(zet(verf(sterGeo(.55,.16),'#ffc23c'),0,4.6,0));return plak(l)}
 if(soort=='hout'){for(const k of [1,-1]){l.push(verf(cyl(.17,.21,4.6,9).translate(k*4.3,2,0),'#5a3527'),zet(verf(cyl(.09,.09,1.6,7),'#5a3527'),k*3.75,3.75,0,0,0,-k*.8),zet(verf(bol(.6,12,8),'#f1efff'),k*4.3,0,0,0,0,0,1,.5,1),zet(verf(bol(.27,10,8),'#f1efff'),k*4.3,4.36,0,0,0,0,1,.6,1))}l.push(zet(verf(cyl(.16,.16,9.6,9),'#6b4030'),0,4.12,0,0,0,Math.PI/2),zet(verf(new THREE.CapsuleGeometry(.17,9.1,4,10),'#f4f1ff'),0,4.28,0,0,0,Math.PI/2,1,.8,1));for(let i=-3;i<=3;i++)l.push(verf(cyl(.012,.012,.3+Math.abs(i%2)*.25,4).translate(i*1.05,3.85-Math.abs(i%2)*.12,0),'#2a1c20'));return plak(l)}
 if(soort=='ijs'){for(let i=0;i<BOOG.length;i++){const [x,y]=BOOG[i];if(y<0)continue;const a=Math.atan2(y-1.1,x);l.push(zet(verf(new THREE.OctahedronGeometry(.34),i%2?'#b9f0ff':'#7fd3f7'),x,y,0,0,i,a,1,1.5,1),zet(verf(new THREE.OctahedronGeometry(.2),'#eafcff'),x+Math.cos(a)*.3,y+Math.sin(a)*.3,.15,0,i,a,1,2.1,1))}for(const k of [1,-1])for(let i=0;i<4;i++)l.push(zet(verf(cyl(.2,.26,1.2,6),i%2?'#9fe2fb':'#d6f7ff'),k*(4.35+(i-1.5)*.17),.3+i%2*.25,(i%2-.5)*.3,0,i,k*.12));return plak(l)}
 const goud=soort=='ster';l.push(verf(buis(BOOG,goud?.1:.13,60,8),goud?'#f0b93e':'#2b6b4c'));
 if(goud){for(let i=1;i<16;i+=2){const [x,y]=BOOG[i];l.push(zet(verf(sterGeo(.3,.08),'#ffd764'),x,y,.05,0,0,i))}l.push(zet(verf(sterGeo(.62,.16),'#ffc23c'),0,4.75,0))}
 else{for(let i=0;i<150;i++){const u=i/149*(BOOG.length-1),a=BOOG[u|0],b=BOOG[Math.min(BOOG.length-1,(u|0)+1)],f=u%1;l.push(zet(verf(new THREE.ConeGeometry(.1,.46,4),['#2f7a55','#1f5a42','#3f8f63','#e9f4ff'][i%9==0?3:i%3]),lerp(a[0],b[0],f),lerp(a[1],b[1],f),0,i*1.9,i*2.7,i*1.3))}
  for(const k of [-1,1])l.push(zet(verf(bol(.3,12,8),'#e0283c'),k*.34,4.55,.12,0,0,k*.35,1.25,.72,.5),zet(verf(blok(.16,.8,.05),'#c41f35'),k*.2,4.05,.16,0,0,k*.25));l.push(verf(bol(.17,10,8).translate(0,4.55,.2),'#ffc23c'))}
 return plak(l)}
function sneeuwpopGeo(){const s='#f6f4ff',k='#2a2440',l=[];
 l.push(zet(verf(bol(.68,22,16),s),0,.52,0,0,0,0,1,.92,1),zet(verf(bol(.5,20,14),s),0,1.35,0),zet(verf(bol(.38,20,14),s),0,2.02,0));
 l.push(zet(verf(new THREE.ConeGeometry(.075,.42,10),'#ff8a2b'),0,2.0,.5,Math.PI/2),verf(bol(.05,8,6).translate(0,1.55,.46),k),verf(bol(.05,8,6).translate(0,1.32,.5),k),verf(bol(.05,8,6).translate(0,1.1,.44),k));
 for(const q of [-1,1])l.push(zet(verf(cyl(.13,.13,.05,16),k),q*.15,2.11,.33,Math.PI/2),zet(verf(cyl(.022,.03,.85,6),'#5a3527'),q*.75,1.5,.1,.3,0,-q*1.05),zet(verf(cyl(.012,.016,.24,5),'#5a3527'),q*1.12,1.78,.14,0,0,-q*.4),zet(verf(cyl(.012,.016,.2,5),'#5a3527'),q*1.13,1.66,.2,.4,0,-q*1.6));
 l.push(zet(verf(blok(.1,.03,.03),k),0,2.13,.36));
 for(let i=0;i<5;i++){const a=.5+i*.53;l.push(verf(bol(.026,6,5).translate(-Math.cos(a+.5)*.2,1.83+Math.abs(i-2)*.025,.34),k))}
 l.push(zet(verf(cyl(.46,.46,.05,24),k),0,2.33,-.02,-.1),zet(verf(cyl(.27,.29,.45,20),k),0,2.56,-.05,-.1),zet(verf(cyl(.295,.3,.1,20),'#8a3fd1'),0,2.42,-.03,-.1),zet(verf(bol(.27,14,8),s),0,2.79,-.07,-.1,0,0,1,.3,1));
 l.push(zet(verf(new THREE.TorusGeometry(.36,.1,10,22),'#3f8fe0'),0,1.74,0,Math.PI/2),zet(verf(blok(.17,.6,.07),'#3f8fe0'),-.24,1.42,.42,-.18,0,-.12),zet(verf(blok(.17,.12,.075),'#ffe9a8'),-.245,1.3,.44,-.18,0,-.12));
 return plak(l)}
function dierGeo(k){const l=[];
 if(k=='pinguïn'){const d='#2c2a5c',w='#fdf9ff',o='#ff9a2e';l.push(zet(verf(bol(.34,20,16),d),0,.44,0,0,0,0,1,1.25,.95),zet(verf(bol(.27,18,14),w),0,.42,.1,0,0,0,1,1.3,.95),zet(verf(bol(.27,18,14),d),0,.9,0),zet(verf(bol(.13,14,10),w),-.1,.92,.16,0,0,0,1,1.15,.8),zet(verf(bol(.13,14,10),w),.1,.92,.16,0,0,0,1,1.15,.8),zet(verf(new THREE.ConeGeometry(.075,.17,10),o),0,.86,.31,Math.PI/2));
  for(const q of [-1,1])l.push(verf(bol(.042,10,8).translate(q*.1,.95,.26),'#1b1836'),verf(bol(.014,6,5).translate(q*.1+.015,.965,.3),'#ffffff'),zet(verf(bol(.05,8,6),'#ff9fb0'),q*.18,.84,.2,0,0,0,1,.6,.4),zet(verf(bol(.1,10,8),d),q*.36,.5,0,0,0,q*.5,.7,2.3,1.3),zet(verf(bol(.11,10,6),o),q*.14,.03,.1,0,0,0,1,.4,1.4));
  l.push(zet(verf(new THREE.TorusGeometry(.23,.07,8,20),'#e8415a'),0,.71,0,Math.PI/2),zet(verf(blok(.13,.32,.06),'#e8415a'),.13,.55,.3,-.1,0,.15));return plak(l)}
 const v='#fff8fb',g='#d8c8ea',r='#ff9fb8';l.push(zet(verf(bol(.33,18,14),v),0,.36,0,0,0,0,1,1.1,.95),zet(verf(bol(.26,18,14),v),0,.82,.05),zet(verf(bol(.11,10,8),v),0,.3,-.33));
 for(const q of [-1,1])l.push(zet(verf(bol(.09,10,10),v),q*.13,1.23,0,0,0,-q*.2,.9,3,.6),zet(verf(bol(.055,8,8),r),q*.13,1.24,.04,0,0,-q*.2,.8,3.2,.5),verf(bol(.042,10,8).translate(q*.1,.87,.27),'#1b1836'),verf(bol(.014,6,5).translate(q*.1+.015,.885,.31),'#ffffff'),zet(verf(bol(.1,10,8),v),q*.09,.74,.24,0,0,0,1,.75,.7),zet(verf(bol(.05,8,6),r),q*.19,.77,.2,0,0,0,1,.6,.4),zet(verf(bol(.12,10,8),g),q*.17,.06,.14,0,0,0,1,.55,1.5));
 l.push(verf(bol(.035,8,6).translate(0,.79,.32),r),zet(verf(new THREE.TorusGeometry(.2,.065,8,20),'#3fc4a0'),0,.62,0,Math.PI/2),zet(verf(blok(.12,.3,.06),'#3fc4a0'),-.13,.48,.29,-.1,0,-.15));return plak(l)}
function hertGeo(){const b='#a5683c',d='#5f3a24',c='#e9cfae',l=[zet(verf(bol(.2,16,12),b),0,.66,.02,0,0,0,1,1,1.85),zet(verf(bol(.19,14,10),b),0,.68,-.24,0,0,0,1,1.05,1),zet(verf(bol(.14,12,8),c),0,.6,-.33,0,0,0,1,1,1),zet(verf(cyl(.1,.155,.5,14),b),0,.9,-.39,-.55),zet(verf(bol(.12,14,10),b),0,1.13,-.52),zet(verf(bol(.085,12,8),c),0,1.08,-.64,0,0,0,1,.85,1.2),zet(verf(bol(.07,8,6),c),0,.78,.38),zet(verf(new THREE.TorusGeometry(.17,.035,8,18),'#c8203a'),0,.8,-.3,1.0),verf(bol(.045,8,6).translate(0,.62,-.46),'#ffc23c')];
 for(const q of [-1,1]){l.push(zet(verf(new THREE.ConeGeometry(.045,.17,8),b),q*.13,1.21,-.46,0,0,-q*1.15),verf(bol(.022,8,6).translate(q*.075,1.17,-.61),'#1b1020'),verf(buis([[q*.05,1.22,-.5],[q*.12,1.38,-.46],[q*.2,1.5,-.48],[q*.17,1.64,-.54]],.018,10,5),d),verf(buis([[q*.13,1.4,-.46],[q*.24,1.42,-.52]],.013,4,5),d),verf(buis([[q*.2,1.5,-.48],[q*.28,1.58,-.46]],.012,4,5),d))}
 return plak(l)}

/* ---------- 3D-wereld en spelregels ---------- */
function rit(wrap,L){
 const M=o=>o,mat=(o,p)=>B(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,...o}),p);
 let T=WERELD.oefen,naam='',LV=null,klaar=false;
 let W2=1,H2=1,smal=false,laag=false;function resize(w,h){W2=w;H2=h;smal=w/h<.8;laag=h<430}
 const S=stage(wrap,{fov:56,bg:0x7a72bd,fog:[30,150],hemi:1,sun:2,frame,resize,onMoni:hatOnMoni,onFail:L.onFail,pose:houding});
 if(!S)return null;
 const {sc,cm,sun}=S,echt=S.r,oud=[echt.toneMapping,echt.toneMappingExposure,echt.getPixelRatio()];
 echt.toneMapping=THREE.NeutralToneMapping;echt.toneMappingExposure=1;cm.far=420;cm.updateProjectionMatrix();
 const hemi=sc.children.find(o=>o.isHemisphereLight),fill=sc.children.find(o=>o.isDirectionalLight&&o!==sun);fill.intensity=.55;
 sun.shadow.mapSize.setScalar(ZUINIG?1024:2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:15,bottom:-13,near:1,far:60});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;sc.add(sun.target);
 let gl=null,kw=ZUINIG?2:0,pr=ZUINIG?Math.min(1.5,devicePixelRatio):oud[2];if(ZUINIG)echt.setPixelRatio(pr);
 if(!ZUINIG){gl=BE.gloed(S,{sterkte:.42,straal:.55,drempel:.86});for(const t of [gl.composer.renderTarget1,gl.composer.renderTarget2])t.samples=4}
 const tl=new THREE.TextureLoader(),tex=(n,srgb=true,rep=false)=>{const t=tl.load(MED+n);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};

 /* lucht: geschilderd panorama op een bol, het noorderlicht golft, sterren fonkelen */
 const luchten={},skyU={t:{value:null},hz:{value:.3},mist:{value:C('#fff')},uT:U.uT,ster:{value:0},golf:{value:RUSTIG?0:1}};
 const luchtTex=n=>luchten[n]??=(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t})(tex(n+'.webp'));
 const sky=new THREE.Mesh(new THREE.SphereGeometry(300,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform float hz,uT,ster,golf;uniform vec3 mist;varying vec3 p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(p);float a=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.));float u=.5+a/1.95,v=hz+e/.911;
 float top=smoothstep(hz+.28,hz+.5,v);u+=golf*top*.006*sin(v*16.+uT*.5+u*9.);v+=golf*top*.01*sin(u*21.+uT*.37);
 float m=mod(u+1.,2.);u=m>1.?2.-m:m;vec3 c=texture2D(t,vec2(u*.996+.002,min(v,.995))).rgb;
 c*=1.+golf*top*.16*sin(u*17.+uT*.7)*sin(u*7.-uT*.4);
 vec2 g=vec2(a*70.,e*70.),i=floor(g);float r=h(i);float s=smoothstep(.22,0.,length(fract(g)-.5-.3*(vec2(h(i+3.),h(i+7.))-.5)))*step(.93,r)*top*ster*(.5+.5*sin(uT*(1.+r*3.)+r*90.));c+=s*vec3(1.,.96,.85)*(1.-smoothstep(.1,.35,dot(c,vec3(.33))));
 c=mix(mist,c,smoothstep(hz-.3,hz-.12,v));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));sky.renderOrder=-20;sky.frustumCulled=false;sc.add(sky);
 let pm=null,envT=null;
 function omgeving(){const s2=new THREE.Scene(),k=new THREE.Mesh(sky.geometry,sky.material);s2.add(k);pm??=new THREE.PMREMGenerator(echt);const o=pm.fromScene(s2,.02,.1,400);envT?.dispose();envT=o;sc.environment=o.texture;sc.environmentIntensity=T.env}

 /* grond */
 const nT=tex('sneeuw_n.webp',false,true);
 const barst=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.lineCap='round';
  for(let i=0;i<30;i++){let a=R()*1024,b=R()*1024,h=R()*TAU,w=2.6;for(const [ox,oy] of [[0,0],[1024,0],[-1024,0],[0,1024],[0,-1024]]){}const pts=[[a,b]];for(let k=0;k<12;k++){h+=(R()-.5)*.9;a+=Math.cos(h)*(20+R()*40);b+=Math.sin(h)*(20+R()*40);pts.push([a,b])}
   for(const ox of [-1024,0,1024])for(const oy of [-1024,0,1024])for(let k=1;k<pts.length;k++){x.strokeStyle=`rgba(255,255,255,${.75-k*.05})`;x.lineWidth=w*(1-k/14);x.beginPath();x.moveTo(pts[k-1][0]+ox,pts[k-1][1]+oy);x.lineTo(pts[k][0]+ox,pts[k][1]+oy);x.stroke();if(k%3==0){x.lineWidth=1;x.beginPath();x.moveTo(pts[k][0]+ox,pts[k][1]+oy);x.lineTo(pts[k][0]+ox+Math.sin(k*9+i)*60,pts[k][1]+oy+Math.cos(k*7+i)*60);x.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
 const gU={uBe:v4(),uSn:{value:C('#fff')},uBn:{value:C('#fff')},uSc:{value:C('#88f')},uLc:{value:C('#fb5')},uIce:{value:0},uBar:{value:barst},uSl:{value:new THREE.Vector4()},uKr:{value:0}};
 const grond=new THREE.Mesh((()=>{const xs=[],zs=[];for(let i=0;i<=22;i++){const u=i/22;xs.push(3+u*u*92+u*5)}const X=[...xs.map(v=>-v).reverse(),-2,-1,0,1,2,...xs];for(let i=0;i<=96;i++){const u=i/96;zs.push(12-u*46-u*u*u*150)}
  const p=[],ix=[];for(const z of zs)for(const x of X)p.push(x,0,z);const n=X.length;for(let j=0;j<zs.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);return g})(),
  B(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,normalMap:nT,normalScale:new THREE.Vector2(.55,.55)}),{extra:function grondShader(s){Object.assign(s.uniforms,gU);
   s.vertexShader=LAND+'varying vec3 vG;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
float gs=uS-position.z;vNormalMapUv=vec2(position.x,gs)*.12;`).replace('#include <beginnormal_vertex>',`float gh=land(position.x,gs);vec3 objectNormal=normalize(vec3(land(position.x-.25,gs)-land(position.x+.25,gs),.5,-(land(position.x,gs-.25)-land(position.x,gs+.25))));`)
    .replace('#include <begin_vertex>','vec3 transformed=vec3(position.x,gh,position.z);vG=vec3(position.x,gs,position.z);');
   s.fragmentShader=`uniform vec3 uSn,uBn,uSc,uLc;uniform float uIce,uT,uKr;uniform sampler2D uBar;uniform vec4 uSl;varying vec3 vG;float hh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*45758.54);}float glad,poel;
`+s.fragmentShader.replace('#include <color_fragment>',`float ax=abs(vG.x),baan=1.-smoothstep(3.05,3.75,ax);
float vl=.5+.25*sin(vG.x*.5+sin(vG.y*.0628)*3.)*sin(vG.y*.157+vG.x*.2)+.25*sin(vG.y*.408-vG.x*.9)*sin(vG.x*1.3+1.);
vec3 sn=mix(uSn,mix(uSn,uSc,.42),smoothstep(.45,.95,vl)*.7);sn=mix(sn,uSc,smoothstep(3.0,3.6,ax)*(1.-smoothstep(3.5,4.3,ax))*.55);
vec3 bn=mix(uBn,uSc,.2)*(1.-.07*(.5+.5*sin(vG.x*15.7)));bn=mix(bn,uSn,vl*.22);
vec3 kl=mix(sn,bn,baan);glad=0.;
if(uIce>.5){float br=1.-smoothstep(13.,19.,ax+vl*4.);float sw=smoothstep(.62,.86,vl+.22*sin(vG.y*1.1+vG.x*2.));glad=br*(1.-sw*.75)*(1.-smoothstep(3.2,3.9,ax)*(1.-smoothstep(4.,5.2,ax))*.8);
 float cr=texture2D(uBar,vG.xy*.08).r,cr2=texture2D(uBar,vG.xy*.05+.37).r;vec3 ijs=mix(vec3(.025,.16,.30),vec3(.09,.38,.52),vl);ijs+=cr*vec3(.38,.62,.7)+cr2*vec3(.05,.14,.18);kl=mix(kl,ijs,glad);}
diffuseColor.rgb=kl;
float dz=mod(vG.y+6.25,12.5)-6.25,dx=ax-uSl.x;poel=exp(-(dx*dx+dz*dz)*uSl.y)*uSl.z;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.07+.1*vl,glad);')
   .replace('#include <normal_fragment_maps>',`vec3 gn=normal;
#include <normal_fragment_maps>
normal=normalize(mix(normal,gn,max(glad*.93,smoothstep(20.,70.,-vG.z)*.8)));`)
   .replace('#include <emissivemap_fragment>',`vec2 ce=vec2(vG.x,vG.y)*15.;vec2 ci=floor(ce);float r1=hh(ci);float gls=step(.965,r1)*smoothstep(.45,.1,length(fract(ce)-.5))*pow(max(0.,sin(r1*900.+dot(vViewPosition,vec3(.9,1.4,.6))*1.7)),18.)*smoothstep(34.,4.,-vG.z)*(1.-glad);
totalEmissiveRadiance+=gls*vec3(1.6,1.5,1.7)+kl*uLc*poel*(1.-glad*.6);
if(uIce>.5)totalEmissiveRadiance+=glad*uLc*uSl.z*.5*exp(-abs(dx)*2.6)*exp(-dz*dz*.05);`)}}));
 grond.receiveShadow=true;grond.frustumCulled=false;sc.add(grond);

 /* kleine lichtjes: één tekenopdracht voor alle lampjes, halo's, vuurvliegjes en mist */
 const quad=new THREE.PlaneGeometry(1,1);
 const gloedMat=(extra='')=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,mv:{value:new THREE.Vector2(30,150)}},vertexShader:GL+`attribute vec3 aP,aC;attribute vec4 aD;varying vec2 q;varying vec3 k;varying float f;uniform vec2 mv;
void main(){q=uv*2.-1.;vec3 w=vec3(aP.xy,rondom(aP.z));float t=uT*aD.z+aD.y;float tw=aD.z>0.?.62+.38*sin(t):1.;
if(aD.w>.5){w.x+=sin(uT*.6+aD.y)*1.2;w.y+=sin(uT*.8+aD.y*2.)*.5;w.z+=cos(uT*.5+aD.y)*1.2;tw=max(0.,sin(t));}
w=buig(w);vec4 m=viewMatrix*vec4(w,1.);float s=max(aD.x,-m.z*.0035);f=(1.-smoothstep(mv.x,mv.y,-m.z)*.8)*tw*min(1.,aD.x/s*1.4);k=aC;m.xy+=position.xy*s;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec2 q;varying vec3 k;varying float f;void main(){float r=dot(q,q);if(r>1.)discard;float a=exp(-r*22.)*1.5+exp(-r*5.)*.35*(1.-r);gl_FragColor=vec4(k*a*f+vec3(exp(-r*60.))*f*.8,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const licht=gloedMat();
 function lichtjes(l){const g=new THREE.InstancedBufferGeometry();g.index=quad.index.clone();g.setAttribute('position',quad.attributes.position.clone());g.setAttribute('uv',quad.attributes.uv.clone());const n=l.length,p=new Float32Array(n*3),c=new Float32Array(n*3),d=new Float32Array(n*4),k=new THREE.Color();
  l.forEach((o,i)=>{p.set(o.p,i*3);k.set(o.c);const v=o.v??1;c.set([k.r*v,k.g*v,k.b*v],i*3);d.set([o.s,o.f??R()*6,o.w??0,o.z??0],i*4)});g.setAttribute('aP',new THREE.InstancedBufferAttribute(p,3));g.setAttribute('aC',new THREE.InstancedBufferAttribute(c,3));g.setAttribute('aD',new THREE.InstancedBufferAttribute(d,4));g.instanceCount=n;const m=new THREE.Mesh(g,licht);m.frustumCulled=false;m.renderOrder=6;return m}

 /* sneeuwvlokken als strepen langs hun eigen snelheid */
 const vlU={...U,val:{value:1},zij:{value:.3},vs:{value:8},dekt:{value:.9},kl2:{value:C('#fff')}};
 const vlokken=(()=>{const N=ZUINIG?1100:2300,g=new THREE.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);const a=new Float32Array(N*4);for(let i=0;i<a.length;i++)a[i]=R();g.setAttribute('aR',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:vlU,vertexShader:`attribute vec4 aR;uniform float uS,uT,val,zij,vs;uniform vec3 cp;varying vec2 q;varying float a;
vec3 plek(float t,float s){float v=val*(1.3+aR.w*1.4);vec3 b=vec3(44.,22.,56.);vec3 p=vec3(aR.x*b.x-zij*t*(1.6+aR.w*2.)+sin(t*1.1+aR.y*30.)*.5,aR.y*b.y-v*t,aR.z*b.z+s*.9);return mod(p,b)-vec3(22.,3.,50.);}
void main(){q=uv*2.-1.;vec3 p=plek(uT,uS);vec3 vel=vec3(-zij*(1.6+aR.w*2.),-val*(1.3+aR.w*1.4),vs*.9);vec3 o=p-vel*.028;o.z=min(o.z,cameraPosition.z-.6);vec4 A=viewMatrix*vec4(p,1.),D=viewMatrix*vec4(o,1.);float s=.035+aR.w*aR.w*.075;s*=1.+min(val,3.)*.15;
vec4 a1=projectionMatrix*A,b1=projectionMatrix*D;vec2 dir=a1.xy/a1.w-b1.xy/b1.w;float l=length(dir);dir=l>1e-5?dir/l:vec2(0.,1.);vec4 m=mix(D,A,uv.y);m.xy+=(vec2(dir.y,-dir.x)*position.x+dir*position.y)*s*2.;gl_Position=projectionMatrix*m;a=smoothstep(1.2,4.,-A.z)*(1.-smoothstep(30.,50.,-A.z));}`.replace('uniform vec3 cp;',''),fragmentShader:'uniform float dekt;uniform vec3 kl2;varying vec2 q;varying float a;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(kl2,(1.-r)*a*dekt);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=8;sc.add(m);return m})();

 /* deeltjes: sneeuwpoeder (zacht) en fonkels (licht) */
 function deeltjes(N,add){const g=new THREE.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
  const P=new Float32Array(N*4),K=new Float32Array(N*4),bp=new THREE.InstancedBufferAttribute(P,4).setUsage(THREE.DynamicDrawUsage),bk=new THREE.InstancedBufferAttribute(K,4).setUsage(THREE.DynamicDrawUsage);g.setAttribute('aP',bp);g.setAttribute('aK',bk);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:U,vertexShader:GL+'attribute vec4 aP,aK;varying vec2 q;varying vec4 k;void main(){q=uv*2.-1.;k=aK;vec4 m=viewMatrix*vec4(buig(aP.xyz),1.);float af=-m.z;k.a*=smoothstep(1.6,4.6,af);m.xy+=position.xy*aP.w*clamp(af/7.,.25,1.);gl_Position=projectionMatrix*m;}',
   fragmentShader:add?'varying vec2 q;varying vec4 k;void main(){vec2 p=abs(q);float s=max(0.,1.-length(q))*exp(-min(p.x,p.y)*9.)+exp(-dot(q,q)*26.);gl_FragColor=vec4(k.rgb*s*k.a*1.15,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}':'varying vec2 q;varying vec4 k;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(k.rgb*(.86+.2*q.y),k.a*(1.-r)*(1.-r));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=add?7:5;sc.add(m);
  const D=Array.from({length:N},()=>({l:0,L:1,p:new V3(),v:new V3(),s:1,g:9,k:new THREE.Color(),a:1,gr:0}));let ix=0;
  return{nieuw(p,v,o){const d=D[ix=(ix+1)%N];d.p.copy(p);d.v.copy(v);d.l=d.L=o.l??.8;d.s=o.s??.2;d.g=o.g??9;d.a=o.a??1;d.gr=o.gr??0;d.k.set(o.k??0xffffff)},
   stap(dt,dz){let n=0;for(const d of D){if(d.l<=0)continue;d.l-=dt;d.v.y-=d.g*dt;d.v.multiplyScalar(1-dt*1.4);d.p.addScaledVector(d.v,dt);d.p.z+=dz;if(d.p.y<.03&&d.g>2){d.p.y=.03;d.v.y*=-.2}const f=Math.max(0,d.l/d.L);P.set([d.p.x,d.p.y,d.p.z,d.s*(add?Math.min(1,f*2.5):1+(1-f)*d.gr)],n*4);K.set([d.k.r,d.k.g,d.k.b,d.a*(add?1:Math.min(1,f*1.6))],n*4);n++}g.instanceCount=n;bp.needsUpdate=bk.needsUpdate=true}}}
 const poeder=deeltjes(ZUINIG?160:360,false),fonk=deeltjes(ZUINIG?200:420,true),vA=new V3(),vB=new V3();
 const knal=(x,y,z,c,n=14,sp=3,s=.3)=>{n=Math.ceil(n*.7);for(let i=0;i<n;i++)fonk.nieuw(vA.set(x,y,z),vB.set((R()-.5)*sp*2,R()*sp*1.3+1,(R()-.5)*sp*2),{l:.32+R()*.34,s:s*(.28+R()*.5),k:c,g:7})};
 const wolk=(x,y,z,n=12,sp=2,s=.7)=>{for(let i=0;i<n;i++)poeder.nieuw(vA.set(x+(R()-.5)*.6,y+R()*.3,z+(R()-.5)*.4),vB.set((R()-.5)*sp*2,R()*sp,(R()-.5)*sp),{l:.35+R()*.4,s:s*(.35+R()*.5),k:T.sneeuw,g:2.5,a:.42,gr:1})};

 /* ---------- decor per wereld ---------- */
 const geo={},ge=(k,f)=>geo[k]??=f();
 const mHuis=B(new THREE.MeshStandardMaterial({map:huisTex(0),emissiveMap:huisTex(1),emissive:0xffb14a,emissiveIntensity:2.1,roughness:.85}),{rond:1});
 const mKleur=mat({roughness:.8},{rond:1}),mBoom=mat({roughness:.88},{rond:1,wind:1}),mGlans=mat({roughness:.32,metalness:.15},{rond:1}),mKristal=mat({roughness:.08,metalness:.1,emissive:0x2a7fb0,emissiveIntensity:.35},{rond:1});
 const mLamp=B(new THREE.MeshBasicMaterial({color:0xffffff}),{rond:1}),mDraad=B(new THREE.MeshBasicMaterial({color:0x1d1838}),{rond:1});
 const mWolk=B(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffb6c8,emissiveIntensity:.22}),{rond:1});
 let decor=null;const d0=new THREE.Object3D(),kC=new THREE.Color(),kD=new THREE.Color();
 function reeks(g,m,l,{schaduw=true,wind=0,ontvang=true}={}){const q=new THREE.InstancedMesh(g,m,l.length);l.forEach((o,i)=>{const s=o.s??1;d0.position.set(o.x,o.y??landJs(gU.uBe.value,o.x,o.d)-.05,-o.d);d0.rotation.set(0,o.r??0,o.rz??0);d0.scale.set(s*(o.sx??1),s*(o.sy??1),s);d0.updateMatrix();q.setMatrixAt(i,d0.matrix);if(o.k)q.setColorAt(i,kC.set(o.k))});q.frustumCulled=false;q.castShadow=schaduw;q.receiveShadow=ontvang;if(schaduw)q.customDepthMaterial=schaduwMat(1,wind);decor.add(q);return q}
 function bouwDecor(){
  if(decor){sc.remove(decor);decor.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh)o.geometry.dispose()})}
  decor=new THREE.Group();sc.add(decor);const b=gU.uBe.value,L2=[],hoogte=(x,d)=>landJs(b,x,d);const KL=['#ff5a5a','#ffc83c','#4fb8ff','#5fe0a0','#ff7fd0'];
  // bomen, dichter bij de baan kleiner, met ruimte voor de lantaarns
  const A=[],A2=[],vrij=[];
  for(let i=0;i<T.bomen;i++){const kant=i%2?1:-1,ver=i<T.bomen*.45?0:1;let x,d,k=0;do{x=kant*(ver?11+Math.pow(R(),.8)*34:6.3+R()*5.5);d=R()*SPAN}while(k++<9&&vrij.some(o=>Math.abs(o[0]-x)<(ver?2.3:1.9)&&Math.abs(o[1]-d)<(ver?2.6:2.2)));vrij.push([x,d]);
   const s=(ver?.95+R()*.75:.6+R()*.45)*(T.hoog||1),li=R()<T.lichtboom&&(!ver||Math.abs(x)<26);(i%3?A:A2).push({x,d,s,r:R()*6,sy:.9+R()*.35,k:kC.set('#ffffff').lerp(C(T.boom[1]),.6).offsetHSL((R()-.5)*.02,0,(R()-.5)*.08).getHex()});
   if(li){const o=(i%3?A:A2).at(-1),n=ZUINIG?14:26,h=5.2*s*o.sy,y0=hoogte(x,d),een=T===WERELD.bos||T===WERELD.ijs?T.lamp:0;for(let q=0;q<n;q++){const t=q/n,rr=(1.7*Math.pow(1-t,.82)+.1)*s*1.03,a=q*2.4;L2.push({p:[x+Math.cos(a)*rr,y0+(.75+(4.45)*t)*s*o.sy,-d+Math.sin(a)*rr],c:een||KL[q%5],s:.3*Math.sqrt(s),w:1+R()*2.5,v:1.1})}L2.push({p:[x,y0+h+.3*s,-d],c:'#ffe9a0',s:1.5*s,v:1.1})}}
  const kleurBoom=o=>{const g=o.clone(),c=g.attributes.color,g1=C(T.boom[0]),g2=C(T.boom[0]).multiplyScalar(.42),w=C(T.boom[1]);for(let i=0;i<c.count;i++){const r=c.getX(i);const k=r>.8?w:r>.68?kD.copy(w).lerp(C(T.schaduw),.17):r>.5?kC.copy(w).lerp(C(T.schaduw),.38):r>.2?0:r>.06?g1:g2;if(k)c.setXYZ(i,k.r,k.g,k.b)}return g};
  reeks(kleurBoom(ge('spar1',()=>sparGeo(7,5.2,1.7,13,1))),mBoom,A,{wind:1});reeks(kleurBoom(ge('spar2',()=>sparGeo(6,4.7,1.9,11,5))),mBoom,A2,{wind:1});
  // lantaarns elke 12,5 meter
  const pal=[],lam=[],[lx,ly,lz,lr,lh]=LAMPJE[T.paal];const px=4.35+(T.paal=='lantaarn'||T.paal=='zuurstok'?.55:.2),lk=C(T.lamp);
  for(let i=0;i<16;i++)for(const k of [-1,1]){const d=i*12.5,x=k*px,y=hoogte(x,d)-.06;pal.push({x,d,y,sx:-k});lam.push({x:x-k*lx,y:y+ly,d,k:T.lamp});L2.push({p:[x-k*lx,y+ly,-d],c:T.lamp,s:2.1,v:.75},{p:[x-k*lx,y+ly,-d],c:T.lamp,s:.75,v:1.1})}
  gU.uSl.value.set(px-lx,.16,T.ijs?.55:T===WERELD.bos?.6:T===WERELD.wolk?.45:.95,0);
  {const g=ge('paal'+T.paal,()=>paalGeo(T.paal)),li=pal.filter(o=>o.sx>0),re=pal.filter(o=>o.sx<0).map(o=>({...o,sx:1,r:Math.PI}));reeks(g,T.paal=='kristal'?mKristal:T.paal=='lantaarn'?mKleur:mGlans,[...li,...re])}
  mLamp.color.copy(lk).multiplyScalar(1.7);reeks(T.paal=='ster'?ge('ster',()=>sterGeo(.34,.12)):ge('lamp'+T.paal,()=>new THREE.CapsuleGeometry(lr,Math.max(.02,lh-lr),4,10)),mLamp,lam.map(o=>({...o,k:0})),{schaduw:false,ontvang:false});
  // lampjesslinger tussen de palen
  if(T.slinger){const h=pal[0].y+2.55,g=ge('draad',()=>buis(Array.from({length:9},(_,i)=>{const t=i/8;return[0,-Math.sin(t*Math.PI)*.85,-t*12.5]}),.013,16,4)),l=[];for(let i=0;i<16;i++)for(const k of [-1,1]){l.push({x:k*px,y:h,d:i*12.5});for(let q=1;q<11;q++){const t=q/11;L2.push({p:[k*px,h-Math.sin(t*Math.PI)*.85-.07,-(i+t)*12.5],c:KL[(q+i)%5],s:.42,w:1.4+R(),v:1.15})}}reeks(g,mDraad,l,{schaduw:false,ontvang:false})}
  // poorten
  {const l=[37.5,137.5].map(d=>({x:0,y:0,d}));reeks(ge('poort'+T.poort,()=>poortGeo(T.poort)),T.poort=='ijs'?mKristal:T.poort=='krans'||T.poort=='hout'?mKleur:mGlans,l);
   for(const o of l){if(T.poort=='hout')for(let i=-3;i<=3;i++)L2.push({p:[i*1.05,3.55-Math.abs(i%2)*.25,-o.d],c:T.lamp,s:1.25,w:1.2,v:.95});else BOOG.forEach(([x,y],i)=>{if(y>.4){const n=T.poort=='zuurstok'?0:3;for(let q=0;q<n;q++){const b2=BOOG[Math.min(BOOG.length-1,i+1)];L2.push({p:[lerp(x,b2[0],q/3)*.985,Math.max(.4,lerp(y,b2[1],q/3)-.05),-o.d+.2],c:T.poort=='ijs'?'#9ff5ff':T.poort=='ster'?'#ffe07a':KL[(i*3+q)%5],s:.5,w:1.5+R(),v:1.2})}}});if(T.poort=='zuurstok')for(let i=0;i<12;i++)L2.push({p:[-2.2+i*.4,4.05+Math.sin(i/11*Math.PI)*-.35,-o.d],c:KL[i%5],s:.6,w:2,v:1.2});L2.push({p:[0,4.62,-o.d+.3],c:'#ffe08a',s:2.2,v:.7})}}
  // huisjes met warme ramen
  if(T.huizen){const l=[];for(let i=0;i<T.huizen;i++){const k=i%2?1:-1,x=k*(12.5+R()*13),d=((i+.5)/T.huizen*SPAN+R()*4)%SPAN,s=1.15+R()*.45;l.push({x,d,s,r:-k*(Math.PI/2-.55)+(R()-.5)*.4,y:hoogte(x,d)-.25});L2.push({p:[x-k*2.2,hoogte(x,d)+1.6,-d+1.6],c:'#ffb04a',s:5,v:.3})}const [m,dk]=ge('huis',huisGeo);reeks(m,mHuis,l);reeks(dk,mKleur,l)}
  if(T.iglos){const l=[];for(let i=0;i<T.iglos;i++){const k=i%2?1:-1,x=k*(8.6+R()*5),d=(i+.35+R()*.3)/T.iglos*SPAN,s=1.05+R()*.35;l.push({x,d,s,r:-k*(.75+R()*.3),y:hoogte(x,d)-.15});L2.push({p:[x-k*1.9*s,hoogte(x,d)+.6,-d+1.7*s],c:'#ffa03c',s:4.2,v:.5})}reeks(ge('iglo',igloGeo),mKleur,l)}
  if(T.hek){const l=[];for(let i=0;i<T.hek;i++){const k=i%2?1:-1,d=Math.floor(i/2)/(T.hek/2)*SPAN+(k>0?9:0);for(let q=0;q<3;q++)l.push({x:k*5.35,d:d+q*4.15,y:hoogte(k*5.35,d+q*4.15+2)-.12})}reeks(ge('hek',hekGeo),mKleur,l)}
  if(T.kristallen){const l=[];for(let i=0;i<T.kristallen;i++){const k=i%2?1:-1,x=k*(5.6+R()*R()*30),d=R()*SPAN;l.push({x,d,s:.7+R()*1.7,r:R()*6});if(i%2)L2.push({p:[x,hoogte(x,d)+1.2,-d],c:'#7ff0ff',s:2.4,v:.32})}reeks(ge('paalkristal',()=>paalGeo('kristal')),mKristal,l)}
  if(T.wolken){const g=ge('wolk',()=>{const l=[];for(const [x,y,z,r] of [[0,0,0,1.5],[1.5,-.2,.2,1.1],[-1.5,-.25,-.1,1.15],[.6,.6,-.3,1],[-.6,.45,.4,.95],[2.5,-.5,0,.7],[-2.5,-.5,.1,.72]])l.push(glad(new THREE.IcosahedronGeometry(r,3)).translate(x,y,z));return plak(l)}),l=[];for(let i=0;i<T.wolken;i++){const k=i%2?1:-1,x=k*(10+Math.pow(R(),.7)*55),d=R()*SPAN;l.push({x,d,y:-1.9-R()*2-Math.abs(x)*.05+(R()<.1?6+R()*4:0),s:1.2+R()*2.2,sy:.55,r:R()*6,k:kC.set(['#ffffff','#ffe3ea','#ffd2c8','#e9d6ff'][i%4]).getHex()})}reeks(g,mWolk,l,{schaduw:false})}
  if(T.vuurvlieg)for(let i=0;i<T.vuurvlieg;i++)L2.push({p:[(R()<.5?-1:1)*(3.6+R()*12),.8+R()*3.5,-R()*SPAN],c:R()<.7?'#ffe27a':'#a5ffcf',s:.38,w:.8+R(),z:1,v:1.3});
  // sneeuwhopen en keien langs de rand
  {const l=[];for(let i=0;i<70;i++){const k=i%2?1:-1,x=k*(5.1+R()*R()*22),d=R()*SPAN;l.push({x,d,s:.35+R()*.8,sy:.45+R()*.3,r:R()*6,y:hoogte(x,d)-.08})}const g=ge('hoop',()=>{const q=new THREE.IcosahedronGeometry(1,3),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=1+.13*Math.sin(p.getX(i)*4+p.getZ(i)*3)+.1*Math.sin(p.getY(i)*5+p.getX(i)*2);p.setXYZ(i,p.getX(i)*a,p.getY(i)*a,p.getZ(i)*a)}return verf(glad(q),'#ffffff')});l.forEach(o=>o.k=kC.set(T.sneeuw).lerp(C(T.schaduw),R()*.25).getHex());if(!T.ijs&&!T.wolken)reeks(g,mKleur,l)}
  decor.add(lichtjes(L2));
 }
 function wereld(n){if(n===naam)return;naam=n;T=WERELD[n];
  sc.fog.color.set(T.mist);sc.background.set(T.mist);sc.fog.near=T.near;mist();skyU.mist.value.set(T.mist);skyU.hz.value=T.hz;skyU.ster.value=T.sterren||T.ijs?1:0;licht.uniforms.mv.value.set(T.near,T.far*1.15);
  const t=luchtTex(T.img);skyU.t.value=t;const wacht=()=>{if(naam!==n||!S.r)return;if(t.image?.width){omgeving();klaar=true}else setTimeout(wacht,60)};wacht();
  gU.uBe.value.set(...T.berm,0);gU.uSn.value.set(T.sneeuw);gU.uBn.value.set(T.baan);gU.uSc.value.set(T.schaduw);gU.uLc.value.set(T.lamp);gU.uIce.value=T.ijs?1:0;U.uW.value=T.wind?1:0;
  sun.color.set(T.zon[0]);sun.intensity=T.zon[1];hemi.color.set(T.hemi[0]);hemi.groundColor.set(T.hemi[1]);hemi.intensity=T.hemi[2];fill.color.set(T.lamp);
  const [a,k,a2,k2,h,q,h2,q2]=T.bocht;U.uX.value.set(a,k*KS*.5,a2*.35,k2*KS*.5);U.uY.value.set(h,q*KS,h2*.35,q2*KS);
  vlU.val.value=T.vlok[0];vlU.zij.value=T.vlok[1];vlokken.geometry.instanceCount=Math.round(T.vlok[2]*(ZUINIG?.48:1));vlU.kl2.value.set(T.sneeuw).lerp(C('#fff'),.6);
  mWolk.emissive.set(T.mist);bouwDecor()}
 const mist=()=>{sc.fog.far=T.far+((up.lampjes||0)>=2?18:0)};

 /* ---------- de arrenslee ---------- */
 let up=Object.assign({},L.up||{});
 const slee=new THREE.Group();sc.add(slee);const hout=tex('hout.webp',true,true);hout.repeat.set(1.2,1.2);
 const KLR={rood:'#c81a30',blauw:'#1f63d6',paars:'#7a2fd0',goud:'#dd9a12'};
 const gezicht=new THREE.PointLight('#ffe2c4',0,9,1.4);gezicht.position.set(.9,2.1,3.1);sc.add(gezicht);
 const schild=new THREE.Mesh(new THREE.SphereGeometry(1,32,22),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying float f;varying float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=pow(1.-abs(dot(n,normalize(-p.xyz))),2.4);h=position.y;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float f;varying float h;uniform float o;void main(){vec3 c=mix(vec3(.35,.75,1.),vec3(1.,.8,.45),smoothstep(-.6,.9,h));gl_FragColor=vec4(c*(f*1.25+.05),1.)*o;}'}));schild.visible=false;sc.add(schild);
 const lakM=new THREE.MeshPhysicalMaterial({color:KLR.rood,roughness:.32,clearcoat:1,clearcoatRoughness:.12}),goudM=new THREE.MeshStandardMaterial({color:0xffc04a,emissive:0x5a2c00,roughness:.22,metalness:.95}),houtM=new THREE.MeshPhysicalMaterial({map:hout,color:0xffc9a0,roughness:.5,clearcoat:.5,clearcoatRoughness:.3}),
  vachtM=new THREE.MeshStandardMaterial({color:0xfff6ee,roughness:1}),donkerM=new THREE.MeshStandardMaterial({color:0x2c2036,roughness:.5,metalness:.4}),groenM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),gloeiM=new THREE.MeshBasicMaterial({color:C('#ffc766').multiplyScalar(2)}),
  kussenM=new THREE.MeshStandardMaterial({color:0x5b2b9a,roughness:.9});
 const dl=(g,m,x=0,y=0,z=0,ouder=slee)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;ouder.add(o);return o};
 {// zijpanelen: zwanenhals voor, hoge krul achter. In de vorm is x = vooruit
  const rand=[[1.12,.98],[1.2,.8],[1.02,.62],[.62,.56],[.2,.6],[-.25,.7],[-.62,.92],[-.88,1.12],[-1.04,1.06]],s=new THREE.Shape();s.moveTo(...rand[0]);s.splineThru(rand.slice(1).map(p=>new THREE.Vector2(...p)));s.splineThru([[-1.0,.8],[-.92,.5],[-.7,.3],[-.2,.24],[.5,.24],[.86,.36],[1.0,.6],[1.12,.98]].map(p=>new THREE.Vector2(...p)));
  const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:14});g.translate(0,0,-.025);g.rotateY(Math.PI/2);
  for(const k of [-1,1]){dl(g,lakM,k*.55,0,0);dl(buis(rand.map(([x,y])=>[0,y+.02,-x]),.032,60,8),goudM,k*.55,0,0);
   // gouden krullen op het paneel
   const krul=(z,y,r,w)=>buis(Array.from({length:16},(_,i)=>{const a=i/15*Math.PI*2.5*w,q=r*(1-i/18);return[0,y+Math.sin(a)*q,z+Math.cos(a)*q]}),.014,40,6);
   for(const [z,y,r,w] of [[-.55,.42,.11,1],[-.2,.42,.09,-1],[.42,.56,.17,1],[.12,.44,.1,-1]])dl(krul(z,y,r,w),goudM,k*.605,0,0);dl(sterGeo(.07,.03).rotateY(Math.PI/2),goudM,k*.61,.82,.72)}
  dl(blok(1.08,.07,1.62),houtM,0,.3,.02);for(let i=0;i<6;i++)dl(blok(.012,.01,1.6),donkerM,-.45+i*.18,.338,.02);
  // voorschot met ronding
  const v=new THREE.PlaneGeometry(1.08,1,1,16),vc=new THREE.CatmullRomCurve3([[0,.3,-.62],[0,.36,-.86],[0,.55,-1.0],[0,.78,-1.09],[0,.93,-1.13]].map(p=>new V3(...p))),vp=v.attributes.position;for(let i=0;i<vp.count;i++){const q=vc.getPoint(vp.getY(i)+.5);vp.setXYZ(i,vp.getX(i),q.y,q.z)}v.computeVertexNormals();const vm=lakM.clone();vm.side=THREE.DoubleSide;dl(v,vm).name='voor';dl(buis([[-.54,.93,-1.13],[0,.98,-1.14],[.54,.93,-1.13]],.032,20,8),goudM);dl(sterGeo(.13,.05),goudM,0,.68,-1.09).rotation.x=.3;
  // rugleuning: gebogen bovenkant, gewatteerd van binnen, gouden rand
  const r=new THREE.Shape();r.moveTo(-.55,.28);r.lineTo(.55,.28);r.lineTo(.56,.74);r.bezierCurveTo(.5,.88,.3,.82,.18,.9);r.bezierCurveTo(.08,.96,-.08,.96,-.18,.9);r.bezierCurveTo(-.3,.82,-.5,.88,-.56,.74);const rg=new THREE.ExtrudeGeometry(r,{depth:.06,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:16});dl(rg,lakM,0,-.02,.78).rotation.x=.16;
  const rp=r.getPoints(16).slice(2).map(p=>[p.x,p.y,0]);const rt=dl(buis(rp,.03,70,8),goudM,0,-.02,.84);rt.rotation.x=.16;
  dl(blok(.98,.35,.62),kussenM,0,.5,.42);const k2=dl(blok(.96,.42,.12),kussenM,0,.6,.72);k2.rotation.x=.16;
  // vacht over de leuning
  const l=[];for(let i=0;i<46;i++){const x=-.5+i/45;l.push(new THREE.IcosahedronGeometry(.075+R()*.035,1).translate(x+(R()-.5)*.03,.8+Math.cos(x*Math.PI*1.6)*.07+(R()-.5)*.05,.85+(R()-.5)*.1))}for(let i=0;i<30;i++)l.push(new THREE.IcosahedronGeometry(.06+R()*.03,1).translate(-.42+R()*.84,.62+R()*.16,.72+R()*.04));dl(plak(l),vachtM);
  // krans met strik achterop
  const kr=[],gr=['#2f8a5b','#1f6a48','#3fa06a','#dff2ff'];for(let i=0;i<190;i++){const a=i*2.399;kr.push(zet(verf(new THREE.ConeGeometry(.026,.13,4),gr[i%11==0?3:i%3]),Math.cos(a)*.18+(R()-.5)*.07,Math.sin(a)*.18+(R()-.5)*.07,(R()-.5)*.07,R()*3,R()*3,R()*3))}
  for(const q of [-1,1])kr.push(zet(verf(bol(.07,10,8),'#e8243c'),q*.075,-.17,.05,0,0,q*.4,1.25,.75,.5),zet(verf(blok(.05,.18,.02),'#c81a30'),q*.05,-.28,.06,0,0,q*.25));kr.push(verf(bol(.04,8,6).translate(0,-.17,.08),'#ffc23c'));for(let i=0;i<6;i++){const a=.6+i*1.05;kr.push(verf(bol(.028,8,6).translate(Math.cos(a)*.19,Math.sin(a)*.19,.07),['#ffc23c','#e8243c'][i%2]))}const krans=dl(plak(kr),groenM,0,.6,.985);krans.rotation.x=.16;
  // glij-ijzers met grote krul
  const loop=[[0,.2,1.05],[0,.05,.8],[0,.035,.3],[0,.035,-.5],[0,.08,-1.0],[0,.34,-1.4],[0,.66,-1.42],[0,.78,-1.2],[0,.68,-1.04],[0,.58,-1.14]];
  for(const k of [-1,1]){dl(buis(loop,.036,80,8),goudM,k*.44,0,0);for(const z of [-.62,0,.62])dl(new THREE.LatheGeometry([[.05,0],[.028,.05],[.045,.1],[.025,.15],[.05,.24]].map(p=>new THREE.Vector2(...p)),10),houtM,k*.44,.05,z)}
  // lantaarn aan een krul
  dl(buis([[.5,1.0,.86],[.66,1.22,.88],[.84,1.24,.9],[.86,1.1,.9]],.02,20,6),goudM);
 }
 const lantG=new THREE.Group();lantG.position.set(.86,1.1,.9);slee.add(lantG);
 dl(cyl(.012,.012,.08,5),goudM,0,-.03,0,lantG);dl(new THREE.ConeGeometry(.12,.1,6),goudM,0,-.1,0,lantG);dl(cyl(.1,.1,.03,6),goudM,0,-.38,0,lantG);{const g=dl(new THREE.CapsuleGeometry(.055,.1,4,10),gloeiM,0,-.26,0,lantG);g.castShadow=false;for(let i=0;i<6;i++)dl(cyl(.007,.007,.25,4),goudM,Math.cos(i/6*TAU)*.088,-.25,Math.sin(i/6*TAU)*.088,lantG)}
 const haloT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
 const halo=(k,s,o=.6)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:k,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);return p};
 const lh1=halo('#ffb14a',1.3,.55);lh1.position.y=-.25;lantG.add(lh1);const lampL=new THREE.PointLight(0xffa94d,5,9,1.6);lampL.position.set(.9,1.0,1.1);slee.add(lampL);
 // rij gouden belletjes onder de leuning
 const belG=new THREE.LatheGeometry([[0,.02],[.03,.015],[.045,-.03],[.06,-.075],[.075,-.085],[0,-.085]].map(p=>new THREE.Vector2(...p)),12),belletjes=[];for(let i=0;i<5;i++)for(const k of [-1,1])belletjes.push(dl(belG,goudM,k*.63,[.6,.56,.58,.65,.78][i]-.02,-.5+i*.27))
 const SEAT=.76;
 /* upgrades op de slee */
 const upg=new THREE.Group();slee.add(upg);const BULB=['#ff4d4d','#ffd23c','#4fd1ff','#7dff8a','#ff7ae0'];
 let bulbs=[],flame=null,disco=null,deer=[],buddy=null,belU=null,kegels=[];
 const um=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.35,clearcoat:.6,...o}),ub=(g,m,x,y,z,o=upg)=>dl(g,m,x,y,z,o);
 const muts=()=>{const h=new THREE.Group(),rd=new THREE.MeshStandardMaterial({color:0xd81f36,roughness:.75}),wh=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:.06});
  const pl=[];for(let i=0;i<30;i++){const a=i/30*TAU;pl.push(new THREE.IcosahedronGeometry(.36+R()*.07,1).translate(Math.cos(a),(R()-.5)*.1,Math.sin(a)))}const rm=new THREE.Mesh(plak(pl),wh);h.add(rm);
  // slappe punt die opzij valt
  const pt=[[0,0,0],[0,.55,0],[.05,1.05,-.1],[.28,1.5,-.4],[.7,1.62,-.78],[1.05,1.3,-.98]],cv=new THREE.CatmullRomCurve3(pt.map(p=>new V3(...p))),n=28,rs=18,fr=cv.computeFrenetFrames(n),P=[],I=[];for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t),r=.99*Math.pow(1-t,.72)+.1+Math.sin(t*19)*.025*(1-t);for(let j=0;j<=rs;j++){const a=j/rs*TAU,q=fr.normals[i].clone().multiplyScalar(Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r).add(p);P.push(q.x,q.y,q.z)}}for(let i=0;i<n;i++)for(let j=0;j<rs;j++){const a=i*(rs+1)+j;I.push(a,a+1,a+rs+1,a+1,a+rs+2,a+rs+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();rd.side=THREE.DoubleSide;h.add(new THREE.Mesh(g,rd));
  const pm2=[];for(let i=0;i<14;i++)pm2.push(new THREE.IcosahedronGeometry(.2,1).translate(1.08+(R()-.5)*.26,1.16+(R()-.5)*.26,-1+(R()-.5)*.26));h.add(new THREE.Mesh(plak(pm2),wh));h.traverse(o=>{if(o.isMesh)o.castShadow=true});return h};
 const dierM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62});
 function applyUp(){
  upg.traverse(o=>{if(o.isMesh)o.geometry.dispose()});upg.clear();bulbs=[];flame=disco=buddy=belU=null;deer=[];kegels=[];
  lakM.color.set(KLR[up.kleur]||KLR.rood);slee.getObjectByName('voor').material.color.copy(lakM.color);lakM.metalness=up.kleur=='goud'?.75:.05;slee.getObjectByName('voor').material.metalness=lakM.metalness;mist();
  const L1=up.lampjes||0;
  if(L1){const g=bol(.036,8,6),pts=[];for(let i=0;i<9;i++){const t=i/8,x=lerp(1.05,-.95,t),y=[1.0,.68,.6,.62,.67,.76,.9,1.08,1.15][i];for(const k of [-1,1])pts.push([k*.6,y+.03,-x])}for(let i=0;i<7;i++)pts.push([-.45+i*.15,.99+Math.cos((-.45+i*.15)*4.4)*.09,.98]);
   pts.forEach((p,i)=>{const m=new THREE.MeshBasicMaterial({color:BULB[i%5]}),o=new THREE.Mesh(g,m),h=halo(BULB[i%5],.34,.7);o.position.set(...p);o.add(h);upg.add(o);bulbs.push({m,h:h.material,c:C(BULB[i%5]),i})})}
  if(L1>=2){const hm=new THREE.MeshBasicMaterial({color:C('#fff0b8').multiplyScalar(2.2)});for(const s of [-.3,.3]){const c=ub(cyl(.1,.12,.14,16),goudM,s,.62,-1.06);c.rotation.x=Math.PI/2;const q=ub(cyl(.085,.085,.02,16),hm,s,.62,-1.14);q.rotation.x=Math.PI/2;const kg=new THREE.Mesh(new THREE.ConeGeometry(1.5,9,22,1,true).translate(0,-4.5,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));kg.position.set(s,.62,-1.1);kg.rotation.set(-.05,-s*.2,0);upg.add(kg);kegels.push(kg)}}
  if(L1>=3){ub(cyl(.018,.018,.62,6),goudM,-.5,1.28,.9);disco=ub(new THREE.IcosahedronGeometry(.16,2),new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.08,flatShading:true}),-.5,1.66,.9);disco.add(halo('#ffffff',.9,.35))}
  if(up.spoiler){const w=up.spoiler>1?1.5:1.25;for(const s of [-.4,.4])ub(blok(.05,.3,.07),goudM,s,1.02,1.06);const l=[];for(let i=0;i<14;i++)l.push(zet(verf(new THREE.CylinderGeometry(.075,.075,w/14+.012,14),i%2?'#fff6f2':'#e8243c'),-w/2+(i+.5)*w/14,0,0,0,0,Math.PI/2,1,1,1));const v=ub(plak(l),new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.2,clearcoat:1}),0,1.18,1.12);v.scale.set(1,.6,2.2);v.rotation.x=.2;for(const s of [-1,1]){const e=ub(up.spoiler>1?sterGeo(.17,.05).rotateY(Math.PI/2):bol(.1,14,10),up.spoiler>1?goudM:um(0xe8243c),s*w/2,1.19,1.12)}}
  if(up.raket){const goud=up.raket>1,rm=um(goud?0xffc23c:0xffffff,{metalness:goud?.8:.1,roughness:.2}),rg=new THREE.Group();rg.position.set(-.86,.62,.55);upg.add(rg);const bd=ub(new THREE.LatheGeometry([[.0,-.62],[.05,-.52],[.11,-.36],[.14,-.12],[.14,.2],[.1,.36],[.07,.4],[0,.4]].map(p=>new THREE.Vector2(...p)),20),rm,0,0,0,rg);bd.rotation.x=Math.PI/2;bd.scale.y=-1;bd.material.side=THREE.DoubleSide;
   const nk=ub(new THREE.ConeGeometry(.095,.2,18),um(0xe8243c),0,0,-.6,rg);nk.rotation.x=-Math.PI/2;ub(new THREE.TorusGeometry(.143,.016,8,24),um(0xe8243c),0,0,-.12,rg);ub(new THREE.TorusGeometry(.143,.016,8,24),um(0xe8243c),0,0,.16,rg);ub(sterGeo(.07,.02),goudM,0,.15,0,rg).rotation.x=-Math.PI/2;for(let k=0;k<3;k++){const f=ub(blok(.025,.2,.24),um(0xe8243c),Math.sin(k*TAU/3)*.2,Math.cos(k*TAU/3)*.2,.3,rg);f.rotation.z=-k*TAU/3}ub(blok(.3,.05,.06),goudM,.17,-.02,0,rg);
   flame=new THREE.Group();flame.position.set(0,0,.42);rg.add(flame);for(const [r,l,c,o] of [[.12,.9,'#ff6a1f',.75],[.075,.6,'#ffd65a',.9],[.04,.35,'#ffffff',1]]){const f=new THREE.Mesh(new THREE.ConeGeometry(r,l,14,1,true).rotateX(Math.PI/2).translate(0,0,l/2),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(1.6),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));flame.add(f)}flame.add(halo('#ff9a3c',1.8,.7));flame.visible=false}
  if(up.magneet){const r=up.magneet>1?.27:.2,g=new THREE.Group();g.position.set(0,.98,-1.12);g.rotation.x=-.25;upg.add(g);ub(new THREE.TorusGeometry(r,.065,12,26,Math.PI),um(0xe8243c),0,0,0,g).rotation.set(Math.PI/2,0,Math.PI);g.children[0].rotation.set(-Math.PI/2,0,0);for(const s of [-1,1]){const p=ub(cyl(.067,.067,.12,14),new THREE.MeshStandardMaterial({color:0xe6eaf5,metalness:.9,roughness:.15}),s*r,0,.05,g);p.rotation.x=Math.PI/2;g.children[0].rotation.x=Math.PI/2;p.position.z=-.05}ub(cyl(.02,.02,.4,6),goudM,0,-.2,.14,g)}
  if(up.bel){belU=new THREE.Group();belU.position.set(0,1.36,.86);upg.add(belU);ub(buis([[-.16,-.35,.05],[-.12,.05,.05],[0,.12,.05],[.12,.05,.05],[.16,-.35,.05]],.016,20,6),goudM,0,0,0,belU);const b=ub(new THREE.LatheGeometry([[0,.02],[.04,.015],[.075,-.05],[.095,-.14],[.13,-.2],[.12,-.21],[0,-.2]].map(p=>new THREE.Vector2(...p)),22),goudM,0,.08,.05,belU);b.name='b'}
  if(up.rendier)for(const s of [-.42,.42]){const g=new THREE.Group();g.position.set(s,0,-2.45);g.scale.setScalar(1.12);upg.add(g);ub(hertGeo(),dierM,0,0,0,g);const ns=ub(bol(.045,10,8),s<0?new THREE.MeshBasicMaterial({color:C('#ff3030').multiplyScalar(1.8)}):donkerM,0,1.1,-.74,g);if(s<0)ns.add(halo('#ff3a3a',.55,.7));
   const legs=[];for(const [lx,lz] of [[-.1,-.22],[.1,-.22],[-.1,.26],[.1,.26]]){const lg=new THREE.Group();lg.position.set(lx,.56,lz);g.add(lg);ub(plak([verf(cyl(.05,.028,.5,8).translate(0,-.25,0),'#8f5732'),verf(cyl(.036,.04,.08,8).translate(0,-.5,0),'#2c1a16')]),dierM,0,0,0,lg);legs.push(lg)}ub(buis([[s>0?-.14:.14,.72,-.2],[s>0?-.2:.2,.66,.5],[s>0?-.12:.12,.55,1.25]],.014,14,5),um(0xb01f36),0,0,0,g);deer.push({g,legs,ph:s>0?Math.PI:0})}
  if(up.vriend){buddy=new THREE.Group();buddy.position.set(.33,.5,.52);buddy.rotation.y=Math.PI;buddy.scale.setScalar(.62);upg.add(buddy);ub(dierGeo('pinguïn'),dierM,0,0,0,buddy);const h=muts();h.scale.setScalar(.2);h.position.set(0,1.1,-.02);buddy.add(h)}
 }
 const lat0=()=>1+.2*(up.spoiler||0),NEED=()=>up.raket>1?6:10,BOOST=()=>up.raket>1?4.5:3;

 /* Moni in de slee, met kerstmuts */
 const MS=.72;let hipY=.9,hat=null,hasM=false;const HAT={y:-.1,s:.8,back:.2},vT=new V3(),vH=new V3();
 function hatOnMoni(model){
  if(hasM&&hat)return;const B2=bot.B;for(const [b,r] of bot.rest){b.quaternion.copy(r[0]);b.position.copy(r[1])}
  model.position.set(0,0,0);model.rotation.set(0,Math.PI,0);model.scale.setScalar(MS);model.updateMatrixWorld(true);
  if(B2.thL){B2.thL.getWorldPosition(vT);model.worldToLocal(vT);hipY=vT.y}
  try{let hb=null;model.traverse(o=>{if(!hb&&o.isBone&&/^(DEF-)?head$/i.test(o.name))hb=o});const bone=n=>model.getObjectByName(n)||model.getObjectByName(n.replace(/[\[\]\.:\/]/g,''));hb=hb||bone('DEF-spine.006')||bone('DEF-spine.005')||B2.sp;if(!hb)return;
   model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});const ms=[];model.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry?.attributes?.position)ms.push(o)});hb.getWorldPosition(vH);
   const rc=new THREE.Raycaster(),cast=(o,d)=>{rc.set(o,d);rc.far=20;return rc.intersectObjects(ms,false)[0]||null},th=cast(new V3(vH.x,vH.y+8,vH.z),new V3(0,-1,0));if(!th)return;const top=th.point.clone();let hold=hb;
   if(th.object.isSkinnedMesh&&th.face){const g=th.object.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,acc={};for(const vi of [th.face.a,th.face.b,th.face.c])for(let c=0;c<4;c++){const b=si.getComponent(vi,c),w=sw.getComponent(vi,c);if(w>0)acc[b]=(acc[b]||0)+w}const be=Object.entries(acc).sort((p,q)=>q[1]-p[1])[0];if(be&&th.object.skeleton.bones[+be[0]])hold=th.object.skeleton.bones[+be[0]]}
   if(!/spine|head/i.test(hold.name))hold=bone('DEF-spine.006')||hb;const Hh=Math.max(.08,top.y-vH.y),y=top.y-Hh*.32,lp=cast(new V3(top.x-8,y,top.z),new V3(1,0,0))?.point,rp=cast(new V3(top.x+8,y,top.z),new V3(-1,0,0))?.point;let rad=lp&&rp?(rp.x-lp.x)/2:Hh*.45;rad=Math.min(rad,Hh*.65);const cx=lp&&rp?(lp.x+rp.x)/2:top.x;
   hat=muts();model.add(hat);vT.set(cx,top.y-rad*.2+HAT.y*rad,top.z);model.worldToLocal(vT);vT.z-=HAT.back*rad/MS;hat.position.copy(vT);hat.scale.setScalar(rad*.95*HAT.s/MS);hat.rotation.set(-.28,0,.1);hold.attach(hat)}catch(e){console.warn('muts',e)}
  hasM=true;feel('blij',0)}
 S.moni(new V3(0,0,0),Math.PI,MS);
 let zit={lean:0,cheer:0,wob:0,zwaai:0,zicht:true};
 const OP=new V3(0,1,0);
 function houding(dt,t,m){const w=vT.set(0,SEAT-hipY*MS+.02,.2);slee.updateMatrixWorld();slee.localToWorld(w);m.position.copy(w);const om=zit.om||0;m.rotation.set(slee.rotation.x,slee.rotation.y+Math.PI+om*2.5,-slee.rotation.z,'YXZ');m.visible=zit.zicht;m.position.y+=om*.16;bot.sitPose(zit.lean,zit.cheer,zit.wob);if(om>.001)bot.rot(bot.B.sp,OP,om*.35);if(zit.zwaai>0){const B2=bot.B;bot.rot(B2.arR,bot.FWD,1.5*zit.zwaai*(B2.arR?.side||-1));bot.rot(B2.faR,bot.LAT,-(.7+.4*Math.sin(t*9))*zit.zwaai)}}

 /* ---------- voorwerpen op de baan ---------- */
 const balTex=k=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),kl2=[['#e01f3a','#ffd98a'],['#f0a818','#fff6e0'],['#2f8fe6','#ffffff'],['#9a3fe0','#ffd2f4'],['#1fae86','#fff0b8'],['#ff5f9a','#ffffff']][k];x.fillStyle=kl2[0];x.fillRect(0,0,512,256);x.fillStyle=x.strokeStyle=kl2[1];
  if(k%3==0){x.lineWidth=13;for(const y of [74,182]){x.beginPath();x.moveTo(0,y);x.lineTo(512,y);x.stroke()}x.lineWidth=8;x.beginPath();for(let i=0;i<=64;i++)x.lineTo(i*8,128+(i%4<2?-18:18));x.stroke()}
  else if(k%3==1){for(let i=0;i<8;i++){x.save();x.translate(32+i*64,i%2?92:164);x.lineWidth=5;for(let q=0;q<6;q++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,25);x.moveTo(0,14);x.lineTo(7,21);x.moveTo(0,14);x.lineTo(-7,21);x.stroke()}x.restore()}}
  else for(let i=0;i<40;i++){x.beginPath();x.arc((i*97)%512,30+(i*53)%200,5+i%4*3,0,7);x.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 const MCOL=['#ff6b4a','#ffc23c','#4fb0ec','#b35bd9','#3fc4a0','#ff8fb1'],BALK=['#e01f3a','#f0a818','#2f8fe6','#9a3fe0','#1fae86','#ff5f9a'];
 const oM=(o)=>B(new THREE.MeshPhysicalMaterial(o));
 const balM=BALK.map((c,i)=>{const t=balTex(i);return oM({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.13,roughness:.13,metalness:.45,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.6})}),goud2=B(new THREE.MeshStandardMaterial({color:0xffc04a,roughness:.2,metalness:.95,envMapIntensity:1.5}));
 const balG=new THREE.SphereGeometry(.52,30,20),kapG=plak([cyl(.12,.15,.13,14).translate(0,.57,0),new THREE.TorusGeometry(.075,.022,8,16).translate(0,.7,0)].map(g=>g.toNonIndexed()));
 const vk=B(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));
 const knikM=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#e9e9e9';x.fillRect(0,0,256,128);for(let i=0;i<9;i++){x.strokeStyle=i%3==0?'rgba(255,255,255,.95)':i%3==1?'rgba(120,120,120,.5)':'rgba(255,255,255,.6)';x.lineWidth=4+R()*8;x.beginPath();const y=R()*128;for(let a=0;a<=256;a+=8)x.lineTo(a,y+Math.sin(a/256*TAU*2+i)*24+a*.12);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return B(new THREE.MeshPhysicalMaterial({map:t,roughness:.06,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.3}),{extra:function knikker(s){s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.42;')}})})();
 const NK=90,knikI=new THREE.InstancedMesh(new THREE.SphereGeometry(.27,20,14),knikM,NK);knikI.frustumCulled=false;knikI.castShadow=true;for(let i=0;i<NK;i++)knikI.setColorAt(i,kC.set('#fff'));knikI.count=0;sc.add(knikI);
 const haloI=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.25,1.25),B(new THREE.MeshBasicMaterial({map:haloT,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})),NK);haloI.frustumCulled=false;for(let i=0;i<NK;i++)haloI.setColorAt(i,kC.set('#fff'));haloI.count=0;haloI.renderOrder=6;sc.add(haloI);
 const pakG=(()=>{const g=blok(.78,.62,.78).translate(0,.31,0);return g})(),lintG=(()=>{const l=[blok(.81,.645,.15).translate(0,.312,0),blok(.15,.645,.81).translate(0,.312,0)];for(const [a,r] of [[.5,.2],[-.5,.2],[Math.PI+.5,.2],[Math.PI-.5,.2]])l.push(new THREE.TorusGeometry(.13,.045,8,18).scale(1.35,.8,1).translate(.17,.07,0).rotateZ(.35).rotateY(a).translate(0,.64,0));l.push(bol(.08,10,8).translate(0,.7,0));return plak(l.map(g=>g.toNonIndexed()))})();
 const pakTex=(k,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=k;x.fillRect(0,0,128,128);x.fillStyle=b;for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.save();x.translate(16+i*32+(j%2)*8,16+j*32);x.rotate((i+j)*.5);x.beginPath();for(let q=0;q<10;q++)x.lineTo(Math.cos(q*TAU/10)*(q%2?3.5:8),Math.sin(q*TAU/10)*(q%2?3.5:8));x.fill();x.restore()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const pakM=[['#2f8fe6','#d8f0ff'],['#1fae86','#e0fff0'],['#9a3fe0','#ffe0ff'],['#ff6f9f','#fff0f6']].map(([a,b])=>oM({map:pakTex(a,b),roughness:.45,clearcoat:.4})),wit2=oM({color:0xfff7ec,roughness:.35,clearcoat:.6}),sneeuwM=B(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}));
 const bordje=(t,bg,fg,neon)=>{const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.font=`700 ${neon?74:80}px Fredoka, Nunito, sans-serif`;const w=Math.min(496,g.measureText(t).width+70),x0=(512-w)/2;g.fillStyle=bg;g.beginPath();g.roundRect(x0,8,w,112,38);g.fill();if(neon){g.strokeStyle=fg;g.lineWidth=9;g.setLineDash([18,12]);g.stroke();g.setLineDash([])}g.beginPath();g.moveTo(236,118);g.lineTo(256,150);g.lineTo(276,118);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,67,w-40);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.656),B(new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,fog:false})));m.renderOrder=9;return m};
 const NEPT=['GRATIS!!!','1000 KNIKKERS!','KLIK HIER!','JIJ WINT!!!'];const hoopG=ge('hoop1',()=>{const q=new THREE.IcosahedronGeometry(.62,3),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=1+.14*Math.sin(p.getX(i)*9+p.getZ(i)*6)+.08*Math.sin(p.getZ(i)*13);p.setXYZ(i,p.getX(i)*a,p.getY(i)*a*.6,p.getZ(i)*a)}return glad(q)});
 const popG=sneeuwpopGeo(),pingG=dierGeo('pinguïn'),haasG=dierGeo('haasje'),FR=['pinguïn','haasje'];
 const objs=[],flying=[],poofs=[],wachtT=[];const straks=(f,ms)=>wachtT.push(setTimeout(f,ms));
 const mesh=(g,m,o,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false;o.add(q);return q};
 const weg=o=>{sc.remove(o.g);o.g?.traverse?.(q=>{if(q.isMesh&&q.material.map&&q.geometry.type=='PlaneGeometry'){q.material.map.dispose();q.material.dispose();q.geometry.dispose()}})};
 function addBall(x,z,o={}){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const k=R()*BALK.length|0;mesh(balG,balM[k],inner);mesh(kapG,goud2,inner);inner.rotation.set(R()*.6,0,(R()-.5)*1.2);sc.add(g);objs.push({g,inner,kind:'ball',x,z,vx:o.vx||0,roll:o.roll||0,k:BALK[k],op:0})}
 const addMarble=(x,z)=>objs.push({kind:'marble',x,z,ph:R()*6,k:MCOL[R()*6|0],y:.62,op:0});
 function addGift(x,z,nep){const g=new THREE.Group(),m=nep?B(new THREE.MeshStandardMaterial({color:0xff2bd6,roughness:.25,metalness:.2,emissive:0xff2bd6,emissiveIntensity:.6})):pakM[R()*pakM.length|0];mesh(pakG,m,g);mesh(lintG,nep?goud2:wit2,g);let sg=null;if(nep){sg=bordje(NEPT[R()*NEPT.length|0],'#ffe600','#e0007a',1);sg.position.y=1.5;g.add(sg);const h=halo('#ff2bd6',2.6,.5);h.name='h'}sc.add(g);objs.push({g,kind:'gift',nep,x,z,m,sg,ph:R()*6,op:0})}
 function addFriend(x,z){const who=FR[R()*FR.length|0],g=new THREE.Group(),body=new THREE.Group();g.add(body);mesh(who=='haasje'?haasG:pingG,vk,body);const pile=mesh(hoopG,sneeuwM,g);pile.scale.set(1.05,.95,1.05);const help=bordje('Help!','#ffffff','#e0283c');help.position.y=1.95;g.add(help);g.rotation.y=x>0?-.4:.4;help.rotation.y=-g.rotation.y;sc.add(g);objs.push({g,body,pile,help,kind:'friend',who,x,z,ph:R()*6,hop:0,helped:false,op:0})}
 const kV=new V3();function klem(b,o){const g=b.geometry.parameters,hb=(b.geometry.type=='PlaneGeometry'?g.width:2)*.5*b.scale.x;kV.set(o.x,1.8,o.z);buigJs(kV);kV.applyMatrix4(cm.matrixWorldInverse);const d=-kV.z;if(d<1)return;const f=cm.projectionMatrix.elements[0],gr=d/f*.95-hb,w=Math.max(-gr,Math.min(gr,kV.x));b.position.x=gr>0?(w-kV.x):-kV.x}
 function addSnowman(side,z){const g=new THREE.Group();mesh(popG,vk,g);const ph=mesh(blok(.26,.44,.04),B(new THREE.MeshStandardMaterial({color:0x2a2440,roughness:.3})),g,-side*1.2,1.85,.24);ph.rotation.z=side*.15;const sch=new THREE.Mesh(new THREE.PlaneGeometry(.22,.38),B(new THREE.MeshBasicMaterial({color:C('#7fdcff').multiplyScalar(1.5)})));sch.position.z=.022;ph.add(sch);const bub=bordje('Psst! Hoi!','#ffffff','#23214a');bub.position.set(0,3.5,0);g.add(bub);g.rotation.y=side>0?-.55:.55;bub.rotation.y=-g.rotation.y;sc.add(g);objs.push({g,kind:'snow',x:side*4.15,z,bub,asked:false,op:0})}
 function addFinish(z){const g=new THREE.Group();const p=mesh(poortGeo('krans'),B(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})),g);p.scale.setScalar(1.04);
  const c=document.createElement('canvas');c.width=1024;c.height=170;const x=c.getContext('2d');for(let i=0;i<64;i++)for(let j=0;j<11;j++){x.fillStyle=(i+j)%2?'#2b2364':'#fff';x.fillRect(i*16,j*16,16,16)}x.fillStyle='#e0283c';x.beginPath();x.roundRect(250,12,524,146,42);x.fill();x.lineWidth=8;x.strokeStyle='#ffd98a';x.stroke();x.fillStyle='#fff';x.font='700 104px Fredoka, Nunito, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('FINISH',512,92);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const b=mesh(new THREE.PlaneGeometry(6.9,1.15),B(new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide})),g,0,3.1,.1);b.castShadow=false;
  // vriendjes juichen langs de streep
  const fans=[];for(const [x2,z2,w,r] of [[-4.5,.6,0,.8],[-5.4,-.4,1,.9],[4.5,.7,1,-.8],[5.5,-.2,0,-.9],[4.3,2.2,0,-1],[-4.2,2.3,1,1]]){const f=mesh(w?haasG:pingG,vk,g,x2,.6,z2);f.rotation.y=r;fans.push(f)}sc.add(g);objs.push({g,kind:'finish',x:0,z,fans,op:1})}

 /* spelregels */
 const LANES=[-2.4,-1.2,0,1.2,2.4],VER=112;
 let shopOn=false,hearts=0,smart=0,slowT=0,nextFriend=170,nextSnow=240,hinted={},st='ready',x=0,vxs=0,inp=0,speed=0,dist=0,marbles=0,lives=3,inv=0,cheer=0,gap=6,t=0,shakeC=0,wob=0,lastD=-1,charge=0,boostT=0,trailT=0,spatT=0,curSnow=null,finishOn=false,rij=0,einde=0,ringel=0,rekt=0,glijG=null,belGl=null,yaw0=2.55,stuur=0,klim=0,scroll=0;
 const prog=()=>LV?Math.min(1,dist/LV.goal):0,k=()=>LV?LV.k0+(LV.k1-LV.k0)*prog():Math.min(1,dist/1400);
 function row(z=-VER){const waar=dist-z;/* plek op de baan */const oudD=waar-76,kk=k(),free=shuffle([0,1,2,3,4]);
  if(LV&&oudD>LV.goal-82)return;
  if(oudD>=nextSnow&&(!LV||LV.sg)){addSnowman(R()<.5?-1:1,z);nextSnow=oudD+(LV?LV.sg:380+R()*180);if(R()<.7)addMarble(LANES[2],z+3);return}
  if(oudD>=nextFriend){const side=R()<.5?-1:1;addFriend(side*2.55,z);free.splice(free.indexOf(side<0?0:4),1);nextFriend=oudD+(LV?LV.fg+R()*60:190+R()*150)}
  let n=1;if(R()<.35+kk*.45)n++;if((LV?kk>.5:oudD>650)&&R()<kk*.6)n++;if(LV)n=Math.min(n,LV.maxB);n=Math.min(n,free.length-1);
  for(let i=0;i<n;i++){const ln=free.pop(),mv=LV?R()<LV.move:oudD>280&&R()<.2+kk*.35;addBall(LANES[ln]+(R()-.5)*.3,z-(R()-.5)*1.5,{vx:mv?(R()<.5?-1:1)*(1.1+kk*1.6):0,roll:R()<(LV?LV.roll:.4)?1.5+kk*2.5:0})}
  if(free.length>1&&oudD>40&&R()<.32){const nep=(LV?LV.nep&&oudD>50:oudD>110)&&R()<.4;addGift(LANES[free.pop()],z-.5,nep)}
  if(R()<.75){const ln=free[R()*free.length|0],cnt=3+(R()*3|0);for(let i=0;i<cnt;i++)addMarble(LANES[ln],z+2-i*1.6)}}
 const gapN=v=>v*lerp(1.45,.78,k())+3;
 function reset(){for(const o of objs)if(o.g)weg(o);objs.length=0;for(const f of flying)sc.remove(f.m);flying.length=0;for(const p of poofs)sc.remove(p.p);poofs.length=0;x=0;vxs=0;dist=0;marbles=0;lives=3+(up.bel?1:0);hearts=0;charge=up.raket?NEED():0;boostT=0;smart=0;slowT=0;nextFriend=LV?LV.f0:170;nextSnow=LV?(LV.s0??1e9):240;finishOn=false;inv=0;speed=0;lastD=-1;cheer=0;einde=0;scroll=Math.floor(R()*4)*50+20;
  // de baan ligt al vol zodra je vertrekt
  let z=-80;const v=LV?LV.v0:8.5;while(z>-VER){row(z);z-=gapN(v)}gap=Math.max(0,-z-VER)}
 const hud=()=>L.hud?.({goal:LV?LV.goal:0,marbles,dist:Math.floor(dist),lives,hearts,maxLives:3+(up.bel?1:0),charge:up.raket?Math.min(1,charge/NEED()):-1,boosting:boostT>0,chargeN:Math.min(charge,NEED()),need:NEED()});
  resize(wrap.clientWidth||1,wrap.clientHeight||1);
 const pak=(x2,y,z,tekst,k)=>{S.pop(tekst,buigJs(new V3(x2,y,z)),k)};
 const cP=new V3(),cT=new V3(),cPw=new V3(0,2,6),cTw=new V3(0,1,-4),off=[0,0];let eerst=true,traag=0,fps=0,fn=0,rijpt=false;const start0=performance.now();
 function sfeerAan(aan){if(aan&&!glijG){glijG={v:null};belGl={v:null};fx('glij.wav',{lus:true,vol:.0001,galm:0,wissel:0}).then(s=>{if(glijG)glijG.v=s;else s?.bron.stop()});fx('bellen.wav',{lus:true,vol:.0001,galm:.1,wissel:0}).then(s=>{if(belGl)belGl.v=s;else s?.bron.stop()})}else if(!aan&&glijG){for(const g of [glijG,belGl])try{g.v?.bron.stop()}catch{}glijG=belGl=null}}
 function klankStap(){if(!glijG)return;const ac=kl().ctx(),f=st=='run'||st=='ask'||st=='win'?Math.min(1,speed/16):0;if(glijG.v){glijG.v.vol.gain.setTargetAtTime(.03+f*.17+Math.min(.12,Math.abs(vxs)*.02)*f,ac.currentTime,.08);glijG.v.bron.playbackRate.setTargetAtTime((T.ijs?1.25:.85)+f*.4,ac.currentTime,.1)}if(belGl.v){belGl.v.vol.gain.setTargetAtTime(f*.075,ac.currentTime,.15);belGl.v.bron.playbackRate.setTargetAtTime(.82+f*.3,ac.currentTime,.2)}}
 function zuiniger(dt){if(!rijpt||dt>.09){rijpt=rijpt||performance.now()-start0>4500;fn=fps=0;return}fn++;fps+=dt;if(fps<2.5)return;const g=fps/fn;fps=0;fn=0;if(g>.0235)traag++;else traag=Math.max(0,traag-1);if(traag>=3&&kw<4){traag=0;kw++;if(kw==1){pr=Math.min(pr,1.25);echt.setPixelRatio(pr)}else if(kw==2&&gl){gl.weg();gl=null}else if(kw==3){pr=1;echt.setPixelRatio(1);sun.shadow.mapSize.setScalar(1024);sun.shadow.map?.dispose();sun.shadow.map=null}else if(kw==4)vlokken.geometry.instanceCount=Math.min(vlokken.geometry.instanceCount,500);S.size()}}

 function frame(dt){
  t+=dt;zuiniger(dt);
  let target=st=='run'?(LV?LV.v0+(LV.v1-LV.v0)*prog():Math.min(25,8.5+dist*.012)):0;if(st=='run'&&up.rendier&&dist<220)target+=5;if(boostT>0){boostT-=dt;target=target*1.7+6;if(boostT<=0)hud()}if(slowT>0){slowT-=dt;target*=.35}
  speed+=(target-speed)*(1-Math.exp(-(st=='run'?(slowT>0||boostT>0?6:2.2):st=='ask'?4:1.4)*dt));if(speed<.02)speed=0;
  const dz=speed*dt;if(st=='run'){dist+=dz;gap-=dz;if(gap<=0){row();gap+=gapN(speed)}}
  // sturen
  const lat=(7+speed*.18)*lat0(),want=st=='run'?inp*lat*(slowT>0?.6:1):0;vxs+=(want-vxs)*(1-Math.exp(-(LV&&LV.ice&&st=='run'?2.6:12)*dt));x=kap(x+vxs*dt,-2.9,2.9);if((x<=-2.9||x>=2.9)&&Math.sign(vxs)==Math.sign(x))vxs*=.5;if(st=='ready')x+=(0-x)*(1-Math.exp(-3*dt));
  // baan
  scroll+=dz;U.uS.value=scroll%SPAN;U.uT.value=t;for(const [a,p,f1,f2] of [[U.uX.value,U.uXp.value,0,1.3],[U.uY.value,U.uYp.value,.4,2]]){const p1=(a.y*scroll+f1)%TAU,p2=(a.w*scroll+f2)%TAU;p.set(Math.sin(p1),Math.cos(p1),Math.sin(p2),Math.cos(p2))}
  const uX=U.uX.value,uXp=U.uXp.value,uY=U.uY.value,uYp=U.uYp.value,koers=uX.x*uX.y*uXp.y+uX.z*uX.w*uXp.w,krom=-(uX.x*uX.y*uX.y*uXp.x+uX.z*uX.w*uX.w*uXp.z),hel=uY.x*uY.y*uYp.y+uY.z*uY.w*uYp.w;
  sky.position.copy(cm.position);sky.rotation.set(-hel*.6,Math.atan(koers),0,'YXZ');vlU.vs.value=speed;
  if(inv>0)inv-=dt;if(cheer>0)cheer=Math.max(0,cheer-dt*1.6);
  // voorwerpen
  let nk=0;
  for(let i=objs.length-1;i>=0;i--){const o=objs[i];if(o.op<1){o.op=Math.min(1,o.op+dt*2.2);o.g?.scale.setScalar(.01+o.op*(2-o.op)*.99)}
   if((st=='win'||st=='over')&&(o.kind=='ball'||o.kind=='gift')&&o.z>-9){if(o.g)weg(o);objs.splice(i,1);if(o.z<2)wolk(o.x,.4,o.z,6,1.6,.7);continue}
   if(o.kind=='ball'){o.z+=dz+o.roll*dt*(st=='ask'?0:1);if(o.vx&&st!='ask'){o.x+=o.vx*dt;if(Math.abs(o.x)>2.7){o.x=Math.sign(o.x)*2.7;o.vx*=-1}o.inner.rotation.z-=o.vx*dt*2}o.inner.rotation.x+=(o.roll?o.roll+speed*.15:0)*dt*2;o.g.position.set(o.x,.52,o.z);
    if(st=='run'&&boostT>0&&Math.abs(o.x-x)<.9&&Math.abs(o.z)<.9){weg(o);objs.splice(i,1);knal(o.x,.6,o.z,o.k,26,6,.45);knal(o.x,.6,o.z,'#ffd98a',14,5,.4);wolk(o.x,.2,o.z,8,2);fx('kerstbal.wav',{vol:.55,toon:.9+R()*.4});continue}
    if(st=='run'&&inv<=0&&Math.abs(o.x-x)<.82&&Math.abs(o.z)<.8){lives--;inv=1.6;shakeC=.55;wob=1;weg(o);objs.splice(i,1);knal(o.x,.7,o.z,o.k,30,5,.42);knal(o.x,.7,o.z,'#ffffff',12,4,.35);wolk(o.x,.3,o.z,16,2.6,.9);fx('kerstbal.wav',{vol:.75});fx('b_hit_02.wav',{vol:.5,toon:.8});kl().mis();feel('oeps',1.5);L.event?.('bots',lives);hud();
     if(lives<=0){st='over';einde=0;feel('verdrietig',0);L.over?.({marbles,dist:Math.floor(dist),hearts,smart})}continue}
   }else if(o.kind=='gift'){o.z+=dz;o.ph+=dt*3;o.g.position.set(o.x,Math.abs(Math.sin(o.ph*.8))*.1,o.z);o.g.rotation.y+=dt*(o.nep?2.5:.9);
    if(o.nep){o.m.emissive.setHSL((t*.8)%1,1,.5);o.m.color.copy(o.m.emissive);o.m.emissiveIntensity=.35+Math.abs(Math.sin(o.ph*3))*1.1;o.sg.rotation.y=-o.g.rotation.y;o.sg.position.y=1.5+Math.sin(o.ph*2)*.08;o.sg.scale.setScalar((1+Math.sin(o.ph*6)*.07)*kap(-(o.z-7)/14,.55,1));klem(o.sg,o);if(!hinted.nep&&o.z>-42){hinted.nep=1;L.event?.('nepHint')}
     if(!o.passed&&o.z>1.2){o.passed=true;if(st=='run'&&Math.abs(o.x-x)<2.2){smart++;kl().goed(Math.min(6,smart));L.event?.('dodged',smart)}}}
    if(st=='run'&&Math.abs(o.x-x)<.85&&Math.abs(o.z)<.85){weg(o);objs.splice(i,1);
     if(o.nep){const lost=Math.min(3,marbles);marbles-=lost;slowT=1.8;shakeC=.3;knal(o.x,.6,o.z,'#ff2bd6',26,4,.4);for(let q=0;q<lost;q++)knal(x,1,0,MCOL[q%6],5,4);kl().mis();fx('question_002',{vol:.4,toon:.7});feel('verbaasd',1.8);if(lost)pak(x,1.9,0,'−'+lost,'#ff9fd8');L.event?.('nep',lost)}
     else{marbles+=3;cheer=1;knal(o.x,.8,o.z,'#ffc23c',22,4,.4);pak(o.x,1.7,o.z,'+3','#ffd65a');kl().goed(4);fx('rinkel.wav',{vol:.4});feel('juichen',1.4);L.event?.('gift')}hud();continue}
   }else if(o.kind=='friend'){o.z+=dz;o.ph+=dt*(o.helped?9:3);if(o.helped){o.body.position.y=Math.abs(Math.sin(o.ph))*.45;o.pile.scale.multiplyScalar(Math.max(0,1-dt*5));o.body.rotation.y+=dt*6}else{o.body.rotation.z=Math.sin(o.ph)*.13;o.help.position.y=1.95+Math.sin(o.ph*1.5)*.08;o.help.scale.setScalar(kap(-(o.z-7)/14,.55,1));klem(o.help,o);if(!hinted.friend&&o.z>-36){hinted.friend=1;L.event?.('friendHint',o.who)}}
    o.g.position.set(o.x,0,o.z);if(!o.helped&&st=='run'&&Math.abs(o.x-x)<1.05&&Math.abs(o.z)<1.1){o.helped=true;hearts++;o.help.visible=false;knal(o.x,1,o.z,'#ff5c8a',24,3.4,.42);wolk(o.x,.3,o.z,14,2.4,.8);pak(o.x,1.8,o.z,'♥','#ff7ea2');kl().ontdek();feel('juichen',1.8);cheer=1;L.event?.('helped',o.who);hud()}
   }else if(o.kind=='finish'){o.z+=dz;o.g.position.set(0,0,o.z);o.fans.forEach((f,q)=>f.position.y=landJs(gU.uBe.value,f.position.x,0)-.05+Math.abs(Math.sin(t*6+q*1.3))*.32);
    if(st=='run'&&o.z>=0){st='win';einde=0;feel('juichen',0);for(let q=0;q<6;q++)knal((R()-.5)*7,2.5+R(),o.z-1,MCOL[q],22,5,.45);kl().win();fx('rinkel.wav',{vol:.6});L.win?.({marbles,dist:Math.floor(dist),hearts,smart,lives,maxLives:3+(up.bel?1:0)})}
    if(o.z<60&&o.z>=3.2)o.z=Math.min(o.z,3.2+speed*.01);
   }else if(o.kind=='snow'){o.z+=dz;o.g.position.set(o.x,landJs(gU.uBe.value,o.x,scroll-o.z)-.08,o.z);o.bub.position.y=3.5+Math.sin(t*3)*.08;o.g.rotation.z=Math.sin(t*2.2)*.03;if(!o.asked&&st=='run'&&o.z>-8.5&&!o.weg){o.asked=true;curSnow=o;st='ask';fx('rinkel.wav',{vol:.35,toon:.8});feel('denken',0);L.ask?.()}
   }else{o.z+=dz;o.ph+=dt*4;if(up.magneet&&st=='run'){const rr=up.magneet>1?4.2:2.6;if(Math.abs(o.x-x)<rr&&o.z>-11&&o.z<.8){const k2=Math.min(1,dt*(o.z>-4?9:4));o.x+=(x-o.x)*k2;if(R()<.12)fonk.nieuw(vA.set(o.x,.7,o.z),vB.set(0,.4,0),{l:.3,s:.2,k:o.k,g:0})}}
    if(st=='run'&&Math.abs(o.x-x)<.85+(up.vriend?.6:0)&&Math.abs(o.z)<.85){marbles++;if(up.raket&&boostT<=0)charge++;cheer=1;objs.splice(i,1);knal(o.x,.8,o.z,o.k,10,2.6,.34);kl().munt(ringel++%6);if(up.raket&&charge==NEED()&&boostT<=0){L.event?.('rocketReady');kl().ster(2)}if(marbles%10==0){feel('juichen',1.6);kl().goed(5);pak(x,2,0,marbles+'!','#ffd65a')}else feel('blij',0);hud();L.event?.('knikker',o.k);continue}
    if(nk<NK){d0.position.set(o.x,.62+Math.sin(o.ph)*.1,o.z);d0.rotation.set(o.ph*.5,o.ph*.9,0);d0.scale.setScalar(o.op);d0.updateMatrix();knikI.setMatrixAt(nk,d0.matrix);knikI.setColorAt(nk,kC.set(o.k));d0.position.z+=.02;d0.rotation.set(0,0,0);d0.updateMatrix();haloI.setMatrixAt(nk,d0.matrix);haloI.setColorAt(nk,kC);nk++}}
   if(o.z>(o.kind=='snow'?9:7)&&o.kind!='finish'){if(o.g)weg(o);objs.splice(i,1)}}
  knikI.count=haloI.count=nk;knikI.instanceMatrix.needsUpdate=haloI.instanceMatrix.needsUpdate=true;knikI.instanceColor.needsUpdate=haloI.instanceColor.needsUpdate=true;
  // sneeuwbal
  for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.t+=dt/.6;vH.copy(f.o.g.position);vH.y+=2.05;const q=Math.min(1,f.t);f.m.position.lerpVectors(f.from,vH,q);f.m.position.y+=Math.sin(q*Math.PI)*1.6;f.m.rotation.x+=dt*12;fonk.nieuw(f.m.position,vB.set(0,0,0),{l:.35,s:.25,k:'#dff4ff',g:0});
   if(f.t>=1){sc.remove(f.m);flying.splice(i,1);f.o.g.visible=false;f.o.weg=true;for(let q2=0;q2<3;q2++)wolk(vH.x,vH.y-q2*.7,vH.z,22,3.6,1.1);knal(vH.x,vH.y,vH.z,'#9fd3ff',22,5,.4);const p=bordje('POEF!','#ffffff','#2f8fe6');p.scale.setScalar(1.8);p.position.copy(vH);sc.add(p);poofs.push({p,l:1.1});fx('poef.wav',{vol:.9});kl().goed(3);feel('juichen',1.6);const cb=f.cb;straks(()=>cb?.(),650)}}
  for(let i=poofs.length-1;i>=0;i--){const q=poofs[i];q.l-=dt;q.p.position.y+=dt*.8;q.p.material.opacity=Math.min(1,q.l*2);if(q.l<=0){sc.remove(q.p);poofs.splice(i,1)}}
  if(LV&&!finishOn&&st=='run'&&dist>=LV.goal-VER+4){finishOn=true;addFinish(-(LV.goal-dist))}
  if(Math.floor(dist)!==lastD&&st=='run'){lastD=Math.floor(dist);if(lastD%3==0)hud()}
  // slee en Moni
  if(st=='over'||st=='win')einde+=dt;
  const rijd=st=='ready'?0:1;rij+=(rijd-rij)*(1-Math.exp(-(rijd?2.6:3)*dt));
  const winD=st=='win'?ss(.35,1.5,einde):0,bob=speed>1?Math.sin(t*14)*.012*Math.min(1,speed/10)+(Math.sin(scroll*.9)*.02):Math.sin(t*1.6)*.006;stuur+=(vxs-stuur)*(1-Math.exp(-9*dt));
  const yR=-stuur*.03-krom*2.2+winD*2.5,yM=yaw0+(shopOn?t*.35:Math.sin(t*.5)*.12);const e2=ss(0,1,rij);
  slee.position.set(x,bob+(wob>0?Math.abs(Math.sin(wob*6))*.12*wob:0),0);slee.rotation.set(-hel*.35*e2,lerp(shopOn?((yM+Math.PI)%TAU)-Math.PI:yM,yR,e2),(-stuur*.02-krom*2.4)*e2+Math.sin(wob*22)*.08*wob,'YXZ');
  {const o=inv>0&&st=='run'?Math.min(1,inv*2.2)*(.75+.25*Math.sin(t*7)):0;schild.visible=o>0;schild.material.uniforms.o.value=o;schild.position.set(x,.95,.05);schild.scale.set(1.25,1.2,1.6)}wob=Math.max(0,wob-dt*1.6);
  zit.lean=kap(vxs/7,-1,1);zit.cheer=st=='win'?.55+.45*Math.sin(t*7):cheer>0?Math.sin(Math.min(1,cheer)*Math.PI/2):0;zit.wob=Math.sin(wob*25)*.25*wob;{const c=t%8.5,rust=st=='run'&&inv<=0&&boostT<=0?ss(5.6,6.1,c)*(1-ss(7.5,8.1,c)):0;zit.om=st=='run'||st=='over'?(zit.om||0)+((st=='over'?1:rust)-(zit.om||0))*Math.min(1,dt*(st=='over'?3:9)):(zit.om||0)*Math.max(0,1-dt*6);zit.zwaai=st=='ready'&&!shopOn?ss(.1,.5,Math.sin(t*.9)):0;zit.cheer=Math.max(zit.cheer,(st=='over'?0:zit.om)*(.72+.28*Math.sin(t*10)))}
  lantG.rotation.z=Math.sin(t*3.1)*.06-stuur*.05;lantG.rotation.x=Math.sin(t*2.3)*.05-speed*.006;lampL.intensity=(T.ijs?3.5:5.5)*(1+.06*Math.sin(t*17)+.05*Math.sin(t*9.3));belletjes.forEach((b,i)=>b.rotation.z=Math.sin(t*(8+i%3)+i)*.12*(.4+Math.min(1,speed/8)));
  // opspattende sneeuw en spoor
  if(speed>2&&st!='ready'){spatT+=dt*(6+speed*1.5+Math.abs(stuur)*6)*(ZUINIG?.5:1);while(spatT>1){spatT--;const s=R()<.5?-1:1,b=Math.abs(stuur)>1.5&&s==-Math.sign(stuur)?1:0,sk=T.ijs?.35:1;poeder.nieuw(vA.set(x+s*.44+(R()-.5)*.1,.06,.5+R()*.5),vB.set(s*(.5+R()*1.1)-stuur*.25,.5+R()*(1.1+b*1.6)+speed*.03,1+R()*2),{l:.28+R()*.3,s:(.1+R()*.17+b*.1)*sk,k:T.sneeuw,g:4,a:.6,gr:1.2})}}
  spoorStap(dz);
  for(const b of bulbs){const lv=up.lampjes>=3,on=lv?(Math.floor(t*6)+b.i)%3==0:Math.sin(t*3+b.i*1.3)>-.3;if(lv)b.c.set(BULB[(Math.floor(t*4)+b.i)%5]);b.m.color.copy(b.c).multiplyScalar(on?1.9:.4);b.h.color.copy(b.c);b.h.opacity=on?.7:.08}
  if(disco){disco.rotation.y+=dt*2.5;disco.material.emissive.setHSL((t*.5)%1,1,.3);if(R()<dt*14)knal(x-.5,1.7,.9,BULB[R()*5|0],1,1.5,.3)}
  for(const c of kegels)c.material.opacity=e2*(.075+Math.sin(t*2)*.012);
  if(flame){flame.visible=boostT>0;if(boostT>0){flame.scale.set(1+R()*.3,1+R()*.3,1.1+R()*.7);for(let q=0;q<2;q++)fonk.nieuw(vA.set(x-.86,.62,1.2+R()*.4),vB.set((R()-.5)*1.4,(R()-.2)*1.2,3+R()*3),{l:.4+R()*.3,s:.35,k:R()<.5?'#ff9a3c':'#ffe08a',g:1})}}
  if(belU)belU.getObjectByName('b').rotation.z=Math.sin(t*(st=='run'?9:3))*.35;
  const trot=st=='ready'?0:Math.min(1,speed/8);for(const d of deer){d.ph+=dt*(4+speed*.6)*trot;d.g.position.y=Math.abs(Math.sin(d.ph))*.09*trot;d.g.rotation.x=Math.sin(d.ph*2)*.03*trot;d.legs.forEach((lg,q)=>lg.rotation.x=Math.sin(d.ph+(q%2?Math.PI:0)+(q>1?Math.PI/2:0))*.62*trot)}
  if(buddy){buddy.rotation.y=Math.PI+Math.sin(t*1.7)*.35;buddy.position.y=.5+(cheer>0?Math.sin(cheer*Math.PI)*.18:0)}
  if((up.spoor||boostT>0)&&st=='run'){trailT+=dt;while(trailT>.03){trailT-=.03;fonk.nieuw(vA.set(x+(R()-.5)*.9,.15+R()*.2,1.0),vB.set((R()-.5)*.5,.5+R()*.6,0),{l:.6,s:.26,k:kC.setHSL((t*.6+R()*.12)%1,.95,.6).getHex(),g:.6})}}
  poeder.stap(dt,dz);fonk.stap(dt,dz);
  // camera: achter de slee, of rustig voor het kiezen van een heuvel
  if(shakeC>0)shakeC=Math.max(0,shakeC-dt);const sh=RUSTIG?0:shakeC*.45,sx=(R()-.5)*sh,sy=(R()-.5)*sh,sn=Math.min(1,speed/22);
  const kijk=st=='ask'&&curSnow?1:0;
  if(smal)cP.set(x*.6,3.15,7.0);else cP.set(x*.6,2.45+(laag?-.25:0),5.05-sn*.35);cT.set(x*.8,smal?.75:.9,smal?-7:-7);
  if(kijk){cP.x*=.6;cT.set(curSnow.x*.62,1.5,curSnow.g.position.z);cP.y+=.1;cP.z-=.8}
  {const v=st=='win'||st=='ready';gezicht.intensity+=((v?11:4)-gezicht.intensity)*Math.min(1,dt*3);gezicht.position.x+=((v?.9:x+.5)-gezicht.position.x)*Math.min(1,dt*6);gezicht.position.y=v?1.9:2.5;gezicht.position.z=v?2.7:2.3}if(st=='win'){x-=x*Math.min(1,dt*2.2);cP.lerp(vA.set(0,1.75,smal?7.6:4.7),winD);cT.lerp(vA.set(0,1.05,0),winD)}
  if(st=='ready'){const v=smal?1.32:laag?1.05:1;cP.set(Math.sin(t*.12)*.25,1.55,5.2*v);cT.set(0,1.0,0);if(up.rendier){cP.z*=shopOn?1.22:smal?1.5:1.42;cP.y+=.25;if(!shopOn)cT.x=-.55}}
  const kc=eerst?1:1-Math.exp(-(st=='run'?7:st=='ready'?3.4:3)*dt);eerst=false;cPw.lerp(cP,kc);cTw.lerp(cT,kc);cm.position.set(cPw.x+sx,cPw.y+sy,cPw.z);cm.up.set(RUSTIG?0:-krom*3*e2,1,0).normalize();cm.lookAt(cTw);
  const eindS=st=='win'&&einde>1.7||st=='over',ox=shopOn&&!smal?W2*.2:st=='ask'&&!smal?W2*.17:eindS&&laag&&!smal?W2*.24:0,oy=eindS?(laag&&!smal?0:H2*.2):st=='ask'&&smal?H2*.17:st=='ready'?shopOn?(smal?H2*.23:0):smal?H2*.24:laag?H2*.16:H2*.12:0,ko=1-Math.exp(-6*dt);off[0]+=(ox-off[0])*ko;off[1]+=(oy-off[1])*ko;if(Math.abs(off[0])+Math.abs(off[1])>.6)cm.setViewOffset(W2,H2,off[0],off[1],W2,H2);else if(cm.view)cm.clearViewOffset();
  const f0=smal?64:laag?52:56,fT=st=='ready'?(smal?52:44):f0+(boostT>0?16:sn*7);if(Math.abs(cm.fov-fT)>.05){cm.fov+=(fT-cm.fov)*Math.min(1,dt*3.5);cm.updateProjectionMatrix()}
  const zd=T.zon[2];sun.target.position.set(x*.5,0,-5);sun.position.set(x*.5+zd[0]*1.6,zd[1]*1.9,-5+(zd[2]*1.6));klankStap()}
 /* spoor van de glij-ijzers: twee linten die achter de slee liggen */
 const SN=34,spG=new THREE.BufferGeometry(),spP=new Float32Array(SN*4*3),spA=new Float32Array(SN*4),spH=[];{const ix=[];for(let b=0;b<2;b++)for(let i=0;i<SN-1;i++){const a=(b*SN+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}spG.setAttribute('position',new THREE.BufferAttribute(spP,3).setUsage(THREE.DynamicDrawUsage));spG.setAttribute('alf',new THREE.BufferAttribute(spA,1).setUsage(THREE.DynamicDrawUsage));spG.setIndex(ix)}
 const spM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...U,kl:{value:C('#99f')}},vertexShader:GL+'attribute float alf;varying float a;void main(){a=alf;gl_Position=projectionMatrix*viewMatrix*vec4(buig(position),1.);}',fragmentShader:'uniform vec3 kl;varying float a;void main(){gl_FragColor=vec4(kl,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});const spoor=new THREE.Mesh(spG,spM);spoor.frustumCulled=false;spoor.renderOrder=1;sc.add(spoor);
 function spoorStap(dz){for(const h of spH)h[1]+=dz;if(!spH.length||spH[0][1]>.95+.28)spH.unshift([x,.95]);else spH[0][0]=lerp(spH[0][0],x,.5);if(spH.length>SN)spH.length=SN;spM.uniforms.kl.value.set(T.schaduw).multiplyScalar(T.ijs?1.9:.95);for(let b=0;b<2;b++)for(let i=0;i<SN;i++){const h=spH[Math.min(i,spH.length-1)],q=(b*SN+i)*2,xx=h[0]+(b?.44:-.44);spP.set([xx-.055,.012,h[1],xx+.055,.012,h[1]],q*3);spA[q]=spA[q+1]=(rij>.4?.5:0)*(1-i/SN)}spG.attributes.position.needsUpdate=spG.attributes.alf.needsUpdate=true}

 const api={S,get T(){return T},wereld,
  setUp(u){up=Object.assign({},u);applyUp();hud()},
  shop(on){shopOn=on;if(on)st='ready'},
  menu(n){if(n)wereld(n);if(st!='run'&&st!='ask'){lives=3+(up.bel?1:0);marbles=hearts=0;hud();for(const o of objs)if(o.g)weg(o);objs.length=0;st='ready';speed=0;sfeerAan(false);feel('blij',0)}},
  stats:()=>({marbles,hearts,running:st=='run'||st=='ask'}),rocket:()=>up.raket?{n:Math.min(charge,NEED()),need:NEED()}:null,
  boost(){if(st!='run'||!up.raket||boostT>0||charge<NEED())return false;charge=0;boostT=BOOST();shakeC=.45;speed+=6;feel('juichen',BOOST());fx('raket.wav',{vol:.9});kl().noot('taiko_drum','C3',{vol:.8});hud();return true},
  start(lv,n){LV=lv||null;wereld(n);applyUp();shopOn=false;reset();st='run';hud();feel('blij',0);sfeerAan(true);fx('rinkel.wav',{vol:.5})},
  input(v){inp=v},state:()=>st,
  snowball(cb){const o=curSnow;if(!o||o.weg){cb?.();return}const m=new THREE.Mesh(bol(.22,14,10),sneeuwM);m.castShadow=true;m.position.set(x,1.3,.2);sc.add(m);flying.push({m,t:0,o,cb,from:new V3(x,1.3,.2)});cheer=1;fx('b_air_03',{vol:.5})},
  resume(h){hearts+=h||0;if(h){knal(x,1.3,0,'#ff5c8a',20,3,.42);feel('juichen',1.6)}else feel('blij',0);hud();if(st=='ask')st='run'},
  vuurwerk(){for(let i=0;i<5;i++)straks(()=>{if(st!='win')return;const p=new V3((R()-.5)*9,4+R()*3,-9-R()*6),c=MCOL[R()*6|0];for(let q=0;q<34;q++){const a=q/34*TAU,b=(R()-.5)*2;fonk.nieuw(p,vB.set(Math.cos(a)*5*Math.cos(b),Math.sin(b)*5,Math.sin(a)*3),{l:1+R()*.5,s:.6,k:c,g:2})}fx('poef.wav',{vol:.35,toon:1.5})},i*420)},
  t:{om:()=>zit.om,get objs(){return objs},get dist(){return dist},set dist(v){dist=v},set lives(v){lives=v;hud()},get lives(){return lives},get x(){return x},set x(v){x=v},get speed(){return speed},kw:()=>kw,get fps(){return fn/Math.max(.001,fps)},info:()=>({...echt.info.render}),S,addGift,addFriend,addSnowman,addBall,addMarble,cm,get klaar(){return klaar}},
  dispose(){sfeerAan(false);wachtT.forEach(clearTimeout);if(gl)gl.weg();hat?.removeFromParent();hat=null;const m=S.moniObj?.();if(m){m.visible=true;m.rotation.order='XYZ'}cm.clearViewOffset();
   for(const o of objs)if(o.g)sc.remove(o.g);for(const k in luchten)luchten[k].dispose();for(const k in geo)[geo[k]].flat().forEach(g=>g.dispose());balM.forEach(q=>{q.map.dispose()});pakM.forEach(q=>q.map.dispose());envT?.dispose();pm?.dispose();sc.environment=null;[popG,pingG,haasG,nT,barst,hout,haloT].forEach(q=>q.dispose());
   S.dispose();echt.toneMapping=oud[0];echt.toneMappingExposure=oud[1];echt.setPixelRatio(oud[2]);dicht.forEach(m2=>m2.dispose());dicht.clear()}};
 applyUp();wereld(L.wereld||'oefen');return api}

/* ---------- kerstmuziek: traditionele liedjes met echte instrumenten ---------- */
const LIED=[
 {m:'E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,E5 1,D5 1,D5 1,E5 1,D5 2,G5 2,E5 1,E5 1,E5 2,E5 1,E5 1,E5 2,E5 1,G5 1,C5 1.5,D5 .5,E5 4,F5 1,F5 1,F5 1.5,F5 .5,F5 1,E5 1,E5 1,E5 .5,E5 .5,G5 1,G5 1,F5 1,D5 1,C5 4',b:'C C C C F C G G C C C C F C G C'},
 {m:'G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,D5 .5,E5 .5,F5 .5,D5 .5,E5 1.5,D5 .5,C5 1,B4 1,C5 2,G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,D5 .5,E5 .5,F5 .5,D5 .5,E5 1.5,D5 .5,C5 1,B4 1,C5 2,D5 1.5,E5 .5,F5 1,D5 1,E5 1.5,F5 .5,G5 1,D5 1,E5 .5,F#5 .5,G5 1,A5 .5,B5 .5,C6 1,B5 1,A5 1,G5 2,G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,A5 .5,A5 .5,A5 .5,A5 .5,G5 1.5,F5 .5,E5 1,D5 1,C5 2',b:'C C G C C C G C G C D G C C F C'},
 {m:'C5 1,C5 1,C5 1,D5 1,C5 1,C5 1,G4 2,A4 1,G4 1,A4 1,B4 1,C5 2,C5 2,C5 1,C5 1,C5 1,D5 1,C5 1,C5 1,G4 2,A4 1,G4 1,A4 1,B4 1,C5 2,C5 2,G5 1,F5 1,E5 1,D5 1,E5 1,D5 1,C5 2,A4 1,G4 1,A4 1,B4 1,C5 2,C5 2,G4 1,G4 1,A4 1,B4 1,C5 1,C5 1,D5 2,G5 1,F5 1,E5 1,D5 1,C5 2,F5 2,C5 4',b:'C C F C C C F C C C F C G C C F C'}
].map(s=>({m:s.m.split(',').map(q=>{const[n,d]=q.split(' ');return[n,+d]}),b:s.b.split(' ')}));
const AK={C:[60,64,67],F:[60,65,69],G:[59,62,67],D:[62,66,69]},BASN={C:'C2',F:'F2',G:'G2',D:'D2'};
function kerstMuziek(){let klok=0,aan=false,song=0,ni=0,pos=0,nt=0,ronde=0;const BEAT=60/126;
 const plan=()=>{const ac=kl().ctx();if(ac.state!='running'){nt=ac.currentTime+.15;return}if(nt<ac.currentTime)nt=ac.currentTime+.05;const n=(i,no,t,o)=>kl().noot(i,no,{na:1e6+t,wissel:0,...o});
  while(nt<ac.currentTime+.5){const S=LIED[song],[f,d]=S.m[ni],t=nt;
   if(Math.abs(pos%4)<1e-6){const c=S.b[Math.round(pos/4)]||'C';for(let q=0;q<4;q++){const tb=t+q*BEAT;if(q%2==0)n('acoustic_bass',kl().midi(BASN[c])+(q?7:0),tb,{vol:.34,galm:.05,duur:BEAT*1.6});else for(const a of AK[c])n('pizzicato_strings',a,tb,{vol:.12,galm:.2,pan:.25})}if(ronde%2)for(const a of AK[c])n('string_ensemble_1',a-12+(a<62?12:0),t,{vol:.05,duur:BEAT*3.6,galm:.3})}
   n(ronde%2?'celesta':'glockenspiel',f,t,{vol:ronde%2?.36:.15,galm:.35,pan:-.15});if(ronde%2==0)n('kalimba',f,t,{vol:.2,galm:.3});
   nt+=d*BEAT;pos+=d;ni++;if(ni>=S.m.length){ni=0;pos=0;song=(song+1)%LIED.length;ronde++;nt+=BEAT*2}}};
 return{start(){if(aan)return;aan=true;song=ni=pos=0;const ac=kl().ctx();nt=ac.currentTime+.6;kl().laad('glockenspiel','kalimba','acoustic_bass','pizzicato_strings').then(()=>{if(!aan)return;nt=ac.currentTime+.1;plan();klok=setInterval(plan,140)})},stop(){aan=false;clearInterval(klok)}}}

/* ---------- tekeningen voor knoppen en kaarten ---------- */
const sv=(b,i,w=24)=>`<svg viewBox="0 0 ${w} 24" aria-hidden="true">${i}</svg>`;
const IC={
 knikker:sv(24,'<circle cx="12" cy="12" r="9.500" fill="#4fb0ec"/><path d="M4 9q8-7 16 1-4 7-13 5z" fill="#ffc23c"/><path d="M6 17q7 3 12-2" stroke="#ff6b4a" stroke-width="2.600" fill="none"/><ellipse cx="8.500" cy="7" rx="2.800" ry="1.700" fill="#fff" opacity=".9" transform="rotate(-30 8.500 7)"/>'),
 hart:sv(24,'<path d="M12 21S2.500 15 2.500 8.600A5 5 0 0 1 12 6.300a5 5 0 0 1 9.500 2.300C21.500 15 12 21 12 21z" fill="#ff5c8a"/><path d="M6 8.500q.5-2 2.300-2.200" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".85"/>'),
 bel:sv(24,'<path d="M12 2.500a2 2 0 0 1 2 2c3 1 4.300 3.600 4.300 7 0 3.300.9 4.600 2.200 6H3.500c1.300-1.400 2.200-2.700 2.200-6 0-3.400 1.300-6 4.300-7a2 2 0 0 1 2-2z" fill="var(--k,#ffc23c)"/><circle cx="12" cy="19.600" r="2.200" fill="var(--k2,#d98a12)"/><path d="M8.300 9.500q.4-2.200 2-2.900" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".8"/>'),
 noot:sv(24,'<path d="M9 17.500V5l10-2v12.500" stroke="currentColor" stroke-width="2.400" fill="none" stroke-linejoin="round"/><ellipse cx="6.500" cy="17.800" rx="3.200" ry="2.600" fill="currentColor"/><ellipse cx="16.500" cy="15.800" rx="3.200" ry="2.600" fill="currentColor"/>'),
 slot:sv(24,'<rect x="4.500" y="10.500" width="15" height="10.500" rx="3.200" fill="#fff"/><path d="M8 10.500V7.700a4 4 0 0 1 8 0v2.800" stroke="#fff" stroke-width="2.400" fill="none"/><circle cx="12" cy="15.500" r="1.900" fill="#5b4a9c"/>'),
 ster:sv(24,'<path d="M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.200" stroke-linejoin="round"/>'),
 hamer:sv(24,'<path d="M13.500 6.500l4 4L7.800 20.200a2.300 2.300 0 0 1-3.300 0l-.7-.7a2.300 2.300 0 0 1 0-3.300z" fill="#d9924a"/><path d="M9.500 4.700C12 2 15.500 1.500 18 3l4.500 4.500-3.800 3.800-2-1.800-1.700.2-2.500-2.500.2-1.700z" fill="#e4e8f5"/>'),
 oor:sv(24,'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11" stroke="currentColor" stroke-width="2.200" fill="none" stroke-linecap="round"/>'),
 sneeuwbal:sv(24,'<circle cx="14" cy="13" r="7.500" fill="#fff" stroke="#8fc8f0" stroke-width="1.800"/><path d="M1.500 8h5M1 13h4M2.500 18h4" stroke="#5aa8e0" stroke-width="2.200" stroke-linecap="round"/><path d="M10.500 11q1-2.500 3.500-2.800" stroke="#cfe8fa" stroke-width="2" fill="none" stroke-linecap="round"/>'),
 raket:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3c7 5 10 13 10 21l-3 10H17l-3-10c0-8 3-16 10-21z" fill="#fff"/><path d="M24 3c3.300 2.400 5.800 5.500 7.400 9H16.600C18.200 8.500 20.700 5.400 24 3z" fill="#e8243c"/><path d="M14 22l-7 11 9 1zM34 22l7 11-9 1z" fill="#e8243c"/><circle cx="24" cy="20" r="4.600" fill="#7fd4ff" stroke="#ffc23c" stroke-width="2.400"/><path class="vl" d="M18 36h12l-6 11z" fill="#ff9a2e"/></svg>'};
const KUNST={
 lampjes:'<path d="M4 16q28 26 56 0t56 0" stroke="#4a3a80" stroke-width="3" fill="none"/>'+[[16,26,'#ff5a5a'],[36,31,'#ffd23c'],[58,22,'#4fd1ff'],[80,26,'#7dff8a'],[102,28,'#ff7ae0']].map(([x,y,c])=>`<circle cx="${x}" cy="${y+8}" r="16" fill="${c}" opacity=".22"/><rect x="${x-4}" y="${y-7}" width="8" height="7" rx="2" fill="#4a3a80"/><path d="M${x} ${y+20}c-11-7-9-20 0-20s11 13 0 20z" fill="${c}"/><path d="M${x-3} ${y+5}q-2 4 0 7" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".8"/>`).join(''),
 spoiler:'<path d="M40 60l6-26M80 60l-6-26" stroke="#ffc23c" stroke-width="7" stroke-linecap="round"/><rect x="12" y="18" width="96" height="20" rx="10" fill="#fff"/><g fill="#e8243c"><path d="M24 18h13l-9 20H15zM50 18h13l-9 20H41zM76 18h13l-9 20H67z"/></g><path d="M18 24h80" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>',
 raket:'<g transform="translate(34 2) rotate(38 26 32) scale(1.250)"><path d="M24 3c7 5 10 13 10 21l-3 10H17l-3-10c0-8 3-16 10-21z" fill="#fff"/><path d="M24 3c3.300 2.400 5.800 5.500 7.400 9H16.600C18.200 8.500 20.700 5.400 24 3z" fill="#e8243c"/><path d="M14 22l-7 11 9 1zM34 22l7 11-9 1z" fill="#e8243c"/><circle cx="24" cy="20" r="4.600" fill="#7fd4ff" stroke="#ffc23c" stroke-width="2.400"/><path d="M18 36h12l-6 13z" fill="#ff9a2e"/></g><path d="M8 20h18M4 34h16M14 48h12" stroke="#c9bdf0" stroke-width="4" stroke-linecap="round"/>',
 magneet:'<path d="M34 12v22a26 24 0 0 0 52 0V12H70v22a10 9 0 0 1-20 0V12z" fill="#e8243c"/><path d="M34 10h16v10H34zM70 10h16v10H70z" fill="#e4e8f5"/><circle cx="16" cy="20" r="7" fill="#4fb0ec"/><circle cx="104" cy="20" r="7" fill="#ffc23c"/><circle cx="60" cy="10" r="6" fill="#3fc4a0"/>',
 bel:'<g transform="translate(26 -2) scale(2.850)"><path d="M12 2.500a2 2 0 0 1 2 2c3 1 4.300 3.600 4.300 7 0 3.300.9 4.600 2.200 6H3.500c1.300-1.400 2.200-2.700 2.200-6 0-3.400 1.300-6 4.300-7a2 2 0 0 1 2-2z" fill="#ffc23c"/><circle cx="12" cy="19.600" r="2.200" fill="#d98a12"/><path d="M8.300 9.500q.4-2.200 2-2.900" stroke="#fff" stroke-width="1.400" fill="none" stroke-linecap="round"/></g>',
 rendier:'<path d="M42 28C34 24 28 14 30 6M36 18l-10-2M78 28c8-4 14-14 12-22M84 18l10-2" stroke="#7a4a2a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="38" rx="20" ry="23" fill="#b07444"/><path d="M42 30q-14-6-16 4 8 8 17 3zM78 30q14-6 16 4-8 8-17 3z" fill="#b07444"/><ellipse cx="60" cy="48" rx="14" ry="12" fill="#ecd3b2"/><circle cx="52" cy="34" r="3.400" fill="#23214a"/><circle cx="68" cy="34" r="3.400" fill="#23214a"/><circle cx="60" cy="45" r="6.500" fill="#ff3b3b"/><circle cx="58" cy="43" r="2" fill="#fff"/>',
 vriend:'<ellipse cx="60" cy="40" rx="25" ry="26" fill="#2c2a5c"/><ellipse cx="60" cy="46" rx="17" ry="19" fill="#fff"/><circle cx="51" cy="30" r="8" fill="#fff"/><circle cx="69" cy="30" r="8" fill="#fff"/><circle cx="52" cy="31" r="3.200" fill="#1b1836"/><circle cx="68" cy="31" r="3.200" fill="#1b1836"/><path d="M54 37h12l-6 8z" fill="#ff9a2e"/><path d="M36 16q24-22 46 0z" fill="#e8243c"/><rect x="34" y="13" width="52" height="8" rx="4" fill="#fff"/><circle cx="86" cy="6" r="5.500" fill="#fff"/>',
 spoor:['#ff5a5f','#ff9a3c','#ffd23c','#4cc46a','#3d9be9','#8a63f0'].map((c,i)=>`<path d="M4 ${60-i*7}Q50 ${62-i*8} 62 ${40-i*6}T116 ${36-i*6}" stroke="${c}" stroke-width="7.500" fill="none" stroke-linecap="round"/>`).join('')};

const CSS=`
.slx{background:#7a72bd!important;color:#fff;font-family:Nunito,ui-rounded,system-ui,sans-serif}
.slx button{font-family:inherit;cursor:pointer}.slx svg{display:block}
.slx *{-webkit-tap-highlight-color:transparent}
#stage>.stat.slst{gap:4px 20px}
.slst span,.slst b{display:inline-flex;align-items:center;gap:6px}.slst svg{width:24px;height:24px}
.slst b{min-width:1.2em;font-variant-numeric:tabular-nums;font-size:18px}
.slst .bells{gap:2px}.slst .bells i{display:block;font-size:0;transition:transform .3s}.slst .bells i.off{filter:none;opacity:1;--k:#d9d3ea;--k2:#c0b8d8;transform:scale(.86)}
.slst .mz{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:0;background:#ece4ff;color:#6b35c8}.slst .mz[aria-pressed=false]{background:#e9e6f0;color:#9a94b0;position:relative}.slst .mz[aria-pressed=false]:after{content:"";position:absolute;width:26px;height:3px;border-radius:2px;background:#e8415a;transform:rotate(-45deg)}
.slx .bn{position:absolute;z-index:2;left:50%;top:14px;transform:translateX(-50%);width:min(430px,62%);height:26px;opacity:0;transition:opacity .4s;pointer-events:none}.slx.rijdt .bn{opacity:1}
.slx .bn .ln{position:absolute;inset:6px 0;border-radius:9px;background:rgba(34,22,84,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}.slx .bn .vl2{position:absolute;left:0;top:6px;bottom:6px;width:calc(var(--p,0)*100%);border-radius:9px;background:linear-gradient(90deg,#ff8fb1,#ffc23c)}
.slx .bn .kop{position:absolute;top:-5px;left:calc(var(--p,0)*100%);width:44px;height:36px;margin-left:-22px;filter:drop-shadow(0 2px 2px rgba(20,10,60,.4))}.slx .bn .vlag{position:absolute;right:-13px;top:-6px;width:28px;height:34px}
.slx .bn .mt{position:absolute;left:50%;top:30px;transform:translateX(-50%);font:700 26px/1 Fredoka,sans-serif;text-shadow:0 2px 6px rgba(30,16,80,.7);white-space:nowrap}
.slx .bn.eind .ln,.slx .bn.eind .vl2,.slx .bn.eind .kop,.slx .bn.eind .vlag{display:none}.slx .bn.eind .mt{top:0;font-size:34px}.slx .bn:not(.eind) .mt{display:none}
.slx .sledov{background:none;justify-content:flex-end;padding:16px 22px max(20px,env(safe-area-inset-bottom));gap:12px;color:#fff}
.slx .sledov:before{content:"";position:absolute;inset:auto 0 0;height:min(64%,420px);background:linear-gradient(transparent,rgba(38,22,96,.0) 10%,rgba(38,22,96,.62));z-index:-1;pointer-events:none}
.slx h3.ttl{font:700 clamp(28px,4vw,50px)/1.05 Fredoka,sans-serif;margin:0;letter-spacing:-.01em;color:#fff;text-shadow:0 2px 0 #c9b8ff,0 4px 0 #6a45c0,0 9px 18px rgba(30,10,90,.55)}
.slx .hvs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;width:min(100%,1180px)}
.slx .hv{position:relative;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:1/1.02;max-height:210px;width:100%;padding:0;border:0;border-radius:24px;overflow:hidden;text-align:left;color:#fff;background:#4a3a90 center/cover;box-shadow:0 0 0 4px #fff,0 9px 0 -1px #b9a6ee,0 18px 26px rgba(24,10,70,.4);transition:transform .18s cubic-bezier(.3,.1,.4,1.6)}
.slx .hv:not(:disabled):hover,.slx .hv:focus-visible{transform:translateY(-6px) scale(1.02);outline:none}.slx .hv:focus-visible{box-shadow:0 0 0 4px #fff,0 0 0 9px #ffc23c,0 18px 26px rgba(24,10,70,.4)}
.slx .hv.cur{box-shadow:0 0 0 5px #ffc23c,0 10px 0 0 #d1851a,0 18px 26px rgba(24,10,70,.4)}
.slx .hv .tk{padding:34px 13px 12px;background:linear-gradient(transparent,rgba(30,14,80,.86) 62%)}.slx .hv b{display:block;font:600 19px/1.1 Fredoka,sans-serif}.slx .hv small{display:block;font-size:13px;font-weight:700;line-height:1.25;opacity:.95;margin-top:2px}
.slx .hv .nr{position:absolute;left:10px;top:10px;min-width:34px;height:34px;padding:0 9px;border-radius:17px;display:grid;place-items:center;background:#fff;color:#5a2fb5;font:700 18px Fredoka,sans-serif}.slx .hv .strs{position:absolute;right:10px;top:12px;display:flex;gap:1px;filter:drop-shadow(0 2px 2px rgba(20,5,60,.5))}.slx .strs svg{width:22px;height:22px;color:rgba(255,255,255,.45)}.slx .strs .on svg{color:#ffc93c}
.slx .hv:disabled{cursor:default;filter:saturate(.45) brightness(.82)}.slx .hv .dicht{position:absolute;left:50%;top:38%;width:46px;height:46px;transform:translate(-50%,-50%);padding:9px;border-radius:50%;background:rgba(74,48,150,.82)}
.slx .kn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 26px;border:0;border-radius:27px;font:600 19px Fredoka,sans-serif;color:#fff;background:linear-gradient(#ff8a66,#f7573a);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 6px 0 #b9361f,0 12px 18px rgba(30,10,80,.35);transition:transform .1s}.slx .kn:active{transform:translateY(4px)}.slx .kn.b{background:linear-gradient(#8f6bf5,#6a40dd);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 6px 0 #43229c,0 12px 18px rgba(30,10,80,.35)}.slx .kn svg{width:28px;height:28px}.slx .kn:focus-visible,.slx .cta:focus-visible,.slx .btn:focus-visible{outline:4px solid #ffc23c;outline-offset:3px}
.slx .ovrow{gap:14px;align-items:center}.slx .kop2{display:flex;width:min(100%,1180px);align-items:flex-end;justify-content:space-between;gap:16px;text-align:left}
.slx .sledov.rd{justify-content:flex-end;padding-bottom:clamp(22px,5vh,54px)}.slx .sledov.rd:before{height:64%;background:linear-gradient(0deg,rgba(38,20,104,.86),rgba(48,26,120,.62) 55%,transparent)}
.slx .sledov.rd h3{font:700 clamp(30px,5vw,54px)/1.05 Fredoka,sans-serif;text-shadow:0 2px 0 #c9b8ff,0 4px 0 #6a45c0,0 9px 18px rgba(30,10,90,.55)}.slx .sledov.rd .bigstars{font-size:74px;display:flex;gap:6px}.slx .bigstars span{animation:slst .5s cubic-bezier(.3,.1,.4,1.7) both}.slx .bigstars span:nth-child(2){animation-delay:.18s;transform-origin:50% 80%;font-size:1.15em}.slx .bigstars span:nth-child(3){animation-delay:.36s}@keyframes slst{from{transform:scale(0) rotate(-50deg)}}
.slx .sledov.rd p{max-width:520px;font-size:18px;text-shadow:0 1px 6px rgba(30,10,80,.6)}
.slx .cta{min-height:56px;font:600 20px Fredoka,sans-serif;background:linear-gradient(#ff8a66,#f7573a);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 6px 0 #b9361f}.slx .btn{min-height:50px;background:linear-gradient(#8f6bf5,#6a40dd);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 5px 0 #43229c;font-weight:800;font-size:16px}
.slx .stoast{top:52px;padding:10px 20px;border-radius:22px;font:600 19px/1.25 Fredoka,sans-serif;color:#3a2470;background:#fffdf7;box-shadow:0 0 0 4px rgba(255,255,255,.35),0 8px 20px rgba(30,12,90,.35)}.slx .stoast.bad{background:#ffe3f3;color:#a0186a}.slx .stoast.good{background:#e4fff1;color:#0c6b4a}
.slx .steer{width:78px;height:78px;padding:20px;background:rgba(255,255,255,.28);box-shadow:inset 0 0 0 3px rgba(255,255,255,.75),0 6px 16px rgba(30,12,90,.3);bottom:max(18px,env(safe-area-inset-bottom));color:#fff;opacity:0;transition:opacity .3s}.slx.rijdt .steer{opacity:1}.slx .steer.wijs{animation:slhl 1.4s ease-in-out infinite;background:rgba(255,255,255,.55);color:#5a2fb5}.slx .steer.aan{background:rgba(255,255,255,.62);color:#5a2fb5}.slx:not(.rijdt) .steer{pointer-events:none}
.slx .rocket{display:flex;width:92px;height:92px;bottom:max(18px,env(safe-area-inset-bottom));background:conic-gradient(#ffc23c calc(var(--p,0)*1turn),rgba(255,255,255,.35) 0);box-shadow:0 8px 18px rgba(30,12,90,.35);opacity:0;pointer-events:none;transition:opacity .3s}.slx.rijdt .rocket{opacity:1;pointer-events:auto}.slx .rocket[hidden]{display:none}.slx .rocket:before{content:"";position:absolute;inset:8px;border-radius:50%;background:radial-gradient(circle at 35% 25%,#8a68f0,#4b2aa8)}.slx .rocket svg{position:relative;width:46px;height:46px}.slx .rocket .vl{opacity:.0}.slx .rocket.ready .vl,.slx .rocket.go .vl{opacity:1}.slx .rocket small{position:absolute;bottom:-6px;background:#fff;color:#4b2aa8;font-size:13px;padding:2px 9px;border-radius:10px;white-space:nowrap}.slx .rocket.go{background:#ff7a2b}
@media not ((hover:hover) and (pointer:fine)){.slx .rocket{bottom:calc(max(18px,env(safe-area-inset-bottom)) + 96px)}}
.slx .hulp{position:absolute;z-index:2;left:50%;bottom:17%;transform:translateX(-50%);display:flex;gap:min(330px,46vw);pointer-events:none;opacity:0;transition:opacity .4s}.slx .hulp.in{opacity:1}.slx .hulp i{display:grid;place-items:center;width:66px;height:66px;border-radius:18px;background:#fff;color:#5a2fb5;box-shadow:0 7px 0 #b9a6ee,0 14px 22px rgba(24,10,70,.4);animation:slhl 1.4s ease-in-out infinite}.slx .hulp i+i{animation-delay:.7s}.slx .hulp svg{width:34px}@keyframes slhl{0%,50%,100%{transform:none}25%{transform:translateY(6px);box-shadow:0 1px 0 #b9a6ee}}
.slx .snelh{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 46%,transparent 46%,rgba(255,240,255,.42));}.slx.zoef .snelh{opacity:1}
.slx .pijn{position:absolute;inset:0;z-index:1;pointer-events:none;box-shadow:inset 0 0 120px 30px rgba(190,220,255,.95);opacity:0}.slx .pijn.in{animation:slpn .7s ease-out}@keyframes slpn{from{opacity:1}}
.slx .sask{background:none;align-items:center;justify-content:flex-end;padding:18px clamp(14px,5vw,80px)}.slx .sask[hidden]{display:none}.slx .sask .card{max-width:480px;border-radius:30px;padding:22px;box-shadow:0 0 0 5px rgba(255,255,255,.5),0 24px 50px rgba(24,10,70,.45);animation:slkr .35s cubic-bezier(.3,.1,.4,1.4)}@keyframes slkr{from{transform:translateY(40px) scale(.92);opacity:0}}
.slx .sask.ln{justify-content:flex-start}.slx .sask .q{position:relative;background:#e3f2ff;border-radius:22px 22px 22px 6px;padding:16px 18px;font-size:23px}.slx .sask .opts{gap:10px}.slx .sask .opts button{min-height:54px;border-radius:18px;font-size:17px;border:3px solid #e4dcf5;padding:8px 16px}.slx .sask .opts .sb{display:flex;align-items:center;gap:10px;background:linear-gradient(#e9f6ff,#cfe9fd);border-color:#8fc8f0}.slx .sask .sb svg{width:32px;flex:none}.slx .sask .read{display:inline-flex;gap:8px;align-items:center}.slx .sask .read svg{width:24px}.slx .sask .fb{font-size:19px}.slx .sask .mn{font:600 24px Fredoka,sans-serif;color:#6a40dd;margin:0 0 6px}.slx .sask .mn.fout{color:#d8432a}
.slx .shop{width:min(54%,620px);padding:18px 20px 20px;background:linear-gradient(90deg,rgba(255,250,240,.97),#fff7ea);box-shadow:-10px 0 40px rgba(24,10,70,.35);gap:14px;border-radius:34px 0 0 34px}.slx .shead h3{color:#4b2aa8;font-size:30px}.slx .wallet{font:600 20px Fredoka,sans-serif;gap:8px}.slx .wallet span{background:#fff;border-radius:20px;padding:5px 14px 5px 8px;box-shadow:inset 0 0 0 2px #eadff8}.slx .wallet svg{width:26px}
.slx .sgrid{grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}.slx .up{border:0;border-radius:24px;padding:0 0 12px;overflow:hidden;box-shadow:inset 0 0 0 2px #eadff8,0 5px 0 #eadff8;gap:5px}.slx .up .pl{height:78px;padding:8px;background:linear-gradient(#5d3fc0,#8f6bf0)}.slx .up .pl svg{height:62px;margin:0 auto;overflow:visible}.slx .up h4{padding:6px 14px 0;font:600 18px/1.1 Fredoka,sans-serif}.slx .up p{padding:0 14px;font-size:14px;color:#554f78}.slx .up button{margin:4px 12px 0;min-height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;gap:7px;font:600 17px Fredoka,sans-serif;background:linear-gradient(#4fd6b0,#25a883);box-shadow:0 4px 0 #177a5e}.slx .up button svg{width:22px}.slx .up button:disabled{background:#e9e5f3;color:#77718f;box-shadow:none}.slx .up.max .pl{background:linear-gradient(#f2a51e,#ffcf5a)}.slx .up.max button{background:#fff3d1;color:#8a5a00}.slx .pips i{width:12px;height:12px}
.slx .kleuren{color:#4b2aa8;gap:12px}.slx .kleuren button{width:52px;height:52px;border-width:4px;display:grid;place-items:center;font-size:14px;background-image:radial-gradient(circle at 32% 26%,rgba(255,255,255,.75),transparent 38%)}.slx .kleuren button[aria-pressed=true]{box-shadow:0 0 0 4px #ffc23c,0 0 0 7px #4b2aa8}.slx .kleuren button:disabled{opacity:.55}
.slx .shop .deal{border-radius:22px;font:700 18px Fredoka,sans-serif}
@media(max-width:1000px) and (min-width:641px){.slx .hvs{gap:9px}.slx .hv b{font-size:16px}.slx .hv .tk{padding:26px 10px 9px}}
@media(max-width:640px){#stage>.stat.slst{gap:2px 12px;justify-content:space-between}.slst b{font-size:16px}.slst .bells svg{width:20px}
 .slx .sledov{padding:10px 12px max(12px,env(safe-area-inset-bottom));gap:10px}.slx .hvs{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px}.slx .hv{aspect-ratio:auto;height:96px;border-radius:20px}.slx .hv .tk{padding:24px 12px 9px}.slx .hv b{font-size:17px}.slx .hv small{display:none}.slx .hv .nr{min-width:28px;height:28px;font-size:15px;left:8px;top:8px}.slx .kop2{align-items:center}.slx h3.ttl{font-size:27px}.slx .kn{min-height:48px;padding:0 18px;font-size:17px}
 .slx .shop{width:100%;top:38%;border-radius:30px 30px 0 0;padding:14px 12px}.slx .shead h3{font-size:24px}.slx .sgrid{grid-template-columns:1fr 1fr;gap:10px}.slx .up h4{font-size:16px;padding:6px 10px 0}.slx .up p{padding:0 10px;font-size:13px}.slx .up .pl{height:64px}.slx .up .pl svg{height:50px}
 .slx .sask,.slx .sask.ln{align-items:flex-end;justify-content:center;padding:12px}.slx .sask .card{padding:16px}.slx .sask .q{font-size:19px;padding:12px 14px}.slx .sask .opts button{min-height:48px;font-size:16px}.slx .sledov.rd .bigstars{font-size:60px}.slx .stoast{font-size:17px;width:max-content;max-width:88%}.slx .hulp{bottom:20%}.slx .bn{width:70%}}
@media(max-height:480px){.slx .sledov{padding:8px 14px 10px;gap:14px}.slx .hv{height:92px!important}.slx .hvs{grid-template-columns:repeat(6,minmax(0,1fr))}.slx .hv{aspect-ratio:auto;height:104px;border-radius:18px}.slx .hv small,.slx .hv .nr{display:none}.slx .hv b{font-size:15px}.slx .hv .strs svg{width:17px}.slx h3.ttl{font-size:26px}.slx .kn{min-height:44px;font-size:16px;padding:0 16px}.slx .sledov.rd{justify-content:center;gap:5px;padding-left:48%}.slx .sledov.rd:before{height:100%;background:linear-gradient(270deg,rgba(38,20,104,.84),rgba(48,26,120,.6) 45%,transparent 72%)}.slx .sledov.rd h3{font-size:28px}.slx .sledov.rd .bigstars{font-size:44px}.slx .sledov.rd p{font-size:15px;margin:0}.slx .cta,.slx .btn{min-height:44px}.slx .steer{width:66px;height:66px;padding:16px}.slx .sask .card{padding:12px 16px;max-width:430px;border-radius:22px}.slx .sask .who{margin-bottom:4px}.slx .sask .who svg{display:none}.slx .sask .q{font-size:17px;padding:9px 12px;margin-bottom:7px}.slx .sask .opts{gap:6px}.slx .sask .opts button{min-height:44px;font-size:15px;padding:4px 12px}.slx .sask .row3{margin-top:4px}.slx .hulp{bottom:5%}.slx .stoast{top:40px;font-size:16px}.slx .bn{top:8px}
 @media not ((hover:hover) and (pointer:fine)){.slx .rocket{width:74px;height:74px;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 84px)}}}
@media(prefers-reduced-motion:reduce){.slx *{animation:none!important;transition:none!important}}
`;

/* ---------- het spel ---------- */
G.slee=(el,opnieuw)=>{
 const box=el.closest('.box');box?.classList.add('wide');
 let best=0;try{best=+localStorage.getItem('kl-slee-best')||0}catch{}
 const PIJL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.500 4L7.500 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',PIJLR=PIJL.replace('<path','<path transform="matrix(-1 0 0 1 24 0)"');
 el.innerHTML=`<div class="stat slst"><span aria-label="Knikkers">${IC.knikker}<b id="sk">0</b></span><span aria-label="Hartjes">${IC.hart}<b id="sh">0</b></span><span class="bells" id="sl" role="img" aria-label="Nog 3 belletjes"></span><button class="mz" id="smu" aria-pressed="true" aria-label="Kerstmuziek">${IC.noot}</button></div>
 <div class="sledwrap slx" id="sw"><style>${CSS}</style><div class="snelh"></div><div class="pijn"></div>
 <div class="bn" id="bn"><div class="ln"></div><div class="vl2"></div><svg class="vlag" viewBox="0 0 28 34" aria-hidden="true"><path d="M5 33V3" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M5 3h21l-5 7 5 7H5z" fill="#ff5c5c"/><path d="M5 3h7v7H5zM12 10h7v7h-7z" fill="#fff"/></svg><svg class="kop" viewBox="0 0 44 36" aria-hidden="true"><path d="M6 12q2 9 8 9h16q6 0 6-9l3-1q2 15-8 16H14Q4 27 3 12z" fill="#e8243c"/><path d="M3 31h31q8 0 7-8" stroke="#ffc23c" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M15 16l-3-12 6 6h8l6-6-3 12q-7 6-14 0z" fill="#fff"/><circle cx="19" cy="13" r="2.600" fill="#4b2aa8"/><circle cx="26" cy="13" r="2.600" fill="#4b2aa8"/></svg><div class="mt"><span id="sm">0</span> m</div></div>
 <div class="hulp" id="hp"><i>${PIJL}</i><i>${PIJLR}</i></div>
 <button class="steer l" data-s="-1" aria-label="Naar links">${PIJL}</button><button class="steer r" data-s="1" aria-label="Naar rechts">${PIJLR}</button>
 <button class="rocket" id="srk" hidden aria-label="Raket">${IC.raket}<small id="srn"></small></button>
 <div class="stoast" id="stt" role="status" aria-live="polite"></div>
 <div class="sledov" id="so"></div>
 <div class="shop" id="shp" hidden role="dialog" aria-label="Sleewerkplaats"></div>
 <div class="sask" id="sq" hidden role="dialog" aria-modal="true" aria-label="Berichtje van een sneeuwpop"><div class="card" id="sqc"></div></div></div>`;
 const $$=s=>el.querySelector(s),sw=$$('#sw'),so=$$('#so'),timers=[];let S=null,dicht=false;
 const straks=(f,ms)=>timers.push(setTimeout(()=>{if(!dicht)f()},ms));
 const bells=(n,mx=3)=>{const q=$$('#sl');if(q.dataset.n==n+'/'+mx)return;q.dataset.n=n+'/'+mx;q.innerHTML=Array.from({length:mx},(_,i)=>`<i class="${i<n?'':'off'}">${IC.bel}</i>`).join('');q.setAttribute('aria-label',`Nog ${n} belletjes`)};bells(3);
 const mus=kerstMuziek();let musOn=true,started=false;try{musOn=localStorage.getItem('kl-muziek')!=='uit'}catch{}
 const musBtn=()=>{const b=$$('#smu');b.setAttribute('aria-pressed',musOn);b.title=musOn?'Muziek uitzetten':'Muziek aanzetten'};musBtn();
 $$('#smu').onclick=()=>{musOn=!musOn;try{localStorage.setItem('kl-muziek',musOn?'aan':'uit')}catch{}musBtn();kl().klik();if(musOn&&started)mus.start();else mus.stop()};
 const stt=$$('#stt');let tT=0;const toast=(m,k='',ms=2600)=>{stt.textContent=m;stt.className='stoast show '+k;clearTimeout(tT);tT=setTimeout(()=>stt.className='stoast',ms)};
 const DE={'pinguïn':'De pinguïn','haasje':'Het haasje'},de=v=>(DE[v]||'Een vriendje');
 let stuurde=false;
 const event=(e,v)=>{
  if(e=='nepHint')toast('Knippert het en is het GRATIS? Nep! Ontwijk het.','',3000);
  else if(e=='nep')toast(v?`Nep-pakje! ${v} knikker${v>1?'s':''} kwijt. Te mooi om waar te zijn.`:'Nep-pakje! Te mooi om waar te zijn.','bad',3000);
  else if(e=='dodged'){if(v<=3||v%5==0)toast('Goed gezien, dat was nep!','good',1800)}
  else if(e=='friendHint')toast(`${de(v)} zit vast. Rij erlangs!`);
  else if(e=='rocketReady')toast('De raket is klaar!','good',1800);
  else if(e=='helped')toast(`${de(v)} is vrij!`,'good',1600);
  else if(e=='bots'){const p=$$('.pijn');p.classList.remove('in');void p.offsetWidth;p.classList.add('in')}
 };
 const VR=[
  {q:'Hoi! Ik ben je nieuwe vriend. Waar woon jij?',o:[['Ik vertel waar ik woon',0],['Ik vraag het eerst aan een volwassene die ik vertrouw',2],['Ik zeg niks en rij door',1]],f:['Waar je woont vertel je niet aan iemand die je niet kent. Vraag het eerst aan een volwassene die je vertrouwt.','Goed zo! Je hoeft niet te antwoorden als je iemand niet kent.','Super! Twijfel je? Vraag het aan een volwassene die je vertrouwt.']},
  {q:'Geef mij je wachtwoord, dan krijg je een gouden slee!',o:[['Oké, hier is het',0],['Nee, mijn wachtwoord is geheim',2]],f:['Je wachtwoord is alleen van jou (en van de volwassene die op je let). Een gouden slee is een trucje.','','Precies! Je wachtwoord geef je aan niemand, ook niet voor een cadeautje.']},
  {q:'Klik op deze link voor GRATIS knikkers!!!',o:[['Ik klik snel!',0],['Ik klik niet, dat is vast nep',2],['Ik vraag het aan een volwassene',2]],f:['Pas op! Links met GRATIS zijn vaak nep. Te mooi om waar te zijn.','','Slim! Klinkt iets te mooi om waar te zijn? Dan is het vaak nep.']},
  {q:'Stuur me eens een foto van jezelf!',o:[['Ik stuur een foto',0],['Nee, ik ken jou niet',2],['Ik vertel het aan een volwassene die ik vertrouw',2]],f:['Foto’s van jezelf stuur je niet naar iemand die je niet kent. Praat erover met een volwassene die je vertrouwt.','','Heel goed! Een foto van jezelf stuur je alleen als een volwassene die je vertrouwt het goed vindt.']},
  {q:'Dit is ons geheimpje hoor. Aan niemand vertellen!',o:[['Oké, ik zeg niks',0],['Ik vertel het toch aan een volwassene die ik vertrouw',2]],f:['Een geheimpje dat raar voelt, mag je altijd vertellen aan een volwassene die je vertrouwt.','','Goed zo! Zo’n geheimpje mag je altijd vertellen. Daar word je nooit boos om aangekeken.']},
  {nosb:1,q:'In de groepsapp lacht iedereen om Sam. Doe je mee?',o:[['Ik lach mee',0],['Ik stuur Sam iets liefs',2],['Ik vertel het aan de juf of meester',2]],f:['Uitlachen doet pijn, ook online. Wees lief voor elkaar, ook in een app.','','Wat lief! Zo zorg je voor elkaar, ook online.']},
  {q:'Kijk dit enge filmpje eens!',o:[['Ik kijk het helemaal',0],['Ik klik het weg en praat erover met een volwassene',2]],f:['Iets eng of naar gezien? Klik het weg en praat erover met een volwassene die je vertrouwt. Het is nooit jouw schuld.','','Goed gedaan! Iets naars klik je weg, en je praat erover met een volwassene die je vertrouwt.']}
 ];
 let vOrder=shuffle(VR.map((_,i)=>i)),vI=0;const sq=$$('#sq'),sqc=$$('#sqc');
 const say=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='nl-NL';u.rate=.95;speechSynthesis.speak(u)}catch{}},stil=()=>{try{speechSynthesis.cancel()}catch{}};
 const POP='<svg width="46" height="50" viewBox="0 0 40 44" aria-hidden="true"><circle cx="20" cy="33" r="10" fill="#fff" stroke="#b9c8ec" stroke-width="2"/><circle cx="20" cy="17" r="8" fill="#fff" stroke="#b9c8ec" stroke-width="2"/><circle cx="16" cy="15" r="3.200" fill="#2a2440"/><circle cx="24" cy="15" r="3.200" fill="#2a2440"/><path d="M19 14h2v2h-2z" fill="#2a2440"/><path d="M20 18l7 1.500-7 1.500z" fill="#ff9a2e"/><rect x="13" y="2" width="14" height="7" rx="1.500" fill="#2a2440"/><rect x="13" y="6" width="14" height="2.400" fill="#8a3fd1"/><rect x="9.500" y="8" width="21" height="2.800" rx="1.400" fill="#2a2440"/></svg>',LEES=`<button class="read" id="sqr">${IC.oor}Voorlezen</button>`;
 const ask=()=>{
  const v=VR[vOrder[vI++%VR.length]];if(vI%VR.length==0)vOrder=shuffle(vOrder);const opts=shuffle(v.o.map((o,i)=>[o[0],o[1],i]));
  sqc.innerHTML=`<div class="who">${POP}<span>Berichtje van een onbekende sneeuwpop</span></div><p class="q">${v.q}</p><div class="opts">${opts.map(([t,_,i])=>`<button data-a="${i}">${t}</button>`).join('')}${v.nosb?'':`<button class="sb" data-sb="1">${IC.sneeuwbal}<span>Gooi een sneeuwbal en blokkeer hem!</span></button>`}</div><div class="row3">${LEES}</div>`;
  straks(()=>{sq.hidden=false;sqc.querySelector('[data-a]')?.focus()},450);let klaar=false;
  sqc.querySelector('#sqr').onclick=()=>say(v.q+'. '+opts.map((o,i)=>(i+1)+': '+o[0]).join('. '));
  const uitslag=(kop,txt,h,fout)=>{sqc.innerHTML=`<p class="mn${fout?' fout':''}">${kop}</p><p class="fb">${txt}</p><div class="row3">${LEES}<button class="cta" id="sqgo">Verder rijden${h?` +${h} ${IC.hart.replace('<svg','<svg width="24"')}`:''}</button></div>`;sq.hidden=false;sqc.querySelector('#sqr').onclick=()=>say(txt);const g=sqc.querySelector('#sqgo');g.focus();g.onclick=()=>{if(g.disabled)return;g.disabled=true;stil();sq.hidden=true;S?.resume(h);sw.focus()}};
  const sb=sqc.querySelector('[data-sb]');if(sb)sb.onclick=()=>{if(klaar)return;klaar=true;sq.hidden=true;S?.snowball(()=>uitslag('Raak!','Iemand die rare dingen vraagt, mag je altijd blokkeren. Praat er daarna ook even over met een volwassene die je vertrouwt.',2))};
  sqc.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(klaar)return;klaar=true;const sc=v.o[+b.dataset.a][1];if(sc)kl().goed(3+sc);else{kl().mis();feel('verdrietig',1.5)}uitslag(sc==2?'Helemaal goed!':sc?'Goed zo!':'Oei, liever niet!',sc==2?v.f[2]:sc==1?v.f[1]:v.f[0],sc,!sc)})};
 /* sleewerkplaats */
 const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 let up=Object.assign({kleur:'rood',kl:['rood']},LS('kl-slee2-up',{}));
 const SHOP=[
  {id:'lampjes',t:'Kerstlampjes',c:[30,80,200],d:['Gekleurde lichtjes rond je slee.','Koplampen: je ziet verder vooruit.','Disco-slee! Alles knippert.']},
  {id:'spoiler',t:'Zuurstok-spoiler',c:[60,150],d:['Je stuurt strakker.','Nog strakker, met gouden sterren.']},
  {id:'raket',t:'Vuurwerkraket',c:[100,180],d:['Pak 10 knikkers en zoef door kerstballen heen!','Laadt sneller (6 knikkers) en duurt langer.']},
  {id:'magneet',t:'Slimme magneet',c:[120,220],d:['Trekt knikkers aan. Nep-pakjes niet, hij is slim!','Trekt van nog verder.']},
  {id:'bel',t:'Gouden kerstbel',c:[90],d:['Een extra belletje: je mag 4 keer botsen.']},
  {id:'rendier',t:'Rendierspan',c:[250],d:['Twee rendieren: een vliegende start!']},
  {id:'vriend',t:'Vriendenslee',c:[6],h:1,d:['Een pinguïn rijdt mee en vangt knikkers naast je.']},
  {id:'spoor',t:'Regenboogspoor',c:[70],d:['Een regenboog achter je slee.']}];
 const KLEUR=[['rood',0,'#d6283b'],['blauw',40,'#2f7fe0'],['paars',40,'#8a3fd1'],['goud',60,'#e0a21a']];
 const shp=$$('#shp'),BANK=Object.assign({k:0,h:0},LS('kl-slee2-bank',{})),saveBank=()=>SV('kl-slee2-bank',BANK);
 function renderShop(msg){
  const y=shp.scrollTop;shp.innerHTML=`<div class="shead"><h3>Sleewerkplaats</h3><div class="wallet"><span>${IC.knikker} ${BANK.k}</span><span>${IC.hart} ${BANK.h}</span></div></div>
  <div class="kleuren"><span>Kleur</span>${KLEUR.map(([n,c,hx])=>{const own=up.kl.includes(n);return `<button data-kl="${n}" style="background-color:${hx}" aria-pressed="${up.kleur==n}" aria-label="${n}${own?'':', '+c+' knikkers'}" ${!own&&BANK.k<c?'disabled':''}>${own?'':c}</button>`}).join('')}</div>
  <div class="sgrid">${SHOP.map(u=>{const lv=up[u.id]||0,mx=u.c.length,cost=u.c[lv],cur=u.h?'h':'k',can=lv<mx&&BANK[cur]>=cost;return `<div class="up${lv>=mx?' max':''}"><div class="pl"><svg viewBox="0 0 120 68" aria-hidden="true">${KUNST[u.id]}</svg></div><h4>${u.t}<span class="pips">${mx>1?u.c.map((_,i)=>`<i class="${i<lv?'on':''}"></i>`).join(''):''}</span></h4><p>${u.d[Math.min(lv,mx-1)]}</p><button data-buy="${u.id}" ${lv>=mx||!can?'disabled':''} aria-label="${u.t} ${lv>=mx?'gekocht':`${lv?'verbeteren':'kopen'} voor ${cost} ${u.h?'hartjes':'knikkers'}`}">${lv>=mx?'Gekocht!':`${lv?'Verbeter':'Koop'} ${u.h?IC.hart:IC.knikker} ${cost}`}</button></div>`}).join('')}</div>
  <div class="deal${up.deal?' done':''}">${up.deal?'Moni weet het: knipperende SUPER DEALS zijn meestal een trucje.':'SUPER MEGA DEAL!!! ALLES GRATIS!!!<br><button id="dlb">KLIK HIER SNEL!!!</button>'}</div>
  <div class="ovrow"><button class="kn" id="sgo2">${cur>=0?`Rijden: ${HV[cur].n}`:'Klaar, rijden!'}</button><button class="kn b" id="shl2">Heuvels</button></div><div class="reset" id="rs"><button id="rsb">Alles opnieuw beginnen</button></div>`;shp.scrollTop=y;
  if(msg)toast(msg,'good');
  shp.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const u=SHOP.find(q=>q.id==b.dataset.buy),lv=up[u.id]||0,cost=u.c[lv],c=u.h?'h':'k';if(lv>=u.c.length||BANK[c]<cost)return;BANK[c]-=cost;saveBank();up[u.id]=lv+1;SV('kl-slee2-up',up);S?.setUp(up);kl().ster(lv);fx('rinkel.wav',{vol:.45});feel('juichen',1.5);renderShop(`${u.t} ${lv?'verbeterd':'gekocht'}!`)});
  shp.querySelectorAll('[data-kl]').forEach(b=>b.onclick=()=>{const n=b.dataset.kl,[_,c]=KLEUR.find(q=>q[0]==n);if(!up.kl.includes(n)){if(BANK.k<c)return;BANK.k-=c;saveBank();up.kl.push(n)}up.kleur=n;SV('kl-slee2-up',up);S?.setUp(up);kl().plop();renderShop()});
  const dlb=shp.querySelector('#dlb');if(dlb)dlb.onclick=()=>{BANK.k+=5;saveBank();up.deal=1;SV('kl-slee2-up',up);feel('knipoog',2);kl().ontdek();renderShop();toast('Haha! Zulke SUPER DEALS zijn bijna altijd een trucje. Nu weet jij dat ook. Hier zijn 5 echte knikkers!','good',5200)};
  shp.querySelector('#sgo2').onclick=()=>{shp.hidden=true;go()};shp.querySelector('#shl2').onclick=()=>{shp.hidden=true;S?.shop(false);kl().klik();picker('Kies een heuvel')};
  shp.querySelector('#rsb').onclick=()=>{const r=shp.querySelector('#rs');r.innerHTML='<span>Alle knikkers, hartjes, upgrades en heuvels worden gewist. Zeker weten?</span><button id="rsy">Ja, wissen</button><button id="rsn">Nee</button>';r.querySelector('#rsn').onclick=()=>renderShop();r.querySelector('#rsy').onclick=()=>{BANK.k=0;BANK.h=0;saveBank();up={kleur:'rood',kl:['rood']};SV('kl-slee2-up',up);LVS={open:1,stars:{}};saveL();cur=0;S?.setUp(up);S?.wereld('oefen');renderShop('Alles staat weer op nul.')}}}
 function openShop(){kl().klik();so.hidden=true;shp.hidden=false;sw.classList.remove('rijdt','zoef');S?.menu();S?.shop(true);renderShop();shp.scrollTop=0;shp.querySelector('button:not([disabled])')?.focus({preventScroll:true})}
 /* de heuvels */
 const HV=[
  {n:'Oefenheuvel',w:'oefen',d:'Rustig oefenen',goal:300,v0:8,v1:11,k0:0,k1:.15,maxB:1,move:0,roll:.2,nep:false,s0:150,sg:0,f0:80,fg:150},
  {n:'Dennenbos',w:'bos',d:'Pas op voor nep-pakjes',goal:400,v0:9.5,v1:14,k0:.15,k1:.4,maxB:2,move:0,roll:.3,nep:true,s0:140,sg:200,f0:90,fg:140},
  {n:'IJsmeer',w:'ijs',d:'Spiegelglad!',goal:450,v0:10.5,v1:15.5,k0:.3,k1:.55,maxB:2,move:.22,roll:.3,nep:true,s0:120,sg:200,f0:70,fg:150,ice:1},
  {n:'Sneeuwstorm',w:'storm',d:'Koplampen helpen',goal:500,v0:11.5,v1:17.5,k0:.45,k1:.7,maxB:3,move:.32,roll:.4,nep:true,s0:150,sg:220,f0:100,fg:160},
  {n:'De grote Kerstberg',w:'berg',d:'Snel en vol kerstballen',goal:600,v0:13,v1:20.5,k0:.6,k1:.92,maxB:3,move:.42,roll:.6,nep:true,s0:160,sg:220,f0:110,fg:170}];
 const wer=i=>i>=0?HV[i].w:'wolk';
 let LVS=Object.assign({open:1,stars:{}},LS('kl-slee2-lvl',{}));const saveL=()=>SV('kl-slee2-lvl',LVS);let cur=Math.min(LVS.open,HV.length)-1;
 const STAR=n=>`<span class="strs" role="img" aria-label="${n} van 3 sterren">${[0,1,2].map(i=>`<i class="${i<n?'on':''}">${IC.ster}</i>`).join('')}</span>`;
 function picker(title){
  sw.classList.remove('rijdt','zoef');const eind=LVS.open>HV.length;so.className='sledov';so.hidden=false;S?.shop(false);S?.menu(wer(cur));
  const kaart=(i,n,d,open,extra)=>`<button class="hv${i==cur?' cur':''}" data-lv="${i}" ${open?'':'disabled'} style="background-image:url(${MED}k-${wer(i)}.webp)">${open?extra:`<span class="dicht">${IC.slot}</span>`}<span class="tk"><b>${n}</b><small>${d}</small></span></button>`;
  so.innerHTML=`<div class="kop2"><h3 class="ttl">${title}</h3><button class="kn b" id="sws">${IC.hamer}Werkplaats</button></div><div class="hvs">${HV.map((h,i)=>kaart(i,h.n,i<LVS.open?h.d:`Haal eerst ${HV[i-1].n}`,i<LVS.open,`<span class="nr">${i+1}</span>${STAR(LVS.stars[i]||0)}`)).join('')}${kaart(-1,'Eindeloze rit',eind?(best?`Record: ${best} m`:'Hoe ver kom jij?'):'Haal eerst alle heuvels',eind,'')}</div>`;
  so.querySelectorAll('[data-lv]').forEach(b=>{const i=+b.dataset.lv;b.onclick=()=>{cur=i;go()};if(matchMedia('(hover:hover)').matches)b.onpointerenter=()=>{if(!b.disabled&&!so.hidden)S?.wereld(wer(i))}});$$('#sws').onclick=openShop;(so.querySelector('.hv.cur:not([disabled])')||so.querySelector('.hv:not([disabled])'))?.focus({preventScroll:true})}
 const einde=o=>{so.className='sledov rd';sw.classList.remove('rijdt','zoef');roundEnd(so,o);const r=so.querySelector('.ovrow');for(const [id,t,f] of [['sws','Werkplaats',openShop],['shl','Heuvels',()=>{kl().klik();picker('Kies een heuvel')}]]){const b=document.createElement('button');b.className='btn';b.id=id;b.textContent=t;b.onclick=f;r.append(b)}};
 const win=({marbles,hearts,smart,lives,maxLives})=>{const i=cur,stars=1+(lives>=2?1:0)+(lives>=maxLives?1:0),bonus=10*(i+1);
  BANK.k+=marbles+bonus;BANK.h+=hearts;saveBank();LVS.stars[i]=Math.max(LVS.stars[i]||0,stars);const first=LVS.open==i+1;if(first)LVS.open=i+2;saveL();const last=i==HV.length-1;if(!last)cur=i+1;else if(first)cur=-1;S?.vuurwerk();mus.stop();
  straks(()=>{for(let q=0;q<stars;q++)straks(()=>kl().ster(q),q*180);einde({title:last?'Je bent de sleekampioen!':`${HV[i].n} gehaald!`,stars,body:`${marbles} knikkers, ${bonus} bonus${hearts?` en ${hearts} hartje${hearts==1?'':'s'}`:''}.${smart?` Je ontweek ${smart} nep-pakje${smart==1?'':'s'}.`:''}${last&&first?'<br>De eindeloze rit is nu open!':stars<3?'<br>Rij zonder botsen voor 3 sterren.':''}`,nextLabel:cur<0?'Eindeloze rit':last?'Nog een keer':`Naar ${HV[cur].n}`,next:go})},2300)};
 const over=({marbles,dist,hearts,smart})=>{BANK.k+=marbles;BANK.h+=hearts;saveBank();mus.stop();const rec=cur<0&&dist>best;if(rec){best=dist;try{localStorage.setItem('kl-slee-best',best)}catch{}}
  straks(()=>{if(rec)kl().win();einde({title:rec?'Nieuw record!':cur<0?'Bots, bots, bots!':'Je belletjes zijn op',body:`Je gleed <b>${dist}${cur>=0?' van de '+HV[cur].goal:''} meter</b> en houdt ${marbles} knikkers${hearts?` en ${hearts} hartje${hearts==1?'':'s'}`:''}.${smart?`<br>Je ontweek ${smart} nep-pakje${smart==1?'':'s'}. Slim!`:''}${cur<0&&!rec?`<br>Je record is ${best} meter.`:''}`,nextLabel:'Nog een keer',next:go})},1300)};
 const hud=({goal,marbles,dist,lives,hearts,maxLives,charge,boosting,chargeN,need})=>{if(!el.isConnected||!$$('#sk'))return;$$('#sk').textContent=marbles;$$('#sh').textContent=hearts;$$('#sm').textContent=dist;bells(lives,maxLives);const bn=$$('#bn');bn.classList.toggle('eind',!goal);bn.style.setProperty('--p',goal?Math.min(1,dist/goal):0);sw.classList.toggle('zoef',!!boosting);
  const rk=$$('#srk');rk.hidden=charge<0;if(charge>=0){rk.style.setProperty('--p',boosting?1:charge);$$('#srn').textContent=boosting?'Zoef!':charge>=1?'Klaar!':`nog ${need-chargeN}`;rk.classList.toggle('ready',charge>=1&&!boosting);rk.classList.toggle('go',!!boosting)}};
 try{S=rit(sw,{up,hud,over,win,event,ask,wereld:wer(cur),onFail:e=>{S=null;so.className='sledov rd';so.hidden=false;so.innerHTML=`<h3>Oeps</h3><p>3D lukte niet op dit apparaat${e?.message?' ('+e.message+')':''}.</p>`}})}catch(e){console.error(e);S=null}
 if(!S){so.className='sledov rd';so.innerHTML='<h3>Even geduld</h3><p>3D werkt (nog) niet. Sluit het spel en probeer het zo nog eens.</p>';return}
 kl().laad('glockenspiel','marimba','kalimba');
 let laatst=0;
 function go(){if(dicht||performance.now()-laatst<500)return;laatst=performance.now();so.hidden=true;shp.hidden=true;S?.start(cur>=0?HV[cur]:null,wer(cur));started=true;sw.classList.add('rijdt');if(musOn)mus.start();sw.focus();
  if(!stuurde){const st2=[...sw.querySelectorAll('.steer')],tik=getComputedStyle(st2[0]).display!='none',h=$$('#hp');straks(()=>{if(stuurde)return;if(tik)st2.forEach(b=>b.classList.add('wijs'));else h.classList.add('in')},900);straks(()=>{h.classList.remove('in');st2.forEach(b=>b.classList.remove('wijs'))},7000)}}
 picker('Kies een heuvel');straks(()=>{if(!so.hidden)so.querySelector('.hv.cur')?.focus({preventScroll:true})},80);
 const tryBoost=()=>{if(S?.state()!='run')return;if(!S.boost()){const c=S.rocket?.();if(c)toast(`Nog ${c.need-c.n} knikker${c.need-c.n==1?'':'s'}, dan is de raket vol!`,'',1500)}};
 $$('#srk').onclick=e=>{e.stopPropagation();tryBoost();sw.focus()};
 // sturen: toetsen, knoppen en tikken op links of rechts
 const keys={},ptr=new Map();
 const upd=()=>{let v=(keys.r?1:0)-(keys.l?1:0);for(const s of ptr.values())v+=s;v=kap(v,-1,1);S?.input(v);$$('.steer.l').classList.toggle('aan',v<0);$$('.steer.r').classList.toggle('aan',v>0);if(v&&sw.classList.contains('rijdt')&&!stuurde){stuurde=true;$$('#hp').classList.remove('in');sw.querySelectorAll('.steer').forEach(b=>b.classList.remove('wijs'))}};
 const kd=e=>{const q=e.key.toLowerCase(),rijdt=so.hidden&&shp.hidden&&sq.hidden;if(!rijdt&&!sq.hidden)return;
  if(q=='arrowleft'||q=='a'){if(!rijdt){wissel(-1,e);return}keys.l=1;upd();e.preventDefault()}else if(q=='arrowright'||q=='d'){if(!rijdt){wissel(1,e);return}keys.r=1;upd();e.preventDefault()}
  else if((q=='arrowup'||q=='w'||q==' ')&&rijdt){e.preventDefault();if(!e.repeat)tryBoost()}};
 const wissel=(d,e)=>{if(so.hidden||!shp.hidden)return;const l=[...so.querySelectorAll('.hv:not([disabled])')];if(!l.length)return;e.preventDefault();const i=l.indexOf(document.activeElement);const n=l[(i+d+l.length)%l.length];n.focus();S?.wereld(wer(+n.dataset.lv))};
 const ku=e=>{const q=e.key.toLowerCase();if(q=='arrowleft'||q=='a'){keys.l=0;upd()}else if(q=='arrowright'||q=='d'){keys.r=0;upd()}};
 const pd=e=>{if(!so.hidden||!sq.hidden||!shp.hidden||e.target.closest('.sledov,.sask,.shop,.rocket'))return;const b=e.target.closest('[data-s]'),rc=sw.getBoundingClientRect();ptr.set(e.pointerId,b?+b.dataset.s:(e.clientX<rc.left+rc.width/2?-1:1));try{sw.setPointerCapture(e.pointerId)}catch{}upd();e.preventDefault()};
 const pu=e=>{ptr.delete(e.pointerId);upd()};sw.tabIndex=-1;
 document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);sw.addEventListener('pointerdown',pd);sw.addEventListener('pointerup',pu);sw.addEventListener('pointercancel',pu);
 const blur=()=>{for(const q in keys)keys[q]=0;ptr.clear();upd()};addEventListener('blur',blur);
 G.slee._t={get S(){return S},go,picker,openShop,win,over,get cur(){return cur},set cur(v){cur=v},BANK,get LVS(){return LVS}};
 return()=>{dicht=true;const s0=S?.stats?.();if(s0?.running){BANK.k+=s0.marbles;BANK.h+=s0.hearts;saveBank()}timers.forEach(clearTimeout);clearTimeout(tT);stil();mus.stop();document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);removeEventListener('blur',blur);S?.dispose();S=null;box?.classList.remove('wide')};
};
