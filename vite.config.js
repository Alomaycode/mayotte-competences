import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // Site servi à la racine du domaine sur Azure Static Web Apps
  base: '/'
})
