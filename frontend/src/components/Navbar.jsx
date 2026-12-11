import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Sprout, LayoutDashboard, Stethoscope, History as HistoryIcon, BookOpen, Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';

export const Navbar = () => {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/diagnose', label: t('nav.diagnose'), icon: Stethoscope },
    { to: '/history', label: t('nav.history'), icon: HistoryIcon },
    { to: '/care-guide', label: t('nav.careGuide'), icon: BookOpen },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-forest/10 shadow-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group" onClick={closeMenu}>
            <div className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
              <Sprout className="w-6 h-6 text-leaf" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-forest block leading-none">
                {t('nav.appName')}
              </span>
              <span className="text-[10px] text-soft-muted tracking-wider uppercase font-semibold">
                AI Plant Health
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-forest/10 text-forest font-semibold'
                      : 'text-soft hover:text-forest hover:bg-forest/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 opacity-80" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right items: Lang Switcher & Mobile menu button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-soft hover:text-forest hover:bg-forest/5 transition focus:outline-none focus:ring-2 focus:ring-forest/20"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-forest/10 bg-white/98 px-4 pt-2 pb-4 space-y-1 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMenu}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition ${
                  isActive
                    ? 'bg-forest text-white'
                    : 'text-soft hover:text-forest hover:bg-forest/5'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};
