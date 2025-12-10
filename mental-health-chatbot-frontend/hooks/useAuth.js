'use client';

import { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  isAuthenticated as checkIsAuthenticated, 
  setToken, 
  setUser, 
  removeToken, 
  removeUser,
  getUser
} from '../lib/auth';
// CORRECTED IMPORT: Remove the curly braces
import apiClient from '../lib/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      if (checkIsAuthenticated()) {
        const localUser = getUser();
        if (localUser) {
          setUserState(localUser);
          setIsAuthenticated(true);
        } else {
          await fetchUserProfile();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userData = await apiClient.getProfile();
      setUserState(userData);
      setUser(userData);
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      logout();
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await apiClient.login(email, password);
      
      if (response.token) {
        setToken(response.token);
        const userData = { id: response._id, name: response.name, email: response.email };
        setUser(userData);
        setUserState(userData);
        setIsAuthenticated(true);
        console.log(`User logged in successfully: ${userData.name}`);
        router.push('/');
        return { success: true };
      } else {
        throw new Error('Login failed: No token received');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await apiClient.register(name, email, password);
      
      if (response.token) {
        setToken(response.token);
        const userData = { id: response._id, name: response.name, email: response.email };
        setUser(userData);
        setUserState(userData);
        setIsAuthenticated(true);
        console.log(`User registered successfully: ${userData.name}`);
        router.push('/');
        return { success: true };
      } else {
        throw new Error('Registration failed: No token received');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeToken();
    removeUser();
    setUserState(null);
    setIsAuthenticated(false);
    setError(null);
    router.push('/login');
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    clearError: () => setError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
