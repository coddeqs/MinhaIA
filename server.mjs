import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleApiRequest,
  sendJson,
  startBackgroundScoutScheduler,
} from './server/apiRouter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3030;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function serveStaticFile(reqUrl, res) {
  if (!fs.existsSync(DIST_DIR)) {
    sendJson(res, 500, {
      ok: false,
      error: 'Pasta dist/ não encontrada. Execute "npm run build" antes de iniciar o servidor.',
    });
    return;
  }

  const parsedPath = decodeURIComponent((reqUrl || '/').split('?')[0]);
  const safeRelative = parsedPath === '/' ? 'index.html' : parsedPath.replace(/^\/+/, '');
  let targetFile = path.resolve(DIST_DIR, safeRelative);

  if (
    !targetFile.startsWith(DIST_DIR + path.sep) &&
    targetFile !== path.join(DIST_DIR, 'index.html')
  ) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    targetFile = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(targetFile).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(targetFile).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const handled = await handleApiRequest(req, res);
  if (handled) return;
  serveStaticFile(req.url, res);
});

server.listen(PORT, HOST, () => {
  startBackgroundScoutScheduler();
  console.log(`[MinhaIA Server + Agente Autônomo] Ativo em http://${HOST}:${PORT}`);
});
