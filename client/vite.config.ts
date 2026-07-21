import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { cloudflare } from "@cloudflare/vite-plugin";

// Client-only app. In local `vite dev` there are no /api functions, so provider calls
// fall back to bundled sample data. On Cloudflare Pages, /api/* is served by the
// Functions in ./functions. To exercise the real functions locally, run:
//   npm run build && npx wrangler pages dev dist
export default defineConfig({
  plugins: [react(), cloudflare()],
  server: { port: 5173 },
})