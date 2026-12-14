import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { publicFiles, root } from './assets.js';
import { settlementRoutes } from './settlement/routes.js';

const types = {'.js':'text/javascript','.css':'text/css','.html':'text/html',
  '.svg':'image/svg+xml','.webp':'image/webp','.wav':'audio/wav','.json':'application/json'};

export function createApp() {
  const files = new Set([...publicFiles, 'index.html', 'winter-sw.js', 'refresh.html']);
  return createServer(async (req, res) => {
    const path = req.url.split('?')[0].slice(1) || 'index.html';
    function send(status, data = '', type = 'application/json') {
      res.writeHead(status, {'Content-Type':type,'X-Content-Type-Options':'nosniff',
        'Cache-Control':'no-store'});
      res.end(data);
    }
    try {
      if (path.startsWith('api/v1/settlement/')) return await settlementRoutes(req, path, send);
      if (!files.has(path)) return send(404);
      if (!['GET','HEAD'].includes(req.method)) return send(405);
      const bytes = await readFile(new URL(path, root));
      const type = types[extname(path)];
      if (type === 'audio/wav') {
        res.setHeader('Accept-Ranges','bytes');
        const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
        if (range) {
          const start = Number(range[1]);
          const end = Math.min(Number(range[2] || bytes.length-1), bytes.length-1);
          if (start > end) {
            res.setHeader('Content-Range','bytes */'+bytes.length);
            return send(416);
          }
          res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
          res.setHeader('Content-Length',end-start+1);
          return send(206,bytes.subarray(start,end+1),type);
        }
      }
      res.setHeader('Content-Length',bytes.length);
      send(200,bytes,type);
    } catch { if (!res.headersSent) send(500); }
  });
}
