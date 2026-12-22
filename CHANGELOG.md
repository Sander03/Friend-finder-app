# Release notes

Waarbenje volgt [semantische versies](https://semver.org/): MAJOR.MINOR.PATCH.

## 2.0.0: native app

Nieuw:
- Native app voor Android en iOS (Expo SDK 58), te testen in Expo Go of als APK.
- Je echte GPS-locatie delen met je groep; vrienden live op de radar of op een straatkaart (Leaflet in een WebView, ook op de gsm).
- De radar en de pijl naar je vriend draaien mee met het kompas van je gsm.
- Rij "Jij" op de kaart: zeg in een paar woorden waar je staat.
- Ontgrendelen met vingerafdruk of Face ID.
- Instellingen: profielnaam, thema en taal (standaard zoals je gsm), locatie delen, biometrie.
- Engelse vertaling en een licht thema.

Veranderd:
- Je sessie staat op de gsm versleuteld in de Keychain/Keystore in plaats van in AsyncStorage. Je blijft aangemeld na de update.

Ontwikkeling:
- ADF Core in `.adf/` met analyse, architectuur, stories en testresultaten.
- Unit tests met Vitest, end-to-end tests met Cypress 16.

## 1.0.0: PWA

- Aanmelden en registreren met Supabase.
- Groepen maken en meedoen met een code; een groep vervalt na 24 uur.
- Demo-groep De Bende met vaste locaties.
- Installeerbaar als PWA, gehost op Vercel.
