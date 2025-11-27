import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // 1. Load user from LocalStorage on app start
  useEffect(() => {
    const storedUser = localStorage.getItem('farmer_app_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user", e);
        localStorage.removeItem('farmer_app_user');
      }
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    // 2. Save user to LocalStorage on login
    localStorage.setItem('farmer_app_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    // 3. Clear user from LocalStorage on logout
    localStorage.removeItem('farmer_app_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};