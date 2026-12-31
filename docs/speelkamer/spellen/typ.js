/* Typen met Moni: elke goede letter is een noot. Het kind typt de melodie, de band wacht op de volgende letter. */
{
const FIN={LP:['a','qaz'],LR:['s','wsx'],LM:['d','edc'],LI:['f','rfvtgb'],RI:['j','yhnujm'],RM:['k','ik'],RR:['l','ol'],RP:[';','p']},FK=Object.keys(FIN);
const KL={P:'#ff5f93',R:'#ffb422',M:'#35c98f',I:'#45a6ff',T:'#b48cff'};
const VAN={' ':'T'};for(const f of FK)for(const l of FIN[f][1])VAN[l]=f;
const kleur=k=>k==' '?KL.T:KL[VAN[k][1]];
const RIJ=['qwertyuiop','asdfghjkl;','zxcvbnm'],INS=[0,.28,.78];
const NAAM={P:'pink',R:'ringvinger',M:'middelvinger',I:'wijsvinger'};
/* melodieën, allemaal vrij van rechten. [akkoord] noot:tellen, streep = einde van een zin */
const LIED={
 kort:'[C]C4 C4 G4 G4 [F]A4 A4 [C]G4:2|[F]F4 F4 [C]E4 E4 [G]D4 D4 [C]C4:2|[C]G4 G4 [F]F4 F4 [C]E4 E4 [G]D4:2|[C]G4 G4 [F]F4 F4 [C]E4 E4 [G]D4:2|[C]C4 C4 G4 G4 [F]A4 A4 [C]G4:2|[F]F4 F4 [C]E4 E4 [G]D4 D4 [C]C4:2',
 jacob:'[F]F4 G4 A4 F4|[F]F4 G4 A4 F4|[F]A4 Bb4 C5:2|[F]A4 Bb4 C5:2|[F]C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4|[F]C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4|[F]F4 [C]C4 [F]F4:2|[F]F4 [C]C4 [F]F4:2',
 ode:'[C]E4 E4 F4 G4 [G]G4 F4 E4 D4|[C]C4 C4 D4 E4 [G]E4:1.5 D4:.5 D4:2|[C]E4 E4 F4 G4 [G]G4 F4 E4 D4|[C]C4 C4 D4 E4 [G]D4:1.5 [C]C4:.5 C4:2|[G]D4 D4 [C]E4 C4 [G]D4 E4:.5 F4:.5 [C]E4 C4|[G]D4 E4:.5 F4:.5 [E]E4 D4 [Am]C4 [G]D4 G3:2|[C]E4 E4 F4 G4 [G]G4 F4 E4 D4|[C]C4 C4 D4 E4 [G]D4:1.5 [C]C4:.5 C4:2',
 maan:'[G]G4 G4 G4 A4 B4:2 [D]A4:2 [G]G4 B4 [D]A4 A4 [G]G4:4|[G]G4 G4 G4 A4 B4:2 [D]A4:2 [G]G4 B4 [D]A4 A4 [G]G4:4|[D]A4 A4 A4 A4 [Em]E4:2 E4:2 [D]A4 G4 F#4 E4 D4:4|[G]G4 G4 G4 A4 B4:2 [D]A4:2 [G]G4 B4 [D]A4 A4 [G]G4:4',
 cancan:'[C]C4:2 [G]D4:.5 F4:.5 E4:.5 D4:.5|[C]G4 G4 G4:.5 A4:.5 E4:.5 F4:.5|[G]D4 D4 D4:.5 F4:.5 E4:.5 D4:.5|[C]C4:.5 C5:.5 B4:.5 A4:.5 [G]G4:.5 F4:.5 E4:.5 D4:.5|[C]C4:2 [G]D4:.5 F4:.5 E4:.5 D4:.5|[C]G4 G4 G4:.5 A4:.5 E4:.5 F4:.5|[G]D4 D4 D4:.5 F4:.5 E4:.5 D4:.5|[C]C4:.5 G4:.5 [G]D4:.5 E4:.5 [C]C4:2'};
const AK={C:[0,4,7],F:[5,9,12],G:[7,11,14],D:[2,6,9],E:[4,8,11],Am:[9,12,16],Em:[4,7,11]};
const lees=s=>{let a='C';return s.split('|').map(z=>z.split(' ').map(n=>{const m=/^(?:\[(\w+)\])?([A-G][b#]?\d)(?::([\d.]+))?$/.exec(n);if(m[1])a=m[1];return{n:m[2],d:+(m[3]||1),a,w:!!m[1]}}))};
/* de optredens. zin = welke zinnen van het lied, les = eerst nieuwe letters, tekst = daarna één van de reeksen */
const SHOW=[
 {id:'kort',t:'Lantaarnbos',l:'ASDFJKL',let:'asdfjkl',nr:1,bpm:88,lead:'marimba',lied:'Altijd is Kortjakje ziek',zin:[0,1,2,3,4,5,0,1,2,3,4,5],
  les:['ffjjffj','jfjfjjf','ddkkdkd','fjdkfdk','ssllsls','aaslaka'],nieuw:{0:['fj','Voel je de bobbeltjes op F en J?'],2:['dk'],4:['sl'],5:['a']},
  tekst:[['asdfjkl','kaal dak','kaas sla','sjaal af','als slak','ja salsa'],['lkjfdsa','kalf sla','klas das','al kajak','sla kaas','ja salsa'],['jakfsld','kaas sla','af kajak','slak las','kaal dak','als kalf']],
  dier:'beer',weet:'Mozart schreef twaalf versies van dit wijsje, elke keer net anders.',lucht:['#ffcf70','#8b5cff']},
 {id:'jacob',t:'Haven',l:'+ EIRUGH',let:'asdfjkleirugh',nr:2,bpm:98,lead:'kalimba',lied:'Vader Jacob',zin:[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7],
  les:['dede','kiki','eik','kei','frfjuj','duiker','fgf','jhj'],nieuw:{0:['ei'],4:['ru'],6:['gh']},
  tekst:[['huis','deur','uil','ijs','liedje','geluid','kus','dag'],['luid','lief','rug','kei','gelijk','de egel','hik','jas'],['dier','heks','hek','lui','kijker','regels','jij','rug'],['geel','duif','ree','eik','de reus','ik huil','sla','dag']],
  dier:'pinguin',weet:'Je kunt dit met z’n vieren na elkaar zingen. Dat heet een canon.',lucht:['#ff8a5c','#3fd0d8']},
 {id:'ode',t:'Kristalgrot',l:'+ TYWOQP',let:'asdfjkleirughtywoqp',nr:3,bpm:104,lead:'celesta',lied:'Ode aan de vreugde',zin:[0,1,2,3,4,5,6,7,0,1,2,3],
  les:['swslolow','ftfjyjt','aqapaqap'],nieuw:{0:['wo'],1:['ty'],2:['qp']},
  tekst:[['wat leuk','hoor je die','fluit jij','kijk daar','ik speel','dat klopt','wat goed','goed idee','ga je ook'],['hoe hoog','wie is daar','hoi ik typ','ik wil ijs','loop weg','hupsakee','wat leuk','super dag','wat goed']],
  dier:'uil',weet:'De muziek is van Beethoven. Sinds 1985 is dit het volkslied van de Europese Unie.',lucht:['#55e6ff','#c86bff']},
 {id:'maan',t:'Maandaken',l:'+ VBNMCXZ',let:'abcdefghijklmnopqrstuvwxyz',nr:4,bpm:96,lead:'vibraphone',lied:'Au clair de la lune',zin:[0,1,2,3,0,1,2,3],
  les:['fvfjmjfvjmj','fbfjnjbnbnj','dcdcdxsxaza'],nieuw:{0:['vm'],1:['bn'],2:['cxz']},
  tekst:[['muziek maken','ik zie de maan','cirkel en box','wij dansen nu','vleermuizen'],['zing met moni','bus met zebra','box en bas aan','moni danst nu','nachtmuziek']],
  dier:'kat',weet:'In 1860 zong iemand dit in een apparaat. Dat is de oudste opname waarin je een liedje herkent.',lucht:['#ffe9a8','#5b8cff']},
 {id:'cancan',t:'Groot feest',l:'Hele zinnen',let:'abcdefghijklmnopqrstuvwxyz',nr:5,bpm:104,lead:'marimba',lied:'de cancan',zin:[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7],les:[],nieuw:{},
  tekst:[['kom je','dansen','met mij','en zing je','ook zo','lekker','met ons','mee ja'],['de zon','zakt en','de maan','komt weer','en wij','slapen','straks','zacht'],['zeven','vossen','met een','xylofoon','maken','muziek','voor de','koala']],
  dier:'vos',weet:'In Carnaval der Dieren klinkt dit heel langzaam, voor de schildpadden. Langzaam typen mag ook!',lucht:['#ffd36b','#ff6fb1']}];
const RAAD={kort:['Altijd is Kortjakje ziek','Berend Botje','Slaap, kindje, slaap'],jacob:['Vader Jacob','Zie de maan schijnt','Berend Botje'],ode:['Ode aan de vreugde','Het Wilhelmus','Vader Jacob'],maan:['Au clair de la lune','Lang zal ze leven','Berend Botje'],cancan:['De cancan','Zie de maan schijnt','Lang zal ze leven']};
const DIER={beer:'de beer',pinguin:'de pinguïn',uil:'de uil',kat:'de kat',vos:'de vos'};
const F='media/typ/',CSS=`
.typ{--h:230px}.typ .sledwrap{height:560px;background:#1a1040}.typ .stat{margin-bottom:8px;min-height:44px;flex-wrap:nowrap}.typ .stat .btn{min-height:44px;padding:0 16px}
.typ-o{position:absolute;left:0;right:0;bottom:0;z-index:3}.typ-o[hidden]{display:none}
.typ-menu{padding:14px 16px 16px;text-align:center;color:#fff;background:linear-gradient(transparent,rgba(26,14,64,.97) 24%)}
.typ-menu h3{font:600 clamp(25px,4vw,36px)/1.1 Fredoka,sans-serif;margin:0 0 3px;text-shadow:0 3px 12px #1a0b45}.typ-menu>p{margin:0 0 12px;font-weight:800;text-shadow:0 2px 8px #1a0b45}.typ-menu .tip{font-size:14px;margin:10px 0 0}
.typ-p{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.typ-p button{position:relative;display:flex;flex-direction:column;border:3px solid rgba(255,255,255,.9);border-radius:18px;overflow:hidden;padding:0;background:#fffdf7;color:#23214a;cursor:pointer;font:800 14px/1.25 Nunito,sans-serif;transition:transform .15s;min-height:112px}
.typ-p button:hover{transform:translateY(-5px) rotate(-1deg)}.typ-p button.nu{border-color:#ffc23c;box-shadow:0 0 0 4px #ffc23c,0 10px 30px rgba(255,194,60,.55)}.typ-p button:focus-visible{outline:4px solid #fff;outline-offset:3px}
.typ-p i{display:block;height:82px;background-size:cover;background-position:center}.typ-p b{font:600 17px/1.1 Fredoka,sans-serif;padding:6px 4px 1px}.typ-p span{padding:0 3px 6px;font-size:13px;letter-spacing:.03em}.typ .stat[hidden]{display:none}.typ-p em{position:absolute;top:5px;right:6px;font-style:normal;background:#23214a;color:#ffc23c;border-radius:99px;padding:1px 8px;font-size:14px}
.typ-balk{position:absolute;left:0;right:0;z-index:2;height:var(--b);overflow:hidden;background:linear-gradient(rgba(26,14,66,.0),rgba(26,14,66,.72) 22%,rgba(26,14,66,.86));}
.typ-balk:before{content:"";position:absolute;left:0;right:0;top:26%;bottom:20%;background:repeating-linear-gradient(rgba(255,255,255,.3) 0 2px,transparent 2px calc(25% - .5px))}
.typ-rol{position:absolute;left:0;top:50%;will-change:transform}
.typ-n{position:absolute;left:0;top:0;width:var(--n);height:var(--n);margin:calc(var(--n)/-2) 0 0 calc(var(--n)/-2);border-radius:50%;display:grid;place-items:center;font:600 calc(var(--n)*.62)/1 Fredoka,sans-serif;color:#23214a;background:#fffdf7;border:4px solid var(--c);box-shadow:0 4px 0 rgba(0,0,0,.35);transition:opacity .25s;padding-bottom:3px}
.typ-n.s{border-radius:14px;width:calc(var(--n)*.86);height:calc(var(--n)*.62);margin:calc(var(--n)*-.31) 0 0 calc(var(--n)*-.43);background:var(--c)}.typ-n.s:after{content:"";width:54%;height:7px;border:4px solid #23214a;border-top:0;border-radius:2px}
.typ-n.nu{background:var(--c);z-index:2;box-shadow:0 0 0 5px #fff,0 0 28px 8px var(--c)}.typ-n.klaar{opacity:0}.typ-n.z{margin-left:0}
.typ-n{transition:opacity .25s,left .16s}.typ-n.nu~.typ-n{left:11px}
.typ-ring{position:absolute;left:0;top:50%;z-index:3;width:var(--n);height:var(--n);margin:calc(var(--n)/-2) 0 0 calc(var(--n)/-2);border-radius:50%;border:4px solid #ffe066;pointer-events:none;opacity:0}
.typ-raad{position:absolute;left:12px;right:12px;bottom:16px;z-index:4;display:flex;gap:12px;justify-content:center}.typ-raad button{flex:0 1 250px;min-height:60px;border:0;border-radius:18px;padding:8px 14px;background:#fffdf7;color:#23214a;font:600 19px/1.15 Fredoka,sans-serif;box-shadow:0 6px 0 #ffb422,0 14px 30px rgba(20,8,60,.45);cursor:pointer;animation:typo .5s cubic-bezier(.3,1.7,.5,1) backwards}.typ-raad button:nth-child(2){animation-delay:.1s;box-shadow:0 6px 0 #45a6ff,0 14px 30px rgba(20,8,60,.45)}.typ-raad button:nth-child(3){animation-delay:.2s;box-shadow:0 6px 0 #ff5f93,0 14px 30px rgba(20,8,60,.45)}.typ-raad button:hover{transform:translateY(-3px)}.typ-raad button:disabled{opacity:.45;transform:none;cursor:default}.typ-raad .ja{background:#35c98f}.typ-raad button:focus-visible{outline:4px solid #fff;outline-offset:3px}
@keyframes typo{from{opacity:0;transform:translateY(40px) scale(.7)}}
.typ-str{position:absolute;top:calc(var(--b)*-.24);width:3px;height:calc(var(--b)*.54);background:rgba(255,255,255,.55);border-radius:2px}
.typ-kb{position:absolute;left:0;right:0;bottom:0;height:var(--h);z-index:2;background:linear-gradient(#3b2580,#24154f);border-top:4px solid #8e6bea;overflow:hidden;touch-action:manipulation}
.typ-vel{position:absolute;top:10px;left:50%;transform:translateX(-50%)}
.typ-t{position:absolute;border:0;padding:0;border-radius:12px;background:#f7f2ff;box-shadow:inset 0 -5px 0 rgba(60,30,120,.2),0 3px 0 #150a35;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;transition:transform .07s}
.typ-t:before{content:"";position:absolute;left:14%;right:14%;top:5px;height:6px;border-radius:9px;background:var(--c)}.typ-t.uit{background:#6a559f;box-shadow:0 3px 0 #150a35}.typ-t.uit:before{opacity:.25}
.typ-t.in{transform:translateY(4px) scale(.96)}.typ-t.wijs{background:var(--c);box-shadow:inset 0 -5px 0 rgba(0,0,0,.14),0 0 0 4px #fff,0 0 26px 7px var(--c);animation:typp .7s ease-in-out infinite alternate}.typ-t.mis{background:#b7a7d8}
@keyframes typp{to{transform:scale(1.07)}}
.typ-l{position:absolute;pointer-events:none;display:flex;align-items:center;justify-content:center;font:600 25px/1 Fredoka,sans-serif;color:#23214a;transition:opacity .4s;padding-bottom:3px}.typ:not(.typ-tel) .typ-l:not(.sp){align-items:flex-start;padding-top:13px}.typ-l.uit{color:#cfc0f5}.typ-l.bob:after{content:"";position:absolute;bottom:13%;width:30%;height:4px;border-radius:4px;background:#23214a}
.typ-blind .typ-l{opacity:0}.typ-blind .typ-l.toon{opacity:1}.typ-blind .typ-t{background:#4a3590}.typ-blind .typ-t.wijs{background:var(--c)}
.typ-hand{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;opacity:.8;transition:opacity .3s}.typ-geen .typ-hand{opacity:0}
.typ-blok{position:absolute;border-radius:16px;background:rgba(255,255,255,.09)}
.typ-chip{position:absolute;left:50%;z-index:4;transform:translate(-50%,8px);opacity:0;transition:.3s;pointer-events:none;background:#fffdf7;color:#23214a;border-radius:99px;padding:8px 18px;font:600 clamp(16px,2.2vw,20px)/1.2 Fredoka,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.25);white-space:nowrap;max-width:96%}.typ-chip.in{opacity:1;transform:translate(-50%,0)}.typ-chip k{display:inline-block;min-width:28px;text-align:center;border-radius:8px;padding:1px 6px;margin:0 2px;color:#23214a}
.typ-groot{position:absolute;left:0;right:0;top:8%;z-index:4;text-align:center;pointer-events:none;color:#fff;font:600 clamp(27px,5.4vw,50px)/1.1 Fredoka,sans-serif;text-shadow:0 3px 0 #3a1a80,0 6px 26px #1a0b45;opacity:0;transform:scale(.6);transition:.4s cubic-bezier(.3,1.7,.5,1);padding:0 12px}.typ-groot.in{opacity:1;transform:none}.typ-groot small{display:block;font-size:.5em}
.typ .typ-eind{position:absolute;inset:auto 0 0;top:auto;padding:34px 18px 18px;background:linear-gradient(transparent,rgba(24,12,60,.9) 24%);gap:5px;overflow:visible}.typ .typ-eind p{max-width:560px;margin:0 0 6px}
.typ-vonk{position:absolute;z-index:4;width:12px;height:12px;border-radius:50%;pointer-events:none}
@media(max-width:640px){.typ-raad{flex-direction:column;gap:11px;bottom:14px;left:26px;right:26px}.typ-raad button{flex:none;min-height:50px;font-size:18px}.typ-p{grid-template-columns:repeat(3,1fr);gap:8px}.typ-p i{height:62px}.typ-p b{font-size:15px}.typ-menu{padding:10px 8px 10px}.typ .stat{font-size:14px;gap:6px 10px}.typ-l{font-size:26px}.typ-chip{font-size:16px;padding:7px 14px}}
@media(prefers-reduced-motion:reduce){.typ-raad button{animation:none}.typ-t.wijs{animation:none}.typ-groot,.typ-chip{transition:opacity .2s}}`;
const oud=()=>{try{return JSON.parse(localStorage.getItem('kl-typ'))||{}}catch{return{}}};
/* knuffel uit één stuk: bollen met een kleur per punt, zodat een hele zaal vol licht blijft */
const KNUF={beer:{k:'#c98a4b',b:'#f3d3a2',oor:'rond',s:1},pinguin:{k:'#3f5fae',b:'#fff7ea',oor:'',bek:1},uil:{k:'#9a6bd6',b:'#ffe1b8',oor:'punt',bek:1,bril:1},kat:{k:'#7683ad',b:'#eef1ff',oor:'punt',s:1},vos:{k:'#f2683c',b:'#fff3e4',oor:'punt',s:1,staart:1},konijn:{k:'#f7b6cf',b:'#fff4f7',oor:'lang',s:1},kikker:{k:'#62c06a',b:'#e4f7c4',oor:'oog'},olifant:{k:'#8fb4d9',b:'#dcecfb',oor:'flap',slurf:1}};
function knuffelVorm(THREE,soort){
 const q=KNUF[soort],pos=[],nor=[],kl=[],uv=[],m=new THREE.Matrix4(),nm=new THREE.Matrix3(),c=new THREE.Color(),v=new THREE.Vector3(),E=new THREE.Euler(),Q=new THREE.Quaternion();
 const bol=(k,x,y,z,a,b=a,d=a,rz=0,rx=0)=>{const g=new THREE.SphereGeometry(1,18,13).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal;m.compose(new THREE.Vector3(x,y,z),Q.setFromEuler(E.set(rx,0,rz)),new THREE.Vector3(a,b,d));nm.getNormalMatrix(m);c.set(k);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);kl.push(c.r,c.g,c.b);uv.push(g.attributes.uv.getX(i)*3,g.attributes.uv.getY(i)*2)}};
 bol(q.k,0,.42,0,.4,.44,.36);bol(q.b,0,.4,.13,.28,.32,.27);bol(q.k,0,1.02,.02,.42,.38,.37);
 for(const s of [-1,1]){bol(q.k,s*.42,.52,.1,.12,.25,.13,s*.7);bol(q.b,s*.2,.08,.24,.16,.12,.2);bol('#1a1330',s*.16,1.08,.34,.055,.07,.045);bol('#ffffff',s*.16+.02,1.11,.38,.018);bol('#ff9fb0',s*.27,.95,.28,.07,.045,.04);
  if(q.oor=='rond'){bol(q.k,s*.3,1.36,0,.14,.14,.08);bol(q.b,s*.3,1.36,.05,.08,.08,.05)}
  if(q.oor=='punt'){bol(q.k,s*.27,1.38,0,.1,.2,.07,-s*.25);bol(q.b,s*.27,1.37,.05,.05,.12,.04,-s*.25)}
  if(q.oor=='lang'){bol(q.k,s*.17,1.62,0,.095,.33,.07,-s*.18);bol('#ff9fb0',s*.17,1.62,.05,.045,.24,.04,-s*.18)}
  if(q.oor=='oog'){bol(q.k,s*.2,1.36,.08,.15);bol('#ffffff',s*.2,1.39,.17,.1,.1,.08);bol('#1a1330',s*.2,1.4,.24,.05)}
  if(q.oor=='flap'){bol(q.k,s*.5,1.05,-.04,.24,.3,.06,s*.1);bol('#f2b9cc',s*.5,1.05,.01,.16,.21,.04,s*.1)}
  if(q.bril)bol('#fff4dc',s*.16,1.08,.27,.13,.14,.08)}
 if(q.s){bol(q.b,0,.94,.33,.15,.11,.11);bol('#33203f',0,.99,.43,.05,.035,.03)}
 if(q.bek)bol('#ffb02e',0,.98,.4,.07,.06,.1);if(q.slurf){bol(q.k,0,.9,.42,.1,.12,.13);bol(q.k,0,.76,.5,.08,.13,.08);bol(q.k,0,.66,.57,.07,.07,.09)}if(q.staart)bol(q.k,.34,.3,-.3,.14,.32,.14,-.6);
 const g=new THREE.BufferGeometry();for(const [n,a,s] of [['position',pos,3],['normal',nor,3],['color',kl,3],['uv',uv,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));return g}

KLX.G.typ=(el)=>{
 const KK=KLX.klank,LUID=.66,K=Object.assign(Object.create(KK),{noot:(a,b,o={})=>KK.noot(a,b,{...o,vol:(o.vol??.8)*LUID}),fx:(a,o={})=>KK.fx(a,{...o,vol:(o.vol??.8)*LUID})}),B=KLX.beeld,{THREE,stage,canvasTex,feel,dance}=Moni.kit,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const kalm=matchMedia('(prefers-reduced-motion:reduce)').matches,smal=()=>wrap.clientWidth<560;
 const ui=KLX.shell3d(el,`<span>Raak <b id="tr">100%</b></span><span aria-label="Gouden noten">Goud ♪ <b id="tm">0</b></span><button class="btn" id="tk" type="button">Optredens</button>`);
 el.classList.add('typ');const css=document.createElement('style');css.textContent=CSS;el.prepend(css);
 const wrap=ui.wrap,$$=ui.$$;ui.ov.remove();
 wrap.insertAdjacentHTML('beforeend',`<div class="typ-groot" role="status"></div><div class="typ-balk" hidden aria-hidden="true"><div class="typ-rol"></div><div class="typ-ring"></div></div><div class="typ-chip" role="status"></div><div class="typ-kb" hidden></div><div class="typ-o typ-menu"></div><div class="typ-o typ-eind sledov" hidden></div><span class="typ-lees" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" aria-live="polite"></span>`);
 const W=s=>wrap.querySelector(s),balk=W('.typ-balk'),rol=W('.typ-rol'),ring=W('.typ-ring'),kb=W('.typ-kb'),menu=W('.typ-menu'),eind=W('.typ-eind'),chipE=W('.typ-chip'),groot=W('.typ-groot'),voor=W('.typ-lees');
 let bew=Object.assign({s:{},moeilijk:{},reeks:{}},oud());const bewaar=()=>{try{localStorage.setItem('kl-typ',JSON.stringify(bew))}catch{}};
 let begonnen=0,dood=false,st='menu',show=null,vrij=false,rij=[],i=0,goed=0,fout=0,maat=0,laatst=0,wacht=0,mistel=0,groei=0,akk='C',encore=null,toetsen=!matchMedia('(pointer:coarse)').matches,blind=false,fouten={},paneel=0,combo=0,reeks=0,pro=false,hoorT=0,raden=null,laadE=0,laadT=0;
 const klok=new Set(),na=(ms,f)=>{const t=setTimeout(()=>{klok.delete(t);if(!dood)f()},ms);klok.add(t);return t},wis=()=>{klok.forEach(clearTimeout);klok.clear()};
 /* ---------- de band: loopt in de maat door en blijft op het akkoord van jouw letter ---------- */
 const M={aan:false,t0:0,bpm:90,stap:0,tik:0,vol:1};
 const fx=(n,o)=>K.fx(F+n+'.wav',{galm:.15,...o}),nu=()=>K.ctx().currentTime;
 function band(){if(!M.aan||K.ctx().state!='running')return;const s8=30/M.bpm,nw=nu();if(M.t0+M.stap*s8<nw-.1)M.stap=Math.ceil((nw-M.t0)/s8);
  while(M.t0+M.stap*s8<nw+.16){const t=1e6+M.t0+M.stap*s8,p=M.stap%8,ak=encore?encore.ak(M.t0+M.stap*s8):vrij?['C','Am','F','G'][(M.stap>>3)%4]:akk,[r,d,k]=AK[ak],g=groei,v=M.vol;if(vrij)akk=ak;
   fx(p%2?'sh2':'sh1',{na:t,vol:(p%2?.1:.16)*v,pan:.35});
   if(p==0||p==4)K.noot('acoustic_bass',36+(p?(k%12)+(k%12<r%12?0:0):r%12),{na:t,vol:.5*v,galm:.05,duur:s8*2.6});
   if(g>0&&(p==0||p==4||(p==3&&g>3)))fx('caj2',{na:t,vol:(p==3?.25:.46)*v});
   if(g>1&&p%2)K.noot('pizzicato_strings',60+(p%4==1?d:k)%12,{na:t,vol:.2*v,pan:-.35});
   if(g>2&&(p==2||p==6))fx(g>5?'clap1':'caj3',{na:t,vol:(g>5?.24:.3)*v,pan:-.1});
   if(g>4)fx('tam',{na:t,vol:(p%4==2?.16:.07)*v,pan:.5});
   if(g>5&&p%2==0)K.noot('orchestral_harp',60+[r,d,k,d][p/2],{na:t,vol:.2*v,pan:.3});
   if(g>7&&p==0)for(const q of [r,d,k])K.noot('string_ensemble_1',48+q,{na:t,vol:.09*v,duur:s8*7,galm:.3});
   M.stap++}}
 function bandAan(bpm){M.bpm=bpm;M.t0=nu()+.12;M.stap=0;M.aan=true;clearInterval(M.tik);M.tik=setInterval(band,45);band()}
 const bandUit=()=>{M.aan=false;clearInterval(M.tik)};
 const tel=()=>M.aan?(nu()-M.t0)*M.bpm/60:performance.now()/1000*1.35;
 /* ---------- het podium ---------- */
 let S=null,mo=null,hf=1,hd=1,dk=.55,zak=6,flits=0,open=0,opend=0,donker=0,kant=0,kantd=0,schud=0;const G={},lampen=[],fans=[],noten=[],fall=[];
 S=stage(wrap,{bg:0x1a1040,fov:30,frame,onFail:ui.fail,resize:()=>pas()});if(!S){ui.fail();return()=>ui.close()}
 const oudTM=S.r.toneMapping,oudEx=S.r.toneMappingExposure;S.r.toneMapping=THREE.NeutralToneMapping;S.r.localClippingEnabled=true;S.r.toneMappingExposure=1.12;
 const {sc,cm}=S,TL=new THREE.TextureLoader(),lichten=sc.children.filter(x=>x.isLight),basis=[.95,2.5,1.1];sc.add(cm);B.omgeving(S,.35);
 (function bouw(){
  const gloedT=canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});G.gloedT=gloedT;
  G.gl=(k,s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:gloedT,color:k,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m};
  G.decor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x000000,toneMapped:false,depthWrite:false,fog:false}));G.decor.renderOrder=-5;G.decor.position.z=-70;cm.add(G.decor);
  // podiumvloer
  const hout=TL.load(F+'hout.jpg');hout.colorSpace=THREE.SRGBColorSpace;hout.wrapS=hout.wrapT=THREE.RepeatWrapping;hout.repeat.set(2.4,2.4);
  const goud=new THREE.MeshPhysicalMaterial({color:'#ffc14d',metalness:.75,roughness:.28,clearcoat:.6}),paars=B.lak('#6b35c9'),pd=B.lak('#43208f');G.goud=goud;
  const vl=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.3,.16,64),[pd,new THREE.MeshPhysicalMaterial({map:hout,color:'#ffd9b0',roughness:.42,clearcoat:.55,clearcoatRoughness:.3}),pd]);vl.position.y=-.08;vl.receiveShadow=true;sc.add(vl);
  const v2=new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.75,.5,64),paars);v2.position.y=-.42;v2.receiveShadow=true;sc.add(v2);
  for(const [r,y] of [[3.32,-.02],[3.6,-.2]]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.055,10,80),goud);o.rotation.x=Math.PI/2;o.position.y=y;o.castShadow=true;sc.add(o)}
  const ster=new THREE.Shape();for(let k=0;k<10;k++){const a=k/10*Math.PI*2-Math.PI/2,r=k%2?.46:1;ster[k?'lineTo':'moveTo'](Math.cos(a)*r,-Math.sin(a)*r)}
  const vs=new THREE.Mesh(new THREE.ShapeGeometry(ster),new THREE.MeshStandardMaterial({color:'#ffcf5e',roughness:.4,metalness:.3}));vs.rotation.x=-Math.PI/2;vs.position.set(0,.006,.9);vs.scale.set(1.25,1.25,1);vs.receiveShadow=true;sc.add(vs);
  G.plas=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.4),new THREE.MeshBasicMaterial({map:gloedT,color:'#ffdf9e',transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));G.plas.rotation.x=-Math.PI/2;G.plas.position.set(0,.02,.35);sc.add(G.plas);
  // boog met lampen: één lampje per stukje van je optreden
  const boog=new THREE.Group();boog.position.set(0,0,-1.75);sc.add(boog);G.boog=boog;const R=2.95;
  const bm=new THREE.Mesh(new THREE.TorusGeometry(R,.24,16,72,Math.PI),paars);bm.scale.z=.8;bm.castShadow=true;boog.add(bm);for(const r of [R-.25,R+.25]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.045,8,72,Math.PI),goud);o.position.z=.1;boog.add(o)}
  for(const s of [-1,1]){const z=new THREE.Mesh(new THREE.CylinderGeometry(.34,.4,.34,24),goud);z.position.set(s*R,.12,0);boog.add(z)}
  const lg=new THREE.SphereGeometry(.085,12,9);for(let k=0;k<25;k++){const a=Math.PI-(k+.5)/25*Math.PI,m=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:'#4a3580',toneMapped:false})),p=V3(Math.cos(a)*R,Math.sin(a)*R,.24),g=G.gl('#ffb84d',.75);m.position.copy(p);g.position.copy(p).setZ(.34);g.material.opacity=0;boog.add(m,g);lampen.push({m,g,aan:0,w:0})}
  const top=new THREE.Mesh(new THREE.ExtrudeGeometry(ster,{depth:.18,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:3}),new THREE.MeshPhysicalMaterial({color:'#ffc93d',emissive:'#ff9d1c',emissiveIntensity:.05,metalness:.35,roughness:.25,clearcoat:1}));top.scale.setScalar(.42);top.position.set(0,R+.28,.1);boog.add(top);G.ster=top;G.sterG=G.gl('#ffc23c',3);G.sterG.position.set(0,R+.28,.4);G.sterG.material.opacity=0;boog.add(G.sterG);
  // gordijnen die opengaan
  const fluw=new THREE.MeshPhysicalMaterial({color:'#c2255c',roughness:.85,sheen:1,sheenRoughness:.4,sheenColor:new THREE.Color('#ff8fb1'),side:THREE.DoubleSide});G.gord=[-1,1].map(s=>{const g=new THREE.PlaneGeometry(1,1,72,18),m=new THREE.Mesh(g,fluw);m.position.z=-1.7;m.userData={s,uv:[...g.attributes.uv.array],o:-1};m.frustumCulled=false;sc.add(m);return m});
  // acht lichtzuilen: één per vinger
  G.zuil=FK.map((f,k)=>{const c=KL[f[1]],a=(k-3.5)*.235,g=new THREE.Group(),m=new THREE.Mesh(new THREE.CapsuleGeometry(.17,2.2,8,20),new THREE.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.12,roughness:.25,clearcoat:1,transparent:true,opacity:.95,clippingPlanes:[new THREE.Plane(V3(0,1,0),-.02)]})),v=new THREE.Mesh(new THREE.CylinderGeometry(.23,.26,.14,24),goud),l=G.gl(c,1.7);v.position.y=.07;l.material.opacity=0;g.add(m,v,l);g.position.set(Math.sin(a)*2.9+Math.sign(k-3.5)*.12,0,-Math.cos(a)*1.5-.0+.05);sc.add(g);return{g,m,l,h:.2,d:.25,w:0}});
  // schijnwerpers
  G.spot=[-2.1,-.8,.8,2.1].map((x,k)=>{const c=[KL.P,KL.R,KL.M,KL.I][k],g=new THREE.Group(),kg=new THREE.ConeGeometry(.95,5.2,28,1,true);kg.translate(0,-2.6,0);const u={k:{value:new THREE.Color(c)},s:{value:0}},m=new THREE.Mesh(kg,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float h;varying vec3 n,v;void main(){h=-position.y/5.2;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 k;uniform float s;varying float h;varying vec3 n,v;void main(){float r=pow(abs(dot(normalize(n),normalize(v))),1.8);gl_FragColor=vec4(k,s*r*(1.-h)*(1.-h*.4));}'}));
   const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.19,.36,18),pd);b.position.y=.05;g.add(m,b);const a=Math.PI/2-x*.31;g.position.set(Math.cos(a)*(R-.1),Math.sin(a)*(R-.12),-1.35);sc.add(g);return{g,u,c,x}});
  // slingers met lampjes, van de boog naar de zijkanten
  G.sling=new THREE.Group();sc.add(G.sling);for(const s of [-1,1])for(const [y0,x1,y1,z1] of [[2.6,6.6,3.5,1.2],[1.9,6.8,2.5,2.2]]){const a=V3(s*2.3,y0,-1.6),b=V3(s*x1,y1,z1),mid=a.clone().lerp(b,.5).setY(Math.min(y0,y1)-.45),c=new THREE.QuadraticBezierCurve3(a,mid,b);G.sling.add(new THREE.Mesh(new THREE.TubeGeometry(c,24,.014,5),new THREE.MeshBasicMaterial({color:'#2a1a55'})));
   for(let k=1;k<10;k++){const p=c.getPoint(k/10),q=[KL.P,KL.R,KL.M,KL.I][k%4],m=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:q})),g=G.gl(q,.8);p.y-=.09;m.position.copy(p);g.position.copy(p);g.material.opacity=.5;g.userData.ph=k;G.sling.add(m,g)}}G.sling.scale.y=.001;G.sling.visible=false;
  // luidsprekers
  G.box=[-1,1].map(s=>{const g=new THREE.Group();for(const [y,z] of [[.55,1.1],[1.45,.78]]){const b=new THREE.Mesh(new THREE.BoxGeometry(.9*z+.1,z,.62),B.lak('#2b1c5e'));b.position.y=y;b.castShadow=true;g.add(b);const r=new THREE.Mesh(new THREE.TorusGeometry(.32*z,.05,10,30),goud);r.position.set(0,y,.32);g.add(r);const c=new THREE.Mesh(new THREE.SphereGeometry(.29*z,22,12,0,Math.PI*2,0,1.2),B.lak(s<0?KL.P:KL.I,{side:THREE.DoubleSide}));c.rotation.x=Math.PI/2;c.position.set(0,y,.22);c.userData.k=1;g.add(c)}g.position.set(s*3.05,-.0,-.5);g.rotation.y=-s*.35;g.scale.setScalar(.001);sc.add(g);return g});
  // discobal voor het donkere stuk
  const db=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,3),new THREE.MeshStandardMaterial({color:'#f0f4ff',metalness:1,roughness:.12,flatShading:true,envMapIntensity:3}));G.bal=new THREE.Group();G.bal.add(db);const dr=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,4),new THREE.MeshBasicMaterial({color:'#cdbcff'}));dr.position.y=2.4;G.bal.add(dr);const bg=G.gl('#dfe8ff',2.1);bg.material.opacity=.55;G.bal.add(bg);G.bal.position.set(1.15,6,-1);sc.add(G.bal);
  G.stip=Array.from({length:26},(_,k)=>{const g=G.gl(['#ffd6f0','#c8e6ff','#fff0b8'][k%3],.7);g.userData={a:k*2.4,h:.2+Math.random()*3.4,r:2.6+Math.random()*3};g.material.opacity=0;sc.add(g);return g});
  // zwevend stof / vuurvliegjes
  const n=B.zuinig?34:70,pg=new THREE.BufferGeometry(),pp=new Float32Array(n*3);for(let k=0;k<n;k++)pp.set([(Math.random()-.5)*12,Math.random()*4.6-.3,(Math.random()-.5)*5],k*3);pg.setAttribute('position',new THREE.BufferAttribute(pp,3));G.stof=new THREE.Points(pg,new THREE.PointsMaterial({map:gloedT,size:.16,color:'#ffe2a0',transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(G.stof);
  G.noot=['♪','♫'].map(z=>canvasTex(96,96,g=>{g.font='bold 78px Fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.strokeStyle='rgba(35,20,80,.55)';g.lineJoin='round';g.strokeText(z,48,50);g.fillStyle='#fff';g.fillText(z,48,50)}));
  const vacht=canvasTex(128,128,(g)=>{g.fillStyle='#888';g.fillRect(0,0,128,128);for(let k=0;k<2600;k++){const v=90+Math.random()*120|0;g.strokeStyle=`rgb(${v},${v},${v})`;const x=Math.random()*128,y=Math.random()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*5,y+4);g.stroke()}});vacht.wrapS=vacht.wrapT=THREE.RepeatWrapping;vacht.colorSpace=THREE.NoColorSpace;
  G.vacht=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.92,sheen:.8,sheenRoughness:.5,sheenColor:new THREE.Color('#ffe9f5'),bumpMap:vacht,bumpScale:1.6});
  S.moni([0,0,.35],0,1.5);
 })();
 const vormen={};function zaal(){for(const f of fans){sc.remove(f.g)}fans.length=0;const kl=smal(),eigen=show?show.dier:'beer',mee=SHOW.filter(s=>bew.s[s.id]&&s.dier!=eigen).map(s=>s.dier),rest=['konijn','kikker','olifant',...mee],lijst=[eigen,...mee,...rest];
  const P=kl?[[-1.55,1.5],[1.6,1.45],[-2.1,.75],[2.15,.75],[-1.95,2.1],[2.0,2.05]]:[[-3.5,1.25],[3.5,1.2],[-4.6,.55],[4.6,.5],[-2.6,2.15],[2.65,2.1],[-5.6,1.3],[5.6,1.25],[-4.35,2.2],[4.4,2.2]];
  P.forEach(([x,z],k)=>{const s=lijst[k%lijst.length],g=new THREE.Group(),m=new THREE.Mesh(vormen[s]??=knuffelVorm(THREE,s),G.vacht);m.castShadow=true;g.add(m);const c=[KL.P,KL.R,KL.M,KL.I][k%4],stk=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.42,4,10),new THREE.MeshBasicMaterial({color:c})),gl=G.gl(c,1.1);stk.position.set(x<0?.52:-.52,.95,.16);gl.position.copy(stk.position);stk.visible=gl.visible=false;g.add(stk,gl);
   const sch=(kl?.62:.95)*(k%3==1?.88:1);g.position.set(x,kl?0:-.62,z);g.rotation.y=Math.atan2(-x,1.6)*.75;g.scale.setScalar(sch);g.visible=false;sc.add(g);fans.push({g,m,stk,gl,x,z,y:kl?0:-.62,sch,in:0,op:0,hop:0,v:0,ph:k*1.3})})}
 const fanIn=n=>{let q=0;for(const f of fans)if(!f.op&&n>0){n--;f.op=1;na(q++*160,()=>{f.g.visible=true;f.in=.001;K.plop(.8+Math.random()*.6)})}};
 const decors={};function decor(nr){if(G.nr==nr)return;G.nr=nr;const t=decors[nr]??=TL.load(F+`decor${nr}.jpg`,()=>{});t.colorSpace=THREE.SRGBColorSpace;G.decor.material.map=t;G.decor.material.needsUpdate=true;dk=0}
 /* camera: het vrije stuk boven het paneel is het beeld */
 function pas(){if(!S)return;const h=wrap.clientHeight,w=wrap.clientWidth;hd=Math.max(.2,(h-paneel)/h);kijk()}
 function kijk(){const h=wrap.clientHeight,w=wrap.clientWidth,f=hf,s=w/(h*f),tn=Math.tan(cm.fov*Math.PI/360),nh=4.35,nb=w<560?(encore?4.1:4.7):7.4,Z=Math.max(nh/(2*f*tn),nb/(2*tn*w/h));
  cm.setViewOffset(w,h,0,(.5-f/2)*h,w,h);cm.position.set(G.cx||0,1.95+(G.cy||0),Z+.2-(G.cz||0));cm.lookAt((G.cx||0)*.4,1.52,-.4);
  const H=2*70*tn,vh=H*f,vb=H*w/h,b=Math.max(vb*1.05,vh*1.16*16/9);G.decor.scale.set(b,b*9/16,1);G.decor.position.x=-(G.cx||0)*1.6;G.decor.position.y=vh/2-b*9/32+vh*.015}
 const lu=new THREE.Color('#4a3580'),la=new THREE.Color('#fff3c4');
 function frame(dt,t){
  const b=tel(),bp=b-Math.floor(b),slag=Math.exp(-bp*5),e=1-Math.exp(-dt*3);mo=S.moniObj();
  if(encore)encore.loop();
  if(Math.abs(hf-hd)>.0005){hf+=(hd-hf)*(kalm?1:1-Math.exp(-dt*6))}
  if(!kalm){G.cx=Math.sin(t*.25)*.22+kant*.1;G.cy=Math.sin(t*.19)*.05;G.cz=(encore?1.0*Math.sin(Math.min(1,(t-encore.b)/4)*Math.PI/2):0)+flits*.06}kijk();
  flits=Math.max(0,flits-dt*3);donker+=((blind?1:0)-donker)*e;
  const licht=(st=='menu'||st=='eind'||encore?1:.62+.38*groei/9)*(1-donker*.88);dk+=(licht-dk)*e;G.decor.material.color.setScalar(Math.min(1.05,dk*(1+flits*.06)));lichten.forEach((l,k)=>l.intensity=basis[k%3]*(.42+.58*dk));
  // gordijn
  open+=(opend-open)*(1-Math.exp(-dt*2.2));for(const m of G.gord)plooi(m)
  lampen.forEach((l,k)=>{l.w+=(l.aan-l.w)*(1-Math.exp(-dt*7));const p=l.w*(.75+.25*Math.cos(b*Math.PI+k*Math.PI));l.m.material.color.copy(lu).lerp(la,p);l.g.material.opacity=p*.5;l.m.scale.setScalar(1+l.w*.25)});
  G.ster.rotation.y=Math.sin(t*.8)*.25;const sg=encore||st=='eind'?1:0;G.ster.material.emissiveIntensity+=(sg*1.3+.05-G.ster.material.emissiveIntensity)*e;G.sterG.material.opacity+=(sg*.7-G.sterG.material.opacity)*e;
  G.zuil.forEach((z,k)=>{z.d=Math.max(.18+(M.aan?slag*.1*(1+groei*.12)*(.6+.4*Math.sin(k*2+Math.floor(b))):0),z.d-dt*1.5);z.h+=(z.d-z.h)*(1-Math.exp(-dt*16));z.w=Math.max(0,z.w-dt*2.2);z.m.position.y=z.h*1.25-1.15;z.m.material.emissiveIntensity=.16+z.w*1.7+donker*.35;z.l.position.y=.1+z.h*1.1;z.l.material.opacity=z.w*.8+donker*.12});
  G.spot.forEach((s,k)=>{s.d=groei>=2+k*.6||encore?.55:0;s.u.s.value+=(s.d*(1+slag*.25)-s.u.s.value)*e;s.g.rotation.z=kalm?s.x*.12:Math.sin(b*Math.PI/4+k*1.7)*.26-s.x*.1;s.g.rotation.x=.18});
  if(G.sling.visible){G.sling.scale.y+=(1-G.sling.scale.y)*e;for(const o of G.sling.children)if(o.isSprite)o.material.opacity=.35+.4*Math.max(0,Math.cos((b/2+o.userData.ph*.5)*Math.PI))}
  G.box.forEach(g=>{const d=G.boxAan?1:.001,s=g.scale.x+(d-g.scale.x)*(1-Math.exp(-dt*6));g.scale.set(s,s*(1+slag*.03*d),s);for(const c of g.children)if(c.userData.k)c.position.z=.22+slag*.07});
  zak+=((blind?2.95:6)-zak)*(1-Math.exp(-dt*2));G.bal.position.y=zak;G.bal.rotation.y+=dt*.9;for(const g of G.stip){const u=g.userData;u.a+=dt*.35;g.position.set(Math.sin(u.a)*u.r,u.h,-1.4+Math.cos(u.a)*.6);g.material.opacity=donker*(.6+.4*Math.sin(u.a*3))}
  const pp=G.stof.geometry.attributes.position;for(let k=0;k<pp.count;k++){let y=pp.getY(k)+dt*(.12+k%5*.03);if(y>4.4)y=-.3;pp.setY(k,y);pp.setX(k,pp.getX(k)+Math.sin(t*.7+k)*dt*.12)}pp.needsUpdate=true;
  // publiek
  for(const f of fans){if(!f.in)continue;f.in=Math.min(1,f.in+dt*1.7);const q=f.in,spr=q<1?(1-Math.pow(1-q,3))*(1+Math.sin(q*Math.PI)*.18):1;if(f.hop){f.v=2.6+Math.random()*.9;f.hop=0}f.v-=dt*11;f.hy=Math.max(0,(f.hy||0)+f.v*dt);if(!f.hy)f.v=Math.max(0,f.v);const bb=M.aan?Math.pow(Math.abs(Math.cos(b*Math.PI+f.ph*.15)),.8)*.09*(1+groei*.09):.02*Math.sin(t*2+f.ph);
   f.g.position.y=f.y+f.hy+(1-spr)*-1.2+Math.max(0,bb);const sq=1+bb*.5-(f.hy>0?-.05:0);f.g.scale.set(f.sch*spr*(2-sq),f.sch*spr*sq,f.sch*spr*(2-sq));f.g.rotation.z=Math.sin(b*Math.PI/2+f.ph)*(M.aan?.09:.03);const gs=blind||encore;f.stk.visible=f.gl.visible=!!gs;if(gs){f.stk.rotation.z=Math.sin(b*Math.PI+f.ph)*.5;f.gl.material.opacity=.7}}
  // Moni danst: naar links bij de linkerhand, naar rechts bij de rechterhand
  kant+=(kantd-kant)*(1-Math.exp(-dt*7));kantd*=1-dt*.9;if(mo){const bob=M.aan&&!kalm?slag*.055:0;mo.scale.set(1.5*(1+bob*.6),1.5*(1-bob),1.5*(1+bob*.6));mo.position.x=kant*.34;mo.rotation.y=kant*.42;mo.rotation.z=-kant*.09+(M.aan&&!kalm?Math.sin(b*Math.PI)*.035:0)}
  for(let k=noten.length-1;k>=0;k--){const n=noten[k];n.t+=dt;const q=n.t/1.5;n.s.position.set(n.x+Math.sin(n.t*4+n.f)*.22+n.vx*n.t,n.y+n.t*1.55,n.z);n.s.material.opacity=q<.7?1:Math.max(0,(1-q)/.3);n.s.scale.setScalar(.5*Math.min(1,n.t*6));if(q>=1){sc.remove(n.s);n.s.material.dispose();noten.splice(k,1)}}
  for(let k=fall.length-1;k>=0;k--)if(!fall[k](dt))fall.splice(k,1);
  if(st=='speel'){wacht+=dt;hulp()}hand(dt);if(st=='speel'||st=='vrij')schuif(dt,slag);
 }
 function plooi(m){const u=m.userData;if(Math.abs(u.o-open)<.002)return;u.o=open;const p=m.geometry.attributes.position,ru=2.8,top=open*1.55;for(let k=0;k<p.count;k++){const a=u.uv[k*2],v=u.uv[k*2+1],q=Math.max(0,Math.min(1,(v-.3)/.7)),e=q*q*(3-2*q),bin=(2.36-.22*Math.max(0,.3-v)/.3)*open,rand=bin+(top-bin)*e,xt=ru-.02+(top-ru)*a,x=ru-.02+(rand-ru)*a;p.setXYZ(k,u.s*x,v*Math.sqrt(Math.max(.02,ru*ru-xt*xt)),Math.sin(a*46)*(.06+.05*open)*(1.1-v*.4)+(1-Math.abs(a-.5)*2)*.08)}p.needsUpdate=true;m.geometry.computeVertexNormals()}
 const nootje=(k,x)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:G.noot[Math.random()*2|0],color:k,transparent:true,depthWrite:false}));sc.add(s);noten.push({s,t:0,x:x*.7,y:1.7,z:.9,f:Math.random()*6,vx:x*.45})};
 function zuil(k,m){const v=k==' '?null:G.zuil[FK.indexOf(VAN[k])];if(v){v.d=.75+(K.midi(m)-60)*.055;v.w=1}else G.zuil.forEach(z=>{z.d=Math.max(z.d,.5);z.w=Math.max(z.w,.25)})}
 /* ---------- notenbalk ---------- */
 let nx=0,stp=60;
 function balkOp(){rol.innerHTML='';const sm=smal();stp=sm?52:62;balk.style.setProperty('--n',(sm?46:54)+'px');let x=0;rij.forEach((r,k)=>{if(r.k==' ')x+=stp*.02;r.x=x;const d=r.e=document.createElement('div');d.className='typ-n'+(r.k==' '?' s':'');d.textContent=r.k==' '?'':r.k;d.style.setProperty('--c',kleur(r.k));r.y=r.k==' '?6:-(K.midi(r.n)-66)*(sm?1.7:2.1);d.style.transform=`translate(${x}px,${r.y}px)`;rol.append(d);x+=stp*(r.k==' '?.92:1);if(r.eind&&k<rij.length-1){const s=document.createElement('div');s.className='typ-str';s.style.left=x-stp*.12+'px';rol.append(s);x+=stp*.42}});nx=-(rij[0]?.x||0)}
 function schuif(dt,slag){const r=rij[Math.min(i,rij.length-1)];if(!r)return;const doel=vrij?-(rij.length?r.x:0):-r.x;nx+=(doel-nx)*(1-Math.exp(-dt*13));rol.style.transform=`translateX(${nx+wrap.clientWidth*(vrij?.6:smal()?.2:.27)}px)`;if(!vrij&&i<rij.length){const s=1.12+slag*.1+(schud>0?0:0),sx=schud>0?Math.sin(schud*40)*7:0;schud=Math.max(0,schud-dt*2.6);r.e.style.transform=`translate(${r.x+sx}px,${r.y}px) scale(${s})`;if(!kalm&&i>3&&!mistel){const b=tel(),q=b-Math.floor(b);ring.style.transform=`translate(${nx+r.x+wrap.clientWidth*(smal()?.2:.27)}px,${r.y}px) scale(${(1.3+(1-q)*.75).toFixed(3)})`;ring.style.opacity=(q*q*.95).toFixed(2)}else ring.style.opacity=0}}
 function vonk(k,pos){const w=wrap.getBoundingClientRect(),n=kalm?3:9;for(let q=0;q<n;q++){const d=document.createElement('i');d.className='typ-vonk';d.style.cssText=`left:${pos.x-w.left-6}px;top:${pos.y-w.top-6}px;background:${q%3?k:'#fff'}`;wrap.append(d);const a=Math.random()*6.28,r=30+Math.random()*50;d.animate([{transform:'scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-26}px) scale(.2)`,opacity:0}],{duration:460+Math.random()*250,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>d.remove()}}
 /* ---------- toetsenbord met handen ---------- */
 let T={},H=null,U=0;
 function toetsenbord(){
  kb.innerHTML='<div class="typ-vel"></div>';const vel=kb.firstChild,w=wrap.clientWidth,h=wrap.clientHeight,sm=smal();T={};H=null;const actief=vrij?'abcdefghijklmnopqrstuvwxyz':show.let;let hoog;
  const maak=(k,x,y,b,hh)=>{const t=document.createElement('button'),l=document.createElement('span');t.type='button';t.tabIndex=-1;t.className='typ-t';l.className='typ-l'+(k==' '?' sp':'');const uit=k!=' '&&!actief.includes(k);if(uit){t.classList.add('uit');l.classList.add('uit')}t.setAttribute('aria-label',k==' '?'spatie':k.toUpperCase());t.style.setProperty('--c',k==';'?KL.P:kleur(k));for(const e of [t,l])Object.assign(e.style,{left:x+'px',top:y+'px',width:b+'px',height:hh+'px'});l.textContent=k==' '?'spatie':k.toUpperCase();l.style.fontSize=k==' '?'16px':Math.min(26,b*.44)+'px';if(k=='f'||k=='j')l.classList.add('bob');if(k==';')t.disabled=true;
   t.onpointerdown=e=>{e.preventDefault();if(e.pointerType!='mouse'||!toetsen)zetHand(false);druk(k,e.timeStamp)};vel.append(t,l);T[k]={t,l,x:x+b/2,y:y+hh/2,b,hh}};
  if(sm){// telefoon: linkerhand boven, rechterhand onder, elke toets groot genoeg voor een vinger
   const rijen=[0,1,2].filter(r=>[...RIJ[r]].some(k=>actief.includes(k))),g=5,b=Math.min(66,(w-16-26-g*4)/5),n=rijen.length*2,hh=n==2?66:n==4?52:44,bl=5*b+4*g+10;hoog=n*(hh+g)+24;vel.style.width=w+'px';vel.style.top='8px';
   for(const kant of [0,1]){const x0=kant?w-bl-2:6,y0=kant*(rijen.length*(hh+g)+5);const blok=document.createElement('div');blok.className='typ-blok';Object.assign(blok.style,{left:x0-4+'px',top:y0-3+'px',width:bl-2+'px',height:rijen.length*(hh+g)+2+'px'});vel.append(blok);
    rijen.forEach((r,q)=>{const ls=[...RIJ[r]].slice(kant*5,kant*5+5).filter(k=>k!=';');ls.forEach((k,c)=>maak(k,x0+c*(b+g),y0+q*(hh+g),b,hh));if(kant&&q==rijen.length-1){const c=ls.length;maak(' ',x0+c*(b+g),y0+q*(hh+g),(5-c)*(b+g)-g,hh)}})}
  }else{U=Math.min(66,Math.max(52,(w-40)/12.4),Math.max(52,h*.083));const uh=U*.95;hoog=Math.round(uh*4.42+16);vel.style.width=U*10.6+'px';RIJ.forEach((r,q)=>[...r].forEach((k,c)=>maak(k,(c+INS[q])*U+3,q*uh,U-6,uh-6)));maak(' ',2.9*U,3*uh,5*U,uh-6);
   // handschoenen
   const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('class','typ-hand');s.setAttribute('width',U*10.6);s.setAttribute('height',hoog);const o=document.createElementNS(ns,'g'),v=document.createElementNS(ns,'g'),p=document.createElementNS(ns,'g');s.append(o,v,p);const lijn=(g,kl,b)=>{const l=document.createElementNS(ns,'path');l.setAttribute('stroke',kl);l.setAttribute('stroke-width',b);l.setAttribute('stroke-linecap','round');l.setAttribute('stroke-linejoin','round');l.setAttribute('fill','none');g.append(l);return l};
   H={s,f:{},uh};const KN={LP:[1.2,3.75],LR:[1.85,3.5],LM:[2.55,3.45],LI:[3.2,3.6],RI:[7.35,3.6],RM:[8.0,3.45],RR:[8.7,3.5],RP:[9.35,3.75],TL:[3.0,4.7],TR:[7.55,4.7]};
   for(const [f,[x,y]] of Object.entries(KN)){const d=f[0]=='T'?.72:f[1]=='P'?.6:.7;const rust=f=='TL'?{x:4.45*U,y:3.62*uh}:f=='TR'?{x:6.1*U,y:3.62*uh}:{x:T[FIN[f][0]].x,y:T[FIN[f][0]].y+uh*.44},c=document.createElementNS(ns,'circle'),kl=f[0]=='T'?KL.T:KL[f[1]];c.setAttribute('r',U*.13);c.setAttribute('fill',kl);c.setAttribute('stroke','#fff');c.setAttribute('stroke-width',3);H.f[f]={k:[x*U,y*uh],rust,x:rust.x,y:rust.y,o:lijn(o,'#5b3bb0',U*d+7),v:lijn(v,'#efe6ff',U*d),c,g:0};p.append(c)}
   for(const [a,b] of [[1.75,2.75],[7.8,8.8]]){const d=`M${a*U} ${4.55*uh}L${b*U} ${4.55*uh}`;lijn(o,'#5b3bb0',U*2+7).setAttribute('d',d);lijn(v,'#efe6ff',U*2).setAttribute('d',d)}
   vel.append(s);[...vel.querySelectorAll('.typ-l')].forEach(l=>vel.append(l))}
  const bh=sm?80:104;wrap.style.setProperty('--h',hoog+'px');wrap.style.setProperty('--b',bh+'px');balk.style.bottom=hoog+'px';chipE.style.cssText=sm?'bottom:auto;top:12px':`bottom:${hoog+bh+10}px`;kb.hidden=balk.hidden=false;paneel=hoog+bh*.8;pas();zetHand(toetsen)}
 function zetHand(v){toetsen=v;kb.classList.toggle('typ-geen',!v)}
 function hand(dt){if(!H||kb.hidden)return;const k=st=='speel'&&rij[i]?.k,act=k?(k==' '?'TR':VAN[k]):0;for(const f in H.f){const q=H.f[f],d=f==act?{x:T[k].x,y:T[k].y+H.uh*.4}:q.rust,e=1-Math.exp(-dt*15);q.x+=(d.x-q.x)*e;q.y+=(d.y-q.y)*e;q.g+=((f==act?1:0)-q.g)*e;const mx=(q.k[0]+q.x)/2+(f[0]=='L'?-1:1)*2,my=(q.k[1]+q.y)/2,p=`M${q.k[0]} ${q.k[1]}Q${mx} ${my} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;q.o.setAttribute('d',p);q.v.setAttribute('d',p);q.c.setAttribute('cx',q.x.toFixed(1));q.c.setAttribute('cy',q.y.toFixed(1));q.c.setAttribute('r',(U*(.12+q.g*.1)).toFixed(1));}}
 let wijsK=null;function wijs(k){if(wijsK==k)return;if(wijsK&&T[wijsK]){T[wijsK].t.classList.remove('wijs');T[wijsK].l.classList.remove('toon')}wijsK=k;if(k&&T[k]){T[k].t.classList.add('wijs');T[k].l.classList.add('toon')}}
 /* hulp: eerst wijst het licht de toets meteen aan, later pas als je even zoekt */
 function hulp(){const r=rij[i];if(!r)return;const w=mistel>1?0:blind?2.6:r.les?0:1.5;wijs(wacht>=w?r.k:null)}
 function tikT(k,mis){const q=T[k];if(!q)return;q.t.classList.add('in');if(mis)q.t.classList.add('mis');na(130,()=>q.t.classList.remove('in'));na(330,()=>q.t.classList.remove('mis'))}
 let chT;const chip=(h,ms=3200)=>{chipE.innerHTML=h;chipE.classList.add('in');clearTimeout(chT);chT=na(ms,()=>chipE.classList.remove('in'))};
 let grT;const banner=(h,ms=1900)=>{groot.innerHTML=h;groot.classList.add('in');clearTimeout(grT);grT=na(ms,()=>groot.classList.remove('in'))};
 const kap=k=>`<k style="background:${kleur(k)}">${k.toUpperCase()}</k>`;
 /* ---------- spelen ---------- */
 const stand=()=>{const n=goed+fout;$$('#tr').textContent=(n?Math.round(goed/n*100):100)+'%';$$('#tm').textContent=maat};
 function maakRij(s){const Z=lees(LIED[s.id]),n=s.tekst.length,vr=bew.reeks[s.id];let kies=[...Array(n).keys()].filter(q=>q!==vr);
  // reeksen met letters die eerder lastig waren gaan voor
  const pt=q=>s.tekst[q].join('').split('').reduce((a,l)=>a+Math.min(3,bew.moeilijk[l]||0),0)+Math.random()*3;kies.sort((a,b)=>pt(b)-pt(a));const o=bew.s[s.id],vrijL=o&&s.tekst[0].length==s.les.length,nl=vrijL?0:s.les.length;let tk=vrijL?[]:[...s.les];while(tk.length<s.zin.length){tk.push(...s.tekst[kies[0]]);bew.reeks[s.id]=kies.shift()}tk=tk.slice(0,s.zin.length);
  const uit=[];tk.forEach((z,q)=>{const ns=Z[s.zin[q]];let j=0;[...z].forEach(k=>{if(k==' ')uit.push({k,n:ns[j].n,a:ns[j].a,les:0,zin:q});else{const o=ns[j++]||ns.at(-1);uit.push({k,...o,les:q<nl,zin:q})}});uit.at(-1).eind=true});return uit}
 function begin(s){
  wis();begonnen=performance.now();st='speel';vrij=false;show=s;pro=bew.s[s.id]?.st==3;rij=maakRij(s);reeks=0;raden=null;W('.typ-raad')?.remove();ring.style.opacity=0;i=goed=fout=maat=mistel=combo=0;fouten={};groei=0;blind=false;wacht=0;encore=null;akk='C';akk=rij[0].a;
  menu.hidden=eind.hidden=true;el.querySelector('.stat').hidden=false;hoogte();K.muziek(null);decor(s.nr);zaal();klaarzetten();toetsenbord();balkOp();stand();opend=1;K.veeg();fx('boom',{vol:.3});
  bandAan(s.bpm);nieuwe();feel('blij',2);S.wave(1.4);rij[0].e.classList.add('nu');voor.textContent='Typ de '+rij[0].k;document.activeElement?.blur?.()}
 function klaarzetten(){lampen.forEach(l=>l.aan=0);G.boxAan=false;G.sling.visible=false;G.sling.scale.y=.001}
 function nieuwe(){const r=rij[i];if(!r||(i&&rij[i-1].zin==r.zin))return;const q=r.les&&show.nieuw[r.zin];if(!i&&pro)return chip('Vandaag gaan de lampen eerder uit!',3200);if(q){const l=[...q[0]];chip(q[1]||`Nieuw: ${l.map(kap).join(' ')} ${toetsen&&l.length<3?'met je '+NAAM[VAN[l[0]][1]]+(l.length>1?(VAN[l[0]][1]=='P'?'en':'s'):''):''}`,3800);l.forEach((k,j)=>na(j*180,()=>{T[k]?.t.animate([{transform:'scale(.4)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:420});K.noot('glockenspiel',[79,84,88][j],{vol:.2})}))}}
 /* beschermt tegen een geluidspiek bij razendsnel (of machinaal) spammen: elke toetsaanslag verzwakt de volgende even, en dat zakt vanzelf weer weg */
 const belast=()=>{const nw=performance.now();if(laadT)laadE*=Math.exp(-(nw-laadT)/90);laadT=nw;const f=1/(1+laadE*1.2);laadE+=f;return f};
 function hoor(k,o,opM){// één toetsaanslag = één noot, met een zachte tweede stem als hij in de maat valt. Heel snel achter elkaar? Dan elk iets zachter
  const nw=performance.now(),z=Math.max(.38,Math.min(1,(nw-hoorT)/190))*belast();hoorT=nw;
  if(k==' '){fx('caj2',{vol:.55*z});fx('tam',{vol:.3*z});K.noot('acoustic_guitar_nylon',48+AK[akk][0],{vol:.3*z});return}
  const m=K.midi(o.n),ld=show?.lead||'marimba';K.noot(ld,m+(ld=='celesta'||ld=='kalimba'||ld=='marimba'?12:0),{vol:.95*z});K.noot('marimba',m,{vol:.42*z});
  if(o.w)AK[o.a].forEach((q,j)=>K.noot('acoustic_guitar_nylon',48+q,{na:.012+j*.022,vol:.3*z}));if(opM)K.noot('glockenspiel',m+24>91?m+12:m+24,{vol:.17*z,na:.02})}
 function inMaat(ts){if(!M.aan)return false;const a=K.ctx(),t=a.currentTime-Math.max(0,(performance.now()-ts)/1000)-(a.outputLatency||.02),s=30/M.bpm,f=(t-M.t0)/s,h=Math.round(f);return Math.abs(f-h)<(h%2?.22:.32)}
 /* een rijtje gouden noten: de zaal gaat los. Een rijtje dat stopt, stopt gewoon stil */
 function opRij(){if(reeks<6||reeks%6)return;const g=reeks/6;chip(`${reeks} gouden noten op rij!`,2000);fans.forEach(f=>f.in&&(f.hop=1));fx(g%2?'clap1':'clap2',{vol:.3});AK[akk].forEach((q,j)=>K.noot('celesta',72+q%12,{na:.05+j*.07,vol:.3}));S.burst(V3(0,2.5,.6),'#ffe066',kalm?6:20,4.2);if(g==2||g==5)dance();if(g>2)confet(50)}
 function druk(k,ts){
  if(st=='vrij')return vrijDruk(k,ts);if(st!='speel'||performance.now()-begonnen<350)return;const r=rij[i];if(!r)return;
  if(k!=r.k){if(performance.now()-laatst<90&&i&&rij[i-1].k==k)return;fout++;mistel++;combo=0;reeks=0;schud=.5;fouten[r.k]=(fouten[r.k]||0)+1;tikT(k,true);K.noot('pizzicato_strings',48+AK[akk][mistel%2?0:2],{vol:.42*belast(),duur:.12});if(mistel%3==1)feel('denken',1.2);if(mistel==3&&toetsen&&r.k!=' ')chip(`${kap(r.k)} is voor je ${VAN[r.k][0]=='L'?'linker':'rechter'} ${NAAM[VAN[r.k][1]]}`);stand();return}
  const op=i>0&&inMaat(ts);akk=r.a;hoor(k,r,op);tikT(k);goed++;combo++;if(op){maat++;reeks++;flits=1;if(maat==3)chip('Op de maat! Dat is een gouden noot.',2600);opRij()}else reeks=0;laatst=performance.now();const b=r.e.getBoundingClientRect();vonk(op?'#ffe066':kleur(k),{x:b.x+b.width/2,y:b.y+b.height/2});r.e.classList.remove('nu');r.e.classList.add('klaar');
  const x=k==' '?0:VAN[k][0]=='L'?-1:1;kantd=x*.95;zuil(k,r.n);nootje(kleur(k),x);if(op)nootje('#ffe066',-x*.5);if(k!=' '){if(i%4==3)S.dance((i>>2)%4);else if(i%2==0)S.hop(op?.2:.12)}if(k==' '){S.dance(Math.random()*4|0);fans.forEach(f=>f.in&&Math.random()<.5&&(f.hop=1))}
  mistel=0;wacht=0;wijs(null);i++;const v=i/rij.length;lampen.forEach((l,q)=>{if(!l.aan&&(q+1)/25<=v+.0001){l.aan=1}});
  stand();if(r.eind)zinKlaar(v);if(i>=rij.length)return klaar();rij[i].e.classList.add('nu');nieuwe();if(!rij[i].les&&(rij[i-1].eind||rij[i-1].k==' ')){let w='';for(let q=i;q<rij.length&&rij[q].k!=' '&&rij[q].zin==rij[i].zin;q++)w+=rij[q].k;voor.textContent=w}}
 /* het podium groeit bij elk stukje van het lied */
 const STAP={1:()=>fanIn(2),3:()=>{G.sling.visible=true;dance()},4:()=>fanIn(smal()?2:3),5:()=>{G.boxAan=true;K.noot('timpani','C3',{vol:.3})},6:()=>fanIn(smal()?1:2),7:()=>{confet(60);dance()},8:()=>fanIn(9),9:()=>{}};
 const confet=(n=130)=>fall.push(B.confetti(S,{n:kalm?30:n,plek:V3(0,3.8,.6),breed:7,duur:4.5}));
 function zinKlaar(v){const oud=groei;groei=Math.min(9,Math.floor(v*10));
  if(groei>oud){fx('boom',{vol:.22});for(let g=oud+1;g<=groei;g++)STAP[g]?.();S.cheer(.9);S.dance(groei%4);feel('juichen',1);fans.forEach(f=>f.in&&(f.hop=1));if(groei>3)fx('clap2',{vol:.25,na:.1})}
  // verrassing: de lampen gaan uit en de letters op de toetsen verdwijnen
  if(!blind&&v>=(pro?.36:.72)&&v<.97){blind=true;kb.classList.add('typ-blind');banner(toetsen?'Lampen uit!<small>Je vingers weten de weg</small>':'Lampen uit!',2300);fx('zwel',{vol:.2});feel('verbaasd',1.6);if(!toetsen)kb.classList.remove('typ-blind')}
  if(v>=1)lichtAan()}
 function lichtAan(){blind=false;kb.classList.remove('typ-blind')}
 function klaar(){st='klaar';bandUit();wijs(null);lichtAan();groei=9;fx('bekken',{vol:.35});fx('appl',{vol:.5});for(const q of AK[rij.at(-1).a])K.noot('string_ensemble_1',48+q,{vol:.2,duur:1.4});K.noot('timpani','C3',{vol:.4});S.cheer(2);feel('juichen',3);fans.forEach(f=>f.hop=1);confet(110);
  const nieuwLied=!bew.s[show.id];ring.style.opacity=0;banner(nieuwLied?'Toegift!<small>Welk liedje heb jij gespeeld?</small>':'Toegift!<small>Luister, dit speelde jij</small>',2200);na(700,()=>{kb.hidden=balk.hidden=true;paneel=0;pas()});
  const Z=lees(LIED[show.id]),stuk={kort:nieuwLied?[0,1,0,1]:[0,1],jacob:[0,2,4,6],ode:[6,7],maan:[3],cancan:[4,5,6,7]}[show.id].flatMap(q=>Z[q]);
  na(2300,()=>toegift(stuk.map((o,q)=>({...o,k:show.let[(q*5+q%3)%show.let.length]})),show.bpm*1.32,`Je speelde:<br>${show.lied}`,einde,nieuwLied))}
 function raadKnoppen(titel){const goedN=RAAD[show.id][0],l=[...RAAD[show.id]].sort(()=>Math.random()-.5),d=document.createElement('div');d.className='typ-raad';d.innerHTML=l.map(n=>`<button type="button">${n}</button>`).join('');wrap.append(d);const kn=[...d.children];
  const weg=()=>{raden=null;na(900,()=>d.remove())};
  raden={kies(q){const b=kn[q];if(!b||b.disabled||!raden)return;if(l[q]==goedN){b.classList.add('ja');kn.forEach(x=>x.disabled=x!=b);AK[encore?encore.ak(nu()):'C'].forEach((n,j)=>K.noot('celesta',72+n%12,{na:j*.06,vol:.45}));fx('boom',{vol:.3});banner('Goed gehoord!<small>'+goedN+'</small>',3200);S.cheer(1.6);feel('juichen',2);confet(90);fans.forEach(f=>f.hop=1);weg()}else{b.disabled=true;if(!kalm)b.animate([{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'none'}],{duration:240});K.noot('pizzicato_strings',48+AK[encore?encore.ak(nu()):'C'][0],{vol:.4,duur:.15})}},
   klaar(){if(!raden)return;const q=l.indexOf(goedN);kn[q].classList.add('ja');kn.forEach((x,j)=>x.disabled=j!=q);banner(titel,2600);weg()}};
  kn.forEach((b,q)=>b.onclick=()=>raden?.kies(q))}
 function toegift(ns,bpm,titel,dan,raad){
  M.vol=.95;bandAan(bpm);const t0=M.t0+240/bpm*.5,ev=[];let t=t0;for(const o of ns){ev.push({t,o});t+=o.d*60/bpm}const slot=t;let j=0,lk=0;
  if(raad)raadKnoppen(titel);else banner(titel,Math.min(5200,(slot-t0)*700));dance();const tw=na((t0-nu())*1000+4200,()=>dance());
  const plan=()=>{while(lk<ev.length&&ev[lk].t<nu()+.3){const {t,o}=ev[lk++],m=K.midi(o.n);K.noot(show?.lead||'marimba',m+12>88?m:m+12,{na:1e6+t,vol:.9});K.noot('marimba',m,{na:1e6+t,vol:.5});if(lk%2)K.noot('glockenspiel',m+24>93?m+12:m+24,{na:1e6+t,vol:.13})}};
  encore={b:S.t(),ak:tt=>{let a=ns[0].a;for(const e of ev){if(e.t>tt+.02)break;a=e.o.a}return a},loop(){if(K.ctx().state!='running')return;plan();while(j<ev.length&&ev[j].t<=nu()){const o=ev[j++].o;zuil(o.k,o.n);flits=1;nootje(kleur(o.k),(Math.random()-.5)*2.4);fans.forEach(f=>f.in&&Math.random()<.35&&(f.hop=1))}
   if(nu()>slot-.05){raden?.klaar();encore=null;bandUit();M.vol=1;for(const q of AK[ns.at(-1).a])K.noot('string_ensemble_1',48+q,{vol:.22,duur:1.6});K.noot('timpani','C3',{vol:.45});fx('bekken',{vol:.4});fx('appl',{vol:.55});confet(150);vuur();st='eind';na(raad?2400:1500,dan)}}}}
 function vuur(){for(let q=0;q<(kalm?1:6);q++)na(q*260,()=>{const c=[KL.P,KL.R,KL.M,KL.I,'#fff'][q%5];S.burst(V3((Math.random()-.5)*6,2.6+Math.random()*1.4,-1),c,22,4.6);fx('caj1',{vol:.16,toon:.8+Math.random()*.4});K.noot('glockenspiel',[84,88,91,96][q%4],{vol:.14})})}
 function einde(){const n=goed+fout,pr=Math.round(goed/n*100),sterren=pr>=95?3:pr>=85?2:1,o=bew.s[show.id],nieuwDier=!o;bew.s[show.id]={st:Math.max(o?.st||0,sterren),pr:Math.max(o?.pr||0,pr),maat:Math.max(o?.maat||0,maat)};for(const l in bew.moeilijk)bew.moeilijk[l]=Math.max(0,bew.moeilijk[l]-1);for(const l in fouten)if(l!=' ')bew.moeilijk[l]=Math.min(5,(bew.moeilijk[l]||0)+fouten[l]);bewaar();
  const lst=Object.entries(fouten).filter(([l])=>l!=' ').sort((a,b)=>b[1]-a[1])[0]?.[0];[0,1,2].slice(0,sterren).forEach(q=>na(250+q*280,()=>K.ster(q)));
  KLX.roundEnd(eind,{title:show.lied[0].toUpperCase()+show.lied.slice(1)+'!',stars:sterren,body:`${pr}% raak, ${maat} keer op de maat.${lst?` Lastigste toets: ${kap(lst).replace('<k','<b class="lst"').replace('</k','</b')}`:' Alles in één keer goed!'}<br>${nieuwDier?`Nieuwe fan: ${DIER[show.dier]} komt nu altijd kijken.<br>`:''}${show.weet}`,nextLabel:'Kies een optreden',next:naarMenu});
  eind.querySelectorAll('.lst').forEach(b=>b.style.cssText+=';color:#23214a;border-radius:8px;padding:0 9px');paneel=eind.offsetHeight*.86;pas();S.wave(1.6)}
 /* ---------- jouw eigen liedje ---------- */
 const PENTA=[60,62,64,67,69,72,74,76,79,81];
 function beginVrij(){wis();st='vrij';vrij=true;show=null;rij=[];i=0;groei=5;blind=false;encore=null;menu.hidden=eind.hidden=true;el.querySelector('.stat').hidden=true;hoogte();decor(5);zaal();klaarzetten();toetsenbord();rol.innerHTML='';opend=1;K.muziek(null);fanIn(4);G.sling.visible=true;G.boxAan=true;bandAan(100);chip(toetsen?'Typ je naam of een zin. Klaar? Druk op Enter.':'Typ je naam of een zin!',5000);document.activeElement?.blur?.();
  const b=document.createElement('button');b.type='button';b.className='cta typ-af';b.textContent='Speel het af!';b.style.cssText='position:absolute;right:12px;top:12px;z-index:4;min-height:48px';b.hidden=true;b.onclick=vrijKlaar;wrap.append(b)}
 function vrijDruk(k){if(rij.length>=36)return vrijKlaar();const r=k==' '?0:RIJ.findIndex(q=>q.includes(k)),c=k==' '?0:RIJ[r].indexOf(k),n=k==' '?'C4':PENTA[Math.min(9,c)];const o={k,n:typeof n=='number'?n:60,a:akk,d:k==' '?.5:.5};if(k==' '&&(!rij.length||rij.at(-1).k==' '))return;hoor(k,o,inMaat(performance.now()));tikT(k);
  rij.push(o);const l=rij.length-1,d=o.e=document.createElement('div');d.className='typ-n'+(k==' '?' s':'');d.textContent=k==' '?'':k;d.style.setProperty('--c',kleur(k));o.x=l*stp;o.y=k==' '?6:-(K.midi(o.n)-70)*1.6;d.style.transform=`translate(${o.x}px,${o.y}px)`;rol.append(d);d.animate([{opacity:0,scale:.2},{opacity:1,scale:1.3},{scale:1}],{duration:260});if(!l)nx=0;i=l;balk.style.setProperty('--n',(smal()?46:54)+'px');stp=smal()?50:60;
  const x=k==' '?0:VAN[k][0]=='L'?-1:1;kantd=x;zuil(k,o.n);nootje(kleur(k),x);if(l%2)S.hop(.15);if(k==' ')S.dance(l%4);if(l==2)W('.typ-af').hidden=false;lampen.forEach((q,j)=>{if(j/25<rij.length/24)q.aan=1})}
 function vrijKlaar(){if(st!='vrij'||rij.length<3)return;W('.typ-af')?.remove();st='klaar';bandUit();vrij=false;while(rij.at(-1).k==' ')rij.pop();const tekst=rij.map(r=>r.k).join('');fx('zwel',{vol:.2});S.cheer(1.5);feel('juichen',2);kb.hidden=balk.hidden=true;paneel=0;pas();groei=9;
  const AKS=['C','Am','F','G'];let t=0;const ns=[];for(let h=0;h<(rij.length<14?2:1);h++)for(const r of rij){if(r.k==' '){if(ns.length)ns.at(-1).d+=.5;t+=.5;continue}ns.push({k:r.k,n:r.n,d:.5,a:AKS[Math.floor(t/4)%4]});t+=.5}ns.push({k:'j',n:72,d:2,a:'C'});
  const veilig=tekst.replace(/[^a-z ]/g,'');na(500,()=>toegift(ns,118,`Jouw liedje:<br>${veilig}`,()=>{KLX.roundEnd(eind,{title:'Dat was jouw liedje!',body:`Typ het nog eens op een ander ritme, of verzin een nieuwe zin. Hoe klinkt de naam van je opa?`,nextLabel:'Kies een optreden',next:naarMenu});paneel=eind.offsetHeight*.86;pas()}))}
 /* ---------- kiezen ---------- */
 function naarMenu(){wis();chipE.classList.remove('in');groot.classList.remove('in');st='menu';encore=null;bandUit();vrij=false;blind=false;kb.classList.remove('typ-blind');wijs(null);W('.typ-af')?.remove();eind.hidden=true;kb.hidden=balk.hidden=true;menu.hidden=false;el.querySelector('.stat').hidden=true;groei=6;opend=.25;
  const kies=SHOW.find(s=>!bew.s[s.id])||SHOW[0];show=kies;decor(kies.nr);zaal();klaarzetten();lampen.forEach(l=>l.aan=1);G.sling.visible=true;fans.forEach(f=>{f.op=1;f.in=1;f.g.visible=true});
  menu.innerHTML=`<h3>Jij typt de muziek</h3><p>Elke goede letter is een noot van een liedje. Welk liedje? Dat hoor je!</p><div class="typ-p">${SHOW.map(s=>`<button type="button" data-s="${s.id}" class="${s==kies?'nu':''}">${bew.s[s.id]?`<em aria-label="${bew.s[s.id].st} sterren">${'★'.repeat(bew.s[s.id].st)}</em>`:s==kies?'<em>Start</em>':''}<i style="background-image:url(${F}poster${s.nr}.jpg)"></i><b>${s.t}</b><span>${s.l}</span></button>`).join('')}<button type="button" data-s="vrij"><i style="background:linear-gradient(120deg,${KL.P},${KL.R},${KL.M},${KL.I});display:grid;place-items:center;font:600 40px Fredoka;font-style:normal;color:#fff">♫</i><b>Jouw liedje</b><span>Typ wat je wilt</span></button></div>${matchMedia('(pointer:coarse)').matches&&!toetsen?'<p class="tip">Hier oefen je letters vinden. Met een echt toetsenbord leer je typen het best.</p>':''}`;
  menu.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{K.plop();const s=SHOW.find(q=>q.id==b.dataset.s);s?begin(s):beginVrij()});hoogte();paneel=menu.offsetHeight*.9;pas();menu.querySelector('.nu').focus({preventScroll:true});K.muziek('speels',{vol:.2});S.wave(2);feel('blij',2)}
 function hoogte(){const box=el.closest('.box');if(!box)return;const cs=getComputedStyle(box),rest=box.scrollHeight-wrap.offsetHeight,h=Math.max(430,Math.min(780,innerHeight-26-rest));if(Math.abs(h-wrap.offsetHeight)>2)wrap.style.height=h+'px'}
 function maatwissel(){if(dood)return;wrap.style.height='440px';hoogte();if(st=='menu')paneel=menu.offsetHeight*.9;else if(st=='eind'&&!eind.hidden)paneel=eind.offsetHeight*.86;else if(!kb.hidden){toetsenbord();if(st=='speel'){const j=i;balkOp();rij.slice(0,j).forEach(r=>r.e.classList.add('klaar'));rij[j]?.e.classList.add('nu');nx=-rij[j].x;if(blind&&toetsen)kb.classList.add('typ-blind')}}pas()}
 const kd=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(st=='vrij'&&e.key=='Enter'){e.preventDefault();return vrijKlaar()}if(st!='speel'&&st!='vrij'){if(st=='klaar'&&e.key==' ')e.preventDefault();return}const k=e.key.toLowerCase();if(!/^[a-z ]$/.test(k))return;e.preventDefault();if(e.repeat)return;if(!toetsen)zetHand(true);druk(k,e.timeStamp)};
 document.addEventListener('keydown',kd);let rz;const rs=()=>{clearTimeout(rz);rz=setTimeout(maatwissel,180)};addEventListener('resize',rs);$$('#tk').onclick=()=>{K.klik();naarMenu()};
 K.laad('marimba','glockenspiel','acoustic_guitar_nylon','acoustic_bass','pizzicato_strings').then(()=>K.laad('kalimba','celesta','vibraphone','orchestral_harp','string_ensemble_1','timpani'));for(const n of ['sh1','sh2','caj2','caj3','tam','clap1','clap2','boom','zwel','bekken','appl','caj1'])K.halen(F+n+'.wav');
 naarMenu();requestAnimationFrame(()=>{hoogte();paneel=menu.offsetHeight*.9;pas();hf=hd});
 KLX.G.typ._t={SHOW,lees,LIED,begin:id=>begin(SHOW.find(s=>s.id==id)),beginVrij,druk,volgende:()=>rij[i]?.k,stand:()=>({st,i,n:rij.length,goed,fout,maat,groei,blind}),naarMenu,
  controle:()=>SHOW.flatMap(s=>{const Z=lees(LIED[s.id]),f=[];const kijkZ=(z,q)=>{const n=z.replace(/ /g,'').length,m=Z[s.zin[q]].length;if(n!=m)f.push(`${s.id} zin ${q} "${z}" ${n} letters, ${m} noten`);for(const l of z)if(l!=' '&&!s.let.includes(l))f.push(`${s.id} "${z}" letter ${l}`)};s.les.forEach(kijkZ);s.tekst.forEach((r,j)=>{let q=s.les.length;if(!((s.zin.length-q)%r.length==0))f.push(s.id+' reeks '+j+' lengte');r.forEach((z,k)=>kijkZ(z,q+k))});return f})};
 return()=>{dood=true;wis();clearTimeout(rz);bandUit();document.removeEventListener('keydown',kd);removeEventListener('resize',rs);for(const n of noten)n.s.material.dispose();if(S){S.r.localClippingEnabled=false;S.r.toneMapping=oudTM;S.r.toneMappingExposure=oudEx}S?.dispose();S=null;el.classList.remove('typ');ui.close()};
};
}
