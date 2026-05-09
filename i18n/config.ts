import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .use(
    resourcesToBackend(
      (language: string, namespace: string) =>
        import(`./locales/${language}/${namespace}.json`)
    )
  )
  .init({
    fallbackLng: "en",
    supportedLngs: ["en", "ar", "fr"],
    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["htmlTag", "localStorage", "navigator"],
      caches: ["localStorage"],
    },
  });

export default i18n;
