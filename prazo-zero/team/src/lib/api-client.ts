import axios from 'axios';

const isProduction = import.meta.env.MODE === 'production';

const api = axios.create({
  baseURL: isProduction
    ? 'https://companies.prazozero.com.br/api'
    : 'http://localhost:3000/api',
  withCredentials: true,
});

export default api;
