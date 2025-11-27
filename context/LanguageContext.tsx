
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Language } from '../types';

export const languages = {
  en: 'English',
  tl: 'Tagalog',
  ceb: 'Bisaya',
  ilo: 'Ilokano'
};

const translations = {
  en: {
    // Nav
    home: 'Home',
    diary: 'Diary',
    scan: 'Scan',
    history: 'History',
    profile: 'Profile',
    // Home
    greeting: 'Good day',
    weather: 'Weather',
    weatherDesc: 'Forecast & Risks',
    farmDiary: 'Farm Diary',
    trackActivities: 'Track Activities',
    knowledgeBase: 'Knowledge Base',
    viewAll: 'View All',
    // Profile
    language: 'Language',
    selectLanguage: 'Select Language',
    totalScans: 'Total Scans',
    validatedByLgu: 'Validated by LGU',
    accountSecurity: 'Account Security',
    helpSupport: 'Help & Support',
    logOut: 'Log Out',
    version: 'Farmer Aide v1.0.0 (Prototype)',
    // Weather
    pestRisks: 'Potential Pest Risks',
    typhoonPrep: 'Typhoon Preparedness',
    latestNews: 'Latest News',
    // Diary
    addNewEntry: 'Add New Entry',
    recentEntries: 'Recent Entries',
    saveEntry: 'Save Entry'
  },
  tl: {
    home: 'Home',
    diary: 'Talaarawan',
    scan: 'I-scan',
    history: 'Kasaysayan',
    profile: 'Profile',
    greeting: 'Magandang araw',
    weather: 'Panahon',
    weatherDesc: 'Ulat at Panganib',
    farmDiary: 'Talaarawan',
    trackActivities: 'Ilista ang Gawain',
    knowledgeBase: 'Kaalaman',
    viewAll: 'Tingnan Lahat',
    language: 'Wika',
    selectLanguage: 'Pumili ng Wika',
    totalScans: 'Kabuuang Scan',
    validatedByLgu: 'Na-validate ng LGU',
    accountSecurity: 'Seguridad ng Akawnt',
    helpSupport: 'Tulong at Suporta',
    logOut: 'Mag-logout',
    version: 'Farmer Aide v1.0.0 (Prototipo)',
    pestRisks: 'Panganib ng Peste',
    typhoonPrep: 'Paghahanda sa Bagyo',
    latestNews: 'Pinakabagong Balita',
    addNewEntry: 'Magdagdag ng Tala',
    recentEntries: 'Kamakailang Tala',
    saveEntry: 'I-save ang Tala'
  },
  ceb: {
    home: 'Balay',
    diary: 'Diary',
    scan: 'I-scan',
    history: 'Agi',
    profile: 'Profile',
    greeting: 'Maayong adlaw',
    weather: 'Panahon',
    weatherDesc: 'Pagna ug Risgo',
    farmDiary: 'Diary sa Uma',
    trackActivities: 'Listahan sa Buhat',
    knowledgeBase: 'Kahibalo',
    viewAll: 'Tan-awa Tanan',
    language: 'Pinulongan',
    selectLanguage: 'Pagpili og Pinulongan',
    totalScans: 'Tanan nga Scan',
    validatedByLgu: 'Gi-validate sa LGU',
    accountSecurity: 'Seguridad sa Account',
    helpSupport: 'Tabang ug Suporta',
    logOut: 'Log Out',
    version: 'Farmer Aide v1.0.0 (Prototype)',
    pestRisks: 'Risgo sa Peste',
    typhoonPrep: 'Pangandam sa Bagyo',
    latestNews: 'Latest nga Balita',
    addNewEntry: 'Dugang og Entry',
    recentEntries: 'Bag-ong mga Entry',
    saveEntry: 'I-save ang Entry'
  },
  ilo: {
    home: 'Balay',
    diary: 'Listaan',
    scan: 'I-scan',
    history: 'Pakasaritaan',
    profile: 'Profile',
    greeting: 'Naimbag nga aldaw',
    weather: 'Tiempo',
    weatherDesc: 'Pagna ken Risiko',
    farmDiary: 'Listaan sa Talon',
    trackActivities: 'Listaan ti Aramiden',
    knowledgeBase: 'Ammo',
    viewAll: 'Kitaen Amin',
    language: 'Pagsasao',
    selectLanguage: 'Pili ti Pagsasao',
    totalScans: 'Amin nga Scan',
    validatedByLgu: 'Pinasingkedan ti LGU',
    accountSecurity: 'Seguridad ti Account',
    helpSupport: 'Tulong ken Suporta',
    logOut: 'Ag-logout',
    version: 'Farmer Aide v1.0.0 (Prototipo)',
    pestRisks: 'Risiko ti Peste',
    typhoonPrep: 'Panagsagana sa Bagyo',
    latestNews: 'Kabarbaro a Damag',
    addNewEntry: 'Agnayon ti Entry',
    recentEntries: 'Kabarbaro nga Entry',
    saveEntry: 'I-save ti Entry'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || translations['en'][key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};