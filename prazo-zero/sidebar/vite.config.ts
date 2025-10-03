import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'sidebar',
      remotes: {
        home: 'http://localhost:4003/assets/remoteEntry.js',
        inventory: 'http://localhost:4001/assets/remoteEntry.js',
        authentication: 'http://localhost:4000/assets/remoteEntry.js',
        team: 'http://localhost:4004/assets/remoteEntry.js',
        inventory_register: 'http://localhost:4005/assets/remoteEntry.js',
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
});
