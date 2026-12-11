import React from 'react';
import { useLanguage } from '../i18n';
import { Globe } from 'lucide-react';

export const LanguageSwitcher = () => {
  const { lang, setLang } = useLanguage();

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'kn' : 'en');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-forest/20 bg-white/80 hover:bg-forest/5 text-forest transition shadow-sm hover:border-forest/40"
      aria-label="Toggle language between English and Kannada"
      title="Switch Language / ಭಾಷೆ ಬದಲಾಯಿಸಿ"
    >
      <Globe className="w-3.5 h-3.5 text-forest" />
      <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
    </button>
  );
};
