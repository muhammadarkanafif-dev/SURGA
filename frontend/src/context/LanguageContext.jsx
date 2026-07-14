import React, { createContext, useState, useEffect } from 'react';
import id from '../locales/id';
import en from '../locales/en';

const translations = { id, en };

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [locale, setLocale] = useState(() => {
    const saved = localStorage.getItem('locale');
    if (saved) return saved;
    return 'id'; // default Bahasa Indonesia
  });

  useEffect(() => {
    localStorage.setItem('locale', locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const changeLanguage = (lang) => {
    if (translations[lang]) {
      setLocale(lang);
    }
  };

  // Translate helper function
  const t = (key) => {
    const translation = translations[locale];
    if (translation && translation[key]) {
      return translation[key];
    }
    return key; // fallback to key itself
  };

  return (
    <LanguageContext.Provider value={{ locale, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
