# Architectuur: Waarbenje 2.0

Gebaseerd op [project-context.md](../project-context.md) en [WBJ-02 analyse](../work-items/WBJ-02-native-app/analysis.md).

## Overzicht

Eén codebase in React Native (Expo) voor Android, iOS en web. Alle data en logica die gedeeld wordt, staan in Supabase. De app praat rechtstreeks met Supabase via de publishable key; Row Level Security en RPC-functies bewaken wie wat mag.

Diagram: [c4-context.drawio](c4-context.drawio) (C4 niveau 1 en 2).

```text
Gebruiker
   │
   ▼
Waarbenje-app (Expo / React Native)
   app/                schermen (Expo Router)
   src/components/     UI-componenten
   src/state/          Zustand + React Context
   src/services/       enige plek met Supabase-aanroepen
   src/lib/            GPS, biometrie, SecureStore, geo, i18n
   │            │
   │            └── native modules: expo-location, expo-local-authentication,
   │                expo-secure-store, expo-localization
   ▼
Supabase
   Auth (JWT + refresh token)
   Postgres + RLS (profiles, groups, places, group_members, locations)
   Realtime (wijzigingen in locations en group_members)
```

## Componenten en grenzen

| Laag | Verantwoordelijkheid | Mag niet |
| --- | --- | --- |
| `app/` | Schermen, navigatie, schermstatus | Supabase rechtstreeks aanroepen |
| `src/components/` | Herbruikbare UI, thema via `themed()` | Data ophalen |
| `src/state/` | Gedeelde status: login, vergrendeling, groepen, instellingen | UI tekenen |
| `src/services/` | Supabase Auth, tabellen, RPC, Realtime | React gebruiken |
| `src/lib/` | Native modules inpakken, pure functies | State bijhouden |

## Belangrijke stromen

**Aanmelden:** `login.tsx` → `useAuthStore.login` → `authService.login` → Supabase Auth. De sessie wordt bewaard via `authStorage` (SecureStore op de gsm, AsyncStorage op het web) en automatisch ververst zolang de app actief is.

**Ontgrendelen:** bij het opstarten met een bewaarde sessie, en na 30 s op de achtergrond, toont `app/(app)/_layout.tsx` het `LockScreen` als biometrisch ontgrendelen aan staat. Aanmelden met wachtwoord ontgrendelt meteen.

**Locatie delen:** `useLocationSharing` volgt de GPS (`watchPosition`) en filtert uitschieters en middelt bij stilstand (`steadyPosition`), en stuurt maximaal elke 15 s of na 5 m een update (stilstaand elke 60 s) via `groupService.shareLocation`. Andere leden krijgen de wijziging via Realtime en laden de leden opnieuw.

## Beslissingen (ADR)

| ADR | Onderwerp |
| --- | --- |
| [ADR001](ADR001-expo-react-native.md) | Expo / React Native als framework |
| [ADR002](ADR002-supabase-backend.md) | Supabase als backend en identity provider |
| [ADR003](ADR003-veilige-sessie-en-biometrie.md) | Sessie in SecureStore en biometrisch ontgrendelen |

## Beveiliging (niet onderhandelbaar)

- Alleen de publishable/anon key in de app; geheime keys nooit in code, README of `.env` van de app.
- RLS op alle tabellen; locaties alleen zichtbaar voor leden van een levende groep.
- Tokens op de gsm in Keychain/Keystore (SecureStore).
- Toestemming voor locatie wordt pas gevraagd als je de kaart opent, met uitleg; weigeren wordt netjes afgehandeld.

## Risico's

| Risico | Gevolg | Maatregel |
| --- | --- | --- |
| Gratis Supabase-project pauzeert na een week zonder gebruik | Aanmelden geeft "Failed to fetch" | Project vóór een demo openen; zie README |
| Face ID werkt niet in Expo Go op iOS | Op een iPhone in Expo Go valt biometrie terug op de toegangscode | Testen op Android of met een EAS-build |
| Batterijverbruik door GPS | Lege gsm op een festival | Upload begrensd tot elke 15 s of 5 m; delen kan gepauzeerd worden |
