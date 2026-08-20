import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    /**
     * The footer used `new Date().getFullYear()` at render time. Once the page
     * is prerendered to static HTML that value is frozen at build time anyway,
     * so it would silently mismatch after New Year. Making it an explicit
     * build-time constant makes that behaviour intentional and visible.
     */
    __BUILD_YEAR__: JSON.stringify(String(new Date().getFullYear())),
  },
})
