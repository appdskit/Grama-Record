"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect, useCallback } from 'react';
import { translations, Language } from '@/lib/i18n';

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: keyof (typeof translations)['en']) => string;
};

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const t = useCallback((key: keyof (typeof translations)['en']): string => {
    // On the server and during initial client render, always use 'en' to prevent mismatch.
    // After hydration, use the actual client-side language state.
    const langToUse = isClient ? language : 'en';
    return translations[langToUse][key] || translations['en'][key];
  }, [language, isClient]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
