import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
    lib: {
      entry: './src/single-spa-application.tsx',
      name: 'home',
      formats: ['umd'],
    },
    rollupOptions: {
      external: ['single-spa'],
      output: {
        globals: {
          'single-spa': 'singleSpa',
        },
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'home') {
            return 'home.js';
          }
          return '[name].[hash].js';
        },
      },
    },
  },
  server: {
    cors: {
      origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
    host: '0.0.0.0',
    port: 4003,
    strictPort: false,
  },
  preview: {
    cors: {
      origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
    host: '0.0.0.0',
    port: 4003,
  },
});
