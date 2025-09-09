import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Se crea una instancia de Axios que se usará para todas las peticiones.
// Esto es una excelente práctica.
const api = axios.create({
  baseURL: API_URL,
});

// El interceptor añade automáticamente el token a TODAS las peticiones.
// Así no tienes que añadirlo manualmente en cada función.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- Funciones de la API ---

export const loginUser = (credentials) => {
  return api.post('/auth/login', credentials);
};

export const registerUser = (userData) => {
  return api.post('/auth/register', userData);
};

// REFACTORIZADO: Ya no necesita recibir el token, el interceptor lo añade solo.
export const getProfile = () => {
  return api.get('/auth/profile');
};

export const updateProfile = (profileData) => {
  return api.put('/auth/update-profile', profileData);
};

// CORREGIDO Y COMPLETADO: Esta es la función que estaba causando el error 404.
// Ahora apunta a la URL correcta y usa la instancia de 'api'.
export const recordHabits = (habitData) => {
  // La URL completa será: http://localhost:5000/api/habits/record
  return api.post('/habits/record', habitData);
};


export default api;
