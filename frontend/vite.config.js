import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import expressApp from './src/backend/app.js';

// Custom Vite server plugin to attach Express backend middleware directly
const expressBackendPlugin = () => ({
  name: 'express-backend-plugin',
  configureServer(server) {
    server.middlewares.use(expressApp);
  }
});

export default defineConfig({
  plugins: [
    react(),
    expressBackendPlugin()
  ],
  server: {
    port: 5173,
    host: true
  }
});
