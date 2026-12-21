# Documentatie: WBJ-02 Native app (2.0.0)

Bronnen: [development-summary.md](development-summary.md), [test-results.md](test-results.md).

## Wat er nieuw is voor de gebruiker

- De app draait native op Android en iOS. Je ziet je echte GPS-locatie en die van je vrienden live.
- Op de kaart staat de rij "Jij": zeg in een paar woorden waar je staat.
- Instellingen: naam, thema, taal, locatie delen en ontgrendelen met vingerafdruk of Face ID.
- Je sessie staat versleuteld op je gsm.

Alles staat ook in [CHANGELOG.md](../../../CHANGELOG.md).

## Gebruik

| Ik wil… | Zo |
| --- | --- |
| De app testen | Zie README, "De app starten" (Expo Go) of "Een build maken" (APK) |
| Mijn locatie niet meer delen | Tik op Live op de kaart, of Instellingen → Locatie |
| De app vergrendelen | Instellingen → Beveiliging → Ontgrendelen met vingerafdruk/Face ID |
| Ik kan niet ontgrendelen | Tik op "Afmelden en met wachtwoord aanmelden" |

## Operationeel

- Omgevingsvariabelen: `EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` (niet in git).
- Databasewijziging voor deze versie: `supabase/update-profiel.sql` (al toegepast op het project).
- Het gratis Supabase-project pauzeert na een week zonder gebruik. Na het wakker worden kan het een paar minuten fout 526 geven ("Failed to fetch" in de app).

## Bekende beperkingen

- Face ID werkt niet in Expo Go op iOS; wel in een EAS-build.
- Op het web bestaat biometrie niet; de schakelaar staat daar uit.
- De echte kaart (Leaflet) is er alleen op het web; op de gsm is er de radar.

## Aanbevolen vervolg

- APK bouwen met `npm run build:android` en installeren op een Android-gsm.
- Pushmeldingen als een vriend vraagt om te flashen (volgende release).
