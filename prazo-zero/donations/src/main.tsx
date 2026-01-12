import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { setApiBaseUrls } from '@prazo-zero/api';

const isProduction = import.meta.env.MODE === 'production';

setApiBaseUrls({
  PRODUCT_SERVICE: isProduction
    ? 'https://awise.prazozero.com.br/api/v1'
    : 'http://localhost:3003/api/v1',
  AWISE_SERVICE: isProduction
    ? 'https://awise.prazozero.com.br/api/awise'
    : 'http://localhost:3003/api/awise',
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
