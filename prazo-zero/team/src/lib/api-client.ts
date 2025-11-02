import axios from 'axios';
import { getAccessToken } from '@prazo-zero/session';

const isProduction = import.meta.env.MODE === 'production';

const api = axios.create({
  baseURL: isProduction
    ? 'https://companies.prazozero.com.br/api'
    : 'http://localhost:3000/api',
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
