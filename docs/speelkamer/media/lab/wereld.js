/* Moni's Ontdeklab: de zwevende werelden. bouwWereld(i,S) zet eiland, werkplaats, lucht en sfeer neer en geeft plekken terug. */
import {mat,maak} from './modellen.js';
const {THREE,canvasTex}=window.Moni.kit,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,{sin,cos,abs,sqrt,max,min,random:rnd}=Math;
const glad=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const EZ=-6.4,A=6.6,B=4.5; // midden en stralen van het eiland
/* hoogte van het land: drie zachte terrassen, achteraan het hoogst */
export const hoog=(x,z)=>{const t=-(z-EZ)/B;return .85*glad(-.38,-.12,t)+1.05*glad(.22,.5,t)+.05*sin(x*1.7+z)*cos(z*1.3)};
const rand=a=>1+.05*sin(a*3+1)+.035*sin(a*7)+.02*cos(a*11);
const STIJL=[
 {lucht:'lucht1.jpg',gras:['#58a838','#3b8a34','#93c84c'],aarde:['#c98f5c','#a86d45','#8a5540'],pad:'#f1d9a4',spriet:['#3f9433','#9ccc50'],zon:['#ffedc8',2.7],hemel:['#cfe6ff','#8fb060',.72],vul:['#a9d8ff',.7],stof:['#fff6b8',.05,.25],hout:'#c98a4b'},
 {lucht:'lucht2.jpg',gras:['#eaf3ff','#c6dcf8','#fbfdff'],aarde:['#9fc4ee','#7f9fdc','#6b7fc4'],pad:'#cfe4fb',spriet:null,zon:['#ffd0c4',1.75],hemel:['#a9b8ff','#8f9ae0',.62],vul:['#7fa4ff',.8],stof:['#ffffff',.07,-.45],hout:'#a87a62'},
 {lucht:'lucht3.jpg',gras:['#c3bf52','#93a53f','#ecd473'],aarde:['#c47a4a','#a35c3c','#7e4638'],pad:'#f6dcae',spriet:['#a9ab44','#ecd06a'],zon:['#ffd29a',2.6],hemel:['#ffd9b8','#b07850',.68],vul:['#ff9a7a',.8],stof:['#ffd98a',.05,.35],hout:'#b8783f'},
 {lucht:'lucht4.jpg',gras:['#6a4fc0','#5a40ac','#8468dc'],aarde:['#4b3596','#3a2878','#2b1d5e'],pad:'#8f78ea',spriet:null,zon:['#dcd0ff',1.6],hemel:['#a89cff','#5a35b0',.95],vul:['#ff6fd0',1.1],stof:['#8ff0ff',.05,.3],hout:'#8a6ad0'}];
/* waar elk ding komt: [x, z, schaal, y boven de grond, beweging]. x schuift mee met de breedte van het scherm */
export const PLEK={
 wolk:[-1.85,-8.3,1.1,1.75,'drijf'],regen:[1.95,-8.1,1.1,1.15,'drijf'],regenboog:[0,-9.7,3.1,.1],bloem:[-1,-5.4,1.05,0],boom:[-2.9,-7.4,1.5,0],vogel:[0,-7,.85,2.3,'rond'],vijver:[1.35,-5.6,1.12,0],kikker:[2.75,-5.05,.85,0],bij:[-1,-5.2,.62,1.35,'zoem'],honing:[-3.25,-5,.95,0],appel:[2.9,-7.3,1.4,0],
 ijs:[-3.25,-5.05,1.05,0],sneeuw:[-.6,-8.6,1.1,1.75,'drijf'],sneeuwpop:[-1,-5.5,1.05,0],iglo:[2.45,-7.5,1.45,0],golf:[2.7,-4.75,1.1,-.1],vuur2:[1.15,-5.2,.95,0],bron:[-2.4,-7.5,1.3,0],ijsbeer:[.2,-7,1.15,0,'loop'],maan:[2.35,-10.5,1.25,2.2,'drijf'],noorderlicht:[-.4,-12.6,4.4,1],
 huis:[-2.7,-7.5,1.55,0],molen:[2.6,-8.4,1.75,0],ballon:[-1.2,-9.6,1.35,1.9,'drijf'],ijzer:[-3.2,-5.25,.95,0],stroom:[1.05,-7.2,1.05,0],glas:[-1.05,-4.95,.85,0],lamp:[-.75,-7,1.05,0],trein:[0,EZ,.95,0,'spoor'],computer:[1.2,-5,.95,0],raket:[3.05,-6.3,1.05,0],robot2:[2.65,-4.85,.95,0,'dans'],
 foto:[-3.25,-5.1,1,0],melding:[-1.1,-7.1,1.05,0],groep:[2.75,-7.1,1.2,0],film:[-2.6,-7.6,1.4,0],chatbot:[1.2,-5,1,0],kat:[2.65,-5,.95,0],stil:[1.1,-7,1.05,0],reclame:[2.4,-9.2,1.35,.2],nep:[-1.5,-9.3,1,2.15,'drijf'],rad:[.1,-9.4,2.1,0],loep:[-1,-5.3,1,0],stop:[.1,-4.6,.9,0]};
