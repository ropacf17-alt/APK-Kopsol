import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  allUsers: User[];
  loading: boolean;
  login: (credential: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  switchRole: (role: UserRole) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUserData = async () => {
    try {
      const users = await api.getEmployees();
      setAllUsers(users);

      const savedUserJson = localStorage.getItem('auth_user');
      if (savedUserJson) {
        const saved = JSON.parse(savedUserJson);
        const currentInDb = users.find((u) => u.id === saved.id || u.employeeId === saved.employeeId);
        if (currentInDb) {
          setUser(currentInDb);
          localStorage.setItem('auth_user', JSON.stringify(currentInDb));
        } else if (users.length > 0) {
          setUser(users[0]);
          localStorage.setItem('auth_user', JSON.stringify(users[0]));
        }
      } else if (users.length > 0) {
        // Default login as Super Admin or First User
        const admin = users.find((u) => u.role === 'SUPER_ADMIN') || users[0];
        setUser(admin);
        localStorage.setItem('auth_user', JSON.stringify(admin));
        localStorage.setItem('auth_token', `token-${admin.id}`);
        setToken(`token-${admin.id}`);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUserData();
  }, []);

  const login = async (credential: string, password: string) => {
    try {
      const res = await api.login(credential, password);
      if (res.success && res.user) {
        setUser(res.user);
        setToken(res.token);
        localStorage.setItem('auth_user', JSON.stringify(res.user));
        localStorage.setItem('auth_token', res.token);
        return { success: true };
      }
      return { success: false, message: 'Login gagal.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Gagal terhubung ke server.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
  };

  const switchRole = async (role: UserRole) => {
    const targetUser = allUsers.find((u) => u.role === role);
    if (targetUser) {
      setUser(targetUser);
      const newToken = `token-${targetUser.id}-${Date.now()}`;
      setToken(newToken);
      localStorage.setItem('auth_user', JSON.stringify(targetUser));
      localStorage.setItem('auth_token', newToken);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        allUsers,
        loading,
        login,
        logout,
        switchRole,
        refreshUserData,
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
