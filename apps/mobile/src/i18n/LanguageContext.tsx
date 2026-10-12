import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import {
  LanguageCode,
  LanguageInfo,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  formatCurrencyLocale,
  formatDateLocale,
} from './translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  currentLanguage: LanguageInfo;
  languages: LanguageInfo[];
  t: (key: string, fallback?: string) => string;
  formatCurrency: (amount: number, symbol: string) => string;
  formatDate: (dateStr: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
  initialLanguage = 'en',
  onLanguageChange,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(initialLanguage);

  // Sync if initialLanguage changes (e.g. loaded from Firestore profile)
  React.useEffect(() => {
    if (initialLanguage && SUPPORTED_LANGUAGES.some((l) => l.code === initialLanguage)) {
      setLanguageState(initialLanguage);
    }
  }, [initialLanguage]);

  const currentLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0],
    [language]
  );

  const setLanguage = (newLang: LanguageCode) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === newLang)) {
      setLanguageState(newLang);
      if (onLanguageChange) {
        onLanguageChange(newLang);
      }
    }
  };

  const t = (key: string, fallback?: string): string => {
    const currentDict = TRANSLATIONS[language];
    if (currentDict && currentDict[key]) {
      return currentDict[key];
    }
    const enDict = TRANSLATIONS.en;
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback !== undefined ? fallback : key;
  };

  const formatCurrency = (amount: number, symbol: string): string => {
    return formatCurrencyLocale(amount, symbol, language);
  };

  const formatDate = (dateStr: string): string => {
    return formatDateLocale(dateStr, language);
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      currentLanguage,
      languages: SUPPORTED_LANGUAGES,
      t,
      formatCurrency,
      formatDate,
    }),
    [language, currentLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback if used outside provider
    const fallbackLang: LanguageCode = 'en';
    const fallbackInfo = SUPPORTED_LANGUAGES[0];
    return {
      language: fallbackLang,
      setLanguage: () => {},
      currentLanguage: fallbackInfo,
      languages: SUPPORTED_LANGUAGES,
      t: (key: string, fallback?: string) => TRANSLATIONS.en[key] || fallback || key,
      formatCurrency: (amount: number, symbol: string) => `${symbol}${Math.round(amount).toLocaleString()}`,
      formatDate: (dateStr: string) => dateStr,
    };
  }
  return context;
};

export const useTranslation = () => {
  return useLanguage();
};