export function bouwWereld(i,S,{zuinig,rustig}){
 const st=STIJL[i],W=new THREE.Group(),tiks=[];S.sc.add(W);
 // licht van deze wereld
 S.sc.traverse(o=>{if(o.isHemisphereLight){o.color.set(st.hemel[0]);o.groundColor.set(st.hemel[1]);o.intensity=st.hemel[2]}else if(o.isDirectionalLight&&o!==S.sun){o.color.set(st.vul[0]);o.intensity=st.vul[1]}});
 S.sun.color.set(st.zon[0]);S.sun.intensity=st.zon[1];S.sun.position.set(6,13,6);S.sun.target.position.set(0,0,-4.5);S.sc.add(S.sun.target);Object.assign(S.sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:36});S.sun.shadow.camera.updateProjectionMatrix();S.sun.shadow.intensity=.75;
 // geschilderde lucht
 const lt=new THREE.TextureLoader().load(new URL('./'+st.lucht,import.meta.url).href);lt.colorSpace=THREE.SRGBColorSpace;
 const lucht=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:lt,toneMapped:false,depthWrite:false,fog:false}));lucht.renderOrder=-20;W.add(lucht);
 // land
 const R=zuinig?40:64,H=zuinig?96:144,pos=[],kl=[],idx=[],C=st.gras.map(k=>new THREE.Color(k)),D=st.aarde.map(k=>new THREE.Color(k)),P=new THREE.Color(st.pad),c=new THREE.Color();
 const zij=[[1.0,-.08],[1.012,-.3],[.965,-.62],[.9,-.95],[.82,-1.35],[.66,-1.95],[.44,-2.7],[.2,-3.5],[.0,-4.1]];
 for(let r=0;r<R+zij.length;r++)for(let h=0;h<=H;h++){const a=h/H*PI*2,w=rand(a);let k,y,x,z;
  if(r<R){k=r/(R-1);x=cos(a)*A*k*w;z=EZ+sin(a)*B*k*w;y=hoog(x,z)-.16*glad(.93,1,k);const n=sin(x*2.3+z*1.7)*.5+sin(x*5.1-z*4.3)*.3;c.copy(C[0]).lerp(n>0?C[2]:C[1],abs(n)*.6);
   const pd=abs(x-sin((z-EZ)*.9)*.55)-.34;if(z>EZ-1.7)c.lerp(P,(1-glad(-.08,.16,pd))*.85);c.lerp(C[1],glad(.9,1,k)*.5)}
  else{const q=zij[r-R],o=1+.07*sin(a*9+r*1.7)+.05*sin(a*17-r);x=cos(a)*A*w*q[0]*(r>R+1?o:1);z=EZ+sin(a)*B*w*q[0]*(r>R+1?o:1);const top=hoog(cos(a)*A*w,EZ+sin(a)*B*w);y=top*max(0,1-(r-R)*.12)+q[1]*(1+.22*sin(a*5+r));c.copy(r==R?C[1]:D[(r-R)%2?0:1]).lerp(D[2],glad(R+2,R+zij.length,r)*.8)}
  pos.push(x,y,z);kl.push(c.r,c.g,c.b);if(r&&h<H){const n=H+1,p=r*n+h;idx.push(p-n,p,p-n+1,p,p+1,p-n+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(kl,3));g.setIndex(idx.map((_,j)=>idx[j-j%3+[0,2,1][j%3]]));g.computeVertexNormals();
 const land=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide}));land.receiveShadow=true;land.castShadow=false;W.add(land);
 const mk=(ge,m,x,y,z,s=1,ry=0)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);typeof s=='number'?o.scale.setScalar(s):o.scale.set(...s);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;W.add(o);return o};
 // wuivend gras
 if(st.spriet){const n=zuinig?1100:2600,b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0,.035,0,0,.022,.13,.01,-.022,.13,.01,0,.25,.045],3));b.setIndex([0,1,2,0,2,3,3,2,4]);b.computeVertexNormals();
  const u={t:{value:0}},ma=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9});ma.onBeforeCompile=s=>{s.uniforms.t=u.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float q=position.y*position.y*9.;vec4 iw=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=q*sin(t*1.8+iw.x*1.3+iw.z)*.11;')};
  const im=new THREE.InstancedMesh(b,ma,n),o=new THREE.Object3D(),k1=new THREE.Color(st.spriet[0]),k2=new THREE.Color(st.spriet[1]);let j=0,p=0;while(j<n&&p++<n*5){const a=rnd()*PI*2,r=sqrt(rnd())*.96,x=cos(a)*A*r*rand(a),z=EZ+sin(a)*B*r*rand(a);if(z>EZ-1.7&&abs(x-sin((z-EZ)*.9)*.55)<.42)continue;o.position.set(x,hoog(x,z)-.02,z);o.rotation.set(0,rnd()*3-1.5,0);o.scale.set(1,.7+rnd()*.8,1);o.updateMatrix();im.setMatrixAt(j,o.matrix);im.setColorAt(j++,c.copy(k1).lerp(k2,rnd()))}im.count=j;im.receiveShadow=true;W.add(im);if(!rustig)tiks.push(t=>u.t.value=t);
  // bloemetjes
  const bg=new THREE.SphereGeometry(.05,8,6),bm=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({roughness:.6}),110),BK=['#ffffff','#ff8fb1','#ffd23c','#b58bff'];for(let q=0;q<110;q++){const a=rnd()*PI*2,r=sqrt(rnd())*.93,x=cos(a)*A*r,z=EZ+sin(a)*B*r;o.position.set(x,hoog(x,z)+.17,z);o.rotation.set(0,0,0);o.scale.set(1,.6,1).multiplyScalar(.7+rnd()*.7);o.updateMatrix();bm.setMatrixAt(q,o.matrix);bm.setColorAt(q,c.set(BK[q%4]))}W.add(bm)}
 // aankleding langs de randen, buiten de plekken
 const bolG=new THREE.IcosahedronGeometry(1,3),keg=new THREE.ConeGeometry(1,1.5,14),cyl=new THREE.CylinderGeometry(.5,.6,1,12),kub=new THREE.BoxGeometry(1,1,1);
 const zijk=[[-5,-7.6],[-5.5,-6.1],[-4.6,-9.1],[5,-7.8],[5.5,-6.2],[4.5,-9.3],[-4.75,-4.6],[4.8,-4.6],[-3.4,-10],[3.5,-10.1]];
 if(i==0)for(const [n,[x,z]] of zijk.entries()){const y=hoog(x,z);if(n<6||n>7){const s=.55+n%3*.16;mk(cyl,mat('#9a6238'),x,y+.3*s,z,[.24*s,.9*s,.24*s]);for(const [a,b,d,e] of [[0,1.15,0,.6],[-.4,.9,.1,.42],[.42,.95,.05,.42]])mk(bolG,mat(['#57b94a','#6fce55','#48a842'][n%3]),x+a*s,y+b*s,z+d*s,e*s)}else for(const [a,e] of [[-.3,.3],[.1,.42],[.45,.28]])mk(bolG,mat('#5cc04c'),x+a,y+e*.5,z,e)}
 if(i==1)for(const [n,[x,z]] of zijk.entries()){const y=hoog(x,z),s=.75+n%3*.28;mk(cyl,mat('#7a5a4a'),x,y+.12*s,z,[.2*s,.5*s,.2*s]);for(let q=0;q<3;q++){mk(keg,mat('#3f8f94'),x,y+(.55+q*.42)*s,z,[(.52-q*.13)*s,.4*s,(.52-q*.13)*s]);mk(keg,mat('#ffffff'),x,y+(.67+q*.42)*s,z,[(.36-q*.1)*s,.27*s,(.36-q*.1)*s])}}
 if(i==2)for(const [n,[x,z]] of zijk.entries()){const y=hoog(x,z);if(n%2){mk(cyl,mat('#8f5a30'),x,y+.16,z,[.52,.32,.52]);mk(cyl,mat('#aab4cc',{metalness:.4}),x,y+.2,z,[.55,.05,.55])}else{const s=.75;mk(cyl,mat('#9a6238'),x,y+.3*s,z,[.24*s,.9*s,.24*s]);for(const [a,b,e] of [[0,1.15,.6],[-.4,.9,.42],[.42,.95,.42]])mk(bolG,mat(['#f0913c','#e8b03c','#dd6f3c'][n%3]),x+a*s,y+b*s,z,e*s)}}
 if(i==3){const ram=['#ffd98a','#8ff0ff','#ff9fe0'].map(k=>new THREE.MeshBasicMaterial({color:k}));for(const [n,[x,z]] of zijk.entries()){const y=hoog(x,z),h=n==6||n==7?.7:1.3+n%4*.5,w=.8;mk(kub,mat(['#7a5cf0','#4fa8e8','#e86fb8','#5b6bd8'][n%4]),x,y+h/2,z,[w,h,w],(x>0?-.35:.35));mk(kub,mat('#ffffff'),x,y+h,z,[w*1.08,.07,w*1.08],(x>0?-.35:.35));for(let r=0;r<Math.floor(h/.36);r++)for(let q=-1;q<2;q++){if((n*7+r*3+q)%4==0)continue;const ry=x>0?-.35:.35,o=mk(kub,ram[(n+r)%3],x+cos(ry)*q*.22+sin(ry)*.41,y+.24+r*.34,z-sin(ry)*q*.22+cos(ry)*.41,[.12,.17,.02],ry);o.castShadow=false}}
  for(const x of [-1.9,1.9])for(const z of [-4.1,-6.5]){const y=hoog(x,z);mk(cyl,mat('#3a2878'),x,y+.45,z,[.06,.9,.06]);mk(bolG,new THREE.MeshBasicMaterial({color:'#ffe9a8'}),x,y+.95,z,.1)}}
 // kleine eilandjes en wolken op de achtergrond
 const vlot=[];for(const [x,y,z,s] of [[-9.5,2.4,-14,1.2],[9.8,3.2,-15,1],[-7.8,-1.6,-9,.55],[8.2,-1.8,-8.4,.6]]){const o=new THREE.Group(),k=new THREE.Mesh(bolG,new THREE.MeshStandardMaterial({color:st.gras[0],roughness:.9})),b=new THREE.Mesh(new THREE.ConeGeometry(1,1.7,9),new THREE.MeshStandardMaterial({color:st.aarde[1],roughness:.95,flatShading:true}));k.scale.set(1,.24,1);b.rotation.x=PI;b.position.y=-.8;o.add(k,b);const m=new THREE.Mesh(i==1?keg:i==3?kub:bolG,mat([ '#57b94a','#4a9a9e','#e8a03c','#ff9fe0'][i]));m.scale.setScalar(.38);m.position.set(.15,.55,0);o.add(m);o.position.set(x,y,z);o.scale.setScalar(s);W.add(o);vlot.push(o)}
 const wm=new THREE.MeshStandardMaterial({color:['#ffffff','#e6dcff','#ffe6cc','#8a6ae0'][i],roughness:1,transparent:true,opacity:.92,emissive:['#dff0ff','#8a7ae0','#ffb27a','#5a34b0'][i],emissiveIntensity:.35}),wolken=[];
 for(const [x,y,z,s] of [[-6.5,-2.7,-4,1.5],[6.8,-2.9,-3.6,1.6],[-1,-3.9,-3.5,1.7],[3.2,-3.6,-2.6,1.2],[-9,.6,-12,1.4],[9.4,.2,-11.5,1.5],[-3.8,-3.3,-2.4,1.1]]){const o=new THREE.Group();for(const [a,b,d,e] of [[0,0,0,.62],[-.7,-.1,.1,.46],[.74,-.06,0,.5],[.3,.3,-.1,.42],[-.34,.26,-.06,.4]]){const m=new THREE.Mesh(bolG,wm);m.position.set(a,b,d);m.scale.setScalar(e);o.add(m)}o.position.set(x,y,z);o.scale.setScalar(s);o.userData.x=x;W.add(o);wolken.push(o)}
 // zwevende stofjes, sneeuw of vonkjes
 const N=zuinig?50:110,sp=new Float32Array(N*3),sg=new THREE.BufferGeometry();for(let q=0;q<N;q++){sp[q*3]=(rnd()-.5)*17;sp[q*3+1]=rnd()*8-1;sp[q*3+2]=-11+rnd()*13}sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
 const rt=canvasTex(32,32,x=>{const v=x.createRadialGradient(16,16,1,16,16,16);v.addColorStop(0,'#fff');v.addColorStop(.4,'rgba(255,255,255,.7)');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(0,0,32,32)});
 const stof=new THREE.Points(sg,new THREE.PointsMaterial({color:st.stof[0],size:st.stof[1]*2.4,map:rt,transparent:true,depthWrite:false}));stof.frustumCulled=false;W.add(stof);
 // de werkplaats vooraan: een eigen zwevend vlonder
 const VY=1,VZ=2.7,vl=new THREE.Group();vl.position.set(0,VY,VZ);W.add(vl);
 const pt=canvasTex(512,512,(x,w)=>{x.fillStyle=st.hout;x.fillRect(0,0,w,w);for(let q=0;q<8;q++){const l=[0,.09,-.05,.05,-.1,.03,-.03,.08][q];x.fillStyle=l>0?`rgba(255,240,210,${l*1.6})`:`rgba(60,20,40,${-l*1.6})`;x.fillRect(q*64,0,64,w);x.fillStyle='rgba(50,20,30,.4)';x.fillRect(q*64,0,4,w);x.strokeStyle='rgba(70,30,30,.13)';x.lineWidth=2;for(let u=0;u<4;u++){x.beginPath();for(let y=0;y<=w;y+=16)x.lineTo(q*64+12+u*14+sin(y*.02+q*3+u)*4,y);x.stroke()}x.fillStyle='rgba(50,20,30,.35)';for(const y of [30+q*37%90,300+q*53%150]){x.beginPath();x.arc(q*64+14,y,3.4,0,7);x.arc(q*64+50,y,3.4,0,7);x.fill()}}});
 const dek=new THREE.Mesh(new THREE.CylinderGeometry(2.75,2.75,.2,60),[mat('#8f5a30'),new THREE.MeshStandardMaterial({map:pt,roughness:.7}),mat('#6b3f2a')]);dek.position.y=-.1;dek.receiveShadow=true;vl.add(dek);
 const lijst=new THREE.Mesh(new THREE.TorusGeometry(2.75,.085,12,80),mat('#ffc23c',{metalness:.25,roughness:.3}));lijst.rotation.x=PI/2;vl.add(lijst);
 const onder=new THREE.Mesh(new THREE.ConeGeometry(2.5,2.6,11),new THREE.MeshStandardMaterial({color:st.aarde[1],flatShading:true,roughness:.95}));onder.rotation.x=PI;onder.position.y=-1.5;vl.add(onder);
 const op_=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;o.traverse(m=>{m.castShadow=m.receiveShadow=true});vl.add(o)},fles=(k,h,r)=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[r,.01],[r*1.02,h*.5],[r*.45,h*.72],[r*.4,h]].map(p=>new THREE.Vector2(...p)),24),mat(k,{roughness:.08,emissive:k,emissiveIntensity:.35,transparent:true,opacity:.92})),d=new THREE.Mesh(new THREE.CylinderGeometry(r*.4,r*.4,.09,14),mat('#a8693a'));d.position.y=h+.03;g.add(b,d);return g};
 op_(fles('#ff6b9a',.62,.17),1.98,0,-.75);op_(fles('#5fd8a8',.44,.2),2.3,0,-.35);op_(fles('#ffc23c',.5,.14),2.28,0,-.95);
 for(const [q,k] of [[0,'#8a5cf0'],[1,'#ff7a5c'],[2,'#4fb0ec']]){const b=new THREE.Mesh(new THREE.BoxGeometry(.62,.13,.46),mat(k));op_(b,-2.12,.07+q*.135,-.95,.3+q*.35)}op_(fles('#7fd0ff',.34,.12),-2.12,.41,-.95);
 return{groep:W,vl,VY,VZ,lucht,
  tik(t,dt,cm){for(const f of tiks)f(t);if(!rustig){vlot.forEach((o,q)=>{o.position.y+=sin(t*.7+q)*.002;o.rotation.y=sin(t*.2+q)*.3});wolken.forEach((o,q)=>o.position.x=o.userData.x+sin(t*.08+q*1.7)*1.1);const p=sg.attributes.position;for(let q=0;q<N;q++){let y=p.getY(q)+st.stof[2]*dt*(.6+q%5*.2);if(y>7)y=-1;if(y<-1)y=7;p.setY(q,y);p.setX(q,p.getX(q)+sin(t*.6+q)*dt*.16)}p.needsUpdate=true}},
  /* de lucht vult altijd het hele beeld, met een beetje diepte */
  past(cm,schuif=0){const d=46,H=2*d*Math.tan(cm.fov*PI/360),h=H*1.12,w=h*cm.aspect,s=max(w/16,h/9);lucht.scale.set(s*16,s*9,1);lucht.quaternion.copy(cm.quaternion);lucht.position.copy(cm.position).add(V(0,0,-1).applyQuaternion(cm.quaternion).multiplyScalar(d)).add(V(0,-1,0).applyQuaternion(cm.quaternion).multiplyScalar(H*schuif))},
  weg(){S.sc.remove(W);W.traverse(o=>{if(o.isMesh||o.isPoints){o.geometry.dispose()}});lt.dispose()}};
}
