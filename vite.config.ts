import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'

const itemImageDevShim: Plugin = {
  name: 'aobotdb:item-image-dev-shim',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url?.startsWith('/api/items/')) {
        delete req.headers['sec-fetch-dest']
      }
      next()
    })
  },
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    itemImageDevShim,

    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      vercel: { functions: { runtime: 'nodejs26.x' } },
    }),

    tanstackStart(),
    viteReact(),
    tailwindcss(),
  ],
})

export default config
