import { cookies, headers } from "next/headers";
import { isLang, langFromAcceptLanguage, LANG_COOKIE, type Lang } from "./i18n";

/**
 * Current language on the server: the visitor's choice (cookie) first,
 * otherwise the browser's Accept-Language header, otherwise French.
 */
export async function getLang(): Promise<Lang> {
  const cookieLang = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(cookieLang)) return cookieLang;
  return langFromAcceptLanguage((await headers()).get("accept-language"));
}

/** Pick the French or English text for the current request. */
export async function tr(fr: string, en: string): Promise<string> {
  return (await getLang()) === "fr" ? fr : en;
}
