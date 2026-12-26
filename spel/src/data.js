// Fakta, ord och uppdrag. x,z = var skylten står i spelstaden.
export const SIGHTS = [
  { id: 'paks', et: 'Paks Margareeta', sv: 'Tjocka Margareta', x: 92, z: -243, txt: 'Ett runt kanontorn från 1500-talet som vaktade vägen från hamnen. Det är 25 meter brett och murarna är upp till fem och en halv meter tjocka. Nu är det sjöfartsmuseum.' },
  { id: 'oded', et: 'Kolm õde', sv: 'Tre systrarna', x: 80.5, z: -207.5, txt: 'Tre medeltida köpmanshus som står tätt ihop som syskon på ett skolfoto. Varorna förvarades högst upp och hissades in genom luckan under taket. Titta efter bjälken där repet hängde!' },
  { id: 'oleviste', et: 'Oleviste kirik', sv: 'Sankt Olofs kyrka', x: 68.5, z: -181.5, txt: 'Tornet är nästan 124 meter högt och har träffats av blixten många gånger. Tre gånger blev det storbrand: 1625, 1820 och 1931. På sovjettiden hade KGB radioutrustning i spiran.' },
  { id: 'svarthuvud', et: 'Mustpeade maja', sv: 'Svarthuvudenas hus', x: 27.5, z: -84, txt: 'Här höll de ogifta köpmännen till. De sägs ha rest en av världens första offentliga julgranar i Tallinn år 1441. Men säg inte det i Riga, för där tycker de att de var först.' },
  { id: 'puha', et: 'Pühavaimu kirik', sv: 'Helgeandskyrkan', x: 17.5, z: -49, txt: 'Klockan på väggen är från slutet av 1600-talet och är stadens äldsta offentliga klocka. Den gick redan när Tallinn tillhörde Sverige.' },
  { id: 'raekoda', et: 'Raekoda', sv: 'Rådhuset', x: 8, z: 15.5, txt: 'Färdigt 1404. Tornet är 64 meter högt, och på toppen har Vana Toomas stått sedan 1530. Den Toomas som står där nu är nummer tre. Den allra första har gått i pension inne i Rådhuset.' },
  { id: 'apotek', et: 'Raeapteek', sv: 'Rådhusapoteket', x: 16.5, z: -18.5, txt: 'Ett av Europas äldsta apotek. Det nämns första gången 1422, och då hade det redan sin tredje ägare! Förr såldes brända bin, fladdermuspulver och mumiepulver. Idag säljs vanlig medicin.' },
  { id: 'kass', et: 'Rataskaev', sv: 'Katternas brunn', x: -41, z: 13, txt: 'Enligt sägnen bodde en vattenande i brunnen, och för att hålla den nöjd kastade folk ner djur. Det gjorde inte vattnet godare. På 1800-talet slutade man använda brunnen.' },
  { id: 'fonster', et: 'Rataskaevu 16', sv: 'Djävulens bröllop', x: -46.2, z: -8, txt: 'Högst upp på hus nummer 16 finns ett fönster som inte är ett fönster. Det är igenmurat, och gardinerna är målade. Sägnen säger att djävulen själv hyrde rummet en natt och höll bröllop där.' },
  { id: 'gustav', et: 'Gustav Adolfi gümnaasium', sv: 'Gustav Adolfs skola', x: -35, z: -101.5, txt: 'Skolan grundades 1631 av den svenske kungen Gustav II Adolf. Tallinn tillhörde Sverige i ungefär 150 år och kallades då Reval. Skolan är fortfarande i gång. Nästan 400 år med läxor!' },
  { id: 'tornide', et: 'Tornide väljak', sv: 'Tornens torg', x: -68, z: -98, txt: 'Av alla torn i stadsmuren står 26 kvar, och nästan två kilometer av muren. Under medeltiden var Tallinn en av de bäst försvarade städerna i norra Europa.' },
  { id: 'katariina', et: 'Katariina käik', sv: 'Katarinagången', x: 70, z: -31, txt: 'En smal gränd med stenvalv bakom det gamla dominikanklostret. Längs väggen står urgamla gravstenar. I verkstäderna jobbar konsthantverkare med bland annat glas, keramik och läder.' },
  { id: 'viru', et: 'Viru värav', sv: 'Viruporten', x: 105, z: 43, txt: 'De två tornen var bara förporten till en mycket större port. Hit kom bönder och köpmän för att få komma in i staden, och på natten var det stängt.' },
  { id: 'niguliste', et: 'Niguliste kirik', sv: 'Sankt Nikolai kyrka', x: -40, z: 56, txt: 'Inne i kyrkan, som nu är museum, finns den berömda målningen Dödsdansen. Där dansar skelett med kungar och påvar. Budskapet är att döden inte bryr sig om vem som är kändis.' },
  { id: 'taani', et: 'Taani kuninga aed', sv: 'Danske kungens trädgård', x: -104, z: 67.5, txt: 'År 1219 höll danskarna på att förlora ett slag här. Då föll en röd flagga med vitt kors från himlen, enligt sägnen, och så fick Danmark sin flagga. Namnet Tallinn tros komma från Taani linn: danska staden.' },
  { id: 'kiek', et: 'Kiek in de Kök', sv: 'Titta in i köket', x: -83, z: 103, txt: 'Ett kanontorn från 1475. Namnet är lågtyska och betyder ”titta in i köket”, för soldaterna såg rakt ner i folks grytor. Nio kanonkulor från Ivan den förskräckliges krig sitter kvar i muren.' },
  { id: 'nevski', et: 'Aleksander Nevski katedraal', sv: 'Nevskijkatedralen', x: -131, z: 45.5, txt: 'Den ryskortodoxa katedralen med lökkupoler blev klar år 1900, när Estland tillhörde Ryssland. Den har elva klockor, och den största väger 15 ton. Det är ungefär som tre elefanter.' },
  { id: 'hermann', et: 'Pikk Hermann', sv: 'Långe Hermann', x: -164, z: 68, txt: 'Tornet är 45,6 meter högt. Varje dag vid soluppgången hissas Estlands blå-svart-vita flagga här medan nationalsången spelas. Bredvid sitter Estlands riksdag, Riigikogu.' },
  { id: 'toom', et: 'Toomkirik', sv: 'Domkyrkan', x: -139, z: 6, txt: 'Väggarna är fulla av stora snidade vapensköldar. Här ligger den svenske fältherren Pontus De la Gardie begravd, tillsammans med sin fru Sofia, som var dotter till kung Johan III.' },
  { id: 'kohtu', et: 'Kohtuotsa vaateplatvorm', sv: 'Utsikten Kohtuotsa', x: -97.5, z: -35, txt: 'Härifrån ser du hela den nedre staden: röda tak, spiror och havet. Förr bodde adeln här uppe på Toompea och hantverkarna där nere. De tyckte inte särskilt bra om varandra.' },
  { id: 'jalg', et: 'Pikk jalg ja Lühike jalg', sv: 'Långa benet och Korta benet', x: -62.5, z: -52, txt: 'Två gator leder upp till Toompea: Långa benet och Korta benet. Därför brukar man skämta om att Tallinn är en stad som haltar.' },
];
// [estniska, svenska, ungefärligt uttal]
export const WORDS = [
  ['tere', 'hej', 'terre'], ['aitäh', 'tack', 'ajtäh'], ['palun', 'varsågod / snälla', 'pallon'], ['jah', 'ja', 'jaah'], ['ei', 'nej', 'ej'], ['head aega', 'hej då', 'hääd ajga'],
  ['linn', 'stad', 'lin'], ['torn', 'torn', 'torn'], ['meri', 'hav', 'merri'], ['lumi', 'snö', 'lommi'], ['jäääär', 'iskant', 'jää-äär'], ['kass', 'katt', 'kass'],
  ['tuulelipp', 'vindflöjel (ordagrant: vindflagga)', 'toole-lipp'], ['mõõk', 'svärd', 'möök, fast med ett brett leende'], ['süda', 'hjärta', 'sydda'], ['allveelaev', 'ubåt (ordagrant: under-vatten-skepp)', 'alveläjv'], ['kompass', 'kompass', 'kompass'], ['kübar', 'hatt', 'kybbar'], ['apteek', 'apotek', 'aptek'],
  ['pimedus', 'mörker', 'pimmedos'], ['hüljes', 'säl', 'hyljes'], ['papagoi', 'papegoja', 'pappagåj'], ['kohuke', 'chokladdoppad kvargbit', 'kåhho-ke'], ['sõber', 'vän', 'söbber'], ['valmis', 'färdig', 'valmis'], ['üks, kaks, kolm', 'ett, två, tre', 'yks, kaks, kålm'],
];
export const REAL = [
  'Hitta Vana Toomas högst upp på Rådhuset. Har han svärdet kvar?',
  'Säg ”tere!” till någon i en affär, och ”aitäh!” när du går.',
  'Hitta drakhuvudena av plåt på Rådhuset som sprutar vatten när det regnar.',
  'Leta upp det falska fönstret på Rataskaevu 16.',
  'Hitta katternas brunn. Räkna alla katter du ser på vägen, även de på skyltar och souvenirer.',
  'Ät en kohuke. De finns i kyldisken i nästan alla mataffärer.',
  'Gå in på Rådhusapoteket och hitta de konstigaste medicinerna från förr.',
  'Smaka på marsipan i staden som säger att den uppfann den. (Det säger tyska Lübeck också.)',
  'Leta efter kanonkulorna i muren på Kiek in de Kök. Hur många hittar du?',
  'Gå ner i de riktiga bastiongångarna. Ta tröja på dig, där nere är det bara 10–12 grader.',
  'Räkna de runda tornen med röda spetsiga tak från utsikten på Kohtuotsa.',
  'Hitta gatorna Långa benet (Pikk jalg) och Korta benet (Lühike jalg).',
  'Gå genom Katariina käik utan att säga ett ord, som en munk.',
  'Kliv ombord på den riktiga ubåten Lembit i Lennusadam och hitta var besättningen sov.',
  'Hitta de tre munkarna utan ansikten i Danske kungens trädgård.',
  'Ta en bild där du står likadant som Vana Toomas.',
];
export const CATS = [ // x, z, färg, namn
  [30, 14, 0xe8923c, 'Marsipan'], [64.5, -56, 0x3a3a44, 'Sot'], [46, -214, 0xf1ece2, 'Lumi'], [-106, -35, 0x8a8f9c, 'Dimman'], [-74, 96, 0xc77a34, 'Kanonkulan'], [-131, -48, 0x2a2730, 'Hermann'], [-22, 60, 0xd9b48a, 'Kringel'], [114, 52, 0xf3d9a4, 'Biljetten'],
];
export const KOHUKE = [[-20, -10], [23, 2], [6, -56], [-14, -58], [33, -101], [55, -143], [73, -190], [84, -220], [44, -211], [8, -146], [-16, -114], [-39, -82], [-42, -34], [-55, 24], [-80, 50], [-79, 80], [-112, 84], [-133, 60], [-150, 26], [-160, -8], [-140, -62], [-118, -28], [-96, -10], [-64, -56], [-22, 62], [-38, 112], [60, -4], [68, -72], [94, -8], [88, 30]];
export const LINES = [ // vad stadsborna säger
  'Tere! Det betyder hej. Säg det till alla, så blir de glada.', 'Köp en kohuke, kohuke är livet!', 'Har du sett? Toomas är borta från spiran! Vem ska nu hålla koll på vinden?', 'Jag bor på Korta benet. Min syster bor på Långa benet. Vi är en haltande familj.', 'I Estland finns en ö för nästan varje dag i sex år. Över 2 000 stycken!', 'Min farmor säger att gubben i Ülemiste alltid frågar samma sak. Svara ALDRIG ja.', 'Vet du att ordet jäääär har fyra ä på rad? Det betyder iskant.', 'Vi sjöng oss fria! 1988 stod hundratusentals ester och sjöng tillsammans. Det kallas den sjungande revolutionen.', 'Marsipan är medicin. Det säger i alla fall jag.', 'Leveransroboten körde över min tå. Den bad om ursäkt. Artig typ.', 'Akta dig för tornet Oleviste när det åskar.', 'Brr! Det är så kallt att till och med statyerna klagar.',
];
