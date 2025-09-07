import axios from 'axios';

const API_URL = 'http://localhost:5000/api';


// ... otras funciones como loginUser, registerUser ...

export const recordHabits = (habitData, token) => {
  return axios.post(`${API_URL}/habits`, habitData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};


const api = axios.create({
  baseURL: API_URL,
});

// Interceptor para agregar el token a las requests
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

export const loginUser = (credentials) => {
  return api.post('/auth/login', credentials);
};

export const registerUser = (userData) => {
  return api.post('/auth/register', userData);
};

export const getProfile = (token) => {
  return api.get('/auth/profile', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export default api;