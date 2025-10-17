"use client";

import React, { createContext, useState, useMemo, ReactNode, useEffect } from 'react';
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

  const t = (key: keyof (typeof translations)['en']): string => {
    // On the server, or before the client has mounted, always use 'en' to prevent mismatch
    const lang = isClient ? language : 'en';
    return translations[lang][key] || translations['en'][key];
  };

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, isClient]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
