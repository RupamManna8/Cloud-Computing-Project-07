import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('pixelforge_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current authenticated user profile
  const checkAuth = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        setStats(res.data.stats);
        localStorage.setItem('pixelforge_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      setUser(null);
      setStats(null);
      localStorage.removeItem('pixelforge_user');
      localStorage.removeItem('pixelforge_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      setUser(res.data.user);
      if (res.data.token) {
        localStorage.setItem('pixelforge_token', res.data.token);
      }
      localStorage.setItem('pixelforge_user', JSON.stringify(res.data.user));
      await checkAuth();
      return res.data;
    }
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    if (res.data.success) {
      setUser(res.data.user);
      if (res.data.token) {
        localStorage.setItem('pixelforge_token', res.data.token);
      }
      localStorage.setItem('pixelforge_user', JSON.stringify(res.data.user));
      await checkAuth();
      return res.data;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // ignore
    } finally {
      setUser(null);
      setStats(null);
      localStorage.removeItem('pixelforge_token');
      localStorage.removeItem('pixelforge_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        loading,
        login,
        register,
        logout,
        refreshAuth: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

