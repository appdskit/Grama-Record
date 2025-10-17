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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  const t = useCallback((key: keyof (typeof translations)['en']): string => {
    // Until the component is mounted, always render with the default language ('en')
    // to ensure server and initial client render match.
    const lang = mounted ? language : 'en';
    return translations[lang][key] || translations['en'][key];
  }, [language, mounted]);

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
