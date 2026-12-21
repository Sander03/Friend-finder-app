# ADR003: Sessie in SecureStore en biometrisch ontgrendelen

**Status:** aanvaard

## Context

Een mobiele app houdt je lang aangemeld. Het access token (JWT) en het refresh token mogen niet leesbaar op de gsm staan: AsyncStorage is niet versleuteld. Wie je ontgrendelde gsm leent, mag ook niet zomaar zien waar je vrienden zijn.

## Beslissing

1. **Opslag:** op Android en iOS bewaart de Supabase-client de sessie via `authStorage` in `expo-secure-store` (Keystore / Keychain). SecureStore aanvaardt kleine waarden, dus de sessie wordt in stukken van 1800 tekens bewaard. Een oude sessie in AsyncStorage wordt bij de eerste keer lezen verhuisd en daar gewist. Op het web blijft het AsyncStorage (localStorage), want daar bestaat geen Keychain.
2. **Ontgrendelen:** met `expo-local-authentication` kan je in Instellingen "Ontgrendelen met vingerafdruk/Face ID" aanzetten. Aanzetten vraagt meteen een bevestiging. Staat het aan, dan vraagt de app de biometrie bij het opstarten met een bewaarde sessie en na 30 s op de achtergrond. Wie niet kan ontgrendelen, kan afmelden en met het wachtwoord opnieuw aanmelden.

## Alternatieven

- Wachtwoord in SecureStore bewaren en daarmee opnieuw aanmelden: afgewezen, het wachtwoord hoeft nergens bewaard te worden; het refresh token volstaat.
- Biometrie verplicht maken: afgewezen, niet elk toestel heeft het.

## Gevolgen

- Op het web is biometrie niet beschikbaar; de schakelaar staat daar uit met uitleg.
- In Expo Go op iOS werkt Face ID niet (Apple-beperking); Touch ID en Android werken wel.
