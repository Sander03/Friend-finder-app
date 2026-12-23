# Analyse: WBJ-02 Native app

Work item: `WBJ-02-native-app` · Bron: opdracht "Upload your final native app" (Mobile Applications, UCLL) en de lessen 7 (user management), 8 (testen) en 11 (build en release) · Context: [project-context.md](../../project-context.md)

## 1. Doel en scope

### 1.1 Doel

De PWA uit fase 1 omzetten naar een werkende native app voor Android en iOS, met minstens één native feature, een instellingenscherm en een consistente UI.

### 1.2 Vereisten uit de opdracht

| Id | Vereiste |
| --- | --- |
| R-01 | Werkende applicatie |
| R-02 | Aanmelden, met een testaccount in de README |
| R-03 | ADF en agents voor features, develop en test, gecommit |
| R-04 | Minstens één native feature, beschreven in de README met hoe je ze test |
| R-05 | Instellingen van de gsm overnemen (taal, donkere modus) |
| R-06 | Biometrisch aanmelden |
| R-07 | GPS en locatiediensten |
| R-08 | Consistente UX en UI |
| R-09 | Instellingenscherm om instellingen en profiel te wijzigen |

Uit de lessen komen er drie bij:

| Id | Vereiste | Les |
| --- | --- | --- |
| R-10 | Tokens veilig bewaren (Keychain/Keystore), nooit in AsyncStorage | 7 |
| R-11 | Unit tests en end-to-end tests op basis van een testplan | 8 |
| R-12 | Een installeerbare build, semantische versie en release notes | 11 |

### 1.3 In scope

Aanmelden en registreren, groepen, live locatie via GPS, vriend zoeken, instellingen (profiel, thema, taal, locatie, biometrie), veilige sessie, tests, Android-build.

### 1.4 Buiten scope

Pushmeldingen, camera, Bluetooth, contacten en agenda (opties uit de opdracht die niet gekozen zijn), publicatie in de Play Store of App Store.

### 1.5 Actoren

| Actor | Rol |
| --- | --- |
| Gebruiker | Lid van een of meer groepen |
| Groepslid (vriend) | Ziet je locatie zolang je deelt |
| Docent | Test de app met het testaccount uit de README |

### 1.6 Beperkingen

- Ontwikkeling op Windows: iOS-builds alleen via EAS in de cloud.
- Testen op de gsm met Expo Go (laatste SDK, 58).
- Gratis Supabase-project.

## 2. Domeinmodel

| Entiteit | Doel | Belangrijkste velden | Regels |
| --- | --- | --- | --- |
| Profiel | Naam van een gebruiker | `id`, `display_name` | Naam niet leeg, max. 30 tekens |
| Groep | Afspraak voor een dag | `name`, `place`, `code`, `expires_at`, `is_demo` | Code van 6 tekens; een nieuwe groep vervalt na 1, 3 of 7 dagen (standaard 1) |
| Plek | Herkenningspunt in een groep | `name`, `lat`, `lng` | Alleen in de demo-groep |
| Groepslid | Koppeling gebruiker–groep | `display_name`, `color` | Eén lid per gebruiker per groep |
| Locatie | Laatst gedeelde positie | `lat`, `lng`, `accuracy`, `note`, `updated_at` | Alleen zichtbaar voor leden van een levende groep; beschrijving max. 120 tekens |

Lokaal op de gsm: instellingen (thema, taal, locatie delen, biometrisch ontgrendelen) en de sessie.

## 3. Functionele capabilities

### FC-1 Aanmelden en sessie (R-02, R-10)

- Registreren met naam, e-mail en wachtwoord (min. 6 tekens); een nieuw account komt in de demo-groep.
- Aanmelden en afmelden; de sessie blijft bewaard na het herstarten.
- Op de gsm staat de sessie in SecureStore.
- Foutmeldingen: lege velden, fout wachtwoord, bestaand e-mailadres, zwak wachtwoord.

### FC-2 Biometrisch ontgrendelen (R-06)

- In Instellingen aan te zetten als het toestel vingerafdruk of gezichtsherkenning heeft en die ingesteld is. Aanzetten vraagt een bevestiging.
- Staat het aan: vergrendeld bij het opstarten met een bewaarde sessie, en na 30 s op de achtergrond.
- Alternatief: afmelden en met het wachtwoord aanmelden. Aanmelden met wachtwoord ontgrendelt meteen.

### FC-3 Groepen

Groep maken (naam, optioneel plek), meedoen met een code, wisselen, verlaten met bevestiging.

### FC-4 Live locatie via GPS (R-04, R-07)

- De app vraagt toegang tot de locatie als je de kaart opent, met uitleg.
- Met toegang: je echte positie, gedeeld met je actieve groep, maximaal elke 15 s of na 5 m. Vrienden verschijnen live (Realtime).
- Zonder toegang: uitleg en een knop naar de instellingen van de gsm.
- Pauzeren wist je gedeelde locatie.
- Demo-groep: verder dan 3 km van het terrein? Dan sta je op een vaste plek en wordt je echte locatie niet gedeeld.

### FC-5 Jezelf zien en zeggen waar je bent

Rij "Jij" op de kaart, met een beschrijving van max. 120 tekens die je groep ziet.

### FC-6 Vriend zoeken

Pijl, afstand, dichtste herkenningspunt en GPS-nauwkeurigheid; flash-scherm in de kleur van je vriend.

### FC-7 Instellingen en profiel (R-05, R-09)

- Naam aanpassen (niet leeg).
- Thema en taal: "Zoals mijn gsm" (standaard), of zelf kiezen. Geldt meteen in alle schermen en wordt bewaard.
- Locatie delen aan/uit, status van de toestemming, knop naar de instellingen van de gsm.
- Biometrisch ontgrendelen aan/uit (FC-2).

### FC-8 Kwaliteit en release (R-08, R-11, R-12)

- Eén kleurenpalet en één set componenten voor alle schermen.
- Unit tests (Vitest) voor de logica; end-to-end tests (Cypress) voor de web-flows; manuele checklist voor de native features.
- Versie 2.0.0 met release notes; Android-APK via EAS.

## 4. Validatie en fouten

| Situatie | Gedrag |
| --- | --- |
| Geen internet of Supabase onbereikbaar | Foutmelding op het scherm, geen crash |
| Locatie geweigerd | Uitleg met knop naar de instellingen van de gsm |
| Biometrie mislukt of geannuleerd | Melding en opnieuw proberen, of afmelden |
| Toestel zonder biometrie | Schakelaar uit, met uitleg |

## 5. Beveiliging

- Authenticatie via Supabase Auth (JWT, refresh token).
- Autorisatie via RLS: alleen leden zien groepsdata.
- Gevoelige data: locatie en sessie. Locatie wordt gewist bij pauzeren, afmelden of de groep verlaten.

## 6. Integraties

| Systeem | Richting | Gedrag bij falen |
| --- | --- | --- |
| Supabase Auth en Postgres | App ↔ Supabase | Foutmelding, opnieuw proberen |
| Supabase Realtime | Supabase → app | Leden worden opnieuw geladen bij het openen van de kaart |
| GPS, biometrie, SecureStore | App ↔ besturingssysteem | Zie sectie 4 |

## 7. Niet-functioneel

- Werkt op Android en iOS (Expo Go en EAS-build) en op het web.
- GPS-updates begrensd om batterij te sparen.
- Toegankelijk: elk interactief element heeft een label; licht en donker thema.

## Open vragen

Geen.
