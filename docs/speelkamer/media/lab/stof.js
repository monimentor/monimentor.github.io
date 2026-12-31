/* Moni's Ontdeklab: de inhoud. Dingen, bestemmingen en combinaties. Geen 3D, zodat een simulatie dit los kan narekenen.
   DING: naam, kleur van de ketel, wens van Moni, weetje (bronnen in BRONNEN.md) */
export const DING={
 // grondstoffen
 zon:['Zon','#ffc23c'],water:['Water','#3fb2f5'],zaadje:['Zaadje','#b98a4e'],kou:['Kou','#a9e4ff'],wind:['Wind','#cfe0f5'],steen:['Steen','#a7a0b4'],hout:['Hout','#c98a4b'],vuur:['Vuur','#ff7a3c'],zand:['Zand','#f0cb7e'],camera:['Camera','#7d86a8'],bericht:['Berichtje','#4fb0ec'],munt:['Geld','#ffc23c'],klok:['Tijd','#ff8fb1'],robot:['Robot','#8fc7dc'],
 // Regenboogeiland
 wolk:['Wolk','#e9f3ff','Ik wil iets zachts in de lucht!','De zon maakt damp van water. Hoog in de lucht worden dat druppeltjes: een wolk.'],
 regen:['Regen','#6fa8ea','Ik wil in plassen stampen!','Worden de druppels in een wolk te zwaar? Dan vallen ze naar beneden.'],
 regenboog:['Regenboog','#ff8fd0','Ik wil een regenboog!','In zonlicht zitten alle kleuren. Regendruppels halen ze uit elkaar.'],
 bloem:['Zonnebloem','#ffc928','Ik wil een grote gele bloem!','Jonge zonnebloemen draaien overdag met de zon mee.'],
 boom:['Boom','#63c25a','Ik wil in iets klimmen!','In ons land krijgt een boom er elk jaar een ring bij in zijn stam.'],
 vogel:['Vogel','#4fb0ec','Ik wil een liedje horen!','Vogels eten zaadjes en poepen ze ergens anders uit. Zo reizen planten mee.'],
 vijver:['Vijver','#38b6d9','Ik wil pootjebaden!','Kikkers en libellen beginnen hun leven onder water.'],
 kikker:['Kikker','#7ed348','Ik hoor kwaak! Wie is dat?','Een kikker drinkt niet met zijn mond, maar door zijn huid.'],
 bij:['Bij','#ffcf33','Ik wil iets dat zoemt!','Bijen dansen voor elkaar. Zo vertellen ze waar de bloemen staan.'],
 honing:['Honing','#ffab2e','Ik heb trek in iets zoets!','Bijen maken honing van nectar, het zoete sap uit bloemen.'],
 appel:['Appelboom','#ff5e57','Ik wil iets knapperigs!','Bijen helpen appels groeien. Ze brengen stuifmeel van bloem naar bloem.'],
 // Poollichteiland
 ijs:['IJs','#9fe3ff','Ik wil glijden!','IJs is lichter dan water. Daarom blijft het drijven.'],
 sneeuw:['Sneeuw','#eaf6ff','Ik wil witte vlokjes!','Een sneeuwkristal heeft bijna altijd zes kanten.'],
 sneeuwpop:['Sneeuwpop','#ffffff','Ik wil een koude vriend!','Plaksneeuw is een beetje nat. Daarom blijven de ballen goed heel.'],
 iglo:['Iglo','#d4efff','Ik wil een huis van sneeuw!','In sneeuw zit veel lucht. Die houdt de warmte binnen.'],
 golf:['Golf','#2f9fe0','Ik wil surfen!','De meeste golven op zee worden gemaakt door de wind.'],
 vuur2:['Kampvuur','#ff8a3c','Brrr! Ik wil iets warms!','Lang geleden maakten mensen al vuur met vonken uit steen.'],
 bron:['Warme bron','#6fe0e0','Ik wil in bad!','Diep in de aarde is het heet. Daar wordt water warm en komt het weer omhoog.'],
 ijsbeer:['IJsbeer','#fff6e6','Ik wil een grote knuffel!','Onder zijn witte vacht heeft een ijsbeer een zwarte huid.'],
 maan:['Maan','#ffe9a8','Ik wil een lampje in de nacht!','De maan geeft zelf geen licht. De zon schijnt erop.'],
 noorderlicht:['Noorderlicht','#5dffb0','Ik wil dansend licht!','De zon blaast deeltjes de ruimte in. Botsen die op onze lucht? Dan gaat die gloeien.'],
 // Uitvindersdorp
 huis:['Huis','#ff9a6b','Ik wil ergens wonen!','Een baksteen is klei die hard is geworden in een hete oven.'],
 molen:['Molen','#ffd9a0','Ik wil iets dat draait!','Molens malen graan, zagen hout en pompen water weg.'],
 ballon:['Luchtballon','#ff6b8f','Ik wil vliegen!','Warme lucht is lichter dan koude lucht. Daarom gaat een luchtballon omhoog.'],
 glas:['Knikkers','#8ff0e0','Ik wil iets dat rolt en glimt!','De meeste knikkers zijn van glas. En glas maak je van heel heet zand.'],
 ijzer:['IJzer','#aab4cc','Ik wil iets heel sterks!','IJzer zit in steen. In een gloeiend hete oven haal je het eruit.'],
 stroom:['Stroom','#ffe23c','Ik wil vonken zien!','Een windmolen draait een dynamo rond. Zo maakt wind stroom.'],
 lamp:['Lamp','#ffe88a','Ik wil licht maken!','Een ledlamp gebruikt veel minder stroom dan een oude gloeilamp.'],
 trein:['Trein','#e8563f','Tjoeketjoek! Wat rijdt daar?','De eerste treinen reden op stoom. Nu rijden de meeste treinen hier op stroom.'],
 raket:['Raket','#ff5a5a','Ik wil naar de maan!','Een raket blaast heet gas naar beneden. Daardoor schiet hij omhoog.'],
 computer:['Computer','#7fb4ff','Ik wil iets dat kan rekenen!','Computerchips zijn van silicium. Dat halen we uit zand!'],
 robot2:['Robot','#8fd6e8','Ik wil een blikken vriend!','Mensen bouwen robots en bedenken wat ze moeten doen.'],
 // Schermstad
 foto:['Foto','#ffd9a8','Ik wil lachen naar de camera!','Staat er iemand op je foto? Vraag eerst of je hem mag delen.'],
 film:['Filmpje','#b58bff','Ik wil een foto die beweegt!','Een filmpje is een stapel foto’s, vaak 24 of meer per seconde.'],
 groep:['Groepsapp','#5fd8a8','Ik wil met iedereen kletsen!','In een groepsapp leest iedereen mee. Zou je het ook in de klas zeggen?'],
 melding:['Melding','#ff5470','Pling! Wat hoor ik daar?','Een melding vraagt jouw aandacht. Je mag hem gewoon laten liggen.'],
 stil:['Stille stand','#8f9cff','Ssst! Ik wil even rust.','Met de stille stand kies jij zelf wanneer je kijkt.'],
 reclame:['Reclame','#ff9a4d','Wie wil mij iets verkopen?','Krijgt iemand geld om iets te laten zien? Dan is het reclame.'],
 chatbot:['Chatbot','#ff9fd0','Ik wil praten met een computer!','Een chatbot leerde van heel veel teksten. Hij klinkt slim, maar maakt ook fouten.'],
 kat:['AI-plaatje','#ff9b45','Ik wil iets geks laten tekenen!','Deze kat is bedacht door AI. Tel zijn poten maar eens!'],
 nep:['Nepnieuws','#d9c9b0','Hè? Klopt dat wel?','Nepnieuws lijkt echt, maar het klopt niet. Kijk dus eerst, deel dan pas.'],
 loep:['Speurneus','#ffd36b','Ik wil weten of het echt is!','Een speurneus vraagt: wie heeft dit gemaakt? En zeggen anderen het ook?'],
 rad:['Eindeloos scrollen','#a08bff','Ik wil nog een filmpje. En nog een!','Er komt altijd nóg een filmpje. De app stopt niet vanzelf.'],
 stop:['Slim gestopt','#4fd6a0','Pfoe. Hoe stopt dit ding?','Het rad draait door, maar jij koopt je tijd terug. Jij kiest zelf wanneer het klaar is.']
};
DING.stop[3]='Het rad draaide maar door. Jij koos zelf het moment om te stoppen!';
/* bestemmingen: begin = grondstoffen, cadeau = komt erbij na n ontdekkingen, dingen = wat je kunt ontdekken (volgorde = wensen) */
export const REIS=[
 {id:'regenboog',naam:'Regenboogeiland',begin:['zon','water','zaadje'],dingen:['wolk','bloem','boom','vogel','vijver','regen','bij','kikker','honing','appel','regenboog'],slot:'regenboog',thuis:'Zet een glas water in de zon en leg er wit papier naast. Zie jij de kleuren?'},
 {id:'poollicht',naam:'Poollichteiland',begin:['kou','water','steen','wind'],cadeau:[3,'zon'],dingen:['ijs','sneeuw','vuur2','golf','sneeuwpop','iglo','bron','ijsbeer','maan','noorderlicht'],slot:'noorderlicht',thuis:'Leg een ijsblokje in een glas water. Hoeveel steekt erbovenuit?'},
 {id:'uitvinders',naam:'Uitvindersdorp',begin:['hout','wind','vuur','steen'],cadeau:[3,'zand'],dingen:['huis','molen','ballon','ijzer','stroom','glas','lamp','trein','computer','raket','robot2'],slot:'raket',thuis:'Vouw een vliegtuig van papier. Welke vorm komt het verst?'},
 {id:'schermstad',naam:'Schermstad',begin:['camera','bericht','klok','robot'],cadeau:[3,'munt'],dingen:['foto','melding','groep','film','chatbot','kat','stil','reclame','nep','rad','loep','stop'],slot:'stop',thuis:'Welke app stuurt bij jullie thuis de meeste meldingen? Mag die op stil?'}
];
/* per bestemming: resultaat = alle paren die ernaartoe leiden */
const REC=[
 {wolk:'zon+water zon+vijver',regen:'wolk+water wolk+wolk wolk+regen wolk+vijver',regenboog:'zon+regen',bloem:'zon+zaadje bloem+water bloem+regen bloem+zaadje',boom:'water+zaadje regen+zaadje wolk+zaadje boom+boom',vogel:'zaadje+zaadje boom+zaadje vogel+zaadje boom+vogel vogel+vogel',vijver:'water+water regen+water regen+regen',bij:'bloem+bloem bloem+zon bloem+boom bloem+vogel',honing:'bij+bloem bij+bij bij+zon',appel:'boom+zon boom+bij boom+water appel+bij',kikker:'vijver+zaadje vijver+boom vijver+bloem vijver+regen vijver+vijver vijver+water bij+vijver kikker+vijver'},
 {ijs:'kou+water kou+ijs golf+kou',sneeuw:'kou+kou kou+wind sneeuw+wind ijs+wind',golf:'water+wind water+water steen+water golf+wind golf+water maan+water golf+maan',vuur2:'steen+steen vuur2+vuur2 vuur2+wind',sneeuwpop:'sneeuw+sneeuw sneeuw+steen kou+sneeuw',iglo:'ijs+ijs ijs+sneeuw ijs+steen',bron:'vuur2+water ijs+vuur2 sneeuw+vuur2 golf+vuur2 zon+ijs zon+sneeuw steen+vuur2',ijsbeer:'ijs+water golf+ijs golf+sneeuw',maan:'steen+zon maan+steen',noorderlicht:'zon+wind kou+zon maan+wind kou+maan',wolk:'zon+water'},
 {huis:'hout+hout hout+steen steen+steen steen+zand',molen:'hout+wind wind+wind',ballon:'vuur+wind ballon+wind',ijzer:'steen+vuur ijzer+steen',stroom:'molen+wind molen+molen ijzer+molen stroom+wind',glas:'vuur+zand glas+zand',lamp:'glas+stroom stroom+vuur glas+vuur stroom+stroom huis+stroom',trein:'hout+ijzer ijzer+ijzer trein+ijzer',raket:'ijzer+vuur ballon+ijzer ballon+vuur',computer:'stroom+zand glas+ijzer glas+lamp',robot2:'ijzer+stroom computer+ijzer computer+stroom computer+computer computer+huis',vuur2:'hout+vuur'},
 {foto:'camera+camera bericht+camera',film:'camera+klok foto+foto camera+foto foto+klok',groep:'bericht+bericht bericht+foto groep+bericht',melding:'bericht+klok klok+robot',chatbot:'bericht+robot robot+robot chatbot+bericht',kat:'camera+robot foto+robot chatbot+foto camera+chatbot',reclame:'camera+munt bericht+munt foto+munt film+munt munt+munt',stil:'klok+melding melding+melding groep+klok klok+klok',nep:'bericht+kat groep+kat foto+kat kat+melding groep+groep',rad:'film+film film+melding film+robot',loep:'klok+nep camera+nep nep+nep kat+klok camera+kat nep+robot',stop:'klok+rad film+klok rad+rad'}
];
export const sl=(a,b)=>[a,b].sort().join('+');
export const COMBI=REC.map(r=>{const m=new Map();for(const k in r)for(const p of r[k].split(' ')){const s=sl(...p.split('+'));if(m.has(s))throw new Error('dubbel '+s);m.set(s,k)}return m});
/* welke paren geven nu iets nieuws, en welke grondstoffen liggen er dus nog in de la */
export function kans(i,v){const R=REIS[i],heb=[...R.begin,...(R.cadeau&&v.length>=R.cadeau[0]?[R.cadeau[1]]:[]),...v],P=[];
 for(const [p,r] of COMBI[i])if(R.dingen.includes(r)&&!v.includes(r)){const [a,b]=p.split('+');if(heb.includes(a)&&heb.includes(b))P.push([a,b,r])}
 // een ding blijft liggen zolang het ooit nog iets nieuws kan geven
 const nog=heb.filter(k=>[...COMBI[i]].some(([p,r])=>R.dingen.includes(r)&&!v.includes(r)&&p.split('+').includes(k)&&p.split('+').every(x=>heb.includes(x)||R.dingen.includes(x))));
 return{paren:P,la:nog}}
