# Tallinn – Natten då Toomas klev ner

Ett äventyrsspel på svenska som utspelar sig i Tallinns gamla stad. Fungerar helt utan internet, till exempel på båten.

Vindflöjeln Vana Toomas har blåst ner från Rådhusets spira, och Gubben från sjön Ülemiste är på väg till stan med sin farliga fråga. Hjälp Toomas att få tillbaka sina saker!

## Installera på en Android-telefon

1. Öppna den här länken på telefonen: **[Ladda ner Tallinn.apk](../../releases/download/senaste/Tallinn.apk)**
2. Öppna filen när den är nerladdad.
3. Telefonen frågar om du vill tillåta appar från webbläsaren. Säg ja, och tryck på Installera.

Appen har ingen internetbehörighet alls. Nya versioner kan installeras ovanpå den gamla utan att sparningen försvinner.

## Bygga själv

**Android Studio:** öppna mappen och tryck på ▶. Det färdigbyggda spelet ligger redan i `app/src/main/assets/index.html`.

**GitHub:** varje ändring på `main` bygger en ny APK, provkör den i flygplansläge och lägger den på länken ovan.

**Ändra i spelet:** koden ligger i `spel/src`. Kör `npm install` och sedan `npm run build` i mappen `spel`.

| Fil | Innehåll |
|---|---|
| `data.js` | Fakta, estniska ord, uppdrag i verkligheten |
| `city.js` | Gator, hus och landmärken |
| `hub.js` | Att gå runt i stan, samtal med Kratt och Toomas |
| `l_tower.js` | Klättringen i Oleviste |
| `l_tunnel.js` | De mörka gångarna |
| `l_apotek.js` | Rådhusapoteket |
| `l_sub.js` | Ubåten Lembit |
| `l_contest.js` | Armborsttävlingen |
| `l_final.js` | Vågen, frågorna och slutet |

## Fakta och sägner

Årtal och mått är kontrollerade mot bland annat visitestonia.com, Tallinns stadsmuseum och Estlands sjöfartsmuseum. Sägnerna är riktiga sägner från Tallinn. Att Toomas klättrar ner och att ubåten smiter ut på kvällen är påhittat.

3D-motorn är [three.js](https://threejs.org) (MIT). Typsnitten är Grenze Gotisch och Alegreya Sans (SIL Open Font License).
