"use client";

import BackupView from "./BackupView";
import LanguagePicker from "./LanguagePicker";
import { useI18n } from "../lib/i18n";

export default function SettingsView() {
  const { t } = useI18n();
  return (
    <>
      <h1>{t.settings.title}</h1>
      <BackupView />
      <LanguagePicker />
    </>
  );
}
