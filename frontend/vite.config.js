import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/predict': 'http://localhost:8000',
      '/user-score': 'http://localhost:8000',
      '/redeem-reward': 'http://localhost:8000',
      '/confirm-prediction': 'http://localhost:8000',
      '/recycling-centers': 'http://localhost:8000',
      '/places': 'http://localhost:8000',
      '/add-center': 'http://localhost:8000',
      '/verify-disposal': 'http://localhost:8000',
      '/heatmap': 'http://localhost:8000',
      '/partners': 'http://localhost:8000',
    }
  }
})

