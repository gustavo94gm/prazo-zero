import axios from 'axios';
import { sessionStore } from './session-store';
import { UserSession } from './types';

const sessionClient = axios.create({
  baseURL: '/api/v1/session', // This should be configured based on the environment
});

sessionClient.interceptors.request.use((config) => {
  const session = sessionStore.get();
  if (session?.session.token) {
    config.headers.Authorization = `Bearer ${session.session.token}`;
  }
  return config;
});

sessionClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const session = sessionStore.get();
      if (session?.session.refreshToken) {
        try {
          // Assuming an endpoint to refresh the token
          const { data } = await axios.post('/api/v1/auth/refresh', {
            refreshToken: session.session.refreshToken,
          });

          const newSession: UserSession = {
            ...session,
            session: {
              ...session.session,
              token: data.accessToken,
              refreshToken: data.refreshToken,
              expiresAt: new Date(Date.now() + data.expiresIn * 1000),
            },
          };
          sessionStore.set(newSession);

          axios.defaults.headers.common['Authorization'] =
            'Bearer ' + data.accessToken;
          return sessionClient(originalRequest);
        } catch (refreshError) {
          sessionStore.clear();
          // Redirect to login or handle error
          return Promise.reject(refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default sessionClient;
