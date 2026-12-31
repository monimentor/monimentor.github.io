/* Beeld: mooier licht, lucht en deeltjes voor de 3D-spellen. st = het podium uit window.Moni.kit.stage() */
import {RoomEnvironment} from './addons/environments/RoomEnvironment.js';
import {EffectComposer} from './addons/postprocessing/EffectComposer.js';
import {RenderPass} from './addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './addons/postprocessing/OutputPass.js';
const {THREE,GLTFLoader}=window.Moni.kit;
let env=null;const mod=new Map();
const beeld={
 /* weerkaatsing op glas, metaal en lak. sterkte .3 tot .7 */
 omgeving(st,sterkte=.45){if(!env){const p=new THREE.PMREMGenerator(st.r);env=p.fromScene(new RoomEnvironment(),.04).texture;p.dispose()}st.sc.environment=env;st.sc.environmentIntensity=sterkte},
 /* verlooplucht als koepel: boven, midden, onder */
 lucht(st,boven='#5b2bc4',midden='#ff9aa8',onder='#ffe3b8',r=90){const g=new THREE.SphereGeometry(r,32,20),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(boven)},b:{value:new THREE.Color(midden)},c:{value:new THREE.Color(onder)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){float h=p.y;vec3 k=h>0.?mix(b,a,pow(h,.6)):mix(b,c,pow(-h,.5));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});const o=new THREE.Mesh(g,m);o.renderOrder=-10;st.sc.add(o);return o},
 /* gloed om lichte dingen. Vervangt het tekenen van dit podium; op een trage telefoon liever weglaten */
 gloed(st,{sterkte=.35,straal=.5,drempel=.85}={}){const sz=new THREE.Vector2();st.r.getSize(sz);const c=new EffectComposer(st.r);c.addPass(new RenderPass(st.sc,st.cm));const b=new UnrealBloomPass(sz.clone().multiplyScalar(.5),sterkte,straal,drempel);c.addPass(b);c.addPass(new OutputPass());let w=0,h=0;const echt=st.r;
  st.r=new Proxy(echt,{get:(t,k)=>k=='render'?()=>{t.getSize(sz);if(sz.x!=w||sz.y!=h){w=sz.x;h=sz.y;c.setPixelRatio(t.getPixelRatio());c.setSize(w,h)}c.render()}:typeof t[k]=='function'?t[k].bind(t):t[k]});return{bloom:b,composer:c,weg(){st.r=echt;c.dispose()}}},
 /* glb laden met bewaarde kopie; geeft een kloon */
 async model(url){if(!mod.has(url))mod.set(url,new GLTFLoader().loadAsync(url));const o=(await mod.get(url)).scene.clone(true);o.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true;x.geometry=x.geometry.clone();x.material=x.material.clone()}});return o},
 /* materialen in Moni-stijl */
 lak:(kleur,o={})=>new THREE.MeshPhysicalMaterial({color:kleur,roughness:.35,clearcoat:.7,clearcoatRoughness:.25,...o}),
 klei:(kleur,o={})=>new THREE.MeshStandardMaterial({color:kleur,roughness:.78,...o}),
 glas:(kleur='#ffffff',o={})=>new THREE.MeshPhysicalMaterial({color:kleur,roughness:.05,metalness:0,transparent:true,opacity:.28,clearcoat:1,side:THREE.DoubleSide,depthWrite:false,...o}),
 /* confetti: geeft een functie(dt) voor in je frame-lus */
 confetti(st,{n=140,plek=new THREE.Vector3(0,5,0),breed=6,kleuren=['#ff6b4a','#ffc23c','#4fb0ec','#b35bd9','#3fc4a0','#ff8fb1'],duur=4}={}){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,.1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),n),d=new THREE.Object3D(),k=new THREE.Color(),P=[];m.frustumCulled=false;for(let i=0;i<n;i++){m.setColorAt(i,k.set(kleuren[i%kleuren.length]));P.push({x:plek.x+(Math.random()-.5)*breed,y:plek.y+Math.random()*3,z:plek.z+(Math.random()-.5)*3,s:1.4+Math.random()*1.4,a:Math.random()*9,w:2+Math.random()*5})}st.sc.add(m);let t=0;return dt=>{if(t>duur)return false;t+=dt;P.forEach((p,i)=>{p.y-=p.s*dt;p.a+=p.w*dt;d.position.set(p.x+Math.sin(p.a*.6)*.35,p.y,p.z);d.rotation.set(p.a,p.a*.7,0);d.scale.setScalar(Math.max(0,Math.min(1,(duur-t)*2)));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;if(t>duur){st.sc.remove(m);m.dispose()}return true}},
 zuinig:matchMedia('(max-width:700px)').matches||(navigator.hardwareConcurrency||8)<=4
};
(window.KLX??={}).beeld=beeld;
