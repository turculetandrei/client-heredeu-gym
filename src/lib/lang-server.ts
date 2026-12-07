import { lang as rootLang } from "next/root-params";
import { getContent, getQuotes, type Lang } from "./data";
import { getDict } from "./i18n";

/** Language of the current route, readable from any Server Component (root param of app/[lang]). */
export async function getLang(): Promise<Lang> {
  const l = await rootLang();
  return l === "en" ? "en" : "ro";
}

export async function getI18n() {
  const lang = await getLang();
  return { lang, d: getDict(lang), c: getContent(lang), q: getQuotes(lang) };
}
