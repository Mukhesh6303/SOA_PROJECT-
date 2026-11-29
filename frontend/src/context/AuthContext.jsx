import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('precision_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('precision_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError, showInfo } = useToast();

  const handleUnauthorized = useCallback(() => {
    setToken(null);
    setUser(null);
    showError('Session expired or unauthorized. Please log in again.');
  }, [showError]);

  useEffect(() => {
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [handleUnauthorized]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const data = await authApi.login(credentials);
      if (data.token) {
        localStorage.setItem('precision_token', data.token);
        const userData = {
          userId: data.userId,
          name: data.name,
          email: data.email,
          role: data.role,
          status: data.status,
        };
        localStorage.setItem('precision_user', JSON.stringify(userData));
        setToken(data.token);
        setUser(userData);
        showSuccess(`Welcome back, ${data.name || data.email}!`);
        return { success: true, user: userData };
      } else {
        showInfo(data.message || 'Login completed.');
        return { success: false, message: data.message };
      }
    } catch (err) {
      showError(err.message || 'Login failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData) => {
    setLoading(true);
    try {
      const data = await authApi.register(registerData);
      if (data.token) {
        localStorage.setItem('precision_token', data.token);
        const userData = {
          userId: data.userId,
          name: data.name,
          email: data.email,
          role: data.role,
          status: data.status,
        };
        localStorage.setItem('precision_user', JSON.stringify(userData));
        setToken(data.token);
        setUser(userData);
        showSuccess('Account created successfully!');
        return { success: true, autoLogin: true, user: userData };
      } else {
        // Pending approval (e.g. Technician)
        showSuccess(data.message || 'Registration submitted for review.');
        return { success: true, autoLogin: false, message: data.message };
      }
    } catch (err) {
      showError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('precision_token');
    localStorage.removeItem('precision_user');
    setToken(null);
    setUser(null);
    showInfo('Logged out successfully.');
  };

  const isAuthenticated = Boolean(token && user);
  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';
  const isCustomer = user?.role === 'CUSTOMER';

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated,
        isAdmin,
        isTechnician,
        isCustomer,
        login,
        register,
        logout,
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
