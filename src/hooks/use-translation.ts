
'use client';

import { useState, useEffect, useCallback } from 'react';
import { translations, TranslationKey } from '@/lib/translations';

const LANGUAGE_STORAGE_KEY = 'user-preferred-language';

export function useTranslation() {
  const [language, setLanguage] = useState('English');

  useEffect(() => {
    // This effect runs on the client-side
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'English';
    setLanguage(storedLanguage);

    const handleStorageChange = () => {
      const newLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'English';
      setLanguage(newLanguage);
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Custom event to handle changes within the same tab
    window.addEventListener('languageChange', handleStorageChange);


    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('languageChange', handleStorageChange);
    };
  }, []);

  const t = useCallback((key: TranslationKey): string => {
    const langTyped = language as keyof typeof translations;
    if (translations[langTyped] && translations[langTyped][key]) {
      return translations[langTyped][key];
    }
    // Fallback to English if translation is not found
    return translations['English'][key] || key;
  }, [language]);

  return { t, language };
}
