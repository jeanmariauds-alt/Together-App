import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  define: { __VERSION__: JSON.stringify(pkg.version), __BUILT__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  build: {
    target: ['es2020', 'safari15'],
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'], supabase: ['@supabase/supabase-js'] } },
    },
  },
})
