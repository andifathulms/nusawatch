import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  type Locale,
  type TFunction,
  isLocale,
  translate,
} from "./i18n";

/** Current locale from the cookie (server components / route handlers). */
export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** A bound translate function for server components. */
export function getT(): TFunction {
  const locale = getLocale();
  return (key, vars) => translate(locale, key, vars);
}
