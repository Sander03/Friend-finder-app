# ADR001: Expo / React Native als framework

**Status:** aanvaard

## Context

De app moet als PWA (fase 1) en als native app op Android en iOS (fase 2) werken, met native features zoals GPS. We ontwikkelen op Windows, zonder Mac.

## Opties

| Optie | Voor | Tegen |
| --- | --- | --- |
| Expo / React Native | Eén codebase voor web, Android en iOS; testen met Expo Go; EAS bouwt iOS in de cloud | JS-bridge, iets minder snel dan volledig native |
| Flutter | Snel, eigen rendering | Web-ondersteuning zwakker voor een PWA; Dart is nieuw voor ons |
| Ionic + Capacitor | Webtechnologie | WebView, minder native gevoel |

## Beslissing

Expo SDK 58 met Expo Router en TypeScript (strict).

## Gevolgen

- Native modules via Expo-pakketten (`expo-location`, `expo-local-authentication`, `expo-secure-store`, `expo-localization`).
- Testen op de gsm met Expo Go; een installeerbare APK via `eas build -p android --profile preview`.
- Web en native delen dezelfde schermen; waar nodig een `.web.tsx`-bestand (de kaart).
