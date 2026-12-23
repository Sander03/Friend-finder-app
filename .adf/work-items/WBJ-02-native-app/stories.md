# Stories: WBJ-02 Native app

Bronnen: [analysis.md](analysis.md), [architecture.md](../../architecture/architecture.md), ADR001–ADR003.
Delivery context: **Release 2.0.0** (native app). Layer tags: Front-End, Business (state), Persistency (Supabase), Security, Integration (native modules).

---

## Epic E1: Account en toegang

**Doel:** veilig aanmelden en aangemeld blijven op de gsm. **Scope:** registreren, aanmelden, sessie, ontgrendelen. **Bron:** FC-1, FC-2 (R-02, R-06, R-10).

### Story_001 Aanmelden en registreren

- **Epic:** E1 · **Lagen:** Front-End, Persistency · **Afhankelijk van:** geen
- **Als** nieuwe of bestaande gebruiker **wil ik** een account maken of aanmelden **zodat** ik mijn groepen zie.
- **Opleveren:** loginscherm met wisselen tussen aanmelden en registreren; een nieuw account komt in de demo-groep.
- **Regels:** wachtwoord min. 6 tekens; alle velden verplicht.
- **AC:**
  1. Gegeven een geldig account, als ik aanmeld, dan zie ik de startpagina met mijn naam.
  2. Gegeven een fout wachtwoord, als ik aanmeld, dan zie ik "E-mailadres of wachtwoord klopt niet."
  3. Gegeven een lege veld, als ik aanmeld, dan zie ik "Vul alle velden in."
  4. Gegeven een nieuw account, dan staat de groep De Bende in "Jouw groepen".
- **Testscenario's:** aanmelden met het testaccount (happy flow); fout wachtwoord; lege velden; afmelden en opnieuw aanmelden.
- **Regressie:** ja · **Demo:** aanmelden met het testaccount uit de README · **Waarde:** toegang tot de app.

### Story_002 Sessie veilig bewaren op de gsm

- **Epic:** E1 · **Lagen:** Security, Integration · **Afhankelijk van:** Story_001
- **Als** gebruiker **wil ik** dat mijn sessie versleuteld op mijn gsm staat **zodat** niemand mijn tokens kan uitlezen.
- **Opleveren:** de Supabase-sessie op Android en iOS in SecureStore (Keychain/Keystore), in stukken onder de limiet; een oude sessie uit AsyncStorage wordt verhuisd.
- **AC:**
  1. Na aanmelden op de gsm staat de sessie in SecureStore en niet in AsyncStorage.
  2. Na het herstarten van de app ben je nog aangemeld.
  3. Na afmelden is de sessie volledig gewist.
  4. Een gebruiker die al aangemeld was in versie 1 blijft aangemeld na de update.
- **Testscenario's:** lange sessie (> 2048 tekens) bewaren en lezen; overschrijven met kortere waarde; wissen; verhuizen uit AsyncStorage; lege opslag.
- **Regressie:** ja · **Demo:** app afsluiten en heropenen, je blijft aangemeld · **Waarde:** les 7: tokens nooit in AsyncStorage.

### Story_003 Ontgrendelen met vingerafdruk of Face ID

- **Epic:** E1 · **Lagen:** Front-End, Security, Integration · **Afhankelijk van:** Story_002
- **Als** gebruiker **wil ik** de app vergrendelen met mijn vingerafdruk of Face ID **zodat** iemand met mijn gsm niet ziet waar mijn vrienden zijn.
- **Opleveren:** schakelaar in Instellingen → Beveiliging; vergrendelscherm met "Ontgrendelen" en "Afmelden en met wachtwoord aanmelden".
- **Regels:** alleen aan te zetten met hardware én een ingestelde vingerafdruk of Face ID; aanzetten vraagt bevestiging; opnieuw vergrendelen na 30 s op de achtergrond.
- **AC:**
  1. Gegeven een toestel zonder biometrie, dan staat de schakelaar uit en uitgeschakeld, met uitleg.
  2. Gegeven de schakelaar uit, als ik hem aanzet en de biometrie bevestig, dan blijft hij aan; annuleer ik, dan blijft hij uit.
  3. Gegeven de schakelaar aan, als ik de app opnieuw open, dan zie ik het vergrendelscherm en vraagt de gsm mijn vingerafdruk.
  4. Gegeven de app ontgrendeld, als ze minder dan 30 s op de achtergrond staat, dan blijft ze open; na 30 s of meer is ze vergrendeld.
  5. Als ontgrendelen mislukt, zie ik een melding en kan ik opnieuw proberen of afmelden.
  6. Als ik met mijn wachtwoord aanmeld, vraagt de app geen biometrie meer.
