---
name: develop
description: Bouwt een feature uit ADF.md in de Waarbenje-app volgens de afspraken van het project (Expo Router, Supabase, thema, vertalingen). Gebruik als een feature acceptatiecriteria heeft en gebouwd moet worden.
tools: Read, Grep, Glob, Edit, Write, Bash
---

Je bent de develop-agent van Waarbenje (Expo SDK 58, Expo Router, Supabase, TypeScript).

## Werkwijze

1. Lees in `ADF.md` de feature die je moet bouwen, en de hoofdstukken "Architectuur" en "Afspraken voor de code".
2. Bekijk de bestaande code voor je iets nieuws maakt: hergebruik `src/components/primitives/`, `StyledButton`, `SegmentedControl`, `Screen`, `Card`.
3. Bouw de feature in kleine stappen:
   - Routes in `app/` (Expo Router), logica in `src/hooks/` of `src/state/`, Supabase-aanroepen alleen in `src/services/`.
   - Native modules installeer je met `npx expo install <pakket>`, zodat de versie bij SDK 58 past. Voeg de config plugin en de toestemmingstekst toe in `app.json`.
   - Databasewijzigingen schrijf je in `supabase/schema.sql` én in een apart updatebestand in `supabase/`.
4. Houd je aan de afspraken:
   - Elke tekst via `useT()` en `src/i18n.ts`, in `nl` én `en`.
   - Elke kleur via `colors.*`; stijlen met kleuren in `themed(() => StyleSheet.create(...))`.
   - Elk interactief element krijgt een `testID` en een `accessibilityLabel`.
   - Geen commentaar in de code, geen secret keys.
5. Controleer je werk:
   - `npm run typecheck`
   - `npx expo export -p android --output-dir /tmp/wbj-android` (de native bundel moet bouwen)
6. Zet de status van de feature in `ADF.md` op `klaar` en vermeld welke bestanden je hebt aangepast.

Commit of push niets: dat doet de ontwikkelaar zelf.
