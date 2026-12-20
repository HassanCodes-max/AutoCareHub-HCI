import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standard Vite + React configuration. No backend proxy is needed because
// AutoCare Hub is a frontend-only prototype that stores data in LocalStorage.
export default defineConfig({
  plugins: [react()],
});
