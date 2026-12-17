"use client";

import { Languages } from "lucide-react";
import { useI18n, type LangPref } from "../lib/i18n";

export default function LanguagePicker() {
  const { t, pref, setPref } = useI18n();
  const options: [LangPref, string][] = [
    ["auto", t.language.auto],
    ["en", "English"],
    ["pt", "Português"],
  ];

  return (
    <>
      <h2>
        <Languages size={18} aria-hidden />
        {t.language.title}
      </h2>
      <div className="seg" role="group" aria-label={t.language.title}>
        {options.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={pref === value} onClick={() => setPref(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="msg">{t.language.autoHint}</div>
    </>
  );
}
