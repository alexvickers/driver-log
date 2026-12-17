"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { setFormatLocale } from "../format";
import en, { type Dict } from "./en";
import pt from "./pt";

export type Lang = "en" | "pt";
export type LangPref = Lang | "auto";

const DICTS: Record<Lang, Dict> = { en, pt };
/** Locale used by Intl for numbers, money and dates. en-GB keeps day/month order. */
export const LOCALES: Record<Lang, string> = { en: "en-GB", pt: "pt-BR" };

const KEY = "driverlog:lang";
const EVENT = "driverlog:lang";

/**
 * The first Portuguese or English entry in the device's language list wins.
 * Any other language falls back to English.
 */
export function detectLang(): Lang {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const l of list) {
    const code = (l || "").toLowerCase();
    if (code.startsWith("pt")) return "pt";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

function readPref(): LangPref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "en" || v === "pt" ? v : "auto";
  } catch {
    return "auto"; // storage can be blocked (private browsing)
  }
}

export function setLangPref(pref: LangPref) {
  try {
    if (pref === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pref);
  } catch {
    // ignore: the choice just won't survive a reload
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  window.addEventListener("languagechange", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("languagechange", cb);
  };
}

const currentLang = (): Lang => {
  const p = readPref();
  return p === "auto" ? detectLang() : p;
};

type Ctx = { lang: Lang; pref: LangPref; locale: string; t: Dict; setPref: (p: LangPref) => void };

const LangContext = createContext<Ctx>({
  lang: "en",
  pref: "auto",
  locale: LOCALES.en,
  t: en,
  setPref: setLangPref,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // The static HTML is English; the device's language takes over on hydration.
  const pref = useSyncExternalStore(subscribe, readPref, () => "auto" as LangPref);
  const lang = useSyncExternalStore(subscribe, currentLang, () => "en" as Lang);
  const locale = LOCALES[lang];
  setFormatLocale(locale); // before the children render, so money() and nf() match

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, pref, locale, t: DICTS[lang], setPref: setLangPref }}>
      {children}
    </LangContext.Provider>
  );
}

/** The current language's strings, plus the language and its Intl locale. */
export const useI18n = () => useContext(LangContext);
