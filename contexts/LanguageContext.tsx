import React, { createContext, useState, useCallback, ReactNode, useEffect, FC } from 'react';

export type Language = 'en' | 'vi';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, replacements?: Record<string, string>) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

// Fix: Explicitly type LanguageProvider as a React.FC to resolve a TypeScript error where children props were not being recognized.
export const LanguageProvider: FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('vi'); // Default to Vietnamese
  const [translations, setTranslations] = useState<Record<Language, Record<string, string>> | null>(null);

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const [enResponse, viResponse] = await Promise.all([
          fetch('./translations/en.json'),
          fetch('./translations/vi.json')
        ]);
        const en = await enResponse.json();
        const vi = await viResponse.json();
        setTranslations({ en, vi });
      } catch (error) {
        console.error("Failed to load translation files:", error);
      }
    };
    fetchTranslations();
  }, []);

  const t = useCallback((key: string, replacements: Record<string, string> = {}): string => {
    if (!translations) {
      return key; 
    }
    let translation = translations[language][key] || key;
    Object.keys(replacements).forEach(placeholder => {
        const regex = new RegExp(`{{${placeholder}}}`, 'g');
        translation = translation.replace(regex, replacements[placeholder]);
    });
    return translation;
  }, [language, translations]);

  if (!translations) {
    return null; // Render nothing until translations are loaded
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};