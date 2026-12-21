# Development summary: WBJ-02 Native app

Bronnen: [stories.md](stories.md), [architecture.md](../../architecture/architecture.md).

## Wat er veranderd is

### E1 Account en toegang

| Story | Bestanden | Wat |
| --- | --- | --- |
| Story_001 | `app/login.tsx`, `src/services/authService.ts`, `src/state/useAuthStore.ts` | Aanmelden, registreren en foutmeldingen (uit fase 1, vertaald) |
| Story_002 | `src/lib/secureStorage.ts` (nieuw), `src/lib/supabase.ts` | `authStorage`: sessie in SecureStore in stukken van 1800 tekens, verhuizen uit AsyncStorage, web blijft AsyncStorage |
| Story_003 | `src/lib/biometrics.ts` (nieuw), `src/state/useLockStore.ts` (nieuw), `src/components/LockScreen.tsx` (nieuw), `app/(app)/_layout.tsx`, `app/(app)/settings.tsx`, `src/state/SettingsContext.tsx`, `src/state/useAuthStore.ts`, `app.json` | Ondersteuning detecteren, ontgrendelen, opnieuw vergrendelen na 30 s, schakelaar met bevestiging, aanmelden met wachtwoord ontgrendelt, Face ID-tekst in `app.json` |

### E2–E4

| Story | Bestanden |
| --- | --- |
| Story_004 | `app/(app)/new.tsx`, `app/(app)/group.tsx`, `src/services/groupService.ts` |
| Story_005, Story_006 | `src/lib/location.ts`, `src/hooks/useLocationSharing.ts`, `src/state/GroupContext.tsx`, `app/(app)/map.tsx` |
| Story_007 | `src/components/MeRow.tsx`, `app/(app)/map.tsx` |
| Story_008 | `app/(app)/friend.tsx`, `app/(app)/flash.tsx`, `src/components/DirectionDial.tsx`, `src/lib/geo.ts` |
| Story_009 | `src/state/SettingsContext.tsx`, `src/theme.ts`, `src/i18n.ts`, `src/components/SegmentedControl.tsx` |
| Story_010 | `app/(app)/settings.tsx`, `src/services/authService.ts`, `supabase/update-profiel.sql` |

### E5 Kwaliteit en release

| Story | Bestanden |
| --- | --- |
| Story_011 | `vitest.config.mts`, `tests/geo.test.ts`, `tests/i18n.test.ts`, `tests/lockStore.test.ts`, `tests/secureStorage.test.ts`, script `npm test` |
| Story_012 | `eas.json` (profiel `preview` bouwt een APK), `app.json` en `package.json` op 2.0.0, `CHANGELOG.md`, script `npm run build:android` |

## Nieuwe pakketten

`expo-secure-store`, `expo-local-authentication` (beide via `npx expo install`, passend bij SDK 58) en `vitest` (dev).

## Technische aannames

- SecureStore-sleutels mogen alleen letters, cijfers, `.`, `-` en `_` bevatten; andere tekens worden vervangen door `_`.
- Stukken van 1800 tekens blijven onder de 2048 bytes waarboven SecureStore waarschuwt.
- De vergrendeling geldt per app-sessie: bij het opstarten vergrendeld, aanmelden met wachtwoord ontgrendelt.

## Afwijking van de ADF-regels

De development-agent vraagt documentatie in de code per methode. Dit project heeft sinds fase 1 de afspraak om geen commentaar in de code te zetten; de uitleg en traceerbaarheid staan in dit bestand, in `stories.md` en in de ADR's.

## Verificatie

Zie [test-results.md](test-results.md).
