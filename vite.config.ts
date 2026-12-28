import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom', // simula un navegador
    setupFiles: './tests/helpers/setup.ts',
    coverage: {
      include: ['src/**/*.{ts,tsx}', 'api/**/*.ts'], // también lo que ningún test usa
    },
  },
})
