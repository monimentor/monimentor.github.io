/* Speurneus: een speurdersbureau. Onderzoek berichten met loep, afzender en omgekeerd zoeken, en zet daarna je stempel.
   Echte foto's (CC0, CC BY, publiek domein) tegenover AI-beelden, reclame en echte foto's met een verkeerd verhaal. Bronnen: media/speur/BRONNEN.md */
const {THREE,stage,canvasTex,feel,react}=window.Moni.kit,{G,roundEnd}=window.KLX;
const MED=new URL('../media/speur/',import.meta.url).href,stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
const K=()=>window.KLX.klank,wacht=ms=>new Promise(r=>setTimeout(r,ms)),kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=n=>Math.random()*n|0,schud=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const INAT=n=>'iNaturalist '+n;
/* ---------- de stempels ---------- */
const ST={echt:{t:'Echt',vol:'ECHT',k:'#2f9e5b',u:'Foto en verhaal kloppen'},ai:{t:'AI-beeld',vol:'GEMAAKT MET AI',k:'#7a4fd6',u:'Gemaakt door een computer'},recl:{t:'Reclame',vol:'RECLAME',k:'#e07b12',u:'Iemand wil iets verkopen'},fout:{t:'Fout verhaal',vol:'FOUT VERHAAL',k:'#d43f4f',u:'Echte foto, verzonnen verhaal'}};
const VOL=['echt','ai','recl','fout'];
/* ---------- de zaken ----------
 a antwoord · v verhouding foto · n afzender · k kleur · d wanneer · t tekst · f feiten van het account
 l sporen onder de loep [x%, y%, straal%, tekst] · tk [stukje tekst, spoor] · w spoor bij de afzender · z [resultaten, spoor] · u uitleg · b bron van de foto */
