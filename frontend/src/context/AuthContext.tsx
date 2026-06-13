import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../api/client';

interface User {
  username: string;
  email: string;
  role: 'Admin' | 'Faculty' | 'Student';
  refId: number | null;
  firstName?: string;
  lastName?: string;
  department?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('cc_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/api/auth/profile');
      setUser(res.data);
    } catch {
      localStorage.removeItem('cc_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    const res = await api.post('/api/auth/login', { username, password });
    const { token: newToken, role, username: uname, email, refId } = res.data;
    localStorage.setItem('cc_token', newToken);
    setToken(newToken);
    setUser({ username: uname, email, role, refId });
    // Fetch full profile
    try {
      const profileRes = await api.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${newToken}` },
      });
      setUser(profileRes.data);
    } catch {
      // Profile fetch failed, use basic data from login
    }
  };

  const register = async (username: string, email: string, password: string, role: string) => {
    await api.post('/api/auth/register', { username, email, password, role });
  };

  const logout = () => {
    localStorage.removeItem('cc_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
