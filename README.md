<a id="readme-top"></a>

<br />
<div align="center">
  <img src="public/icons/icon-192.png" alt="Logo" width="80" height="80">

  <h3 align="center">Waarbenje</h3>

  <p align="center">
    Vind je vrienden terug, waar je ook bent: in het park, op het strand of op een festival.
    <br />
    <a href="https://friend-finder-app-53z9.vercel.app"><strong>Open de webversie »</strong></a>
  </p>
</div>

<details>
  <summary>Inhoud</summary>
  <ol>
    <li><a href="#over-het-project">Over het project</a></li>
    <li><a href="#inloggen">Inloggen</a></li>
    <li><a href="#native-feature-gps-en-locatie">Native feature: GPS en locatie</a></li>
    <li><a href="#native-feature-ontgrendelen-met-vingerafdruk-of-face-id">Native feature: ontgrendelen met vingerafdruk of Face ID</a></li>
    <li><a href="#instellingen">Instellingen</a></li>
    <li><a href="#de-app-starten">De app starten</a></li>
    <li><a href="#testen">Testen</a></li>
    <li><a href="#een-build-maken">Een build maken</a></li>
    <li><a href="#adf-en-agents">ADF en agents</a></li>
    <li><a href="#gebouwd-met">Gebouwd met</a></li>
    <li><a href="#het-idee">Het idee</a></li>
    <li><a href="#problemen">Problemen</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>

## Over het project

Op een festival, in een vol park of op een druk strand raak je je vrienden snel kwijt. **Waarbenje** toont je vrienden live op een plattegrond rond jou, met de afstand en de richting. Je maakt een groep, deelt de code en iedereen in de groep ziet elkaar. Een groep stopt automatisch na 1 dag, 3 dagen of 1 week: dat kies je als je ze maakt.

| Scherm | Wat het doet |
| --- | --- |
| **Aanmelden** | Aanmelden of een account maken. |
| **Start** | Je actieve groep, al je groepen en snelkoppelingen. |
| **Kaart** | Kies bovenaan tussen **Radar** (jij in het midden, je vrienden rondom) en **Kaart** (een echte straatkaart van OpenStreetMap), allebei live bijgewerkt. Bovenaan de lijst sta jij: tik erop om te zeggen waar je bent (bv. "Bij de gele vlag"). Knop om je locatie te pauzeren. |
| **Vriend zoeken** | Pijl naar je vriend die op de gsm meedraait met het kompas, de afstand en de GPS-nauwkeurigheid. |
| **Flash** | Je scherm knippert in een felle kleur, zodat je vriend je ziet. |
| **Groep** | Groepscode en leden bekijken, groep verlaten. |
| **Nieuwe groep** | Een groep maken, met een duur van 1 dag, 3 dagen of 1 week. |
| **Code invoeren** | Meedoen met een groep van je vrienden. |
| **Instellingen** | Profiel (naam), thema, taal, locatie delen, ontgrendelen met vingerafdruk of Face ID, privacy en afmelden. |
| **Vergrendeld** | Verschijnt als ontgrendelen met vingerafdruk of Face ID aan staat. |

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Inloggen

| | |
| --- | --- |
| E-mail | `niels@gmail.com` |
| Wachtwoord | `niels01` |

Dit account zit in de demo-groep **De Bende** (code `BENDE1`) met vier vrienden. Je kan ook zelf een account maken.

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Native feature: GPS en locatie