const Z={
 haai:{a:'ai',v:1.778,n:'Gracht Live',k:'#2f7fd6',d:'vandaag, 08:12',t:'HAAI in de gracht! Pas op met je bootje!!',f:['Lid sinds 2 dagen','3 berichten','Plaatst elke dag een wonder'],
  l:[[16,57.5,8,'De naam op de boot: SROEK? AI maakt vaak rare letters.'],[60,69,10,'Bijna alle haaien leven in zee. Dit is een smalle gracht.']],w:'Dit account bestaat pas 2 dagen.',z:[[],'Niemand anders heeft deze haai gezien. Vreemd!'],
  u:'Een computer maakte dit beeld. Zwom er echt een haai, dan stond het overal.'},
 krabben:{a:'echt',v:1.333,n:'Natuurreis Ilse',k:'#3c9a5f',d:'zondag, 10:30',t:'Weg dicht: duizenden krabben steken over op Christmaseiland!',f:['Lid sinds 9 jaar','812 berichten','Schrijft over natuur'],
  l:[[40.5,79,8,'Elke krab staat anders. En ze hebben allemaal een schaduw.'],[37,29,9,'Hoe verder weg, hoe kleiner. Dat klopt.']],w:'Ilse schrijft al 9 jaar over natuur.',z:[[['krabben','Christmaseiland, Australië','7 december 2005']],'De foto staat in een natuurdatabank, met plaats en maker.'],
  u:'Echt! Elk jaar lopen miljoenen krabben samen naar zee. Dan gaan er wegen dicht.',b:'ian_mcallan, CC BY, '+INAT(206055771)},
 'd-pauw':{duel:1,t:'Welk pauwenkuiken is echt?',e:{f:'d-kuiken',l:[[46,36,10,'Zachte bruine donsveertjes. Goed om je te verstoppen.']],b:'Aidan Tsoumbakos, CC BY, '+INAT(335677068)},n:{f:'d-pauw',l:[[54,20,9,'Er zweeft een veertje los boven zijn kop!']]},u:'Een pauwenkuiken is gewoon bruin. De grote staart komt pas later, en alleen bij het mannetje.'},
 blauwzwam:{a:'echt',v:1.333,n:'Paddenstoel & Co',k:'#8a5a2b',d:'gisteren, 16:40',t:'Zo blauw is hij echt. Geen filter! Gevonden in Nieuw-Zeeland.',f:['Lid sinds 6 jaar','430 berichten','Elke week een andere paddenstoel'],
  l:[[36,60,10,'Zandkorrels en stukjes blad. De natuur is nooit helemaal schoon.']],w:'Al 6 jaar paddenstoelen, steeds met de plek erbij.',z:[[['blauwzwam','Arthur’s Pass, Nieuw-Zeeland','24 april 2024'],['bankbiljet','Biljet van 50 dollar','Nieuw-Zeeland']],'Andere mensen vonden dezelfde blauwe soort.'],
  u:'Echt! In Nieuw-Zeeland staat deze paddenstoel zelfs op het biljet van 50 dollar.',b:'CC0, '+INAT(209053453)},
 katschaak:{a:'ai',v:1.778,n:'Café Snor',k:'#b0562f',d:'vandaag, 11:05',t:'Elke dinsdag schaken onze katten. Muis wint bijna altijd!',f:['Lid sinds 5 dagen','9 berichten','Alleen dieren die rare dingen doen'],
  l:[[27,31,12,'Twee schakende katten, en niemand kijkt op van zijn boek?'],[63,64,7,'Eén pion staat zomaar naast het bord.']],w:'Geen adres. Is er wel een café?',z:[[],'Geen filmpje, geen andere foto. Alleen deze ene.'],
  u:'Met AI gemaakt. Het beeld lijkt heel echt, maar het verhaal kan niet.'},
 schoen:{a:'recl',v:1.778,n:'Jip Draait Door',k:'#e5489a',d:'vandaag, 15:30',t:'OMG deze schoenen geven LICHT! Met code JIP10 krijg je korting',tk:['code JIP10','Een kortingscode? Dan verdient Jip misschien aan jou.'],f:['Lid sinds 4 jaar','2.100 berichten','Krijgt spullen van winkels'],
  l:[[26,19,9,'Een ringlamp! Deze foto is netjes in scène gezet.']],w:'Jip krijgt deze schoenen gratis van de winkel.',z:[[['schoen','Schoenenwinkel Flitsvoet','Te koop voor € 89']],'Dezelfde foto staat in de webwinkel.'],
  u:'Dit is reclame. Dat mag, maar het moet er wel duidelijk bij staan.'},
 glaucus:{a:'echt',v:1.333,n:'Strandvondst',k:'#1f8fa8',d:'zaterdag, 07:50',t:'Kijk wat er aanspoelde: een blauw draakje van 3 centimeter!',f:['Lid sinds 7 jaar','655 berichten','Zoekt schelpen en zeedieren'],
  l:[[86,72,9,'De zon glinstert in het natte zand. Precies zoals het hoort.'],[52,41,9,'Dezelfde glans zit op zijn rug.']],w:'Al 7 jaar strandfoto’s, met plek en datum.',z:[[['glaucus','New South Wales, Australië','6 januari 2022'],['boekje','Zeenaaktslak','In een boek over zeedieren']],'Dit dier heeft een naam: de blauwe draak, een zeeslak.'],
  u:'Echt! Deze zeeslak drijft op zijn kop en eet zeedieren die prikken. Aanraken kan pijn doen.',b:'Thomas Mesaglio, CC BY, '+INAT(104453938)},
 'd-kikker':{duel:1,t:'Welke kikker is echt?',e:{f:'d-glaskikker',l:[[73,56,9,'Zijn schaduw valt netjes op het blad.']],b:'Michelle Monge-Velazquez, CC BY, '+INAT(239631231)},n:{f:'d-aardbei',l:[[57,27,11,'Aardbeienblaadjes op zijn kop? Kikkers zijn geen fruit.']]},u:'Dit is een glaskikker. Zijn buik is doorzichtig: je ziet zijn hart kloppen!'},
 kasteel:{a:'ai',v:1.778,n:'Record van de Dag',k:'#d39a1c',d:'gisteren, 18:20',t:'Gebouwd door twee opa’s in één middag!',tk:['in één middag','Zo groot als een kerk, in één middag? Dat kan niet.'],f:['Lid sinds 1 week','14 berichten','Elke dag een nieuw record'],
  l:[[49.8,27,8,'Vlaggetjes van zand. Die waaien meteen kapot!']],w:'Elke dag een record, maar nooit een plaats of naam.',z:[[['kasteel','Wauw van de Week','Geen plaats, geen maker'],['kasteel','Beste Plaatjes','Geen plaats, geen maker']],'Op meer plekken, maar nergens staat wie het bouwde.'],
  u:'Met AI gemaakt. Echte records staan in de krant, met namen van de bouwers.'},
 snoep:{a:'recl',v:1.778,n:'Mila’s Snoepkeuken',k:'#e2557a',d:'vandaag, 14:00',t:'WIN deze flessen! Bestel eerst snoep via mijn link',tk:['Bestel eerst','Eerst kopen, dan pas winnen? Dat is geen cadeau.'],f:['Lid sinds 3 jaar','980 berichten','Bericht betaald door een snoepwinkel'],
  l:[[77,68,9,'De fles staat vol in beeld. Die moet jij willen hebben.']],w:'Klein onderaan: betaald door een snoepwinkel.',z:[[['snoep','Snoepwinkel Zuurtje','Actie: win een fles']],'De winkel gebruikt dezelfde foto voor de actie.'],
  u:'Reclame, verstopt in een wedstrijd. De winkel wil dat jij snoep bestelt.'},
 krokodil:{a:'fout',v:1.333,n:'Maas Alarm',k:'#c4452f',d:'vandaag, 07:45',t:'KROKODIL gezien in de Maas! Snel delen!',tk:['Snel delen','Haast? Dan wil iemand dat je niet nadenkt.'],f:['Lid sinds 6 dagen','22 berichten','Alles met hoofdletters'],
  l:[[46,68,11,'Modder, schubben, schaduw: dit dier is echt gefotografeerd.']],w:'Geen naam, geen plaats. Alleen hoofdletters.',z:[[['krokodil','Florida, Amerika','januari 2004']],'De foto is oud en komt uit Amerika!'],
  u:'De foto is echt, het verhaal niet. Deze alligator lag bij de ruimtehaven in Florida.',b:'NASA, publiek domein, KSC-04pd0050'},
 bidsprinkhaan:{a:'echt',v:1.333,n:'Kriebelclub',k:'#5b8f2a',d:'maandag, 09:15',t:'Dit is geen bloem. Kijk nog eens goed!',f:['Lid sinds 5 jaar','390 berichten','Vertelt welk insect het is'],
  l:[[46.5,30,8,'Een kopje met twee ogen en voelsprieten. De bloem leeft!'],[40,57,9,'Dit blaadje is een poot.']],w:'Schrijft er altijd bij wat het is en waar.',z:[[['bidsprinkhaan','Johor, Maleisië','18 september 2004']],'In de databank: de orchidee-bidsprinkhaan.'],
  u:'Echt! Dit insect lijkt op een bloem. Zo komen vlinders vanzelf dichtbij, en dan: hap.',b:'Cheongweei Gan, CC BY, '+INAT(93263852)},
 'd-zee':{duel:1,t:'Welk zeedier is echt?',e:{f:'d-zeedraak',l:[[58,43,11,'Streepjes op zijn huid, en kleine doorzichtige vinnen.']],b:'Jennie Pistevos, CC BY, '+INAT(90014679)},n:{f:'d-kwal',l:[[43,28,12,'Vlindervleugels onder water? Daar kun je niet mee zwemmen.']]},u:'Dit is de zeedraak, familie van het zeepaardje. Zijn blaadjes helpen hem om zich te verstoppen.'},
 bliksem:{a:'fout',v:1.6,n:'Daan Onweer',k:'#3a4fc0',d:'gisteren, 23:10',t:'Net zelf gefilmd vanaf mijn balkon in Groningen!',tk:['Net zelf gefilmd','Net? Kijk eens rechtsonder op de foto.'],f:['Lid sinds 3 weken','31 berichten','Foto’s uit de hele wereld'],
  l:[[88,97,9,'Hier staat een datum: 27 mei 2011. Dus niet gisteren!'],[6,8,8,'NASA Kennedy Space Center. Dat ligt in Amerika.']],w:'Zegt bij elke foto: zelf gemaakt.',z:[[['bliksem','Florida, Amerika','27 mei 2011']],'De foto is van NASA en al jaren oud.'],
  u:'Echte bliksem, verzonnen verhaal. Een camera van de ruimtehaven maakte deze foto in 2011.',b:'NASA, publiek domein, KSC-20110527-PH-NAS01_0001'},
 rotskasteel:{a:'ai',v:1.778,n:'Droomplekken',k:'#b0763a',d:'vandaag, 19:00',t:'De mooiste geheime plek van Europa. Wie gaat er mee?',tk:['geheime plek','Vertelt niet waar het is. Dan kun je het niet nakijken.'],f:['Lid sinds 2 weken','60 berichten','Nergens een plaatsnaam'],
  l:[[54,46,10,'Zo’n zwaar kasteel op zo’n dunne rots? Vreemd.']],w:'Zestig droomplekken, nergens een plaatsnaam.',z:[[['rotskasteel','Reisdromen','Staat dit in Italië?'],['rotskasteel','Kasteelfans','Of in Noorwegen?']],'Iedereen noemt een ander land. Niemand is er geweest.'],
  u:'Met AI gemaakt. Dit kasteel bestaat niet, dus niemand kan erheen.'},
 robothond:{a:'recl',v:1.778,n:'Speeltest TV',k:'#3fa3d8',d:'vandaag, 16:15',t:'Mijn nieuwe beste vriend! Link in mijn profiel #ad',tk:['#ad','#ad is Engels voor advertentie. Dat is reclame!'],f:['Lid sinds 5 jaar','1.300 berichten','Knop: koop hier'],
  l:[[53,46,9,'Alles is netjes opgesteld, met het speelgoed in het midden.']],w:'In het profiel staat een knop: koop hier.',z:[[['robothond','Speelgoedwinkel Radar','Nieuw, € 129']],'Zelfde foto, zelfde tekst als in de winkel.'],
  u:'Reclame. Deze maker zegt het eerlijk met #ad, maar in hele kleine lettertjes.'},
 pinguin:{a:'fout',v:1.333,n:'Texel Tips',k:'#2a9d8f',d:'vandaag, 12:20',t:'Pinguïns op het strand van Texel! Kom snel kijken!',tk:['Kom snel','Haast is vaak een trucje.'],f:['Lid sinds 1 maand','45 berichten','Tips zonder adres'],
  l:[[83,41,10,'Bergen! Op Texel zijn geen bergen.'],[54,70,8,'De pinguïns zijn echt, met echte schaduw.']],w:'Een account over Texel dat Texel niet kent.',z:[[['pinguin','Simon’s Town, Zuid-Afrika','23 oktober 2021']],'Deze foto komt uit Zuid-Afrika.'],
  u:'Echte pinguïns, verkeerde plek. Ze wonen op het strand in Zuid-Afrika.',b:'CC0, '+INAT(99313269)},
 'd-boom':{duel:1,t:'Welke boom is echt?',e:{f:'d-regenboog',l:[[49,40,11,'De schors laat in repen los. Daaronder is hij groen.']],b:'CC0, '+INAT(198007542)},n:{f:'d-kurkboom',l:[[51,79,11,'Paars hout, gedraaid als een kurkentrekker. Welke boom is dat?']]},u:'De regenboogboom bestaat! Nieuwe schors is groen en krijgt daarna steeds een andere kleur.'},
 shuttle:{a:'echt',v:1.25,n:'Luchtvaart Opa',k:'#5a6b86',d:'vrijdag, 20:05',t:'Een vliegtuig met een ruimteschip op zijn rug. Echt waar!',f:['Lid sinds 11 jaar','1.950 berichten','Oude foto’s van vliegtuigen'],
  l:[[47,49,8,'United States. Deze letters kloppen precies.'],[51,74,9,'Alle wielen los van de grond. Hij stijgt net op!']],w:'Zet er altijd bij van wie de foto is.',z:[[['shuttle','Californië, Amerika','2001'],['krant','Ruimteveer lift mee','In veel kranten']],'De foto is van NASA, en veel mensen zagen het.'],
  u:'Echt! Een ruimteveer landde zonder motor, als een zweefvliegtuig. Dit vliegtuig bracht hem daarna thuis.',b:'NASA/Carla Thomas, publiek domein, EC01-0129-17'},
 piano:{a:'ai',v:1.778,n:'Wandel & Wonder',k:'#4d8a3a',d:'gisteren, 09:30',t:'Verscholen in het bos: een piano voor iedereen',f:['Lid sinds 3 weken','28 berichten','Mooie plekken zonder route'],
  l:[[88.7,20,8,'Op deze klok staan streepjes waar cijfers horen.'],[53,57,7,'Bladmuziek zonder één muzieknoot.']],w:'Een wandelsite zonder één route.',z:[[],'Geen wandelaar heeft deze piano ooit gezien.'],
  u:'Met AI gemaakt. In kleine dingen, zoals cijfers en noten, gaat het vaak mis.'},
 zeevonk:{a:'fout',v:1.504,n:'Strandnieuws Nu',k:'#1d5fbf',d:'vandaag, 06:55',t:'Fabriek lekt BLAUWE VERF in zee bij Zandvoort! Deel dit!',tk:['Deel dit','Boos en gehaast. Dan delen mensen zonder nadenken.'],f:['Lid sinds 9 dagen','17 berichten','Alleen slecht nieuws'],
  l:[[58,17,11,'Het blauw geeft licht. Verf doet dat niet.']],w:'Alleen slecht nieuws, nooit een bron.',z:[[['zeevonk','Beigan, Taiwan','9 mei 2015']],'De foto is oud en komt uit Taiwan.'],
  u:'Dit is zeevonk: piepkleine wezentjes die licht geven als het water beweegt. Geen verf!',b:'Cheng-Tao Lin, CC BY, '+INAT(12640463)},
 hagel:{a:'echt',v:1.333,n:'Weer & Wind',k:'#4a78b5',d:'dinsdag, 17:30',t:'Deze hagelsteen was 20 centimeter breed!',f:['Lid sinds 10 jaar','3.200 berichten','Nieuws van weerstations'],
  l:[[7,45,9,'Een meetlint erbij. Zo kan iedereen het nameten.'],[88,45,9,'Van bijna 3 tot 11 inch. Dat is zo’n 20 centimeter.']],w:'Schrijft over het weer en noemt de bron.',z:[[['hagel','South Dakota, Amerika','23 juli 2010']],'De weerdienst van Amerika heeft hem gemeten.'],
  u:'Echt! Hij viel in 2010 in Amerika. Een breder exemplaar is nooit officieel gemeten.',b:'National Weather Service, publiek domein'},
 'd-uil':{duel:1,t:'Welke vogel is echt?',e:{f:'d-schoenbek',l:[[70,50,10,'Krassen en vlekken op zijn snavel. Die is echt gebruikt.']],b:'Annika Lindqvist, CC BY, '+INAT(31013216)},n:{f:'d-uilkat',l:[[44,28,11,'Kattenoren op een vogel? Vogels hebben geen oorschelpen.']]},u:'De schoenbekooievaar bestaat! Hij woont in Afrika en kan langer zijn dan jij.'},
 bieb:{a:'ai',v:1.778,n:'Boekenwurm',k:'#7d5a3c',d:'vandaag, 13:45',t:'De mooiste bibliotheek die ik ken. Wat een trap!',f:['Lid sinds 4 dagen','6 berichten','Zegt niet welke stad'],
  l:[[46.5,61,7,'De leuning stopt zomaar in de lucht!']],w:'Pas 4 dagen oud. Zegt niet in welke stad.',z:[[],'Geen enkele andere foto van deze trap. Bij een bieb? Raar.'],
  u:'Met AI gemaakt. Je moest goed kijken, want er zat maar één foutje in.'},
 wolklamp:{a:'recl',v:1.778,n:'Slaaptips van Noor',k:'#5661b3',d:'vandaag, 20:15',t:'5 tips om lekker te slapen. Tip 1: neem een Wolkie-lamp',tk:['Wolkie-lamp','Een tip met een merknaam. Dat ruikt naar reclame.'],f:['Lid sinds 1 jaar','85 berichten','Eigenaar: Wolkie Lampen'],
  l:[[20,68,10,'Het product straalt het meest van alles op de foto.']],w:'Noor werkt voor de lampenwinkel!',z:[[['wolklamp','Wolkie Lampen','De Wolkie, € 45']],'De foto komt uit de webwinkel.'],
  u:'Verstopte reclame. Het lijkt een tip, maar de winkel schreef hem zelf.'},
 walrus:{a:'fout',v:1.333,n:'Utrecht Vandaag',k:'#b84a62',d:'vandaag, 09:40',t:'WALRUS geland aan de Oudegracht in Utrecht!',f:['Lid sinds 2 weken','19 berichten','Raar nieuws uit de stad'],
  l:[[16,46,11,'Zeewier en grote keien. Dit is een dijk aan zee.'],[51,37,7,'Twee slagtanden. Het is echt een walrus.']],w:'Elke dag raar nieuws, nooit een bron.',z:[[['walrus','Friesland, Nederland','30 september 2021']],'Oude foto, maar wél uit Nederland!'],
  u:'De walrus was echt in Nederland, in 2021 in Friesland. Alleen Utrecht is verzonnen.',b:'Robin Fokker, CC BY, '+INAT(117446104)},
 flamingo:{a:'echt',v:1.333,n:'Vogelkijker Bas',k:'#e07a8a',d:'zondag, 11:10',t:'Wilde flamingo gezien in Zeeland!',f:['Lid sinds 8 jaar','1.120 berichten','Telt vogels met een clubje'],
  l:[[51,83,10,'De spiegeling klopt: roze, precies onder de vogel.']],w:'Bas telt al 8 jaar vogels, met plek en datum.',z:[[['flamingo','Schouwen-Duiveland, Zeeland','23 maart 2025']],'Meer mensen zagen flamingo’s op die plek.'],
  u:'Echt! Elke winter staan er wilde flamingo’s in het Grevelingenmeer. Raar kan dus ook waar zijn.',b:'Robin Fokker, CC BY, '+INAT(266600471)},
 'd-ijs':{duel:1,t:'Welk ijs is echt?',e:{f:'d-ijs',l:[[76,14,12,'De wolk is glad en rond. Zo gaat dat bij bergen.']],b:'NASA, publiek domein, GSFC_20171208_Archive_e001294'},n:{f:'d-golf',l:[[88,50,10,'De zee golft gewoon door. Alleen deze golf bevroor?']]},u:'NASA maakte deze foto op Antarctica. Een golf bevriest nooit midden in zijn sprong.'},
 spin:{a:'echt',v:1.333,n:'Acht Pootjes',k:'#3b3fae',d:'woensdag, 18:00',t:'Kleiner dan je nagel, en hij kan dansen!',f:['Lid sinds 6 jaar','275 berichten','Fotografeert spinnen in Australië'],
  l:[[28,28,9,'Oogjes en duizend haartjes, allemaal scherp.'],[60,71,10,'Zijn achterlijf is felblauw, met schubjes die glanzen.']],w:'Al 6 jaar spinnen, met soort en plek erbij.',z:[[['spin','West-Australië','15 oktober 2023']],'In de databank: een pauwspin.'],
  u:'Echt! Een pauwspin is zo’n 5 millimeter. Het mannetje danst voor een vrouwtje.',b:'pimelea, CC BY, '+INAT(187591098)},
 taart:{a:'ai',v:1.778,n:'Dorpsblad Zwetsum',k:'#a5522d',d:'gisteren, 12:00',t:'Heel Zwetsum eet mee van de grootste taart ooit!',tk:['Zwetsum','Het dorp Zwetsum staat op geen enkele kaart.'],f:['Lid sinds 1 dag','1 bericht','Geen telefoon, geen adres'],
  l:[[30,68,12,'Ik zie geen fout. Goede AI heeft soms geen foutjes!']],w:'Eén dag oud, één bericht. Een krant? Echt niet.',z:[[],'Een record, en niemand anders schrijft erover.'],
  u:'Met AI gemaakt, zonder zichtbare fout. Dan helpt kijken niet meer, en zoek je de bron.'}
};
const DOS=[{t:'Dieren of onzin?',z:['haai','krabben','d-pauw','blauwzwam','katschaak'],s:['echt','ai']},{t:'Te mooi om waar te zijn',z:['glaucus','schoen','d-kikker','kasteel','snoep'],s:['echt','ai','recl'],nw:'recl'},{t:'Een foto met een praatje',z:['krokodil','bidsprinkhaan','d-zee','bliksem','rotskasteel'],s:['echt','ai','fout'],nw:'fout'},
 {t:'Vier stempels',z:['pinguin','robothond','d-boom','shuttle','piano'],s:VOL},{t:'Goed verstopt',z:['zeevonk','hagel','d-uil','bieb','wolklamp'],s:VOL},{t:'De meesterproef',z:['walrus','flamingo','d-ijs','spin','taart'],s:VOL}];
