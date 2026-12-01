# ADF: Waarbenje

App Definition File. Dit bestand beschrijft wat de app doet, hoe ze gebouwd is en hoe we ze testen. De drie agents in [`.claude/agents/`](.claude/agents/) werken op basis van dit bestand:

| Agent | Taak |
| --- | --- |
| [`features`](.claude/agents/features.md) | Een nieuwe feature uitschrijven in dit bestand, met acceptatiecriteria. |
| [`develop`](.claude/agents/develop.md) | Een feature uit dit bestand bouwen volgens de afspraken hieronder. |
| [`test`](.claude/agents/test.md) | Een feature testen tegen de acceptatiecriteria en rapporteren. |

## 1. Idee

Op een festival, in een park of op het strand raak je je vrienden snel kwijt. Met Waarbenje maak je een groep, deel je een code en zie je elkaar live op een plattegrond, met afstand en richting. Een groep stopt automatisch na 24 uur.

**Doelgroep:** jongeren van 16 tot 30 jaar die in groep op stap gaan.

## 2. Features

Elke feature heeft een id, een status en acceptatiecriteria (AC). De test-agent controleert de AC.

### F1 Aanmelden en registreren — klaar

- AC1: Je kan een account maken met naam, e-mail en wachtwoord.
- AC2: Je kan aanmelden en afmelden. De sessie blijft bewaard na het herstarten van de app.
- AC3: Lege velden of een fout wachtwoord geven een duidelijke foutmelding.
- AC4: Een nieuw account komt automatisch in de demo-groep De Bende (`BENDE1`).

### F2 Groepen — klaar

- AC1: Je kan een groep maken met een naam en optioneel een plek.
- AC2: Je kan meedoen met een code van 6 tekens.
- AC3: De startpagina toont al je groepen; je kan wisselen tussen groepen.
- AC4: Een nieuwe groep vervalt na 24 uur. Daarna is niemands locatie nog zichtbaar.
- AC5: Je kan een groep verlaten (met bevestiging).

### F3 Live locatie delen via GPS (native feature) — klaar

- AC1: Bij het openen van de kaart vraagt de app toegang tot je locatie (expo-location).
- AC2: Met toegang zie je jezelf op je echte positie en wordt je locatie gedeeld met de leden van je actieve groep (maximaal elke 15 s of na 10 m).
- AC3: Vrienden verschijnen live op de kaart (Supabase Realtime), zonder te verversen.
- AC4: Zonder toegang toont de kaart uitleg en een knop naar de instellingen van je gsm.
- AC5: Met de knop Live/Gepauzeerd (kaart) of de schakelaar in Instellingen stop je het delen. Je gedeelde locatie wordt dan meteen gewist.
- AC6: In de demo-groep, als je verder dan 3 km van het terrein bent, toont de app je op een vaste plek en deelt ze je echte locatie niet.

### F4 Vriend zoeken — klaar

- AC1: Tik op een vriend: je ziet een pijl in zijn richting, de afstand, het dichtste herkenningspunt en de GPS-nauwkeurigheid.
- AC2: Het flash-scherm knippert in de kleur van je vriend.

### F5 Instellingen overnemen van je gsm — klaar

- AC1: Thema: "Zoals mijn gsm" (standaard), Licht of Donker. "Zoals mijn gsm" volgt de donkere modus van je toestel, ook als die verandert terwijl de app open is.
- AC2: Taal: "Zoals mijn gsm" (standaard), Nederlands of English. Een andere taal dan Nederlands op je gsm geeft Engels.
- AC3: De keuze wordt bewaard op het toestel en geldt meteen in alle schermen.

### F6 Profiel — klaar

- AC1: In Instellingen pas je je naam aan. Die naam zien je vrienden in alle groepen.
- AC2: Een lege naam geeft een foutmelding.

### F7 Jezelf zien en zeggen waar je bent — klaar

- AC1: Op de kaart staat bovenaan de vriendenlijst een rij "Jij" met je eigen beschrijving.
- AC2: Tik op die rij om een korte beschrijving te schrijven (max. 120 tekens), bv. "Bij de gele vlag". Opslaan deelt ze met je groep.
- AC3: Je vrienden zien je beschrijving bij "Bericht van ..." als ze jou zoeken.
- AC4: Deel je je locatie niet, dan kan je geen beschrijving toevoegen en zegt de rij dat je eerst je locatie moet delen.
- AC5: Pauzeer je het delen, dan wordt ook je beschrijving gewist.

### Volgende features (nog niet gebouwd)

- F8 Pushmeldingen als een vriend vraagt om te flashen.
- F9 Foto-pin "Ik sta hier" met de camera.
- F10 Biometrisch aanmelden.

## 3. Schermen

| Route | Scherm |
| --- | --- |
| `/login` | Aanmelden of registreren |
| `/` | Startpagina: actieve groep, je groepen, snelkoppelingen |
| `/map` | Radar (en op het web een echte kaart) met je vrienden |
| `/friend` | Vriend zoeken met pijl en afstand |
| `/flash` | Knipperend scherm |
| `/group` | Groepscode, leden, groep verlaten |
| `/new` | Groep maken of meedoen |
| `/settings` | Profiel, thema, taal, locatie, privacy, afmelden |

## 4. Architectuur

- **Expo SDK 58** met **Expo Router** (bestandsgebaseerde routes in `app/`). Draait in Expo Go, op het web als PWA.
- **Supabase**: Auth, Postgres met Row Level Security, Realtime. Schema in [`supabase/schema.sql`](supabase/schema.sql).
- **State**: Zustand voor de login (`src/state/useAuthStore.ts`), React Context voor groepen (`GroupContext`) en instellingen (`SettingsContext`).
- **Native**: `expo-location` (GPS), `expo-localization` (taal van de gsm), `useColorScheme` (donkere modus van de gsm).
- **Thema**: kleuren in `src/theme.ts` (`palettes.dark` en `palettes.light`). Stijlen die kleuren gebruiken staan in `themed(() => StyleSheet.create(...))`.
- **Vertalingen**: alle teksten in `src/i18n.ts`. In componenten: `const t = useT();` en `t('sleutel')`.

## 5. Afspraken voor de code

1. Geen teksten rechtstreeks in schermen: voeg een sleutel toe aan `nl` én `en` in `src/i18n.ts`.
2. Geen kleurcodes in schermen: gebruik `colors.*` uit `src/theme.ts`, en voeg een nieuwe kleur toe aan beide paletten.
3. Supabase-aanroepen alleen in `src/services/`.
4. Elk interactief element krijgt een `testID` en een `accessibilityLabel`.
5. Nooit de Supabase secret- of service_role-key in de app; alleen de publishable/anon key via `.env`.
6. `npm run typecheck` moet slagen voor een feature klaar is.

## 6. Testplan

| Wat | Hoe |
| --- | --- |
| Types | `npm run typecheck` |
| Web-flows | `npx cypress run` met de app op poort 8081 (zie `cypress/e2e/`) |
| Android/iOS-bundel | `npx expo export -p android` en `-p ios` bouwen zonder fouten |
| Native feature (GPS) | Handmatig in Expo Go, zie de checklist in de README |
| Thema en taal | Cypress (`settings.cy.ts`) en handmatig: wissel de donkere modus en de taal van je gsm |
