import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { windowStorage } from '../services/storageService';
import { STORAGE_KEYS } from '../constants';
import { UserCredentials } from '../types';

type AuthContextType = {
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  userExists: boolean;
  signup: (credentials: UserCredentials) => boolean;
  login: (credentials: UserCredentials) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userExists, setUserExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLoading(true);
      const storedAuth = windowStorage.getItem<boolean>(STORAGE_KEYS.IS_AUTHENTICATED) || false;
      const storedCreds = windowStorage.getItem<UserCredentials>(STORAGE_KEYS.USER_CREDENTIALS);
      
      setIsAuthenticated(storedAuth);
      setUserExists(!!storedCreds);

    } catch (e) {
      setError("Failed to initialize authentication state.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback((credentials: UserCredentials): boolean => {
    if (windowStorage.getItem(STORAGE_KEYS.USER_CREDENTIALS)) {
      setError("An account already exists on this device.");
      return false;
    }

    if (windowStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, credentials)) {
      setUserExists(true);
      return login(credentials); // Automatically log in after successful signup
    }
    setError("Could not create account. Your browser may not support local storage.");
    return false;
  }, []);

  const login = useCallback((credentials: UserCredentials): boolean => {
    const storedCreds = windowStorage.getItem<UserCredentials>(STORAGE_KEYS.USER_CREDENTIALS);
    if (!storedCreds) {
      setError("No account found. Please sign up first.");
      return false;
    }

    if (credentials.email === storedCreds.email && credentials.password === storedCreds.password) {
      if (windowStorage.setItem(STORAGE_KEYS.IS_AUTHENTICATED, true)) {
        setIsAuthenticated(true);
        setError(null);
        return true;
      }
      setError("Could not save session. Your browser may not support local storage.");
      return false;
    }
    setError("Invalid email or password.");
    return false;
  }, []);

  const logout = useCallback(() => {
    windowStorage.removeItem(STORAGE_KEYS.IS_AUTHENTICATED);
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, loading, error, userExists, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};