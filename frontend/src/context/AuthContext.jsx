import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getProfile } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      /*getProfile(token)
        .then(response => {
          setUser(response.data.user);
          localStorage.setItem('token', token);
        })
        .catch(error => {
          console.error('Error obteniendo perfil:', error);
          logout();
        })
        .finally(() => setLoading(false));*/
        setLoading(false);
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (credentials) => {
    try {
      const response = await loginUser(credentials);
      const { token, user: userData } = response.data;
      
      // Guardar token en estado y localStorage
      setToken(token);
      setUser({ ...userData, token }); // ← Asegúrate de incluir el token
      localStorage.setItem('token', token);
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await registerUser(userData);
      const { token: newToken, user: userDataFromResponse } = response.data;
      setToken(newToken);
      setUser(userDataFromResponse);
      localStorage.setItem('token', newToken);

      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    console.log('Usuario cerró sesión exitosamente');
  };

  const value = {
    user,
    token,
    setUser,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

  
};