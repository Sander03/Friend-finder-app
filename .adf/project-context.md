# Projectcontext: Waarbenje

## Business

- **Probleem:** op een festival, in een park of op het strand raak je je vrienden snel kwijt. Bellen lukt niet door lawaai of slecht bereik, en "ik sta bij het podium" helpt weinig.
- **Oplossing:** een groep met een code van 6 tekens. De leden zien elkaar live op een radar of kaart, met afstand en richting. Een groep stopt automatisch na 1 dag, 3 dagen of 1 week (keuze van de maker).
- **Doelgroep:** jongeren van 16 tot 30 jaar die in groep op stap gaan.
- **Context:** schoolopdracht Mobile Applications (UCLL). Fase 1 was een PWA, fase 2 is de native app (deze versie, 2.0.0).

## Functioneel

| Domein | Wat |
| --- | --- |
| Account | Registreren, aanmelden, afmelden; sessie blijft bewaard; ontgrendelen met vingerafdruk of Face ID |
| Groepen | Groep maken, meedoen met een code, wisselen, verlaten; demo-groep De Bende (`BENDE1`) |
| Locatie | GPS delen met je actieve groep, vrienden live zien, een korte beschrijving "waar ben je" |
| Vriend zoeken | Pijl, afstand, dichtste herkenningspunt; flash-scherm |
| Instellingen | Profielnaam, thema en taal (standaard zoals de gsm), locatie delen, biometrisch ontgrendelen |

Schermen: zie de tabel in [README.md](../README.md#over-het-project).

## Technisch

- **Framework:** Expo SDK 58, React Native 0.88, React 19, TypeScript 6 (strict), Expo Router (routes in `app/`).
- **Backend:** Supabase (Auth, Postgres met Row Level Security, Realtime). Schema: [`supabase/schema.sql`](../supabase/schema.sql). Tabellen: `profiles`, `groups`, `places`, `group_members`, `locations`; view `group_locations`; RPC's `join_group`, `create_group`, `update_display_name`.
- **Native modules:** `expo-location` (GPS), `expo-local-authentication` (biometrie), `expo-secure-store` (sessie in Keychain/Keystore), `expo-localization` (taal van de gsm), `useColorScheme` (donkere modus).
- **State:** Zustand voor login (`useAuthStore`) en vergrendeling (`useLockStore`); React Context voor groepen (`GroupContext`) en instellingen (`SettingsContext`, bewaard in AsyncStorage).
- **Lagen:** schermen in `app/` → componenten in `src/components/` → state in `src/state/` → Supabase-aanroepen alleen in `src/services/`. Hulpcode in `src/lib/`.
- **Thema en teksten:** kleuren in `src/theme.ts` (donker en licht palet), teksten in `src/i18n.ts` (NL en EN).
- **Platformen:** Android en iOS via Expo Go of een EAS-build; web als PWA op Vercel.

## Afspraken

1. Geen teksten rechtstreeks in schermen: sleutel in `nl` en `en` in `src/i18n.ts`.
2. Geen kleurcodes in schermen: `colors.*` uit `src/theme.ts`.
3. Supabase-aanroepen alleen in `src/services/`.
4. Elk interactief element heeft een `testID` en een toegankelijk label.
5. Alleen de publishable/anon key in de app (via `.env`); nooit de secret- of service_role-key.
6. Geen commentaar in de code (afspraak uit fase 1); uitleg staat in de ADF-artefacten en de README.

## Bouwen en testen

| Wat | Commando |
| --- | --- |
| Starten | `npx expo start` (Expo Go) |
| Types | `npm run typecheck` |
| Unit tests | `npm test` (Vitest, `tests/`) |
| End-to-end | `npx cypress run` met de web-app op poort 8081 (`cypress/e2e/`) |
| Bundels | `npx expo export -p android` / `-p ios` / `-p web` |
| Android-build | `npm run build:android` (EAS, profiel `preview`, APK) |

## Beveiliging en data

- Row Level Security: je ziet alleen groepen en locaties van groepen waar je lid van bent.
- Een locatie is alleen zichtbaar zolang de groep leeft; pauzeren, afmelden of de groep verlaten wist je locatie.
- De sessie (JWT en refresh token) staat op de gsm in SecureStore, niet in AsyncStorage.
