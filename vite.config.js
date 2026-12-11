import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async ({ command, mode, isPreview }) => {
  const plugins = [react(), tailwindcss()]
  if (command === 'serve' && !isPreview && mode === 'editorial-preview') {
    const { editorialPreview } = await import('./scripts/editorial-preview.mjs')
    plugins.push(editorialPreview())
  }
  return { plugins }
})
