import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // כל בקשה שמתחילה ב-/api מועברת לשרת ה-Node שלנו.
    // כך הקליינט יכול פשוט לקרוא ל-fetch('/api/...')
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
