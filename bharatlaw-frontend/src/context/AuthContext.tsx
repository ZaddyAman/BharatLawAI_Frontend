import React, { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import axios from 'axios';
import { setAuthToken, getAuthToken, removeAuthToken, hasAuthToken } from '../utils/secureStorage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const ADMIN_EMAILS = import.meta.env.VITE_ADMIN_EMAILS?.split(',') || [];

interface User {
  id: number;
  email: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  phone_number?: string;
  is_active: boolean;
  email_verified: boolean;
  last_login?: string;
  created_at: string;
  updated_at?: string;
  is_admin?: boolean;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (accessToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  isLoading: boolean;
  // OAuth methods
  handleOAuthCallback: (token: string) => Promise<void>;
  // Admin utilities
  isAdmin: () => boolean;
  isAdminUser: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await axios.get<User>(`${API_BASE_URL}/auth/users/me/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch user:', error);
          removeAuthToken();
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = (accessToken: string) => {
    setAuthToken(accessToken);
    setToken(accessToken);
  };

  const logout = () => {
    removeAuthToken();
    setToken(null);
    setUser(null);
  };

  const handleOAuthCallback = async (token: string) => {
    try {
      login(token);

      // Fetch user data after setting token
      const response = await axios.get<User>(`${API_BASE_URL}/auth/users/me/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to handle OAuth callback:', error);
      throw error;
    }
  };

  // Admin utility functions
  const isAdmin = (): boolean => {
    if (!user) return false;
    return user.is_admin === true || user.role === 'admin' || ADMIN_EMAILS.includes(user.email);
  };

  const isAdminUser = (email: string): boolean => {
    return ADMIN_EMAILS.includes(email);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, setUser, isLoading, handleOAuthCallback, isAdmin, isAdminUser }}>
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
