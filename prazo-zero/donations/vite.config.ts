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
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'process.env': JSON.stringify({}),
    process: JSON.stringify({}),
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    minify: false,
    rollupOptions: {
      input: {
        donations: './src/single-spa-application.tsx',
      },
      external: ['single-spa'],
      output: {
        format: 'umd',
        name: 'donations',
        exports: 'named',
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
        globals: {
          'single-spa': 'singleSpa',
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
    port: 4006,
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
    port: 4006,
    allowedHosts: ['donations.prazozero.com.br', 'app.prazozero.com.br'],
  },
});
