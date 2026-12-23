# Testresultaten: WBJ-02 Native app

Datum: 23 december 2026 · Versie 2.0.0 · Bronnen: [stories.md](stories.md), [development-summary.md](development-summary.md), [code-review.md](code-review.md)

## Overzicht

| Soort | Commando | Resultaat |
| --- | --- | --- |
| Types | `npm run typecheck` | geslaagd |
| Unit tests | `npm test` | 73 / 73 geslaagd (10 bestanden) |
| End-to-end (web) | `npx cypress run` | 14 / 14 geslaagd; 2 tests stoppen vroeg zonder inloggegevens |
| Android-bundel | `npx expo export -p android` | geslaagd |
| iOS-bundel | `npx expo export -p ios` | geslaagd |
| Manueel, browser | aanmelden, kaart, rij "Jij", thema, taal | geslaagd (12 december) |
| Manueel, gsm | GPS en biometrie in Expo Go | nog te doen, zie checklist |

## Unit tests per story

| Story | Bestand | Wat |
| --- | --- | --- |
| Story_002 | `tests/secureStorage.test.ts` | kort en lang bewaren, stukken < 2048, opruimen, wissen, verhuizen uit AsyncStorage, lege opslag |
| Story_003 | `tests/lockStore.test.ts` | start vergrendeld, ontgrendelen, < 30 s blijft open, ≥ 30 s vergrendeld, telt vanaf de eerste keer op de achtergrond |
| Story_008 | `tests/geo.test.ts` | afstand, richting, kompaswoord, afstand opmaken (NL/EN), dichtste punt, tijd |
| Story_005 | `tests/steadyPosition.test.ts` | stilliggen, middelen, uitschieter, herstel na foute plek, wandelen |
| Story_013 | `tests/geo.test.ts` | radar draaien bij kijkrichting noord, oost en zuid; kompas dempen, kortste weg, vlot volgen, bereik van de radar |
| Story_013 | `tests/heading.test.ts` | kijkrichting bij een gsm die plat, schuin, rechtop of voorbij verticaal gehouden wordt |
| Story_013 | `tests/nearby.test.ts` | "Vlakbij" binnen de meetfout van de twee gsm's |
| Story_005 | `tests/sharing.test.ts` | wanneer je locatie verstuurd wordt, wachten na een fout, verlopen groep overslaan |
| Story_006 | `tests/groupService.test.ts` | locatie wissen in al je groepen, wachten op een locatie die nog onderweg is |
| Story_009 | `tests/errors.test.ts` | databasefouten vertalen, melding zonder internet |
| Story_009 | `tests/i18n.test.ts` | vertalen, variabelen, ontbrekende variabele, locale |

## End-to-end tests

| Spec | Story | Tests |
| --- | --- | --- |
| `cypress/e2e/login.cy.ts` | Story_001, Story_007 | formulier, lege velden, wisselen naar registreren, aanmelden en de kaart met rij "Jij" (*) |
| `cypress/e2e/settings.cy.ts` | Story_009, Story_010 | Engels en Nederlands, licht en donker, instellingenscherm (*) |
| `cypress/e2e/group.cy.ts` | Story_005, Story_006 | met nagebootste server: delen uitzetten wist je locatie, verlopen groep, versturen, opnieuw proberen, fout in het Engels |

(*) Heeft `CYPRESS_email` en `CYPRESS_password` nodig. Zonder die waarden stopt de test vroeg en telt hij als geslaagd.

De eerste run na het opstarten van de server faalde 2 keer met een time-out op `cy.visit`, omdat Metro de web-bundel nog aan het bouwen was. De twee volgende runs slaagden volledig.

## Manuele checklist op de gsm (Expo Go)

| # | Story | Stap | Verwacht |
| --- | --- | --- | --- |
| 1 | 001 | Aanmelden met het testaccount | Startpagina met "Hoi niels" |
| 2 | 002 | App volledig sluiten en heropenen | Nog aangemeld |
| 3 | 005 | Kaart openen | De gsm vraagt toegang tot je locatie |
| 4 | 005 | Toestaan, eigen groep openen | Stip op je echte positie; badge "Live" |
| 5 | 005 | Tweede gsm in dezelfde groep, 20 m wandelen | Je beweegt op de andere gsm zonder verversen |
| 6 | 006 | Tik op Live | Gepauzeerd; je verdwijnt bij je vrienden |
| 7 | 006 | Toegang intrekken in de instellingen van de gsm | Uitleg en knop "Open instellingen" |
| 8 | 003 | Instellingen → Beveiliging → schakelaar aan, vingerafdruk | Schakelaar blijft aan |
| 9 | 003 | App sluiten en heropenen | Vergrendelscherm, vingerafdruk ontgrendelt |
| 10 | 003 | 10 s naar een andere app, terug | Niet vergrendeld |
| 11 | 003 | 40 s naar een andere app, terug | Vergrendeld |
| 12 | 009 | Donkere modus van de gsm omschakelen | App volgt meteen |
| 13 | 013 | Gsm plat houden en ronddraaien op de radar en bij "Vriend zoeken" | De N, je vrienden en de pijl draaien mee; namen blijven rechtop |
| 14 | 013 | Gsm traag van plat naar rechtop kantelen, zonder te draaien | De N blijft op dezelfde plaats |
| 15 | 013 | Twee gsm's naast elkaar, daarna buiten 30 m uit elkaar | Eerst "Vlakbij" zonder pijl, daarna een pijl in de juiste richting |
| 16 | 006 | Delen uitzetten in Instellingen, met een tweede gsm op de kaart | Je verdwijnt daar binnen enkele seconden |
| 17 | 005 | GPS uitzetten, kaart openen, GPS weer aanzetten | Melding "De locatie van je gsm staat uit"; daarna gaat de kaart vanzelf verder |
| 18 | 005 | Een bericht typen in de rij "Jij" | Het toetsenbord bedekt het tekstvak niet |

## Defecten

| Id | Omschrijving | Status |
| --- | --- | --- |
| D1 | Vergrendelscherm meteen na het aanzetten van biometrie (code review B1) | opgelost |
| D2 | Kijkrichting sloeg op Android 180° om zodra de gsm voorbij verticaal gehouden werd | opgelost in code, nog te bevestigen op de gsm |
| D4 | Pijl naar een vriend op enkele meters was willekeurig door de GPS-fout | opgelost in code, nog te bevestigen op de gsm |
| D3 | Eigen stip kon tijdens het wandelen tot 30 s blijven hangen bij minder goede GPS | opgelost in code, nog te bevestigen op de gsm |
| D5 | Delen uitzetten in Instellingen wiste je locatie niet | opgelost, getest met Cypress |
| D6 | Verlopen groep bleef actief en bleef locaties versturen | opgelost, getest met Cypress en unit tests |
| D7 | `schema.sql` had een syntaxfout in `update_display_name` | opgelost |
| D8 | Vrienden kregen geen melding als een locatie gewist werd | opgelost met `replica identity full`, getest op de echte database |
| D9 | Kaart bleef op "Geen toegang" na toestemming in de instellingen | opgelost in code, nog te bevestigen op de gsm |

## Restrisico's

- GPS en biometrie zijn niet automatisch getest: Cypress draait op het web, waar die native modules niet bestaan.
- De APK (`eas build`) is nog niet gebouwd: daarvoor is een Expo-account nodig.
- Face ID in Expo Go op iOS werkt niet (zie ADR003).
