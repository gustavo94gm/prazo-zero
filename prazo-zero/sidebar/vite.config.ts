import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';

const getRemoteUrl = (serviceName: string, defaultPort: string) => {
  const envVar = process.env[`VITE_${serviceName.toUpperCase()}_URL`];
  if (envVar) {
    if (envVar.endsWith('remoteEntry.js')) {
      return envVar;
    }
    return envVar.endsWith('/')
      ? `${envVar}remoteEntry.js`
      : `${envVar}/remoteEntry.js`;
  }

  return `http://91.108.125.137:${defaultPort}/remoteEntry.js`;
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'sidebar',
      remotes: {
        home: getRemoteUrl('home', '4003'),
        inventory: getRemoteUrl('inventory', '4001'),
        authentication: getRemoteUrl('authentication', '4000'),
        team: getRemoteUrl('team', '4004'),
        inventory_register: getRemoteUrl('inventory_register', '4005'),
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
  },
  server: {
    cors: {
      origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    },
  },
  preview: {
    cors: {
      origin: '*',
    },
  },
});