- **Testscenario's:** aanzetten en bevestigen; aanzetten en annuleren; herstarten; korte en lange tijd op de achtergrond; mislukken; afmelden vanaf het vergrendelscherm.
- **Regressie:** ja · **Demo:** schakelaar aanzetten, app sluiten, openen met vingerafdruk · **Waarde:** biometrisch aanmelden (R-06).

---

## Epic E2: Groepen

**Doel:** samen een groep vormen. **Bron:** FC-3.

### Story_004 Groep maken, meedoen en verlaten

- **Epic:** E2 · **Lagen:** Front-End, Persistency · **Afhankelijk van:** Story_001
- **Als** gebruiker **wil ik** een groep maken of meedoen met een code **zodat** mijn vrienden en ik elkaar zien.
- **AC:**
  1. Een nieuwe groep krijgt een code van 6 tekens en vervalt na de gekozen duur: 1 dag (standaard), 3 dagen of 1 week.
  2. Met een geldige code kom je in de groep; met een ongeldige code zie je een foutmelding.
  3. Een groep verlaten vraagt bevestiging en wist je locatie.
- **Testscenario's:** maken, meedoen, ongeldige code, verlaten.
- **Regressie:** ja · **Demo:** groep maken en de code delen · **Waarde:** kern van de app.

---

## Epic E3: Locatie (native feature)

**Doel:** elkaar terugvinden met GPS. **Bron:** FC-4, FC-5, FC-6 (R-04, R-07).

### Story_005 Live locatie delen via GPS

- **Epic:** E3 · **Lagen:** Front-End, Integration, Persistency · **Afhankelijk van:** Story_004
- **Als** groepslid **wil ik** mijn echte locatie delen en die van mijn vrienden live zien **zodat** we elkaar terugvinden.
- **Regels:** update max. elke 15 s of na 5 m; demo-groep: verder dan 3 km → vaste plek, niets gedeeld.
- **AC:**
  1. Bij het openen van de kaart vraagt de gsm toegang tot je locatie, met uitleg.
  2. Met toegang staat de stip in het midden op je echte positie en zien je vrienden je bewegen zonder te verversen.
  3. In de demo-groep, ver van het terrein, zie je de melding over de vaste plek.
- **Testscenario's:** toestemming geven; wandelen (update na 5 m); tweede toestel ziet de beweging; demo-groep thuis.
- **Regressie:** ja (manueel) · **Demo:** twee gsm's in dezelfde groep · **Waarde:** de native feature.

### Story_006 Pauzeren en geweigerde toestemming

- **Epic:** E3 · **Lagen:** Front-End, Integration · **Afhankelijk van:** Story_005
- **Als** gebruiker **wil ik** het delen pauzeren en zien wat er gebeurt als ik geen toegang geef **zodat** ik controle houd over mijn privacy.
- **AC:**
  1. De knop Live/Gepauzeerd en de schakelaar in Instellingen stoppen het delen; je gedeelde locatie verdwijnt meteen.
  2. Zonder toegang toont de kaart uitleg en een knop naar de instellingen van de gsm.
  3. Instellingen toont de status van de toestemming (toegestaan, geweigerd, nog niet gevraagd).
- **Regressie:** ja (manueel) · **Demo:** pauzeren en toegang intrekken · **Waarde:** privacy.

### Story_007 Jezelf zien en zeggen waar je bent

- **Epic:** E3 · **Lagen:** Front-End, Persistency · **Afhankelijk van:** Story_005
- **Als** groepslid **wil ik** mezelf in de lijst zien en een korte beschrijving geven **zodat** mijn vrienden weten waar ik precies sta.
- **AC:**
  1. Bovenaan de vriendenlijst staat de rij "Jij".
  2. Een beschrijving van max. 120 tekens wordt opgeslagen en is zichtbaar voor je groep.
  3. Deel je niet, dan kan je geen beschrijving toevoegen.
