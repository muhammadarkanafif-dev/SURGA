import React, { createContext, useState, useEffect } from 'react';
import { connectSocket, disconnectSocket } from '../socket/socketClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Inisialisasi status autentikasi dari localStorage saat load pertama kali
    const savedToken = localStorage.getItem('surga_token');
    const savedUser = localStorage.getItem('surga_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Connect socket saat refresh halaman dan masih login
      connectSocket(savedToken);
    }
    setLoading(false);
  }, []);

  const login = (jwtToken, userData) => {
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('surga_token', jwtToken);
    localStorage.setItem('surga_user', JSON.stringify(userData));
    // Connect socket saat login
    connectSocket(jwtToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('surga_token');
    localStorage.removeItem('surga_user');
    // Disconnect socket saat logout
    disconnectSocket();
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('surga_user', JSON.stringify(userData));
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
