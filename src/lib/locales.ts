export const locales = ['en', 'de', 'uk', 'ru'] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

export function localeSegment(locale: Locale) {
  return locale === 'uk' ? 'ua' : locale;
}

export function routeLocale(path = '') {
  const segment = path.split('/')[0];
  return locales.find((locale) => localeSegment(locale) === segment);
}
