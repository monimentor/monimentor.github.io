/* Elk spel schermvullend: één smalle balk bovenaan, de rest is speelveld.
   Werkt voor alles wat in #modal opent. Wordt geladen onderaan index.html. */
const css=`
#modal{padding:0;background:var(--card)}
#modal .box{position:relative;display:flex;flex-direction:column;width:100%!important;max-width:none;height:100vh;height:100dvh;max-height:none;border-radius:0;padding:0 0 env(safe-area-inset-bottom);box-shadow:none;overflow:hidden}
#modal .bar{flex:none;min-height:60px;margin:0;gap:10px;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 8px max(18px,env(safe-area-inset-left))}
#modal .gslot{width:60px;height:66px;margin:-8px 0 -10px -8px}
#modal #stage{flex:1;min-height:0;display:flex;flex-direction:column;margin:0}
#modal #stage>.sledwrap,#modal #stage>.sp{flex:1 1 0;width:auto;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;border-radius:0}
#modal #stage>.stat{flex:none;margin:0;padding:0 18px 8px}
/* spellen zonder groot speelveld staan rustig in het midden */
#modal #stage:not(:has(>.sledwrap,>.sp)){overflow:auto;padding:12px max(16px,calc((100% - 860px)/2)) max(24px,env(safe-area-inset-bottom))}
#modal .slwrap.is3d{width:min(100%,max(240px,calc((100dvh - 350px)*var(--ar,1))))}
#modal #stage:not(:has(>.sledwrap,>.sp))>*{flex:none}
/* laag gewicht: een spel met een eigen plek voor het menu houdt die */
:where(#modal) .sledov{justify-content:safe center}
/* de stand hoort in de bovenbalk zodra er plaats is; een lange rij (arrenslee) heeft meer breedte nodig */
@media(min-width:900px){#modal #stage:has(>.sledwrap)>.stat:not(:has(>:nth-child(6))){position:absolute;z-index:1;top:0;left:270px;right:190px;height:60px;padding:0;justify-content:center;gap:8px 32px}}
@media(min-width:1200px){#modal #stage:has(>.sledwrap)>.stat{position:absolute;z-index:1;top:0;left:270px;right:190px;height:60px;padding:0;justify-content:center;gap:8px 32px}}
@media(max-width:640px){#modal .bar{min-height:52px;padding-block:max(4px,env(safe-area-inset-top)) 4px;padding-left:max(14px,env(safe-area-inset-left))}#modal #stage>.stat{padding:0 14px 6px}}
@media(max-height:480px){#modal .bar{min-height:46px;padding-block:1px}}
/* Knikkerslinger op een liggende telefoon: bord links, knoppen rechts */
@media(max-height:480px) and (min-width:560px){#modal #stage:has(>.slwrap){display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;gap:8px 28px;padding-block:6px}#modal #stage>.slwrap{grid-column:1;grid-row:1/span 6}#modal #stage:has(>.slwrap)>:not(.slwrap){grid-column:2;margin:0}#modal .slwrap.is3d{width:min(46vw,calc((100dvh - 62px)*var(--ar,1)))}}
#modal .x svg{display:block;margin:auto}`
const st=document.createElement('style');st.textContent=css;document.head.append(st)
// knop om ook de balken van de browser weg te halen; alleen waar het toestel dat toestaat
const box=document.querySelector('#modal'),sluit=document.querySelector('#mClose'),doc=document.documentElement
if(document.fullscreenEnabled&&doc.requestFullscreen){
 const k=document.createElement('button');k.type='button';k.className='x volk'
 const teken=()=>{const aan=!!document.fullscreenElement;k.setAttribute('aria-label',aan?'Volledig scherm uit':'Volledig scherm aan');k.title=k.getAttribute('aria-label')
  k.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${aan?'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6':'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6'}"/></svg>`}
 k.onclick=()=>{document.fullscreenElement?document.exitFullscreen():doc.requestFullscreen().catch(()=>{k.hidden=true})}
 document.addEventListener('fullscreenchange',teken);teken();sluit.before(k)
 // spel dicht: ook het volledige scherm weer uit
 new MutationObserver(()=>{if(!box.classList.contains('open')&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}).observe(box,{attributes:true,attributeFilter:['class']})
}
