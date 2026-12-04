import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi, getSessionToken, setSessionToken, isDemoMode, setDemoMode } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getSessionToken()) || isDemoMode());

  useEffect(() => {
    setDemoMode(false);
    if (!getSessionToken()) return;
    let active = true;
    adminApi
      .me()
      .then((verifiedUser) => {
        if (active) setUser(verifiedUser);
      })
      .catch(() => {
        setSessionToken(null);
        setDemoMode(false);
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

  const enterDemoMode = useCallback(async () => {
    setDemoMode(true);
    const demoUser = await adminApi.me();
    setUser(demoUser);
    return demoUser;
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
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isDemo: isDemoMode(),
        login,
        enterDemoMode,
        logout,
        refreshUser
      }}
    >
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
