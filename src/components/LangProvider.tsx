"use client";

import { createContext, useContext, useMemo } from "react";
import { getContent, getQuotes, type Lang } from "@/lib/data";
import { getDict } from "@/lib/i18n";

const make = (lang: Lang) => ({ lang, d: getDict(lang), c: getContent(lang), q: getQuotes(lang) });
const Ctx = createContext(make("ro"));

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => make(lang), [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
