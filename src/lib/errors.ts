import { t, type TranslationKey } from '../i18n';

const KNOWN: [RegExp, TranslationKey][] = [
  [/fetch|network|load failed/i, 'errorOffline'],
  [/geen groep gevonden/i, 'errorUnknownCode'],
  [/groep is verlopen/i, 'errorGroupExpired'],
  [/groep is vol/i, 'errorGroupFull'],
  [/geef je groep een naam/i, 'errorGroupName'],
  [/naam mag niet leeg/i, 'nameEmpty'],
  [/niet aangemeld/i, 'errorNotLoggedIn'],
];

export function errorText(error: unknown, fallback: TranslationKey = 'genericError'): string {
  const message = error instanceof Error ? error.message : '';
  const known = KNOWN.find(([pattern]) => pattern.test(message));
  if (known !== undefined) return t(known[1]);
  return message !== '' ? message : t(fallback);
}
