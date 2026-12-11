import React from 'react';
import { Navbar } from './Navbar';
import { useLanguage } from '../i18n';
import { ShieldCheck, Info } from 'lucide-react';

export const Layout = ({ children }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-cream text-soft font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      <footer className="bg-white border-t border-forest/10 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-soft-muted text-center sm:text-left">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-forest flex-shrink-0" />
              <span>{t('footer.disclaimer')}</span>
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-leaf flex-shrink-0" />
              <span>{t('footer.privacy')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
