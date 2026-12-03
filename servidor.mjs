// Servidor autocontenido para publicar el juego y el multijugador en Render.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { handleNet } from './red.mjs';

const game = fileURLToPath(new URL('./juego.html', import.meta.url));
const port = Number(process.env.PORT || 5173);
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/net/')) return await handleNet(req, res, url);
    if ((url.pathname === '/' || url.pathname === '/juego.html') && (req.method === 'GET' || req.method === 'HEAD')) {
      const data = await readFile(game);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } else { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('No encontrado'); }
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    if (!res.writableEnded) res.end('Error del servidor');
  }
});
server.listen(port, '0.0.0.0', () => console.log(`Juego listo en el puerto ${port}`));
