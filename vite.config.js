
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    proxy: {
      '/chat': 'http://127.0.0.1:5000',
      '/history': 'http://127.0.0.1:5000',
      '/progress': 'http://127.0.0.1:5000'
    }
  }
})
