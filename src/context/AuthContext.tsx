import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: Role;
  isLoading: boolean;
  login: (email: string, role?: Role) => Promise<void>;
  register: (name: string, email: string, role?: Role) => Promise<void>;
  logout: () => void;
  quickSwitchRole: (targetRole: Role) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_ADMIN_EMAIL = 'admin@novamart.com';
const DEMO_USER_EMAIL = 'sarah.customer@novamart.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize with persisted session or default to Customer for intuitive shopping experience
  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedUser = localStorage.getItem('novamart_user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          // Default login with demo customer
          const result = await api.login(DEMO_USER_EMAIL, 'user');
          setUser(result.user);
          localStorage.setItem('novamart_user', JSON.stringify(result.user));
        }
      } catch (err) {
        console.error('Failed to initialize user session:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, role?: Role) => {
    setIsLoading(true);
    try {
      const result = await api.login(email, role);
      setUser(result.user);
      localStorage.setItem('novamart_user', JSON.stringify(result.user));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, role?: Role) => {
    setIsLoading(true);
    try {
      const result = await api.register({ name, email, role: role || 'user' });
      setUser(result.user);
      localStorage.setItem('novamart_user', JSON.stringify(result.user));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('novamart_user');
  };

  const quickSwitchRole = async (targetRole: Role) => {
    setIsLoading(true);
    try {
      const targetEmail = targetRole === 'admin' ? DEMO_ADMIN_EMAIL : DEMO_USER_EMAIL;
      const result = await api.login(targetEmail, targetRole);
      setUser(result.user);
      localStorage.setItem('novamart_user', JSON.stringify(result.user));
    } catch (e) {
      console.error('Quick switch failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const role: Role = user?.role || 'user';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoading,
        login,
        register,
        logout,
        quickSwitchRole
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
