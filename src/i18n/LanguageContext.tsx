import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import {
  LanguageCode,
  LanguageInfo,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
} from "./translations";

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  currentLanguage: LanguageInfo;
  languages: LanguageInfo[];
  t: (key: string, fallback?: string) => string;
}

const STORAGE_KEY = "voultix_user_language";

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
      // Auto-detect browser language if supported
      const navLang = navigator.language?.toLowerCase() || "";
      if (navLang.startsWith("bn")) return "bn";
      if (navLang.startsWith("hi")) return "hi";
      if (navLang.startsWith("es")) return "es";
      if (navLang.startsWith("ar")) return "ar";
      if (navLang.startsWith("fr")) return "fr";
      if (navLang.startsWith("de")) return "de";
    } catch {}
    return "en";
  });

  const currentLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0],
    [language]
  );

  // Sync with document element attributes (lang, dir for RTL)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
      document.documentElement.lang = language;
      document.documentElement.dir = currentLanguage.dir;
    } catch {}
  }, [language, currentLanguage]);

  const setLanguage = (newLang: LanguageCode) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === newLang)) {
      setLanguageState(newLang);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const langDict = TRANSLATIONS[language];
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    // Fallback to English
    const enDict = TRANSLATIONS.en;
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback !== undefined ? fallback : key;
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      currentLanguage,
      languages: SUPPORTED_LANGUAGES,
      t,
    }),
    [language, currentLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

export const useTranslation = () => {
  const { t, language, setLanguage, currentLanguage, languages } = useLanguage();
  return { t, language, setLanguage, currentLanguage, languages };
};
