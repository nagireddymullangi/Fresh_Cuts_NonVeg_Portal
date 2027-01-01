import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('fc_token');
    if (!token) return;
    authApi
      .me()
      .then((u) => {
        setUser(u);
        localStorage.setItem('fc_user', JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem('fc_token');
        localStorage.removeItem('fc_user');
        setUser(null);
      });
  }, []);

  const persistSession = (res) => {
    localStorage.setItem('fc_token', res.token);
    localStorage.setItem('fc_user', JSON.stringify(res.user));
    setUser(res.user);
    setAuthModalOpen(false);
    return res.user;
  };

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await authApi.login({ identifier, password });
      return persistSession(res);
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await authApi.register(payload);
      return persistSession(res);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('fc_token');
    localStorage.removeItem('fc_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        loading,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