const RANG=['Leerling','Speurder','Rechercheur','Inspecteur','Hoofdinspecteur','Commissaris','Meesterspeurneus'];
let kladje=null;const lees=()=>{let q=null;try{q=localStorage.getItem('kl-speur2')}catch{}try{return Object.assign({d:0,z:{},g:{}},JSON.parse(q||kladje))}catch{return{d:0,z:{},g:{}}}},bewaar=v=>{kladje=JSON.stringify(v);try{localStorage.setItem('kl-speur2',kladje)}catch{}};
/* elk dossier wordt elke keer opnieuw samengesteld: eerst zaken die je het minst zag, in een andere volgorde. De lastigste zaken komen pas vanaf dossier 4. */
const soort=k=>Z[k].duel?'duel':Z[k].a,LASTIG=['taart','bieb','wolklamp','walrus','zeevonk'];
const trek=(d,g)=>{const al=Object.keys(Z),uit=[],pak=t=>{const l=schud(al.filter(k=>soort(k)==t&&!uit.includes(k)&&(d>2||!LASTIG.includes(k)))).sort((a,b)=>(g[a]||0)-(g[b]||0));uit.push(l[0])};(d<DOS.length?DOS[d].z.map(soort):[...VOL,'duel']).forEach(pak);let u;do u=schud(uit);while(soort(u[0])=='duel');return u};
const src=f=>MED+f+'.webp';
/* ---------- tekeningetjes ---------- */
const ic=(p,o='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" ${o}>${p}</svg>`;
const IC={loep:ic('<circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6"/>'),tekst:ic('<path d="M4 6h16M4 11h16M4 16h9"/>'),wie:ic('<circle cx="12" cy="8" r="4"/><path d="M4 21q1-7 8-7t8 7"/>'),zoek:ic('<rect x="3" y="4" width="13" height="11" rx="2"/><path d="M3 12l4-4 4 4 2-2 3 3"/><circle cx="16" cy="16" r="3.600" fill="#fff"/><path d="M19 19l3 3"/>'),
 krant:ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 8h12M6 12h5M6 16h5M14 12h4v4h-4z"/>'),biljet:ic('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 9q-4 0-4 3h8q0-3-4-3zM12 12v3"/>'),boekje:ic('<path d="M12 6q-4-3-9-1v14q5-2 9 1 4-3 9-1V5q-5-2-9 1zM12 6v14"/>'),ok:ic('<path d="M4 12.500l5 5L20 6.500"/>'),pijl:ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),map:ic('<path d="M3 6h6l2 2h10v11H3z"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>')};
const DOE={loep:['Speur op de foto','Loep'],tekst:['Zoek een verdacht woord','Tekst'],wie:['Wie plaatst dit?','Afzender'],zoek:['Zoek de foto terug','Zoeken']};
/* ---------- opmaak ---------- */
const CSS=`.box.sp-box{width:min(1180px,100%)!important}
.sp{position:relative;height:calc(100dvh - 136px);max-height:780px;min-height:500px;border-radius:20px;overflow:hidden;background:#0d1a1f;user-select:none;-webkit-user-select:none;color:#23214a;font-family:Nunito,sans-serif;--s:1}
.sp *{box-sizing:border-box}.sp .sledov .cta,.sp .sledov .btn{color:#fff}.sp .sledov .btn{background:#2378b8}.sp button{font-family:inherit;cursor:pointer;color:inherit}.sp :focus-visible{outline:4px solid #8fd3ff;outline-offset:2px}
.sp-3d{position:absolute;inset:0;overflow:hidden}.sp-3d::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 30% 20%,transparent 55%,rgba(6,8,16,.3));pointer-events:none}
.sp svg{width:1em;height:1em}
.sp-lijn{position:absolute;inset:0;width:100%!important;height:100%!important;z-index:6;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))}.sp-lijn path{fill:none;stroke:#c9202e;stroke-width:2.4;stroke-linecap:round}
/* bovenbalk */
.sp-hud{position:absolute;z-index:8;left:14px;right:14px;top:10px;height:40px;display:flex;align-items:center;gap:8px;pointer-events:none}
.sp-pips{display:flex;gap:6px;background:rgba(16,14,24,.62);border-radius:99px;padding:6px 10px}.sp-pips i{width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,244,222,.5);display:grid;place-items:center;font:800 13px Nunito,sans-serif;color:#fff4de;font-style:normal}.sp-pips i.nu{background:#ffc23c;border-color:#ffc23c;color:#3a2500;transform:scale(1.14)}.sp-pips i.g{background:#2f9e5b;border-color:#8fe0ac;color:#fff}.sp-pips i.h{background:#8a7f6d;border-color:#d8ceb9;color:#fff}
.sp-rang{margin-left:auto;background:rgba(16,14,24,.62);color:#ffdf8f;border-radius:99px;padding:8px 14px;font-weight:800;font-size:15px}
/* het bericht */
.sp-post{position:absolute;z-index:3;left:34px;top:62px;width:calc(var(--fw) + 24px);background:#fffdf8;border-radius:6px;padding:10px 12px 14px;box-shadow:0 2px 0 #e3d9c6,0 18px 34px rgba(0,0,0,.5);transform-origin:50% 0}
.sp-pin{position:absolute;left:50%;top:-17px;width:44px;transform:translateX(-50%) rotate(76deg);filter:drop-shadow(4px 5px 3px rgba(0,0,0,.45));z-index:4;pointer-events:none}
.sp-kop{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;border:0;background:none;padding:0;text-align:start;border-radius:10px}
.sp-av{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 19px Fredoka,sans-serif;background:linear-gradient(140deg,color-mix(in srgb,var(--k) 60%,#fff),var(--k) 60%)}
.sp-kop b{display:block;font-size:16px;line-height:1.15}.sp-kop small{font-size:13px;font-weight:700;color:#6d6880}.sp-kop em{margin-left:auto;font:800 13px Nunito;color:#3568c9;background:#e7effd;border-radius:99px;padding:6px 11px;white-space:nowrap}
.sp-t{margin:2px 0 8px;font-weight:700;font-size:17px;line-height:1.3}.sp-t .w{border:0;background:none;font:inherit;color:inherit;padding:3px 1px;margin:-3px -1px;border-radius:5px}.sp-t .w.hit,.sp-t .w.aan{background:#ffe27a}
.sp-foto{position:relative;width:var(--fw);height:calc(var(--fw)/var(--v));touch-action:none;cursor:none;border-radius:4px;outline-offset:3px}
.sp-foto>img{width:100%;height:100%;display:block;object-fit:cover;border-radius:4px;-webkit-user-drag:none}
.sp-ring{position:absolute;border:3px solid #ffc23c;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px rgba(0,0,0,.45),0 0 16px rgba(255,194,60,.8);pointer-events:none;z-index:2}
.sp-ring.mis{border-style:dashed}
.sp-lv{position:absolute;inset:0;overflow:hidden;z-index:7;pointer-events:none;border-radius:4px;transition:opacity .18s}.sp-lv.weg{opacity:0}
.sp-loep{position:absolute;width:0;height:0;pointer-events:none;left:0;top:0;filter:drop-shadow(0 12px 12px rgba(0,0,0,.45))}
.sp-glas{position:absolute;width:var(--l);height:var(--l);left:calc(var(--l)/-2);top:calc(var(--l)/-2);border-radius:50%;background-color:#10131c;background-repeat:no-repeat;box-shadow:inset 0 0 0 1px #0006}
.sp-glas::before{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 24%,rgba(255,255,255,.42),transparent 24%),radial-gradient(circle,transparent 62%,rgba(10,16,30,.4));}
.sp-glas::after{content:"";position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(from 20deg,#f7dd93,#a87420,#ffe9a8,#8c5c12,#e8c063,#a87420,#f7dd93);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 10px),#000 calc(100% - 9px));mask:radial-gradient(farthest-side,transparent calc(100% - 10px),#000 calc(100% - 9px));box-shadow:0 0 22px #ffd34d}
.sp-steel{position:absolute;width:calc(var(--l)*2.42);left:calc(var(--l)*-.54);top:calc(var(--l)*-.541);transform-origin:22.300% 49.800%;transform:rotate(var(--h,42deg));transition:transform .25s;clip-path:inset(0 0 0 42%)}
.sp-boog{position:absolute;width:calc(var(--l) + 34px)!important;height:calc(var(--l) + 34px)!important;left:calc(var(--l)/-2 - 17px);top:calc(var(--l)/-2 - 17px);transform:rotate(-90deg)}.sp-boog circle{fill:none;stroke:#ffd34d;stroke-width:7;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;filter:drop-shadow(0 0 4px rgba(0,0,0,.6))}
/* bewijs */
.sp-kol{position:absolute;z-index:5;right:24px;top:66px;width:calc(100% - var(--fw) - 112px);max-width:430px;display:flex;flex-direction:column;gap:10px}
.sp-b{position:relative;display:flex;align-items:center;gap:12px;min-height:66px;width:100%;padding:8px 14px 8px 8px;border-radius:14px;border:2px dashed rgba(255,244,222,.65);background:rgba(25,17,14,.72);color:#fff4de!important;text-align:start;font-weight:800;font-size:17px;line-height:1.22}
.sp-b>span:first-child{flex:none;width:50px;height:50px;border-radius:12px;display:grid;place-items:center;font-size:27px;background:#ffc23c;color:#3a2500}
.sp-b:not(.g):hover{background:rgba(60,40,28,.85)}
.sp-b.g{background:#fff8e2;color:#23214a!important;border:0;border-radius:3px;font-weight:700;font-size:16px;box-shadow:0 8px 16px rgba(0,0,0,.4);transform:rotate(var(--d));cursor:default}.sp-b.g>.m{flex:none;display:grid;place-items:center;font-size:27px;border-radius:4px;background-color:#ddd;background-repeat:no-repeat;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);width:58px;height:58px;color:#23214a}
.sp-b .p{position:absolute;left:33px;top:-8px;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9d9d,#d3202f 45%,#8d0f1c);box-shadow:3px 4px 4px rgba(0,0,0,.4)}
.sp-b.tip{animation:sp-tip .5s 3}@keyframes sp-tip{50%{box-shadow:0 0 0 7px rgba(255,194,60,.6)}}
/* stempels */
.sp-st{position:absolute;z-index:5;right:24px;bottom:16px;width:calc(100% - var(--fw) - 112px);max-width:430px}
.sp-st p{margin:0 0 6px;color:#fff4de;font-weight:800;font-size:16px;text-shadow:0 1px 3px #000;min-height:22px}
.sp-rij{display:flex;gap:8px}.sp-s{position:relative;flex:1 1 0;min-width:0;height:98px;border:0;background:none;padding:0;transition:transform .15s,filter .2s,opacity .2s}
.sp-s img{position:absolute;left:50%;bottom:30px;height:68px;transform:translateX(-50%);filter:drop-shadow(0 5px 5px rgba(0,0,0,.45))}
.sp-s span{position:absolute;left:0;right:0;bottom:0;height:40px;border-radius:7px;display:grid;place-items:center;background:var(--k);color:#fff;font:700 16px/1.02 Fredoka,sans-serif;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 color-mix(in srgb,var(--k) 55%,#000),0 9px 12px rgba(0,0,0,.4)}
.sp-s[aria-disabled=true]{filter:grayscale(.85) brightness(.72);opacity:.8}.sp-s:not([aria-disabled=true]):hover{transform:translateY(-7px)}.sp-s.weg{opacity:.25;pointer-events:none}
.sp-st.sp-kan .sp-s:not(.weg){animation:sp-wip .55s ease-out}@keyframes sp-wip{40%{transform:translateY(-14px)}}
.sp-inkt{position:absolute;z-index:6;left:50%;top:24%;padding:.16em .4em;border:.13em solid var(--k);border-radius:.2em;color:var(--k);font:700 var(--f)/1 Fredoka,sans-serif;letter-spacing:.04em;white-space:nowrap;background:rgba(255,253,248,.82);box-shadow:inset 0 0 0 .06em rgba(255,253,248,.9),inset 0 0 0 .1em var(--k),0 6px 18px rgba(0,0,0,.3);transform:translate(-50%,-50%) rotate(-11deg);pointer-events:none}
/* panelen */
.sp-pan{position:absolute;z-index:9;left:46px;top:auto;bottom:24px;width:min(var(--fw),470px);background:#fff;border-radius:18px;padding:14px;box-shadow:0 18px 50px rgba(0,0,0,.6)}
.sp-pan h4{margin:0 0 10px;font:700 20px Fredoka,sans-serif;padding-right:46px}.sp-dicht{position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:50%;border:0;background:#eee9f5;font-size:22px;display:grid;place-items:center}
.sp-pr{display:flex;gap:14px;align-items:center}.sp-pr .sp-av{width:62px;height:62px;font-size:29px}.sp-pr ul{list-style:none;margin:0;padding:0;font-weight:800;font-size:17px;display:grid;gap:6px}.sp-pr li:first-child{color:#c0392b}.sp-pr li:last-child{color:#6d6880;font-size:15px}
.sp-scan{position:relative;height:150px;border-radius:12px;overflow:hidden;background:#10131c center/cover}.sp-scan::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(90,200,255,.14) 1px,transparent 1px) 0 0/22px 100%,linear-gradient(rgba(90,200,255,.14) 1px,transparent 1px) 0 0/100% 22px,rgba(10,30,60,.35)}.sp-scan i{position:absolute;top:0;bottom:0;width:70px;background:linear-gradient(90deg,transparent,rgba(110,220,255,.75));border-right:3px solid #bff0ff;animation:sp-scan 1.3s ease-in-out infinite alternate}@keyframes sp-scan{from{left:-70px}to{left:100%}}
.sp-res{display:grid;gap:8px}.sp-res div{display:flex;gap:12px;align-items:center;background:#f2f6fc;border-radius:12px;padding:8px;font-weight:700;font-size:15px;line-height:1.25}.sp-res div>span{flex:none;width:86px;height:62px;border-radius:8px;background:#dfe8f6 center/cover;display:grid;place-items:center;font-size:34px;color:#4b5f86}.sp-res b{display:block;font-size:17px}
.sp-nul{text-align:center;font-weight:800;font-size:18px;padding:16px 8px;color:#3d3860;display:block!important}.sp-pan small{display:block;margin-top:9px;font-size:12.500px;font-weight:700;color:#6d6880}
/* uitslag */
.sp-uit{position:absolute;z-index:10;right:18px;bottom:16px;width:calc(100% - var(--fw) - 100px);max-width:442px;min-width:330px;background:#fff8e2;border-radius:8px;padding:18px 18px 16px;box-shadow:0 20px 50px rgba(0,0,0,.6);border-top:9px solid var(--k)}
@media(min-width:761px){.sp-uit{bottom:auto;top:66px}.sp-uit.duel{top:auto;bottom:16px;left:0;right:0;margin:auto;width:min(860px,calc(100% - 40px));max-width:none;display:grid;grid-template-columns:1fr auto;column-gap:22px;padding:12px 18px}.sp-uit.duel .sp-knop{grid-column:2;grid-row:1/4;align-self:center}.sp-uit.duel p{margin-bottom:4px}.sp-uit.duel small{margin:0}}.sp-kol,.sp-st{transition:opacity .25s}.sp-af .sp-kol,.sp-af .sp-st{opacity:0;pointer-events:none}.sp-af .sp-kies,.sp-af .sp-kop em{display:none}
.sp-uit h3{margin:0 0 6px;font:700 27px/1.1 Fredoka,sans-serif;color:var(--k)}.sp-uit p{margin:0 0 10px;font-weight:700;font-size:18px;line-height:1.38}.sp-uit small{display:block;font-size:12.500px;font-weight:700;color:#6b6377;margin-bottom:12px;line-height:1.3}
.sp-knop{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px;border:0;border-radius:99px;background:#ff6b4a;color:#fff!important;font:700 19px Fredoka,sans-serif!important;box-shadow:0 5px 0 #b43c20}.sp-knop:active{transform:translateY(3px);box-shadow:0 2px 0 #b43c20}
/* wolkje van Moni */
.sp-zeg{position:absolute;z-index:11;max-width:270px;background:#fffdf7;color:#23214a;border-radius:18px;padding:10px 15px;font-weight:800;font-size:17px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.4);opacity:0;transform:translateY(8px) scale(.94);transition:.22s;pointer-events:none}.sp-zeg.in{opacity:1;transform:none}.sp-zeg.los::after{display:none}.sp-zeg.zij::after{right:-7px;bottom:22px}.sp-zeg.zij{max-width:230px}.sp-zeg::after{content:"";position:absolute;width:18px;height:18px;background:inherit;transform:rotate(45deg);right:34px;bottom:-7px}
/* duel */
.sp-duel{position:absolute;z-index:3;left:0;right:0;top:58px;bottom:0}.sp-duel h3{margin:0 auto 26px;width:fit-content;background:#fff8e2;padding:9px 24px;border-radius:4px;font:700 clamp(21px,2.500vw,29px) Fredoka,sans-serif;box-shadow:0 8px 16px rgba(0,0,0,.4);transform:rotate(-.8deg)}
.sp-paar{display:flex;gap:26px;justify-content:center}.sp-kaart{position:relative;background:#fffdf8;padding:12px 12px 14px;border-radius:5px;box-shadow:0 18px 34px rgba(0,0,0,.5)}
.sp-kies{display:flex;width:100%;margin-top:12px;min-height:50px}.sp-kies[aria-disabled=true]{background:#b9b0a4;box-shadow:0 5px 0 #847b70}
.sp-note{position:absolute;left:12px;right:12px;bottom:76px;z-index:3;background:#fff8e2;padding:8px 12px;font-weight:800;font-size:16px;line-height:1.25;border-radius:3px;box-shadow:0 6px 14px rgba(0,0,0,.4);pointer-events:none}
/* begin en eind */
.sp-start{position:absolute;inset:0;z-index:4}.sp-brief{position:absolute;left:50%;top:15%;transform:translateX(-50%) rotate(-1.500deg);width:min(340px,72%);background:#fff8e2;padding:20px 20px 18px;text-align:center;border-radius:3px;box-shadow:0 14px 26px rgba(0,0,0,.5)}
.sp-brief h2{margin:0;font:700 clamp(34px,4vw,46px)/1 Fredoka,sans-serif;color:#b3282d}.sp-brief p{margin:9px 0 0;font-weight:800;font-size:18px;line-height:1.3}
.sp-map{position:absolute;left:50%;bottom:5%;width:min(300px,68%);transform:translateX(-50%);border:0;background:none;padding:0;filter:drop-shadow(0 16px 14px rgba(0,0,0,.6));transition:transform .2s}.sp-map:hover{transform:translateX(-50%) translateY(-8px) rotate(-1deg)}.sp-map img{width:100%;display:block}
.sp-map span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-1.500deg);background:#fffdf8;border:2px solid #b3282d;border-radius:4px;padding:8px 14px;font:700 19px/1.15 Fredoka,sans-serif;width:78%;box-shadow:0 3px 8px rgba(0,0,0,.35)}.sp-map small{display:block;color:#b3282d;font:800 14px Nunito,sans-serif}
.sp-map::after{content:"";position:absolute;inset:-7px;border-radius:14px;border:4px solid #ffc23c;animation:sp-puls 1.6s infinite}@keyframes sp-puls{0%{opacity:0;transform:scale(.95)}40%{opacity:1}100%{opacity:0;transform:scale(1.06)}}
.sp-arch{position:absolute;left:16px;bottom:16px;min-height:48px;border-radius:99px;border:2px solid rgba(255,223,143,.6);background:rgba(16,14,24,.75);color:#ffdf8f!important;font-weight:800;font-size:15px;padding:0 18px;display:flex;align-items:center;gap:8px}
.sp-bord{position:absolute;z-index:4;inset:0}.sp-pol{position:absolute;background:#fffdf8;padding:7px 7px 0;box-shadow:0 10px 20px rgba(0,0,0,.5);border-radius:3px;width:var(--w);transform:translate(-50%,0) rotate(var(--d))}.sp-pol>div{height:calc(var(--w)*.62);background:center/cover}.sp-pol p{margin:0;height:28px;display:grid;place-items:center;font:700 14px Fredoka,sans-serif;color:var(--k)}.sp-pol::before{content:"";position:absolute;left:50%;top:-8px;width:17px;height:17px;margin-left:-8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9d9d,#d3202f 45%,#8d0f1c);box-shadow:3px 4px 4px rgba(0,0,0,.4);z-index:2}
.sp .sledov{z-index:12;background:#fff8e2;color:#23214a;inset:auto auto 26px 50%;width:min(520px,calc(100% - 20px));margin-left:calc(min(520px,100% - 20px)/-2);padding:18px 18px 22px;border-radius:8px;box-shadow:0 20px 50px rgba(0,0,0,.6);border-top:9px solid #ffc23c;overflow:visible;animation:sp-op .4s ease-out}@keyframes sp-op{from{transform:translateY(120px);opacity:0}}.sp .sledov[hidden]{display:none}.sp .bigstars{color:#d9cdb4;font-size:54px}
.sp .sledov h3{font-size:clamp(25px,4vw,36px);text-shadow:none;color:#b3282d}.sp .sledov p{font-size:17px;max-width:520px}
.sp-lijst{position:absolute;inset:0;z-index:13;background:#2a1b12 center/cover;padding:16px;overflow:auto;touch-action:pan-y}.sp-lijst h3{margin:0 0 14px;color:#fff4de;font:700 26px Fredoka,sans-serif;text-shadow:0 2px 6px #000}.sp-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.sp-gr button{border:0;padding:6px 6px 0;background:#fffdf8;border-radius:3px;box-shadow:0 7px 14px rgba(0,0,0,.45);text-align:center}.sp-gr button div{height:92px;background:#cfc5b4 center/cover;display:grid;place-items:center;font:700 38px Fredoka;color:#8d826f}.sp-gr button b{display:grid;place-items:center;height:30px;font:700 14px Fredoka,sans-serif;color:var(--k)}
.sp-weet{position:absolute;z-index:15;left:50%;top:50%;transform:translate(-50%,-50%);width:min(480px,92%);max-height:94%;overflow:auto;background:#fff8e2;border-radius:8px;padding:12px;box-shadow:0 24px 70px #000c}.sp-weet img{width:100%;max-height:320px;object-fit:cover;border-radius:5px;display:block}.sp-weet p{font-weight:700;font-size:18px;line-height:1.35;margin:10px 4px}.sp-weet small{display:block;margin:0 4px 10px;font-weight:700;color:#6b6377}
.sp-stip{position:absolute;z-index:14;pointer-events:none;border-radius:2px}
.sp-flits{position:absolute;inset:0;background:#fff;border-radius:4px;pointer-events:none;z-index:3}
@media(max-width:760px){
.sp{height:calc(100dvh - 126px);min-height:540px;margin-inline:-6px}.sp-hud{left:8px;right:8px;top:8px}.sp-rang{font-size:13px;padding:7px 11px}.sp-pips{padding:5px 7px;gap:4px}.sp-pips i{width:21px;height:21px}.sp .ovrow{flex-wrap:nowrap}.sp .ovrow button{padding:0 15px;font-size:16px;white-space:nowrap}.sp .sledov h3{font-size:23px}.sp-pol p{font-size:11.500px}
.sp-post{left:50%;top:58px;padding:5px 8px 9px;width:calc(var(--fw) + 16px);min-width:calc(100% - 16px);transform:translateX(-50%)}.sp-foto{margin-inline:auto}.sp-pin{top:-15px;width:38px}
.sp-kop{min-height:44px;gap:8px}.sp-av{width:34px;height:34px;font-size:16px}.sp-kop b{font-size:15px}.sp-kop small{font-size:12px}.sp-kop em{font-size:12px;padding:6px 9px}.sp-t{font-size:15.500px;margin:0 0 6px;line-height:1.25}
.sp-kol{left:8px;right:8px;top:auto;bottom:96px;width:auto;max-width:none;display:grid;grid-template-columns:1fr 1fr;gap:7px}.sp-b{min-height:58px;font-size:14.500px;padding:5px 7px 5px 5px;gap:7px;border-radius:11px}.sp-b>span:first-child{width:36px;height:36px;font-size:20px;border-radius:9px}.sp-b.g{font-size:12.500px;line-height:1.16;padding:4px 5px}.sp-b.g>.m{width:38px;height:44px;border-width:2px;font-size:20px}.sp-b .p{left:20px;width:13px;height:13px;top:-5px}
.sp-st{left:8px;right:8px;bottom:8px;width:auto;max-width:none}.sp-st p{font-size:14px;margin:0 0 2px;min-height:19px;text-align:center}.sp-s{height:62px}.sp-s img{height:42px;bottom:24px}.sp-s span{height:36px;font-size:14px}
.sp-pan{left:8px;right:8px;width:auto;bottom:8px}.sp-uit{left:8px;right:8px;bottom:8px;width:auto;max-width:none;min-width:0;padding:13px 14px 12px}.sp-uit h3{font-size:23px}.sp-uit p{font-size:16.500px;line-height:1.3;margin-bottom:7px}.sp-uit .sp-knop{width:100%}.sp-uit small{margin-bottom:8px;font-size:12px}
.sp-zeg{font-size:15.500px;max-width:min(240px,64%);padding:8px 12px}
.sp-af .sp-paar{flex-direction:row!important;justify-content:center;margin-top:52px}.sp-duel{top:54px}.sp-duel h3{margin-bottom:10px;padding:6px 16px;font-size:20px}.sp-paar{flex-direction:column;align-items:center;gap:9px}.sp-kaart{padding:6px 6px 7px}.sp-kies{margin-top:6px;min-height:44px;font-size:17px!important}.sp-note{bottom:58px;font-size:14px;padding:6px 9px;left:6px;right:6px}
.sp-brief{top:11%;width:min(290px,80%);padding:16px}.sp-brief p{font-size:17px}.sp-map{bottom:12%;left:42%}.sp-map span{font-size:17px}
.sp .sledov{padding:12px 10px 14px;bottom:10px}.sp .bigstars{font-size:42px}.sp .sledov p{font-size:15.500px;margin-bottom:4px}.sp-gr{grid-template-columns:repeat(3,1fr);gap:9px}.sp-gr button div{height:66px}.sp-gr button b{font-size:12px}}
@media(prefers-reduced-motion:reduce){.sp *{animation:none!important;transition:none!important}}`;

/* ---------- hoedje voor Moni ---------- */
function hoed(){
 const ruit=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9a6b3f';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='rgba(70,38,18,.42)';g.fillRect(i*32,0,14,h);g.fillRect(0,i*32,w,14);g.fillStyle='rgba(255,226,160,.42)';g.fillRect(i*32+21,0,3,h);g.fillRect(0,i*32+21,w,3)}});
 ruit.wrapS=ruit.wrapT=THREE.RepeatWrapping;ruit.repeat.set(3,1.4);
 const m=new THREE.MeshStandardMaterial({map:ruit,roughness:.9,side:THREE.DoubleSide}),r=new THREE.MeshStandardMaterial({color:'#5b351c',roughness:.8}),g=new THREE.Group();
 const bol=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),m);bol.scale.set(1,.72,1.06);g.add(bol);
 const band=new THREE.Mesh(new THREE.TorusGeometry(1.005,.06,10,48),r);band.rotation.x=Math.PI/2;band.scale.y=1.06;g.add(band);
 for(const z of [1,-1]){const k=new THREE.Mesh(new THREE.SphereGeometry(.8,28,12,0,Math.PI*2,0,Math.PI/2),m);k.scale.set(.98,.16,.8);k.position.set(0,-.05,z*.86);k.rotation.x=z*.24;g.add(k)}
 for(const x of [1,-1]){const o=new THREE.Mesh(new THREE.SphereGeometry(.34,20,14),m);o.scale.set(.2,1.15,.95);o.position.set(x*.93,.3,0);o.rotation.z=x*.42;g.add(o)}
 const s=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),r);s.position.y=.74;g.add(s);
 g.traverse(x=>{if(x.isMesh)x.castShadow=true});return g;
}

