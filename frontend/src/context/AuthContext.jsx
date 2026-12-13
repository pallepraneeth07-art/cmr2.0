import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const ROLES = ['Farmer', 'Nursery Owner', 'Driver', 'Storage Owner', 'Administrator'];

export function AuthProvider({ children }) {
  const { i18n } = useTranslation();
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('agrismart_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [demoMode, setDemoMode] = useState(() => localStorage.getItem('agrismart_demo_mode') !== 'false');

  useEffect(() => {
    if (user?.language && user.language !== i18n.language) {
      i18n.changeLanguage(user.language);
    }
  }, [user, i18n]);

  const persistSession = (userObj, token) => {
    localStorage.setItem('agrismart_user', JSON.stringify(userObj));
    if (token) localStorage.setItem('agrismart_token', token);
    setUser(userObj);
  };

  const loginWithRoleDemo = async (role = 'Farmer', language = i18n.language) => {
    const res = await api.login({ role });
    const updatedUser = { ...res.user, language: language || res.user.language || 'en' };
    persistSession(updatedUser, res.token);
    if (updatedUser.language) i18n.changeLanguage(updatedUser.language);
    return updatedUser;
  };

  const loginWithCredentials = async ({ phone, role }) => {
    const res = await api.login({ phone, role });
    persistSession(res.user, res.token);
    return res.user;
  };

  const registerAccount = async (payload) => {
    const res = await api.register(payload);
    persistSession(res.user, res.token);
    return res.user;
  };

  const toggleDemoMode = (enabled) => {
    setDemoMode(enabled);
    localStorage.setItem('agrismart_demo_mode', String(enabled));
  };

  const logout = () => {
    localStorage.removeItem('agrismart_user');
    localStorage.removeItem('agrismart_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        demoMode,
        toggleDemoMode,
        loginWithRoleDemo,
        loginWithCredentials,
        registerAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