Waarbenje gebruikt **GPS en de locatiediensten** van je gsm via [`expo-location`](https://docs.expo.dev/versions/latest/sdk/location/). Je echte locatie wordt live gedeeld met de leden van je actieve groep, en je vrienden verschijnen live op je kaart.

- De app vraagt toegang tot je locatie zodra je de kaart opent.
- Je locatie wordt opgeslagen als je minstens 5 m verplaatst bent, of na 15 seconden. Sta je stil, dan gebeurt dat elke minuut.
- Onnauwkeurige GPS-uitschieters worden genegeerd en metingen worden gemiddeld als je stilstaat, zodat je niet verspringt als je gsm stilligt.
- Staan jullie dichter bij elkaar dan de GPS kan meten (meestal 10 tot 15 m, binnen meer), dan staat er "Vlakbij" en is er geen pijl bij "Vriend zoeken". Op de radar zie je je vriend wel bewegen, maar de richting is dan niet betrouwbaar. Test de richting dus buiten, met minstens 30 m tussen jullie.
- Met de knop **Live / Gepauzeerd** op de kaart, of de schakelaar in **Instellingen**, stop je het delen. Je gedeelde locatie wordt dan meteen gewist, in al je groepen.
- Weiger je de toegang, of staat de GPS uit, dan toont de kaart een knop naar de instellingen van je gsm. Zet je het daar aan, dan gaat de kaart vanzelf verder.

### Zo test je het

Je hebt twee accounts nodig, op twee toestellen of op één gsm en de webversie.

1. Start de app in Expo Go (zie [De app starten](#de-app-starten)) en meld je aan.
2. Tik op **Nieuwe groep**, geef de groep een naam en tik op **Groep maken**. Noteer de groepscode.
3. Open de kaart en tik op **Toestaan** als je gsm toegang tot je locatie vraagt. Bovenaan staat **Live**, en jij staat in het midden van de radar.
4. Op het tweede toestel: maak een account, tik op **Code invoeren**, vul de code in en open de kaart.
5. Je ziet elkaar nu op de radar, met de afstand. Tik bovenaan op **Kaart** om elkaar op een straatkaart te zien. Wandel een stukje: de afstand verandert binnen enkele seconden.
6. Tik op je vriend: de pijl wijst naar hem en je ziet de GPS-nauwkeurigheid (bv. "GPS ± 8 m"). Draai rond: de radar en de pijl draaien mee met het kompas, of je de gsm nu plat of rechtop houdt. Op de straatkaart blijft het noorden altijd bovenaan.
7. Tik op de rij **Jij** bovenaan de lijst, schrijf waar je bent (bv. "Bij de ingang") en tik op **Opslaan**. Op het andere toestel staat die tekst bij "Bericht van ..." als je vriend jou zoekt.
8. Tik op **Live** om te pauzeren: op het andere toestel staat bij jou nu "Deelt geen locatie".
9. Ga naar **Instellingen > Locatie**: daar zie je of de toegang tot je locatie is toegestaan.

In de demo-groep **De Bende** sta je op een vaste plek op het festivalterrein als je er niet in de buurt bent. Zo kan je de app ook alleen uitproberen.

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Native feature: ontgrendelen met vingerafdruk of Face ID

Waarbenje kan vergrendelen met de **biometrie** van je gsm via [`expo-local-authentication`](https://docs.expo.dev/versions/latest/sdk/local-authentication/). Wie je ontgrendelde gsm leent, ziet dan niet zomaar waar je vrienden zijn.

- Je zet het aan in **Instellingen > Beveiliging**. Aanzetten vraagt meteen je vingerafdruk of Face ID.
- Staat het aan, dan vraagt de app je biometrie als je ze opent, en als ze langer dan 30 seconden op de achtergrond stond.
- Lukt het niet, dan kan je opnieuw proberen of afmelden en met je wachtwoord aanmelden.
- Je sessie staat op de gsm versleuteld in de Keychain (iOS) of Keystore (Android) via [`expo-secure-store`](https://docs.expo.dev/versions/latest/sdk/securestore/), niet in AsyncStorage.

### Zo test je het

Je hebt een gsm nodig met een ingestelde vingerafdruk of Face ID. In Expo Go op een iPhone werkt Face ID niet (een beperking van Apple); test dan op Android, met Touch ID, of met een build (zie [Een build maken](#een-build-maken)).

1. Meld je aan en ga naar **Instellingen > Beveiliging**.
2. Zet **Ontgrendelen met vingerafdruk** (of Face ID) aan en bevestig met je vinger of gezicht. De schakelaar blijft aan.
3. Sluit de app volledig en open ze opnieuw: je ziet **Waarbenje is vergrendeld** en je gsm vraagt je vingerafdruk. Na het ontgrendelen zie je de startpagina.
4. Ga 10 seconden naar een andere app en kom terug: de app is nog open.
5. Ga 40 seconden naar een andere app en kom terug: de app is vergrendeld.
6. Annuleer de vingerafdruk: je ziet een melding, en de knoppen **Ontgrendelen** en **Afmelden en met wachtwoord aanmelden**.

Op een toestel zonder biometrie, en op het web, staat de schakelaar uit met uitleg.

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Instellingen

De app neemt de instellingen van je gsm over, en je kan ze zelf aanpassen in het scherm **Instellingen**.

| Instelling | Keuzes | Standaard |
| --- | --- | --- |
| **Thema** | Zoals mijn gsm, Licht, Donker | Zoals mijn gsm: volgt de donkere modus van je toestel |
| **Taal** | Zoals mijn gsm, Nederlands, English | Zoals mijn gsm: Nederlands als je gsm in het Nederlands staat, anders Engels |
| **Locatie delen** | Aan, Uit | Aan |
| **Ontgrendelen met vingerafdruk of Face ID** | Aan, Uit | Uit |
| **Profiel** | Je naam aanpassen | De naam waarmee je registreerde |

Testen: zet de donkere modus of de taal van je gsm om terwijl de app open staat, of kies een thema en taal in Instellingen. Alle schermen passen zich meteen aan.

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## De app starten

Je hebt [Node.js](https://nodejs.org) 20 of nieuwer nodig, en de app **Expo Go** (SDK 58) op je gsm.

1. Maak in de hoofdmap een bestand `.env` met de gegevens van het Supabase-project:

   ```sh
   EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```

2. Installeer en start:

   ```sh
   npm install
   npx expo start
   ```

3. Scan de QR-code met Expo Go (Android) of met de camera (iPhone). Zit je gsm niet op hetzelfde wifi-netwerk als je computer, start dan met `npm run tunnel`.

Een eigen database opzetten: voer [`supabase/schema.sql`](supabase/schema.sql) uit in de SQL Editor van Supabase.

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Testen

| Soort | Commando | Wat |
| --- | --- | --- |
| Types | `npm run typecheck` | TypeScript (strict) |
| Unit tests | `npm test` | [Vitest](https://vitest.dev): afstand en richting, tijd, vertalingen, vergrendeling, veilige opslag (`tests/`) |
| End-to-end | `npx cypress run` | Aanmelden, kaart, groepen, locatie wissen, thema, taal en instellingen op het web (`cypress/e2e/`) |
| Native | Expo Go | De checklists bij de native features hierboven |

Voor Cypress moet de web-app draaien op poort 8081 (`npx expo start --web --port 8081`). De tests die aanmelden, hebben een account nodig:

```sh
npx cypress run --env email=niels@gmail.com,password=niels01
```

Zonder `--env` slaan die tests het aanmelden over. Het volledige testplan en de resultaten staan in [`.adf/work-items/WBJ-02-native-app/test-results.md`](.adf/work-items/WBJ-02-native-app/test-results.md).

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Een build maken

Versie **2.0.0**. Wat er per versie veranderde, staat in [`CHANGELOG.md`](CHANGELOG.md) (semantische versies).

Een Android-app (APK) die je zonder Expo Go installeert, bouw je in de cloud met [EAS](https://docs.expo.dev/build/introduction/). Je hebt een gratis [Expo-account](https://expo.dev/signup) nodig.

**1. Aanmelden bij EAS en het project koppelen**

```sh
npm install -g eas-cli
eas login
eas init
```

`eas init` maakt het project aan op expo.dev en zet zijn id in `app.json`.

**2. De Supabase-gegevens meegeven**

`.env` gaat niet mee naar EAS (het staat in `.gitignore`). Zet de twee waarden uit je `.env` daarom één keer als [EAS-omgevingsvariabelen](https://docs.expo.dev/eas/environment-variables/) voor de omgeving `preview`. Gebruik alleen de publishable/anon key, nooit de secret key.

```sh
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "<jouw Supabase-URL>" --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<jouw anon key>" --visibility plaintext
```

**3. De APK bouwen**

```sh
npm run build:android
```

Dit voert `eas build -p android --profile preview` uit (zie [`eas.json`](eas.json)). De eerste keer vraagt EAS of het een keystore mag maken: antwoord **ja**. Een build duurt ongeveer 10 tot 20 minuten. Daarna krijg je een link en een QR-code: download daar het `.apk`-bestand, of open de link op je gsm en installeer de app (sta "onbekende bronnen" toe).

Voor iOS heb je een betaald Apple Developer-account nodig (`eas build -p ios`).

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## ADF en agents

Het project gebruikt **ADF Core** (Augmented Delivery Framework), zie [`adf-HowToUse.md`](adf-HowToUse.md).

| Map | Inhoud |
| --- | --- |
| [`.adf/project-context.md`](.adf/project-context.md) | De app: probleem, functies, techniek, afspraken, bouwen en testen |
| [`.adf/architecture/`](.adf/architecture/) | Architectuur, C4-diagram (draw.io) en beslissingen ADR001–ADR003 |
| [`.adf/work-items/WBJ-02-native-app/`](.adf/work-items/WBJ-02-native-app/) | Analyse, stories met acceptatiecriteria, tracker, development summary, code review, testresultaten en documentatie van deze versie |
| [`.github/agents/`](.github/agents/) | De ADF Core-agents: context, analysis, architecture, story-writer, development, code-reviewer, testing, documenter |

Voor Claude Code staan er drie agents in [`.claude/agents/`](.claude/agents/) die de ADF Core-stappen volgen:

| Agent | ADF-stappen | Wat |
| --- | --- | --- |
| [`features`](.claude/agents/features.md) | analysis, story-writer | Een nieuwe feature uitschrijven in `.adf/work-items/` met stories en acceptatiecriteria |
| [`develop`](.claude/agents/develop.md) | development | De stories bouwen volgens de afspraken en een development summary schrijven |
| [`test`](.claude/agents/test.md) | code-reviewer, testing | Code review, alle tests draaien en de resultaten noteren |

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Gebouwd met

* [Expo](https://expo.dev) SDK 58 en Expo Router (UCLL-boilerplate)
* [`expo-location`](https://docs.expo.dev/versions/latest/sdk/location/) voor GPS en [`expo-localization`](https://docs.expo.dev/versions/latest/sdk/localization/) voor de taal van je gsm
* [`expo-local-authentication`](https://docs.expo.dev/versions/latest/sdk/local-authentication/) voor vingerafdruk en Face ID, [`expo-secure-store`](https://docs.expo.dev/versions/latest/sdk/securestore/) voor je sessie
* [Supabase](https://supabase.com): database, login en live updates
* Zustand voor de login en de vergrendeling, React Context voor groepen en instellingen
* [Vitest](https://vitest.dev) voor de unit tests, [Cypress](https://www.cypress.io) voor de end-to-end tests
* [EAS Build](https://docs.expo.dev/build/introduction/) voor de Android-app

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Het idee

### Doelgroep

Jongeren van 16 tot 30 jaar die in groep op stap gaan: naar een festival, het strand, het park of een stadsfeest. Ze willen snel zien waar iedereen is, zonder hun locatie voor altijd te delen.

### Roadmap

**Fase 1: PWA**

- [x] Aanmelden, groepen maken en meedoen met een code
- [x] Radar met je vrienden, vriend zoeken met richting en afstand, flash-scherm
- [x] Groep stopt automatisch
- [x] Installeerbaar als PWA

**Fase 2: native app (deze versie)**

- [x] Je echte locatie live delen via GPS
- [x] Thema en taal overnemen van je gsm, of zelf kiezen
- [x] Profiel aanpassen
- [x] Kiezen hoelang een groep bestaat
- [x] Jezelf zien op de kaart en zeggen waar je bent
- [x] Ontgrendelen met vingerafdruk of Face ID
- [x] Je sessie versleuteld bewaard op je gsm

**Fase 3: volgende stappen**

- [ ] Pushmeldingen als een vriend vraagt om te flashen
- [ ] Foto-pin "Ik sta hier" met de camera
- [ ] Locatie delen op de achtergrond

### Concurrenten

| App | Verschil met Waarbenje |
| --- | --- |
| **Apple Zoek mijn** | Alleen voor iPhone, en je deelt permanent in plaats van tijdelijk per groep. |
| **Google Maps locatie delen** | Je deelt per persoon, zonder groepsoverzicht. |
| **WhatsApp live locatie** | Per chat, zonder afstand of richting. |
| **Life360** | Gemaakt om permanent te volgen, niet voor een dag uit. |

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Problemen

| Probleem | Oplossing |
| --- | --- |
| "Geen verbinding" bij aanmelden, terwijl je internet werkt | Het gratis Supabase-project pauzeert na een week zonder gebruik. Na het wakker worden duurt het een paar minuten voor het weer antwoordt. Probeer het na 2 à 3 minuten opnieuw. |
| Expo Go zegt dat de SDK niet past | Installeer de nieuwste Expo Go; de app gebruikt SDK 58. |
| De QR-code werkt niet | Start met `npm run tunnel` als je gsm op een ander netwerk zit. |
| Face ID doet niets in Expo Go | Normaal op een iPhone; test op Android of met een build. |

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>

## Contact

Sander Hostyn: [https://github.com/Sander03/Friend-finder-app](https://github.com/Sander03/Friend-finder-app)

<p align="right">(<a href="#readme-top">terug naar boven</a>)</p>
