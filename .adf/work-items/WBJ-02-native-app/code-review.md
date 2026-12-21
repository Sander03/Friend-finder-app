# Code review: WBJ-02 Native app

Gelezen: [development-summary.md](development-summary.md) en de gewijzigde bestanden.

**Aanbeveling:** pass with notes.

## Blokkerend

Geen meer open.

| # | Bevinding | Status |
| --- | --- | --- |
| B1 | Biometrie aanzetten terwijl de vergrendeling sinds het opstarten nog op "vergrendeld" stond, toonde meteen het vergrendelscherm. | Opgelost: na een geslaagde bevestiging ontgrendelt `settings.tsx` de app eerst (`unlock()`). |

## Niet blokkerend

| # | Bevinding | Advies |
| --- | --- | --- |
| N1 | Tijdens de vergrendeling wordt de `Stack` niet getekend; open schermen verdwijnen en het delen van je locatie stopt tot je ontgrendelt. | Aanvaardbaar: vergrendelen gebeurt alleen bij het opstarten of na 30 s op de achtergrond. |
| N2 | Face ID werkt niet in Expo Go op iOS. | Gedocumenteerd in ADR003 en de README; testen op Android of met een EAS-build. |
| N3 | Geen commentaar in de code, terwijl de ADF-development-agent dat vraagt. | Bewuste projectafspraak; traceerbaarheid in de ADF-artefacten. |
| N4 | De Cypress-tests die aanmelden, slaan zichzelf over zonder `CYPRESS_email` en `CYPRESS_password`. | Bij de demo meegeven (zie README, "Testen"). |

## Gecontroleerd

- Supabase-aanroepen alleen in `src/services/`; nieuwe native code in `src/lib/`.
- Alle nieuwe teksten in `nl` en `en`; geen kleurcodes in schermen.
- Nieuwe knoppen en schakelaars hebben een `testID` en label.
- Geen geheime keys in code of configuratie.
