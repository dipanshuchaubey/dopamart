import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { setAuthToken, getAuthToken, registerUser } from '../api/client';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        // Show splash screen beautiful animations for a moment
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const storedToken = getAuthToken();
        if (storedToken) {
          setIsAuthenticated(true);
          // Update last_login_at for returning users (fire-and-forget)
          registerUser().catch(err => console.warn('User registration (stored token):', err));
        } else {
          // Attempt silent login
          try {
            const response: any = await invoke('sign_in_with_google', { silent: true });
            let token = null;
            if (typeof response === 'string') {
              token = response;
            } else if (response && typeof response.token === 'string') {
              token = response.token;
            }
            
            if (token) {
              setAuthToken(token);
              setIsAuthenticated(true);
              // Register/update user in DB (fire-and-forget — don't block auth)
              registerUser().catch(err => console.warn('User registration (silent):', err));
            } else {
              setIsAuthenticated(false);
            }
          } catch (e) {
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error("Auth check failed", error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async () => {
    try {
      setIsLoading(true);
      const response: any = await invoke('sign_in_with_google', { silent: false });
      let token = null;
      if (typeof response === 'string') {
        token = response;
      } else if (response && typeof response.token === 'string') {
        token = response.token;
      }
      
      if (token) {
        setAuthToken(token);
        setIsAuthenticated(true);
        // Register/update user in DB (fire-and-forget — don't block login flow)
        registerUser().catch(err => console.warn('User registration (login):', err));
      } else {
        console.error("Login response did not contain a valid token:", response);
      }
    } catch (e) {
      console.error("Login failed", e);
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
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
