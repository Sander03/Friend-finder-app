# Release notes

Waarbenje volgt [semantische versies](https://semver.org/): MAJOR.MINOR.PATCH.

## 2.0.0: native app

Nieuw:
- Native app voor Android en iOS (Expo SDK 58), te testen in Expo Go of als APK.
- Je echte GPS-locatie delen met je groep; vrienden live op de radar of op een straatkaart (Leaflet in een WebView, ook op de gsm).
- De radar en de pijl naar je vriend draaien mee met het kompas van je gsm; een pijl bij jezelf toont je kijkrichting op de radar en de kaart.
- Vernieuwde radar: kompasrand met windstreken, afstandsringen, een lichtbundel in je kijkrichting en de afstand bij elke vriend.
- Je locatie verspringt niet meer door GPS-ruis als je gsm stilligt.
- Op Android klopt de kijkrichting ook als je de gsm rechtop houdt (bewegingssensoren via `expo-sensors`).
- Vrienden die te dichtbij zijn voor een betrouwbare GPS-richting, staan als "Vlakbij" op de radar en bij "Vriend zoeken".
- Rij "Jij" op de kaart: zeg in een paar woorden waar je staat.
- Kies bij een nieuwe groep hoelang ze bestaat: 1 dag, 3 dagen of 1 week.
- Ontgrendelen met vingerafdruk of Face ID.
- Instellingen: profielnaam, thema en taal (standaard zoals je gsm), locatie delen, biometrie.
- Engelse vertaling en een licht thema.

Opgelost:
- Delen uitzetten in Instellingen wist je locatie nu meteen, in al je groepen. Vrienden zien dat direct.
- Een verlopen groep blijft niet meer je actieve groep.
- De app herlaadt niet meer vanzelf als je sessie vernieuwd wordt.
- Geef je toegang tot je locatie of zet je de GPS aan in de instellingen van je gsm, dan gaat de kaart vanzelf verder.
- Een knop om opnieuw te proberen als het laden mislukt, en foutmeldingen in de gekozen taal.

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
