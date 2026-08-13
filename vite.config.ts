import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // The staff dashboard is a local-only prototype guarded by a client-side
  // password. Unless it is explicitly enabled, swap it for a redirect stub so
  // none of its code (or that password) is emitted into a public build.
  const adminEnabled = env.VITE_ENABLE_ADMIN === 'true' || mode !== 'production'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Array form so the admin swap can match the relative specifier by regex.
      alias: [
        { find: /^@\//, replacement: `${fileURLToPath(new URL('./src', import.meta.url))}/` },
        ...(adminEnabled ? [] : [{ find: /\.\/admin\/AdminApp$/, replacement: src('admin/AdminDisabled') }]),
      ],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
  }
})
