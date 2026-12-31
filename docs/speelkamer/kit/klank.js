/* Klank: geluid voor alle spellen. Echte instrumentopnames (FluidR3, CC BY 3.0) en CC0-effecten, met ruimte en een begrenzer.
   KLX.klank.goed(stap) · mis() · plop() · klik() · munt() · veeg() · win() · ster(i) · noot(inst,'C4') · fx(naam) · muziek(stijl) · sfeer(url) · stop() · dempen(bool) */
const BASIS=new URL('../media/kit/',import.meta.url).href;
const SAMPLES={marimba:'C3 E3 Ab3 C4 E4 Ab4 C5 E5 Ab5 C6',kalimba:'C4 E4 Ab4 C5 E5 Ab5 C6 E6',glockenspiel:'C5 E5 Ab5 C6 E6 Ab6 C7',vibraphone:'C3 Ab3 E4 C5 Ab5',pizzicato_strings:'C3 E3 Ab3 C4 E4 Ab4 C5 E5 Ab5',acoustic_bass:'C2 E2 Ab2 C3 E3',celesta:'C4 E4 Ab4 C5 E5 Ab5 C6',orchestral_harp:'C3 Ab3 E4 C5 Ab5 E6',pan_flute:'C4 E4 Ab4 C5 E5 Ab5',timpani:'C2 Ab2 E3',taiko_drum:'C3 C4',string_ensemble_1:'C3 Ab3 E4 C5',french_horn:'C3 Ab3 E4 C5',acoustic_guitar_nylon:'C3 E3 Ab3 C4 E4 Ab4 C5'};
const ST={C:0,Db:1,'C#':1,D:2,Eb:3,'D#':3,E:4,F:5,Gb:6,'F#':6,G:7,Ab:8,'G#':8,A:9,Bb:10,'A#':10,B:11};
const midi=n=>{if(typeof n=='number')return n;const m=/^([A-G][b#]?)(-?\d)$/.exec(n);return ST[m[1]]+12*(+m[2]+1)};
let ac,uit,droog,galm,muz,gedempt=false,lijst=[],klok=0,stijl=null,sfeerBron=null;
try{gedempt=localStorage.getItem('kl-geluid')==='uit'}catch{}
const buf=new Map(),halen=u=>{if(!buf.has(u))buf.set(u,fetch(u).then(r=>{if(!r.ok)throw new Error(r.status+' '+u);return r.arrayBuffer()}).then(b=>ctx().decodeAudioData(b)).then(b=>{ // piek en begin meten: even hard, en zonder de stilte vooraan in een mp3
  const d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i+=2)p=Math.max(p,Math.abs(d[i]));let i=0;while(i<d.length&&Math.abs(d[i])<p*.02)i++;b.piek=p||1;b.begin=Math.max(0,i/b.sampleRate-.003);return b}).catch(e=>{console.warn('geluid',e.message);return null}));return buf.get(u)};
function ctx(){
 if(ac)return ac;
 ac=new (window.AudioContext||window.webkitAudioContext)();
 uit=ac.createGain();uit.gain.value=gedempt?0:.9;
 const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.attack.value=.004;c.release.value=.18;uit.connect(c).connect(ac.destination);
 droog=ac.createGain();droog.connect(uit);
 // zachte kamergalm: twee kanalen uitstervende, steeds doffere ruis
 const n=ac.sampleRate*1.7|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<n;i++){const t=i/n,a=.5*(1-t)+.04;l+=((Math.random()*2-1)-l)*a;d[i]=l*Math.pow(1-t,3.2)}}
 const cv=ac.createConvolver();cv.buffer=ir;galm=ac.createGain();galm.gain.value=.5;galm.connect(cv).connect(uit);
 muz=ac.createGain();muz.gain.value=.34;muz.connect(uit);
 return ac;
}
const wek=()=>{if(ctx().state=='suspended')ac.resume().catch(()=>{})};
addEventListener('pointerdown',wek,{capture:true,passive:true});addEventListener('keydown',wek,{capture:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():ac.resume()});
function start(b,{vol=.8,toon=1,na=0,pan=0,galm:g=.25,naar,duur,lus=false}={}){
 if(!b)return null;const t=(na>1e6?na-1e6:ac.currentTime+na),s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.playbackRate.value=toon;s.loop=lus;
 v.gain.setValueAtTime(vol,t);if(duur){v.gain.setValueAtTime(vol,t+duur);v.gain.exponentialRampToValueAtTime(.0008,t+duur+.35)}
 let o=v;if(pan&&ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=pan;v.connect(o)}
 s.connect(v);o.connect(naar||droog);if(g){const q=ac.createGain();q.gain.value=g;o.connect(q).connect(galm)}
 s.start(t,b.begin||0);if(duur)s.stop(t+duur+.4);lijst.push(s);s.onended=()=>{lijst=lijst.filter(x=>x!==s)};return{bron:s,vol:v};
}
const dichtst=(inst,m)=>SAMPLES[inst].split(' ').map(n=>[n,midi(n)]).sort((a,b)=>Math.abs(a[1]-m)-Math.abs(b[1]-m))[0];
async function noot(inst,n,o={}){if(o.naar!==muz||!muz){log.push(['noot',inst,n]);if(log.length>300)log.shift()}const t0=ctx().currentTime,m=midi(n),[f,fm]=dichtst(inst,m),b=await halen(`${BASIS}inst/${inst}/${f}.mp3`);const na=o.na>1e6?o.na:Math.max(0,(o.na||0)-(ac.currentTime-t0));return b&&start(b,{...o,vol:(o.vol??.8)*.5/b.piek,na,toon:2**((m-fm)/12)})}
async function fx(naam,o={}){log.push(['fx',naam]);const url=/\//.test(naam)?naam:`${BASIS}fx/${naam}.wav`,b=await halen(url);const w=o.wissel??.04;return start(b,{galm:.12,...o,vol:(o.vol??.8)*.75,toon:(o.toon||1)*(1+(Math.random()*2-1)*w)})}
/* achtergrondmuziek: rustige patronen met echte instrumenten, nooit twee keer precies gelijk */
const MUZ={
 rustig:{bpm:76,ak:[['C',[0,4,7,11,14]],['A',[0,3,7,10,14]],['F',[0,4,7,11,14]],['G',[0,5,7,12,14]]],bas:'acoustic_bass',lead:'kalimba',tik:null,dicht:.42,kussen:'string_ensemble_1'},
 speels:{bpm:112,ak:[['F',[0,4,7,9,12]],['D',[0,3,7,10,12]],['Bb',[0,4,7,9,12]],['C',[0,4,7,10,12]]],bas:'acoustic_bass',lead:'marimba',tik:'pizzicato_strings',dicht:.55},
 avontuur:{bpm:96,ak:[['D',[0,4,7,12,14]],['B',[0,3,7,10,12]],['G',[0,4,7,11,14]],['A',[0,5,7,12,14]]],bas:'acoustic_bass',lead:'orchestral_harp',tik:'pizzicato_strings',dicht:.5,kussen:'string_ensemble_1'},
 speurwerk:{bpm:88,ak:[['A',[0,3,7,10,12]],['F',[0,4,7,9,12]],['D',[0,3,7,9,12]],['E',[0,4,7,10,12]]],bas:'acoustic_bass',lead:'vibraphone',tik:'pizzicato_strings',dicht:.38},
 lab:{bpm:92,ak:[['E',[0,3,7,10,14]],['C',[0,4,7,11,14]],['G',[0,4,7,11,14]],['D',[0,5,7,12,14]]],bas:'acoustic_bass',lead:'celesta',tik:'marimba',dicht:.42}
};
function muziek(naam,{vol=.34}={}){
 clearInterval(klok);klok=0;stijl=naam;if(!naam||!MUZ[naam])return;ctx();muz.gain.cancelScheduledValues(ac.currentTime);muz.gain.setTargetAtTime(vol,ac.currentTime,.4);
 const M=MUZ[naam],st=60/M.bpm/2;let i=0,t=ac.currentTime+.15,vorig=2;for(const k of [M.bas,M.lead,M.tik,M.kussen])k&&SAMPLES[k].split(' ').forEach(n=>halen(`${BASIS}inst/${k}/${n}.mp3`));
 const zet=()=>{if(ac.state!='running'){t=ac.currentTime+.15;return}if(t<ac.currentTime)t=ac.currentTime+.05;while(t<ac.currentTime+.5){const maat=(i/16|0)%M.ak.length,p=i%16,[g,tr]=M.ak[maat],r=ST[g],na=1e6+t;
   if(p==0||p==8||(p==14&&Math.random()<.3))noot(M.bas,36+r+(p==14?7:0),{na,vol:.62,naar:muz,galm:.05,duur:st*5});
   if(M.kussen&&p==0)for(const k of [0,1,2])noot(M.kussen,48+r+tr[k],{na,vol:.13,naar:muz,galm:.25,duur:st*15});
   if(M.tik&&p%4==2)noot(M.tik,60+(r+tr[1+(p>>2)%3])%12,{na,vol:.26,naar:muz,galm:.15,pan:.3});
   if(Math.random()<(p%2?M.dicht*.6:M.dicht)){vorig=Math.max(0,Math.min(tr.length-1,vorig+[-1,1,1,-1,2,-2][Math.random()*6|0]));noot(M.lead,60+r%12+tr[vorig]+(r>8?0:0),{na,vol:.34+Math.random()*.2,naar:muz,galm:.4,pan:-.25})}
   i++;t+=st}};
 zet();klok=setInterval(zet,120);
}
const LADDER=[60,62,64,67,69,72,74,76,79,81,84,86,88];
let meter=null;const log=[];
const klank={
 /* voor tests: laatste geluiden en het hoogste niveau nu (1 = te hard) */
 log,piek(){ctx();if(!meter){meter=ac.createAnalyser();meter.fftSize=2048;uit.connect(meter)}const d=new Float32Array(2048);meter.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))},
 noot,fx,midi,halen,muziek,ctx,
 laad:(...i)=>Promise.all(i.flatMap(k=>SAMPLES[k].split(' ').map(n=>halen(`${BASIS}inst/${k}/${n}.mp3`)))),
 /* goed antwoord: klimt mee met de reeks (stap 0,1,2,...) */
 goed(stap=0){const i=Math.min(LADDER.length-3,stap);noot('marimba',LADDER[i],{vol:.85});noot('kalimba',LADDER[i+2]+0,{na:.09,vol:.7});noot('glockenspiel',LADDER[i]+24,{na:.09,vol:.16})},
 /* mis: zacht en vriendelijk, nooit een zoemer */
 mis(){noot('pizzicato_strings','E4',{vol:.6});noot('pizzicato_strings','C4',{na:.14,vol:.55})},
 klik(){fx('select_006',{vol:.35})},tik(){fx('click_002',{vol:.4})},plop(toon=1){fx('a_plop_02',{vol:.6,toon})},
 val(){fx('drop_002',{vol:.6})},veeg(){fx('b_air_02',{vol:.28})},bel(){fx('d_bubble_02',{vol:.6})},papier(){fx('a_paper_02',{vol:.5})},
 munt(i=0){noot('glockenspiel',79+[0,2,4,7,9,12][i%6],{vol:.32});fx('glass_003',{vol:.22,toon:1.2})},
 ster(i=0){noot('celesta',[72,76,79][i%3],{vol:.8});noot('glockenspiel',[84,88,91][i%3],{na:.05,vol:.3});fx('b_air_03',{vol:.15})},
 tel(laatste){noot('marimba',laatste?72:60,{vol:.75})},
 win(){[[60,0],[64,.11],[67,.22],[72,.33],[76,.48],[79,.6],[84,.72]].forEach(([n,t],i)=>{noot('marimba',n,{na:t,vol:.75});if(i>2)noot('glockenspiel',n+12,{na:t+.02,vol:.22})});for(const n of [48,60,64,67])noot('string_ensemble_1',n,{na:.33,vol:.2,duur:1.3});noot('timpani','C3',{na:.72,vol:.4})},
 ontdek(){[67,71,74,79,83,86].forEach((n,i)=>noot('orchestral_harp',n,{na:i*.055,vol:.55}));noot('celesta',91,{na:.36,vol:.5});noot('string_ensemble_1',67,{na:.1,vol:.16,duur:.9})},
 async sfeer(url,{vol=.18}={}){this.stopSfeer();const b=await halen(/\//.test(url)?url:`${BASIS}fx/${url}.wav`);sfeerBron=start(b,{lus:true,vol:.0001,galm:0});sfeerBron?.vol.gain.setTargetAtTime(vol,ac.currentTime,.6)},
 stopSfeer(){const s=sfeerBron;sfeerBron=null;if(s){s.vol.gain.setTargetAtTime(0,ac.currentTime,.2);setTimeout(()=>{try{s.bron.stop()}catch{}},900)}},
 stop(){muziek(null);this.stopSfeer();if(ac){for(const s of lijst){try{s.stop(ac.currentTime+.25)}catch{}}}},
 get gedempt(){return gedempt},
 dempen(v){gedempt=v;try{localStorage.setItem('kl-geluid',v?'uit':'aan')}catch{}ctx();uit.gain.setTargetAtTime(v?0:.9,ac.currentTime,.03)}
};
(window.KLX??={}).klank=klank;
// in de nieuwe spellen klinken de piepjes van de speelkamer als een zachte kalimba; de andere spellen houden hun eigen geluid
const venster=document.querySelector('#modal'),piep=window.KL?.beep;
if(piep)window.KL.beep=(f,ms)=>!venster?.dataset.klx?piep(f,ms):noot('kalimba',Math.max(60,Math.min(88,Math.round(69+12*Math.log2(f/440)))),{vol:.35});
const knop=document.createElement('button');knop.className='x geluid';knop.type='button';
const teken=()=>{knop.setAttribute('aria-label',gedempt?'Geluid aanzetten':'Geluid uitzetten');knop.setAttribute('aria-pressed',!gedempt);knop.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z" fill="currentColor"/>${gedempt?'<path d="M16 9.500l5 5M21 9.500l-5 5"/>':'<path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>'}</svg>`};
knop.onclick=()=>{klank.dempen(!gedempt);teken();if(!gedempt)klank.plop()};teken();document.querySelector('#mClose')?.before(knop);
const st=document.createElement('style');st.textContent='#modal:not([data-klx]) .geluid{display:none}';document.head.append(st);
