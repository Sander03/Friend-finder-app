# ADR002: Supabase als backend en identity provider

**Status:** aanvaard

## Context

We hebben accounts, gedeelde groepen en live locaties nodig, zonder zelf een server te bouwen of te hosten.

## Opties

| Optie | Voor | Tegen |
| --- | --- | --- |
| Supabase | Auth, Postgres, RLS en Realtime in één; aangeraden in de les | Gratis project pauzeert na een week zonder gebruik |
| Firebase | Bekend, goede SDK | NoSQL, regels minder expressief voor groepslidmaatschap |
| Eigen API | Volledige controle | Moet gehost en beveiligd worden |

## Beslissing

Supabase: Auth voor accounts (JWT met refresh token), Postgres met Row Level Security voor de data, Realtime voor live locaties. Schrijfacties met extra regels lopen via `security definer`-functies (`join_group`, `create_group`, `update_display_name`), alleen uitvoerbaar door de rol `authenticated`.

## Gevolgen

- De app gebruikt alleen de publishable key; RLS is de echte beveiliging.
- Alle Supabase-aanroepen staan in `src/services/`.
- Voor een demo moet het project actief zijn (zie README, "Problemen").
