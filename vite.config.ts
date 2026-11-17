import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
// @ts-expect-error modulo ESM do servidor local
import { handleApiRequest, startBackgroundScoutScheduler } from './server/apiRouter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function minhaIaLocalBridge(): Plugin {
  return {
    name: 'minha-ia-local-bridge',
    configureServer(server) {
      startBackgroundScoutScheduler();
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/')) {
          const handled = await handleApiRequest(req, res);
          if (handled) return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), minhaIaLocalBridge()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3030,
    open: false,
  },
});
