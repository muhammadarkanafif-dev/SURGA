import React, { createContext, useState, useEffect, useContext } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { connectSocket, disconnectSocket } from '../socket/socketClient';

export const AuthContext = createContext(null);

// Web fallback — SecureStore tidak tersedia di web, pakai localStorage
const storage = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },
  async setItem(key, value) {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    return SecureStore.setItemAsync(key, value);
  },
  async removeItem(key) {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    return SecureStore.deleteItemAsync(key);
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const savedToken = await storage.getItem('surga_token');
        const savedUser = await storage.getItem('surga_user');
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
          connectSocket(savedToken);
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = async (jwtToken, userData) => {
    try {
      await storage.setItem('surga_token', jwtToken);
      await storage.setItem('surga_user', JSON.stringify(userData));
      setToken(jwtToken);
      setUser(userData);
      connectSocket(jwtToken);
    } catch (e) {
      throw new Error('Gagal menyimpan sesi login. Coba restart aplikasi.');
    }
  };

  const logout = async () => {
    disconnectSocket();
    setToken(null);
    setUser(null);
    await storage.removeItem('surga_token');
    await storage.removeItem('surga_user');
  };

  const updateUser = async (userData) => {
    setUser(userData);
    await storage.setItem('surga_user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        loading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