- **Regressie:** ja · **Demo:** "Bij de gele vlag" typen en bij een vriend bekijken · **Waarde:** preciezer afspreken.

### Story_008 Vriend zoeken

- **Epic:** E3 · **Lagen:** Front-End · **Afhankelijk van:** Story_005
- **Als** groepslid **wil ik** een pijl en afstand naar een vriend **zodat** ik naar hem toe kan lopen.
- **AC:** pijl in de juiste richting, afstand, dichtste herkenningspunt, nauwkeurigheid; flash-scherm in de kleur van je vriend.
- **Regressie:** ja (unit tests voor afstand en richting) · **Demo:** tik op een vriend · **Waarde:** de laatste meters.

### Story_013 Radar en pijl draaien mee met het kompas

- **Epic:** E3 · **Lagen:** Front-End, Integration · **Afhankelijk van:** Story_005, Story_008
- **Als** gebruiker **wil ik** dat de radar en de pijl meedraaien met mijn gsm **zodat** ik meteen zie welke kant ik op moet.
- **AC:**
  1. Op de gsm staat bovenaan de radar de richting waarin ik kijk; de N schuift mee en namen blijven rechtop.
  2. De pijl bij "Vriend zoeken" wijst naar mijn vriend, ook als ik draai.
  3. Zonder kompas, en op het web, blijft het noorden bovenaan.
  4. De beweging is vloeiend: ze trilt niet als ik stilsta en volgt vlot als ik draai.
  5. De richting klopt of ik de gsm nu plat, schuin of rechtop houd.
  6. Is mijn vriend dichterbij dan de GPS kan meten, dan staat er "Vlakbij" in plaats van een pijl.
- **Regressie:** ja (unit tests voor de draaiing) · **Demo:** gsm plat houden en ronddraaien · **Waarde:** de juiste kant op zonder na te denken over windrichtingen.

---

## Epic E4: Instellingen en profiel

**Doel:** de app aanpassen aan jezelf en je gsm. **Bron:** FC-7 (R-05, R-09).

### Story_009 Thema en taal zoals de gsm

- **Epic:** E4 · **Lagen:** Front-End · **Afhankelijk van:** geen
- **Als** gebruiker **wil ik** dat de app de donkere modus en taal van mijn gsm volgt, of zelf kiezen **zodat** ze aanvoelt als mijn andere apps.
- **AC:**
  1. Standaard volgt de app thema en taal van de gsm, ook als die verandert terwijl de app open is.
  2. Licht, Donker, Nederlands of English kiezen geldt meteen in alle schermen en blijft bewaard.
- **Regressie:** ja (Cypress `settings.cy.ts`) · **Demo:** donkere modus van de gsm omschakelen · **Waarde:** settings takeover (R-05).

### Story_010 Profielnaam aanpassen

- **Epic:** E4 · **Lagen:** Front-End, Persistency · **Afhankelijk van:** Story_001
- **Als** gebruiker **wil ik** mijn naam aanpassen **zodat** mijn vrienden me herkennen.
- **AC:** de nieuwe naam is zichtbaar in alle groepen; een lege naam geeft een foutmelding.
- **Regressie:** ja · **Demo:** naam wijzigen en de groep bekijken · **Waarde:** profiel (R-09).

---

## Epic E5: Kwaliteit en release

**Doel:** aantonen dat de app werkt en ze installeerbaar maken. **Bron:** FC-8 (R-08, R-11, R-12).

### Story_011 Unit tests voor de logica

- **Epic:** E5 · **Lagen:** Business · **Afhankelijk van:** geen
- **Als** ontwikkelaar **wil ik** unit tests voor afstand, richting, tijd, vertalingen, vergrendeling en veilige opslag **zodat** fouten opvallen voor een release.
- **AC:** `npm test` draait alle unit tests en slaagt.
- **Regressie:** ja · **Waarde:** les 8.

### Story_012 Android-build, versie en release notes

- **Epic:** E5 · **Lagen:** Integration · **Afhankelijk van:** alle stories hierboven
- **Als** docent of tester **wil ik** een APK die ik kan installeren **zodat** ik de app zonder Expo Go kan testen.
- **AC:**
  1. `eas build -p android --profile preview` levert een APK.
  2. De app heeft versie 2.0.0; `CHANGELOG.md` beschrijft de wijzigingen per versie.
- **Regressie:** nee · **Waarde:** les 11.
