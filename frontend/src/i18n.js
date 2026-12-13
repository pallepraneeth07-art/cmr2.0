import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import te from './locales/te.json';
import hi from './locales/hi.json';
import { buildStubResources } from './locales/stubs';
import { getLanguageMeta } from './locales/languages';

const savedLang = typeof window !== 'undefined' ? localStorage.getItem('agrismart_lang') || 'en' : 'en';

const stubResources = buildStubResources();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    te: { translation: te },
    hi: { translation: hi },
    ...stubResources,
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function applyDocumentDirection(langCode) {
  const meta = getLanguageMeta(langCode);
  if (typeof document !== 'undefined') {
    document.documentElement.dir = meta.dir || 'ltr';
    document.documentElement.lang = langCode;
  }
}

applyDocumentDirection(savedLang);

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('agrismart_lang', lng);
  }
  applyDocumentDirection(lng);
});

export default i18n;
