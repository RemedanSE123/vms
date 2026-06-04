'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, initializeLanguage, setStoredLanguage, getTranslation } from '@/lib/i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultValue?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const lang = initializeLanguage();
    setLanguageState(lang);

    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'am' ? 'ltr' : 'ltr';
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    setStoredLanguage(lang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'am' ? 'ltr' : 'ltr';
    }
  };

  const t = (key: string, defaultValue: string = ''): string => {
    return getTranslation(language, key, defaultValue);
  };

  // Provide a fallback value while mounting to prevent useLanguage() 
  // from throwing an error in child components during the first render.
  const value = {
    language,
    setLanguage,
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {/* 
         We only render the actual content once mounted to prevent 
         hydration mismatch errors with translated text 
      */}
      {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}