G.speur=(el,opnieuw)=>{
 const box=el.closest('.box');box?.classList.add('wide','sp-box');
 el.innerHTML=`<style>${CSS}</style><div class="sp"><div class="sp-3d"></div><div class="sp-ui"></div><svg class="sp-lijn"></svg><div class="sp-hud"></div><div class="sp-zeg" role="status"></div><div class="sledov" hidden></div></div>`;
 const $=s=>el.querySelector(s),W=$('.sp'),ui=$('.sp-ui'),lijn=$('.sp-lijn'),hud=$('.sp-hud'),ov=$('.sledov'),zg=$('.sp-zeg');
 let st=null,dood=false,scherm='start',S=lees(),D=null,zaak=null,raf=0,zegT=0,reeks=0,hat=null,conf=null;
 const T=new Set(),na=(ms,f)=>{const t=setTimeout(()=>{T.delete(t);if(!dood)f()},ms);T.add(t);return t};
 const smal=()=>W.clientWidth<700;
 const klank={blad:()=>K().fx(MED+['a_paper_01','a_paper_03','a_paper_04'][rnd(3)]+'.wav',{vol:.42}),pin:()=>K().fx(MED+'c_wood_hit_08.wav',{vol:.5,toon:1.25}),klik:()=>{K().fx(MED+'b_switch_01.wav',{vol:.6});K().fx(MED+'b_switch_02.wav',{vol:.5,na:.09})},touw:()=>K().fx(MED+'pluck_001.wav',{vol:.35,na:.24}),bam:()=>{K().fx(MED+'c_wood_slam_03.wav',{vol:.75});K().fx(MED+'a_slam_03.wav',{vol:.45,toon:.8});K().noot('timpani','C2',{vol:.34})},map:()=>{K().fx(MED+'a_wooded_box_open.wav',{vol:.35});klank.blad()}};
 /* ---------- het bureau in 3D: achtergrond, regen, stof, lamp en Moni ---------- */
 const A={zoom:0,wil:0,px:0,py:0};
 try{st=stage($('.sp-3d'),{bg:0x0d1a1f,fov:30,hemi:1.7,sun:2.8,resize:()=>{plaats()},frame:beeld,onMoni:m=>{if(!hat){hat=hoed()}m.add(hat);hat.position.set(...HOED.p);hat.scale.setScalar(HOED.s);hat.rotation.x=HOED.r},onFail:()=>{st=null}})}catch(e){console.error(e)}
 let vlak,kurk,regen,stof,glans,schaduw,rp;const tl=new THREE.TextureLoader();
 if(st){
  st.cm.position.set(0,0,0);st.cm.lookAt(0,0,-1);st.sun.position.set(-3,5,3);st.sun.color.set('#ffd9a0');
  window.KLX.beeld.omgeving(st,.3);
  const tx=f=>{const t=tl.load(src(f),()=>plaats());t.colorSpace=THREE.SRGBColorSpace;return t};
  vlak=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshBasicMaterial({map:tx('kantoor'),toneMapped:false,depthWrite:false}));vlak.position.z=-40;vlak.renderOrder=-3;st.sc.add(vlak);
  kurk=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshBasicMaterial({map:tx('kurk'),toneMapped:false,transparent:true,opacity:0,depthWrite:false}));kurk.position.z=-39;kurk.renderOrder=-2;st.sc.add(kurk);
  const n=90;rp=new Float32Array(n*6);for(let i=0;i<n;i++){const x=-7.9+Math.random()*2.1,y=-2+Math.random()*6.4;rp.set([x,y,.01,x-.02,y-.28,.01],i*6)}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));regen=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:'#a9d4ff',transparent:true,opacity:.3,toneMapped:false,depthWrite:false}));regen.renderOrder=-2.5;vlak.add(regen);
  const zacht=canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.34)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  glans=new THREE.Mesh(new THREE.PlaneGeometry(6,5),new THREE.MeshBasicMaterial({map:zacht,color:'#ffb347',transparent:true,opacity:.3,blending:THREE.AdditiveBlending,toneMapped:false,depthWrite:false}));glans.position.set(-4.5,-.5,.02);glans.renderOrder=-2.4;vlak.add(glans);
  const sp=new Float32Array(180);for(let i=0;i<60;i++)sp.set([-7+Math.random()*12,-3+Math.random()*6,-16-Math.random()*8],i*3);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  stof=new THREE.Points(sg,new THREE.PointsMaterial({map:zacht,color:'#ffd89a',size:.09,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));st.sc.add(stof);
  schaduw=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:zacht,color:'#000',transparent:true,opacity:.6,depthWrite:false,toneMapped:false}));schaduw.renderOrder=-1;st.sc.add(schaduw);
 }
 const DIEP=12,TAN=Math.tan(15*Math.PI/180);
 /* Moni op een plek in beeld: voeten op (x,y) in pixels, h hoog */
 function moni(x,y,h){if(!st)return;const w=W.clientWidth,H=W.clientHeight,e=2*DIEP*TAN/H,s=h*e/MONIH,p=new THREE.Vector3((x-w/2)*e,(H/2-y)*e,-DIEP);st.moni(p,x>w/2?-.32:.3,s);A.mp=p;schaduw.position.set(p.x,p.y+.03,-DIEP-.2);schaduw.scale.set(h*e*.95,h*e*.2,1);A.mx=x;A.my=y;A.mh=h}
 function plaats(){
  if(!st||!W.clientWidth)return;const w=W.clientWidth,H=W.clientHeight,asp=w/H;
  for(const [m,z] of [[vlak,40],[kurk,39]]){const vh=2*z*TAN,vw=vh*asp,s=Math.max(vw/16,vh/9)*1.04;m.userData.s=s;m.userData.vrij=Math.max(0,(16*s-vw)/2)}
  if(scherm=='start')smal()?moni(w*.83,H*.985,H*.3):moni(w*.83,H*.97,H*.5);
  else if(scherm=='nieuw')smal()?moni(w*.78,H*.985,H*.24):moni(w*.83,H*.97,H*.45);
  else if(scherm=='bord')smal()?moni(w*.84,H-(ov.hidden?250:ov.offsetHeight+6),H*.15):moni(w*.875,H*.985,H*.46);
  else if(scherm=='uit'&&!smal())moni(w-24-Math.min(442,w-fw-100)*.5,H*.985,H*.43);
  else if(scherm=='duel')smal()?moni(w*.505,62,56):moni(w*.945,H*.995,H*.2);
  else smal()?moni(w*.505,62,56):moni(w-24-Math.min(430,w-fw-112)*.12,H-150,kl(H-160-76-(zaak?.sp?.length||4)*78,110,H*.27));
 }
 function beeld(dt,t){
  if(!vlak)return;A.zoom+=(A.wil-A.zoom)*(1-Math.exp(-(stil?30:3.2)*dt));const z=A.zoom,s=vlak.userData.s||1,f=1+z*1.9;
  const bx=smal()?kl(.34*16*s*(1-z)*.5,0,vlak.userData.vrij):0;A.px+=(A.mx0-A.px||0)*dt*2;
  vlak.scale.setScalar(s*f);vlak.position.x=bx+(A.px||0)*.35*(1-z);vlak.position.y=-1.35*s*f*z+(A.py||0)*.2;
  kurk.scale.setScalar((kurk.userData.s||1)*(1.25-.25*z));kurk.material.opacity=kl((z-.45)/.45);kurk.visible=z>.4;
  if(!stil){for(let i=0;i<rp.length;i+=6){const d=dt*(6+(i%5));rp[i+1]-=d;rp[i+4]-=d;if(rp[i+1]<-2){const y=4.4;rp[i+1]=y;rp[i+4]=y-.28}}regen.geometry.attributes.position.needsUpdate=true}
  glans.material.opacity=.27+Math.sin(t*1.7)*.025+Math.sin(t*7.3)*.012;stof.rotation.z=Math.sin(t*.07)*.12;stof.position.y=Math.sin(t*.13)*.4;conf?.(dt);
 }
 W.addEventListener('pointermove',e=>{const b=W.getBoundingClientRect();A.mx0=((e.clientX-b.left)/b.width-.5)*-1.6});
 /* ---------- hulpjes ---------- */
 function zeg(t,ms=4200){zg.textContent=t;const w=W.clientWidth;zg.style.right=Math.max(8,w-(A.mx||w*.8)-54)+'px';zg.style.left='auto';zg.style.bottom=(W.clientHeight-(A.my||200)+(A.mh||120)+8)+'px';zg.style.top='auto';if(!smal()&&scherm!='start'&&scherm!='bord'){zg.style.right=w-A.mx+A.mh*.5+'px';zg.style.bottom=W.clientHeight-A.my+A.mh*.42+'px'}zg.classList.toggle('zij',!smal()&&scherm!='start'&&scherm!='bord');
  const k=smal()&&ui.querySelector('.sp-kol');if(k)zg.style.bottom=(W.clientHeight-k.offsetTop+10)+'px';else if(smal()&&scherm=='duel'){zg.style.bottom='auto';zg.style.top='96px'}zg.classList.toggle('los',!!k);
  zg.classList.add('in');clearTimeout(zegT);zegT=setTimeout(()=>zg.classList.remove('in'),ms)}
 const anim=(e,k,o)=>stil?null:e.animate(k,o);
 function stippen(x,y,kl1,n=18){if(stil)return;for(let i=0;i<n;i++){const d=document.createElement('div'),a=Math.random()*6.28,r=50+Math.random()*120,g=5+Math.random()*8;d.className='sp-stip';d.style.cssText=`left:${x}px;top:${y}px;width:${g}px;height:${g*.7}px;background:${kl1[i%kl1.length]}`;W.append(d);d.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-30}px) rotate(${a*200}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.1}px,${Math.sin(a)*r+60}px) rotate(${a*400}deg)`,opacity:0}],{duration:800+Math.random()*500,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>d.remove();setTimeout(()=>d.remove(),1600)}}
 const mid=e=>{const a=e.getBoundingClientRect(),b=W.getBoundingClientRect();return[a.left-b.left+a.width/2,a.top-b.top+a.height/2]};
 const laad=f=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src(f)});
 function toonHud(){hud.innerHTML=D?`<div class="sp-pips" aria-label="Zaak ${D.i+1} van ${D.z.length}">${D.z.map((_,i)=>`<i class="${D.uit[i]!=null?(D.uit[i]?'g':'h'):i==D.i?'nu':''}">${D.uit[i]!=null?(D.uit[i]?'★':'✓'):i+1}</i>`).join('')}</div><div class="sp-rang">${RANG[Math.min(S.d,6)]}</div>`:`<div class="sp-rang">${RANG[Math.min(S.d,6)]}</div>`}
 function touwen(){ // rode draad van spoor naar bewijs
  if(!zaak||zaak.d.duel){lijn.innerHTML='';return}const b=W.getBoundingClientRect(),h=[];
  for(const s of zaak.sp){if(!s.g||!s.van||!s.van.isConnected)continue;const a=s.van.getBoundingClientRect(),p=s.el.querySelector('.p');if(!p)continue;const q=p.getBoundingClientRect(),x1=a.left-b.left+a.width/2,y1=a.top-b.top+a.height/2,x2=q.left-b.left+q.width/2,y2=q.top-b.top+q.height/2;h.push(`<path d="M${x1} ${y1}Q${(x1+x2)/2} ${Math.max(y1,y2)+22} ${x2} ${y2}"/>`)}
  lijn.innerHTML=h.join('');
 }
 /* ---------- start ---------- */
 let fw=600;
 function start(){
  if(dood)return;scherm='start';zaak=null;D=null;A.wil=0;ov.hidden=true;lijn.innerHTML='';S=lees();const klaar=S.d>=DOS.length,d=klaar?{t:'Oude zaken, opnieuw open'}:DOS[S.d],n=Object.keys(S.z).length;toonHud();plaats();
  ui.innerHTML=`<div class="sp-start"><div class="sp-brief"><img class="sp-pin" src="${src('p-pin')}" alt=""><h2>Speurneus</h2><p>Klopt dit bericht?<br>Zoek sporen en stempel!</p></div>
   <button class="sp-map"><img src="${src('p-map')}" alt=""><span><small>${klaar?'Extra dossier':'Dossier '+(S.d+1)+' van '+DOS.length}</small>${d.t}</span></button>${n?`<button class="sp-arch">${IC.map} Archief: ${n}</button>`:''}</div>`;
  anim($('.sp-brief'),[{transform:'translateX(-50%) rotate(-9deg) translateY(-30px)',opacity:0},{transform:'translateX(-50%) rotate(1deg)',opacity:1,offset:.7},{transform:'translateX(-50%) rotate(-1.5deg)'}],{duration:520,easing:'ease-out'});
  $('.sp-map').onclick=open;$('.sp-arch')?.addEventListener('click',archief);na(500,()=>{st?.wave(1.8);feel('blij',3)});
 }
 function open(){
  if(scherm!='start')return;scherm='open';const r=S.d;
  D=r<DOS.length?{...DOS[r],z:trek(r,S.g),i:0,uit:[],r}:{t:'Oude zaken',z:trek(r,S.g),s:VOL,i:0,uit:[],r};D.z.slice(0,2).forEach(voorlaad);
  K().muziek('speurwerk',{vol:.2});K().sfeer(MED+'d_loop_rain.wav',{vol:.1});klank.map();st?.hop(.3);
  const m=$('.sp-map');m.disabled=true;anim(m,[{transform:'translateX(-50%)'},{transform:'translateX(-50%) translateY(-60px) scale(1.15) rotate(-4deg)',offset:.4},{transform:'translateX(-50%) translateY(-160px) scale(2.2)',opacity:0}],{duration:620,easing:'ease-in',fill:'forwards'});anim($('.sp-brief'),[{opacity:1},{opacity:0}],{duration:350,fill:'forwards'});A.wil=1;
  na(stil?60:620,()=>D.nw?nieuw(D.nw):volgende());
 }
 function voorlaad(k){const z=Z[k];if(!z)return;(z.duel?[z.e.f,z.n.f]:[k]).forEach(laad)}
 function nieuw(k){ // nieuw stempel erbij
  scherm='nieuw';plaats();toonHud();const s=ST[k];ui.innerHTML=`<div class="sp-start"><div class="sp-brief" style="top:22%"><img class="sp-pin" src="${src('p-pin')}" alt=""><p style="margin:0 0 12px">Nieuw stempel!</p><div class="sp-s" style="--k:${s.k};width:170px;margin:0 auto;height:120px"><img src="${src('p-stempel')}" alt="" style="height:88px"><span style="font-size:20px">${s.t}</span></div><p>${s.u}</p><p><button class="sp-knop" data-ok>Aan de slag</button></p></div></div>`;
  anim($('.sp-brief'),[{transform:'translateX(-50%) scale(.4) rotate(12deg)',opacity:0},{transform:'translateX(-50%) scale(1.06) rotate(-3deg)',opacity:1,offset:.7},{transform:'translateX(-50%) rotate(-1.5deg)'}],{duration:480,easing:'ease-out'});K().ontdek();st?.cheer(1.2);$('[data-ok]').onclick=()=>{klank.blad();volgende()};$('[data-ok]').focus({preventScroll:true});
 }
 async function volgende(){
  const k=D.z[D.i];S.g[k]=(S.g[k]||0)+1;bewaar(S);voorlaad(k);voorlaad(D.z[D.i+1]);const z=Z[k];await Promise.race([Promise.all((z.duel?[z.e.f,z.n.f]:[k]).map(laad)),wacht(2500)]);if(dood)return;toonHud();z.duel?duel(k,z):bericht(k,z);
 }
 /* ---------- een bericht onderzoeken ---------- */
 function maat(v){const w=W.clientWidth,H=W.clientHeight;if(smal()){const t=ui.querySelector('.sp-t')?.offsetHeight||42,kol=ui.querySelector('.sp-kol')?.offsetHeight||124;return Math.min(w-32,(H-58-44-t-26-kol-96-10)*v)}return Math.min(w*.585,(H-62-46-50-52)*v)}
 function bericht(k,z){
  scherm='zaak';const tekst=z.tk?z.t.replace(z.tk[0],`<button class="w" data-w>${z.tk[0]}</button>`):z.t;
  const sp=[...z.l.map((l,i)=>({s:'loep',l,t:l[3]})),...(z.tk?[{s:'tekst',t:z.tk[1]}]:[]),{s:'wie',t:z.w},{s:'zoek',t:z.z[1]}].slice(0,5);if(sp.length>4)sp.splice(1,1);
  // op het scherm passen vier kaartjes: twee losse loepsporen delen de foto
  zaak={k,d:z,sp,fout:0,n:0,klaar:false,dicht:false};
  ui.innerHTML=`<article class="sp-post" style="--v:${z.v}"><img class="sp-pin" src="${src('p-pin')}" alt=""><button class="sp-kop" style="--k:${z.k}"><span class="sp-av">${z.n[0]}</span><span><b>${z.n}</b><small>${z.d}</small></span><em>Wie is dit?</em></button><p class="sp-t">${tekst}</p>${fotoHtml(k,'Foto bij het bericht')}</article>
   <div class="sp-kol">${sp.map((s,i)=>`<button class="sp-b" data-i="${i}" style="--d:${[-.8,.7,-.5,.9][i]}deg"><span>${IC[s.s]}</span><span>${s.s=='loep'&&i==1?'Zoek nog een detail':DOE[s.s][0]}</span></button>`).join('')}</div>
   <div class="sp-st"><p>Zoek eerst 2 sporen</p><div class="sp-rij">${D.s.map(s=>`<button class="sp-s" data-s="${s}" aria-disabled="true" style="--k:${ST[s].k}"><img src="${src('p-stempel')}" alt=""><span>${ST[s].t}</span></button>`).join('')}</div></div>`;
  ui.querySelectorAll('.sp-b').forEach((b,i)=>{sp[i].el=b;b.onclick=()=>kaart(sp[i])});
  $('.sp-kop').onclick=()=>wie();$('[data-w]')?.addEventListener('click',()=>woord());
  $('.sp-t').addEventListener('click',e=>{if(!e.target.closest('.w')&&z.tk&&!zaak.sp.find(s=>s.s=='tekst').g){K().klik();zeg('Welk stukje tekst is verdacht?')}});
  ui.querySelectorAll('.sp-s').forEach(b=>b.onclick=()=>stempel(b.dataset.s,b));
  opmaak();loep([{el:$('.sp-foto'),f:k,l:sp.filter(s=>s.s=='loep')}]);plaats();klank.blad();na(190,klank.pin);
  anim($('.sp-post'),[{transform:(smal()?'translateX(-50%) ':'')+'translateY(-40px) rotate(-7deg) scale(1.1)',opacity:0},{transform:(smal()?'translateX(-50%) ':'')+'rotate(1.2deg)',opacity:1,offset:.55},{transform:smal()?'translateX(-50%)':'none'}],{duration:460,easing:'ease-out'});
  if(smal()){const p=$('.sp-post'),vrij=$('.sp-kol').offsetTop-p.offsetTop-p.offsetHeight-16;if(vrij>10)p.style.top=58+Math.min(30,vrij*.3)+'px'}
  ui.querySelectorAll('.sp-b').forEach((b,i)=>anim(b,[{transform:'translateX(40px)',opacity:0},{transform:'none',opacity:1}],{duration:300,delay:200+i*70,easing:'ease-out',fill:'backwards'}));
  const eerste=S.d==0&&D.i==0;na(900,()=>{if(zaak?.k!=k)return;if(eerste)zeg('Sleep de loep over de foto!',6000);else if(S.d==0&&D.i==1)zeg('Klopt deze foto? Zoek sporen!');else if(D.i==0)zeg('Nieuwe zaak. Aan jou!',2600)});
 }
 const fotoHtml=(f,alt)=>`<div class="sp-foto" tabindex="0" role="application" aria-label="${alt}. Beweeg de loep met de pijltjes."><img src="${src(f)}" alt="" draggable="false"></div>`;
 function opmaak(){if(!zaak)return;if(zaak.d.duel){const w=W.clientWidth,H=W.clientHeight;fw=smal()?Math.min(w-34,(H-54-48-9-2*66)/2*1.333):Math.min((w-130)/2,(H-58-90-110)*1.333)}else{fw=300;W.style.setProperty('--fw',fw+'px');fw=maat(zaak.d.v)}W.style.setProperty('--fw',fw+'px');W.style.setProperty('--l',(smal()?116:Math.min(190,fw*.3))+'px');touwen();loepTeken()}
 /* ---------- de loep ---------- */
 let L=null;
 function loep(vakken){
  L={v:vakken,nu:0,x:.74,y:.72,houd:0,doel:null,raak:false,tik:0,los:0};
  L.e=document.createElement('div');L.e.className='sp-lv';L.e.innerHTML=`<div class="sp-loep"><img class="sp-steel" src="${src('p-loep')}" alt=""><div class="sp-glas"></div><svg class="sp-boog" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></div>`;L.m=L.e.firstChild;
  L.g=L.e.querySelector('.sp-glas');L.b=L.e.querySelector('circle');
  vakken.forEach((v,i)=>{const zet=(e,vast)=>{if(!L||zaak?.dicht)return;const b=v.el.getBoundingClientRect(),vinger=e.pointerType!='mouse';L.nu=i;L.x=kl((e.clientX-b.left)/b.width,-.02,1.02);L.y=kl((e.clientY-b.top-(vinger?46:0))/b.height,-.02,1.02);L.raak=true;L.los=0;L.e.classList.remove('weg');loepTeken()};
   v.el.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'&&L?.raak)L.e.classList.add('weg')});
   v.el.addEventListener('pointerdown',e=>{e.preventDefault();try{v.el.setPointerCapture(e.pointerId)}catch{}if(!L?.gepakt&&L){L.gepakt=true;K().fx('glass_003',{vol:.16,toon:.7})}zet(e);v.el.focus({preventScroll:true})});
   v.el.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'||e.buttons)zet(e)});
   v.el.addEventListener('keydown',e=>{const d={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(!d||!L)return;e.preventDefault();e.stopPropagation();L.nu=i;L.x=kl(L.x+d[0]);L.y=kl(L.y+d[1]);L.raak=true;loepTeken()})});
  loepTeken();
 }
 const ZM=()=>smal()?2.7:2.5;
 function loepTeken(){if(!L)return;const v=L.v[L.nu];if(L.e.parentNode!=v.el)v.el.append(L.e);const w=v.el.clientWidth,h=v.el.clientHeight,l=parseFloat(getComputedStyle(W).getPropertyValue('--l'))||150,z=ZM();const rr=l/2+6;L.m.style.transform=`translate(${kl(L.x*w,rr,Math.max(rr,w-rr))}px,${kl(L.y*h,rr,Math.max(rr,h-rr))}px)`;L.m.style.setProperty('--h',L.x>.55?'138deg':'42deg');L.g.style.backgroundImage=`url("${src(v.f)}")`;L.g.style.backgroundSize=`${w*z}px ${h*z}px`;L.g.style.backgroundPosition=`${kl(l/2-L.x*w*z,l-w*z,0)}px ${kl(l/2-L.y*h*z,l-h*z,0)}px`}
 let vt=0;
 function lus(t){
  raf=requestAnimationFrame(lus);const dt=Math.min(.05,(t-vt)/1000||0);vt=t;if(!L||!zaak||zaak.dicht)return;
  if(!L.raak&&!stil){L.x=.7+Math.sin(t/900)*.1;L.y=.68+Math.cos(t/1300)*.08;loepTeken();return}
  const v=L.v[L.nu],a=v.el.clientWidth/v.el.clientHeight;let best=null,bd=9;for(const s of v.l){if(s.g)continue;const d=Math.hypot(L.x*100-s.l[0],(L.y*100-s.l[1])/a)/s.l[2];if(d<bd){bd=d;best=s}}
  const warm=kl((2.6-bd)/1.6);L.g.style.setProperty('--w',warm);L.g.style.boxShadow=warm>0&&S.d<4?`0 0 ${10+warm*26}px ${warm*7}px rgba(255,205,70,${warm*.75})`:'';
  if(best&&bd<1){if(L.doel!=best){L.doel=best;L.houd=0;L.tik=0}L.houd+=dt;const q=L.houd/.62;if(q>L.tik*.34){K().noot('vibraphone',[72,76,79][L.tik]||79,{vol:.24});L.tik++}L.b.style.opacity=1;L.b.style.strokeDashoffset=100-kl(q)*100;if(q>=1){L.b.style.opacity=0;L.b.style.strokeDashoffset=100;L.doel=null;vondst(best,v)}}
  else{L.doel=null;L.houd=0;L.b.style.opacity=0}
 }
 function vondst(s,v){
  if(s.g)return;klank.klik();const r=document.createElement('div');r.className='sp-ring';r.style.cssText=`left:${s.l[0]}%;top:${s.l[1]}%;width:${s.l[2]*1.7}%;aspect-ratio:1`;v.el.append(r);const f=document.createElement('div');f.className='sp-flits';v.el.append(f);(anim(f,[{opacity:.75},{opacity:0}],{duration:260})||{}).onfinish=()=>f.remove();if(stil)f.remove();else setTimeout(()=>f.remove(),400);
  anim(r,[{transform:'translate(-50%,-50%) scale(2.2)',opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],{duration:300,easing:'ease-out'});s.van=r;s.f=v.f;s.vk=v;bewijs(s);
 }
 function bewijs(s){
  if(!zaak||s.g||zaak.dicht)return;s.g=true;zaak.n++;K().goed(zaak.n+1);st?.hop(.18);feel('verbaasd',1.2);
  if(zaak.d.duel)return duelSpoor(s);
  const e=s.el,z=zaak.d,mini=s.s=='loep'?(()=>{const [x,y,r]=s.l,B=smal()?40:56,sch=B/(r*2.1/100),h=sch/z.v;return`background-image:url('${src(s.f)}');background-size:${sch}px ${h}px;background-position:${B/2-x/100*sch}px ${B/2-y/100*h}px`})():'background:#ffe9b5';
  const vlieg=()=>{e.className='sp-b g';e.innerHTML=`<i class="p"></i><span class="m" style="${mini}">${s.s=='loep'?'':IC[s.s]}</span><span>${s.t}</span>`;anim(e,[{transform:'scale(1.25) rotate(-5deg)'},{transform:'scale(.97)',offset:.6},{transform:`rotate(${e.style.getPropertyValue('--d')})`}],{duration:340,easing:'ease-out'});klank.pin();klank.touw();stippen(...mid(e.querySelector('.p')),['#ffc23c','#fff4de','#ff6b4a'],8);if(!smal())na(stil?0:350,touwen)};
  if(s.van&&!stil&&s.s=='loep'){const [x1,y1]=mid(s.van),[x2,y2]=mid(e),p=document.createElement('div');p.style.cssText=`position:absolute;z-index:12;left:${x1-30}px;top:${y1-30}px;width:60px;height:60px;border:4px solid #fff;box-shadow:0 8px 16px #0008;${mini};pointer-events:none`;W.append(p);p.animate([{transform:'scale(1.6)'},{transform:`translate(${(x2-x1)/2}px,${(y2-y1)/2-50}px) rotate(14deg) scale(1.3)`,offset:.5},{transform:`translate(${x2-x1}px,${y2-y1}px) rotate(0) scale(.8)`}],{duration:460,easing:'ease-in-out'});na(450,()=>{p.remove();vlieg()})}else vlieg();
  const m=$('.sp-st p');if(zaak.n==1){m.textContent='Nog 1 spoor';if(S.d==0&&D.i==0)na(900,()=>{if(!zaak||zaak.n>1)return;$('.sp-pan')||zeg('Goed gezien! Zoek er nog één.',3000);ui.querySelector('.sp-b:not(.g)')?.classList.add('tip')})}
  if(zaak.n==2){m.textContent=zaak.sp.length>2?'Zet je stempel, of zoek verder':'Zet je stempel';$('.sp-st').classList.add('sp-kan');ui.querySelectorAll('.sp-s').forEach(b=>b.removeAttribute('aria-disabled'));na(500,()=>K().noot('celesta','G5',{vol:.35}));if(S.d==0&&D.i==0)na(1400,function r(){if(zaak&&!zaak.dicht){if($('.sp-pan'))return na(900,r);zeg('Echt of AI? Zet je stempel!',5000)}})}
 }
 function kaart(s){if(!zaak||zaak.dicht||s.g)return;K().klik();if(s.s=='wie')return wie();if(s.s=='zoek')return zoek();if(s.s=='tekst'){zeg('Tik op het verdachte woord in de tekst.');anim($('.sp-t'),[{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:500,iterations:2});return}
  // tip: een grote zoekcirkel die net niet alles verklapt
  zeg('Kijk goed in de cirkel.');const f=$('.sp-foto'),r=document.createElement('div');r.className='sp-ring mis';r.style.cssText=`left:${kl(s.l[0]+(rnd(2)?4:-4),14,86)}%;top:${kl(s.l[1]+(rnd(2)?4:-4),16,84)}%;width:${s.l[2]*3.4}%;aspect-ratio:1`;f.append(r);setTimeout(()=>r.remove(),2600)}
 function woord(){const s=zaak?.sp.find(x=>x.s=='tekst');if(!s||s.g||zaak.dicht)return;$('.sp-t .w').classList.add('aan');K().fx(MED+'scratch_003.wav',{vol:.35});s.van=$('.sp-t .w');bewijs(s)}
 function paneel(h){$('.sp-pan')?.remove();zg.classList.remove('in');const p=document.createElement('div');p.className='sp-pan';p.innerHTML=h+`<button class="sp-dicht" aria-label="Sluiten">${IC.x}</button>`;ui.append(p);anim(p,[{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,1.3,.5,1)'});const weg=()=>{if(!p.isConnected)return;K().veeg();p.remove();ui.removeEventListener('pointerdown',buiten,true)},buiten=e=>{if(!p.contains(e.target))weg()};p.querySelector('.sp-dicht').onclick=weg;na(300,()=>ui.addEventListener('pointerdown',buiten,true));return p}
 function wie(){if(!zaak||zaak.dicht||zaak.d.duel)return;const z=zaak.d,s=zaak.sp.find(x=>x.s=='wie');if(!s)return;klank.blad();paneel(`<h4>${z.n}</h4><div class="sp-pr" style="--k:${z.k}"><span class="sp-av">${z.n[0]}</span><ul>${z.f.map(x=>`<li>${x}</li>`).join('')}</ul></div>`);if(!s.g)na(650,()=>{if(!zaak||s.g)return;s.van=$('.sp-kop em');bewijs(s)})}
 function zoek(){
  if(!zaak||zaak.dicht)return;const z=zaak.d,k=zaak.k,s=zaak.sp.find(x=>x.s=='zoek');if(!s)return;const p=paneel(`<h4>Waar staat deze foto nog meer?</h4><div class="sp-in"><div class="sp-scan" style="background-image:url('${src(k)}')"><i></i></div></div><small>Dit heet omgekeerd zoeken. Hier is het nagespeeld.</small>`);
  if(!s.g)[60,64,67,72,76].forEach((n,i)=>K().noot('vibraphone',n,{na:i*.2,vol:.22}));
  na(s.g||stil?100:1150,()=>{if(!p.isConnected||!zaak)return;const u=z.z[0];p.querySelector('.sp-in').innerHTML=u.length?`<div class="sp-res">${u.map(([f,a,b])=>{const i={krant:'krant',bankbiljet:'biljet',boekje:'boekje'}[f];return`<div><span ${i?'':`style="background-image:url('${src(f)}')"`}>${i?IC[i]:''}</span><span style="all:unset"><b>${a}</b>${b}</span></div>`}).join('')}</div>`:`<div class="sp-nul"><span style="font-size:44px;display:block;line-height:1.2;color:#8a86a0">0</span>andere plekken gevonden</div>`;klank.blad();p.querySelectorAll('.sp-res div').forEach((d,i)=>anim(d,[{transform:'translateX(-20px)',opacity:0},{transform:'none',opacity:1}],{duration:240,delay:i*130,fill:'backwards'}));if(!s.g)na(450,()=>{if(!zaak||s.g)return;bewijs(s)})});
 }
 /* ---------- stempelen ---------- */
 function stempel(s,b){
  if(!zaak||zaak.dicht)return;if(zaak.n<2){K().fx('toggle_001',{vol:.35,toon:.8});zeg(zaak.n?'Nog één spoor, dan mag je stempelen.':'Eerst speuren, dan stempelen!',2600);const t=ui.querySelector('.sp-b:not(.g)');t?.classList.remove('tip');void t?.offsetWidth;t?.classList.add('tip');return}
  $('.sp-pan')?.remove();const goed=s==zaak.d.a,f=$('.sp-foto');zaak.dicht=true;L.e.style.display='none';inkt(f,s,()=>{if(goed)return uitslag(true);
   zaak.fout++;K().mis();st?.shake();feel('denken',2.5);if(zaak.fout>1||D.s.length<3)return na(500,()=>uitslag(false));
   zeg(({echt:'Hmm, er klopt iets niet. Kijk nog eens!',ai:'Hmm, geen AI. Zoek de foto eens terug.',recl:'Hmm, wie wil hier geld verdienen?',fout:'Hmm, lees je sporen nog eens.'})[s],4000);b.classList.add('weg');
   const i=f.querySelector('.sp-inkt');na(700,()=>{(anim(i,[{opacity:1},{opacity:0,transform:'translate(-50%,40%) rotate(20deg)'}],{duration:380})||{}).onfinish=()=>i.remove();if(stil)i.remove();else setTimeout(()=>i.remove(),420);zaak.dicht=false;L.e.style.display=''})});
 }
 function inkt(f,s,daarna){const i=document.createElement('div');i.className='sp-inkt';i.style.setProperty('--k',ST[s].k);i.style.setProperty('--f',Math.min(66,f.clientWidth*.16,f.clientWidth/(ST[s].vol.length*.66+1.4))+'px');i.textContent=ST[s].vol;f.append(i);
  const bam=()=>{klank.bam();stippen(...mid(i),[ST[s].k,'#fff4de'],14);anim(W.querySelector('.sp-ui'),[{transform:'translate(0,0)'},{transform:'translate(-5px,6px)'},{transform:'translate(4px,-3px)'},{transform:'none'}],{duration:200})};
  if(stil){bam();na(120,daarna);return}i.animate([{transform:'translate(-50%,-50%) rotate(-24deg) scale(3.4)',opacity:0},{transform:'translate(-50%,-50%) rotate(-11deg) scale(.94)',opacity:1,offset:.72},{transform:'translate(-50%,-50%) rotate(-11deg)'}],{duration:300,easing:'ease-in'});na(210,bam);na(560,daarna)}
 function uitslag(goed){
  const z=zaak.d,a=ST[z.a||'echt'],k=zaak.k,beste=goed&&!zaak.fout;zaak.klaar=true;D.uit[D.i]=beste?1:0;S.z[k]=Math.max(S.z[k]||0,beste?2:1);bewaar(S);toonHud();zg.classList.remove('in');
  if(goed){reeks=beste?reeks+1:0;K().ontdek();st?.cheer(1.6);st?.hop(.4);feel('juichen',2.5);const [x,y]=mid($('.sp-foto'));stippen(x,y,['#ffc23c','#3fc4a0','#4fb0ec','#ff6b4a'],26);if(st&&!stil)conf=null}
  else{reeks=0;react('think');const f=$('.sp-foto');if(!z.duel){f.querySelector('.sp-inkt')?.remove();inkt(f,z.a,()=>{})}}
  if(!z.duel)for(const s of zaak.sp)if(s.s=='loep'&&!s.g){const r=document.createElement('div');r.className='sp-ring mis';r.style.cssText=`left:${s.l[0]}%;top:${s.l[1]}%;width:${s.l[2]*1.7}%;aspect-ratio:1`;$('.sp-foto').append(r)}
  const br=z.duel?z.e.b:z.b,kop=goed?(beste?['Zaak opgelost!','Goed gespeurd!','Raak!','Scherp gezien!'][rnd(4)]:'Alsnog opgelost!'):'Lastige zaak!';
  na(goed?420:700,()=>{klank.blad();const u=document.createElement('div');u.className='sp-uit'+(z.duel?' duel':'');L.e.remove();lijn.innerHTML='';W.classList.add('sp-af');$('.sp-pan')?.remove();if(z.duel&&smal()){fw=(W.clientWidth-52)/2;W.style.setProperty('--fw',fw+'px');ui.querySelectorAll('.sp-inkt').forEach(i=>i.style.setProperty('--f',Math.min(26,fw/(i.textContent.length*.66+1.4))+'px'))}scherm=z.duel?'duel':'uit';plaats();u.style.setProperty('--k',z.duel?ST.echt.k:a.k);u.setAttribute('role','status');u.innerHTML=`<h3>${kop}</h3><p>${z.u}</p><small>${br?'Foto: '+br:'Dit beeld is met AI gemaakt voor dit spel. De namen zijn verzonnen.'}</small><button class="sp-knop" data-v>${D.i+1<D.z.length?'Volgende zaak':'Naar het prikbord'} ${IC.pijl}</button>`;ui.append(u);anim(u,[{transform:'translateY(80px) rotate(3deg)',opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,1.2,.5,1)'});const v=u.querySelector('[data-v]');v.focus({preventScroll:true});v.onclick=()=>{v.onclick=null;klank.blad();lijn.innerHTML='';W.classList.remove('sp-af');L=null;zaak=null;D.i++;D.i<D.z.length?volgende():bord()}});
 }
 /* ---------- twee foto's: welke is echt? ---------- */
 function duel(k,z){
  scherm='duel';const om=rnd(2),r=om?[z.e,z.n]:[z.n,z.e];zaak={k,d:z,sp:[],fout:0,n:0,dicht:false};
  ui.innerHTML=`<div class="sp-duel"><h3>${z.t}</h3><div class="sp-paar">${r.map((q,i)=>`<div class="sp-kaart" style="--v:1.333"><img class="sp-pin" src="${src('p-pin')}" alt="">${fotoHtml(q.f,'Foto '+(i+1))}<button class="sp-knop sp-kies" aria-disabled="true" data-e="${q==z.e?1:0}">Deze is echt</button></div>`).join('')}</div></div>`;
  opmaak();const fs=[...ui.querySelectorAll('.sp-foto')],vs=r.map((q,i)=>({el:fs[i],f:q.f,l:q.l.map(l=>({s:'loep',l,t:l[3]}))}));zaak.sp=vs.flatMap(v=>v.l);loep(vs);plaats();klank.blad();na(150,klank.pin);na(330,klank.pin);
  ui.querySelectorAll('.sp-kaart').forEach((c,i)=>anim(c,[{transform:`translateY(-60px) rotate(${i?9:-9}deg)`,opacity:0},{transform:`rotate(${i?-1:1}deg)`,opacity:1,offset:.6},{transform:'none'}],{duration:480,delay:i*160,easing:'ease-out',fill:'backwards'}));
  ui.querySelectorAll('.sp-kies').forEach(b=>b.onclick=()=>kies(b,vs));na(900,()=>zaak?.k==k&&!smal()&&zeg('Eén is echt, één is van AI.',3600));
 }
 function duelSpoor(s){const n=document.createElement('div');n.className='sp-note';n.textContent=s.t;s.vk.el.parentNode.append(n);anim(n,[{transform:'translateY(20px) rotate(-4deg)',opacity:0},{transform:'none',opacity:1}],{duration:280});klank.pin();ui.querySelectorAll('.sp-kies').forEach(b=>b.removeAttribute('aria-disabled'))}
 function kies(b,vs){
  if(!zaak||zaak.dicht)return;if(!zaak.n){K().fx('toggle_001',{vol:.35,toon:.8});zeg('Kijk eerst met de loep!',2600);return}
  const goed=b.dataset.e=='1';zaak.dicht=true;L.e.style.display='none';ui.querySelectorAll('.sp-note').forEach(n=>n.style.display='none');if(!goed)zaak.fout=2;ui.querySelectorAll('.sp-kies').forEach(x=>x.style.visibility='hidden');
  const e=vs.find(v=>v.f==zaak.d.e.f),n=vs.find(v=>v.f==zaak.d.n.f);if(!goed){K().mis();st?.shake()}
  inkt(e.el,'echt',()=>inkt(n.el,'ai',()=>uitslag(goed)));
 }
 /* ---------- het prikbord aan het eind ---------- */
 function bord(){
  scherm='bord';plaats();const g=D.uit.reduce((a,b)=>a+b,0),n=D.z.length,ster=g>=4?3:g>=2?2:1,oud=S.d;if(D.r<DOS.length&&S.d==D.r)S.d++;bewaar(S);const hoger=S.d>oud;
  const P=smal()?[[18,10],[50,13],[82,9.5],[34,31],[67,30]]:[[13,13],[32,20],[51,12],[70,19],[88,12]];
  ui.innerHTML=`<div class="sp-bord" style="--w:${smal()?W.clientWidth*.285:Math.min(225,W.clientWidth*.195)}px">${D.z.map((k,i)=>{const z=Z[k],a=ST[z.a||'echt'],q=P[i]||P[0];return`<div class="sp-pol" style="left:${q[0]}%;top:${q[1]+(smal()?0:1)}%;--d:${[-4,3,-2,4,-3][i]}deg;--k:${a.k}"><div style="background-image:url('${src(z.duel?z.e.f:k)}')"></div><p>${z.duel?'Duel':a.t}${D.uit[i]?' ★':''}</p></div>`}).join('')}</div>`;
  const pol=[...ui.querySelectorAll('.sp-pol')];pol.forEach((p,i)=>{anim(p,[{transform:`translate(-50%,-120px) rotate(${20-i*9}deg) scale(1.4)`,opacity:0},{transform:'translate(-50%,0) rotate(var(--d))',opacity:1}],{duration:320,delay:i*260,easing:'ease-in',fill:'backwards'});na(stil?0:i*260+300,()=>{klank.pin();K().noot('marimba',[60,64,67,72,76][i],{vol:.6});if(i){const pt=q=>[q.offsetLeft,q.offsetTop-1],[a,c]=pt(pol[i-1]),[d,e]=pt(p),x=document.createElementNS('http://www.w3.org/2000/svg','path');x.setAttribute('d',`M${a} ${c}Q${(a+d)/2} ${Math.max(c,e)+34} ${d} ${e}`);lijn.append(x)}})});
  na(stil?200:n*260+650,()=>{toonHud();K().win();[0,1,2].slice(0,ster).forEach(i=>na(300+i*220,()=>K().ster(i)));st?.cheer(2.5);feel('juichen',4);if(st&&!stil){st.dance(2);const [x,y]=[W.clientWidth/2,W.clientHeight*.55];stippen(x,y,['#ffc23c','#3fc4a0','#4fb0ec','#ff6b4a','#b35bd9'],40)}
   const v=DOS[S.d];roundEnd(ov,{title:hoger?`Je bent nu ${RANG[S.d]}!`:'Dossier gesloten!',stars:ster,body:`${g} van de ${n} zaken in één keer goed.${v&&hoger?`<br>Hierna: ${v.t}`:hoger?'<br>Alle dossiers opgelost!':''}`,nextLabel:v?'Volgend dossier':'Extra dossier',next:()=>start()});plaats()});
 }
 /* ---------- archief ---------- */
 function archief(){
  klank.map();const l=document.createElement('div');l.className='sp-lijst';l.style.backgroundImage=`url('${src('kurk')}')`;const al=DOS.flatMap(d=>d.z);l.innerHTML=`<h3>Archief</h3><button class="sp-dicht" aria-label="Sluiten">${IC.x}</button><div class="sp-gr">${al.map(k=>{const z=Z[k],a=ST[z.a||'echt'],o=S.z[k];return`<button ${o?`data-k="${k}"`:'disabled'} style="--k:${o?a.k:'#8d826f'}"><div ${o?`style="background-image:url('${src(z.duel?z.e.f:k)}')"`:''}>${o?'':'?'}</div><b>${o?(z.duel?'Duel':a.t)+(o>1?' ★':''):'Nog dicht'}</b></button>`}).join('')}</div>`;W.append(l);
  l.querySelector('.sp-dicht').onclick=()=>{K().veeg();l.remove()};l.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{klank.blad();const z=Z[b.dataset.k],w=document.createElement('div');w.className='sp-weet';w.innerHTML=`<img src="${src(z.duel?z.e.f:b.dataset.k)}" alt=""><p>${z.u}</p><small>${(z.duel?z.e.b:z.b)?'Foto: '+(z.duel?z.e.b:z.b):'Beeld gemaakt met AI voor dit spel.'}</small><button class="sp-knop">Terug</button>`;W.append(w);const k=w.querySelector('button');k.focus();k.onclick=()=>{w.remove();K().veeg()}});
 }
 const ro=new ResizeObserver(()=>{if(dood)return;opmaak();plaats()});ro.observe(W);raf=requestAnimationFrame(lus);
 G.speur._t={Z,DOS,VOL,S:()=>S,D:()=>D,zaak:()=>zaak,L:()=>L,scherm:()=>scherm,zet:(d,z)=>{S.d=d;if(z)S.z=z;bewaar(S);start()},st:()=>st,hoed:()=>hat,HOED,toon:k=>{D=D||{...DOS[5],i:0,uit:[],r:9};A.wil=1;zaak=null;L=null;ui.innerHTML='';Z[k].duel?duel(k,Z[k]):bericht(k,Z[k])}};
 start();
 return()=>{dood=true;cancelAnimationFrame(raf);ro.disconnect();T.forEach(clearTimeout);clearTimeout(zegT);hat?.parent?.remove(hat);K().stop();st?.dispose();box?.classList.remove('wide','sp-box')};
};
/* maat van Moni en plek van het hoedje (in de maat van het model) */
const MONIH=1.76,HOED={p:[0,1.43,.0],s:.405,r:-.1};
