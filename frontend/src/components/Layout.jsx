import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout,
  LayoutDashboard,
  ThermometerSun,
  Grid,
  BookOpen,
  Truck,
  FileText,
  Bell,
  LogOut,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INDIAN_LANGUAGES } from '../locales/languages';
import VoiceAssistant from './VoiceAssistant';

export default function Layout({ children }) {
  const { t, i18n } = useTranslation();
  const { user, logout, demoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role = user?.role || 'Farmer';

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, roles: ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'] },
    { to: '/greenhouse', label: t('nav.greenhouse'), icon: ThermometerSun, roles: ['Farmer', 'Nursery Owner', 'Administrator'] },
    { to: '/nursery', label: t('nav.nursery'), icon: Grid, roles: ['Farmer', 'Nursery Owner', 'Administrator'] },
    { to: '/crop-guide', label: t('nav.cropGuide'), icon: BookOpen, roles: ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'] },
    { to: '/cold-chain', label: t('nav.coldChain'), icon: Truck, roles: ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'] },
    { to: '/reports', label: t('nav.reports'), icon: FileText, roles: ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'] },
    { to: '/alerts', label: t('nav.alerts'), icon: Bell, roles: ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'] },
  ].filter((item) => item.roles.includes(role));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <NavLink to="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow">
                <Sprout className="h-6 w-6" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-slate-900">AgriSmart 360</span>
                {demoMode && (
                  <span className="ml-2 hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 sm:inline-block">
                    DEMO MODE
                  </span>
                )}
              </div>
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            {/* Compact Language Switcher */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              <Globe className="h-4 w-4 text-emerald-700" />
              <select
                value={i18n.language}
                onChange={(e) => i18n.changeLanguage(e.target.value)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none sm:text-sm"
              >
                {INDIAN_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {user && (
              <div className="hidden items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 sm:flex">
                <span className="text-xs font-extrabold text-emerald-900">{user.name}</span>
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                  {user.role}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <nav className="sticky top-20 space-y-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-bold transition ${
                      isActive
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Slide-down Menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-x-0 top-[65px] z-40 border-b border-slate-200 bg-white p-4 shadow-xl lg:hidden">
            <nav className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold ${
                        isActive ? 'bg-emerald-700 text-white' : 'bg-slate-50 text-slate-700'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Floating Voice Assistant */}
      <VoiceAssistant />
    </div>
  );
}
