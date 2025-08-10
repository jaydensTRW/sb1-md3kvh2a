import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  companyId?: string;
  companyName?: string;
  timezone?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  setupCompany: (companyName: string, timezone: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Failed to load stored user:', error);
    }
  };

  const storeUser = async (userData: User) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to store user:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    // Simulate API call - replace with real authentication
    const mockUser: User = {
      id: '1',
      name: 'John Doe',
      email: email,
      role: email.includes('admin') ? 'admin' : 'employee',
      companyId: '1',
      companyName: 'Demo Company',
      timezone: 'America/New_York',
      createdAt: new Date().toISOString(),
    };

    await storeUser(mockUser);
  };

  const signup = async (name: string, email: string, password: string) => {
    // Simulate API call - replace with real authentication
    const mockUser: User = {
      id: Date.now().toString(),
      name,
      email,
      role: 'admin', // First user becomes admin
      createdAt: new Date().toISOString(),
    };

    await storeUser(mockUser);
  };

  const setupCompany = async (companyName: string, timezone: string) => {
    if (!user) throw new Error('No user found');

    const updatedUser: User = {
      ...user,
      companyId: Date.now().toString(),
      companyName,
      timezone,
    };

    await storeUser(updatedUser);
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      login,
      signup,
      setupCompany,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};