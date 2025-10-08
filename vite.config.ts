// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // ⚠️ đổi 126v-agency-lead-analyzer thành TÊN REPO của bạn
  base: '/126v-agency-lead-analyzer/',
})
