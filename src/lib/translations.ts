import * as en from '../data/en';
import * as de from '../data/de';
import * as uk from '../data/uk';
import * as ru from '../data/ru';
import { routeLocale, type Locale } from './locales';

type CopyShape<T> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly CopyShape<Item>[]
    : { [Key in keyof T]: CopyShape<T[Key]> };

export const translations = { en, de, uk, ru } satisfies Record<
  Locale,
  CopyShape<typeof en>
>;

export function pageCopy(path?: string) {
  return translations[routeLocale(path) ?? 'en'];
}
