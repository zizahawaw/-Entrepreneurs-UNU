import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi, getSessionToken, setSessionToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getSessionToken()));

  useEffect(() => {
    const token = getSessionToken();
    if (!token) return;
    let active = true;
    adminApi
      .me()
      .then((verifiedUser) => {
        if (active) setUser(verifiedUser);
      })
      .catch(() => {
        setSessionToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password, remember = false) => {
    const data = await adminApi.login(email, password, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await adminApi.logout();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const verifiedUser = await adminApi.me();
    setUser(verifiedUser);
    return verifiedUser;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
