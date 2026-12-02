import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    root: 'src',
    base: env.VITE_BASE,
    plugins: [vue()],
    build: {
      outDir: '../dist',
      emptyOutDir: true,
    },
  }
})
