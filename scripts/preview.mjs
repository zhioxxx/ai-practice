import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';
import { loadArticles } from './content.mjs';
import { renderSite } from '../site/render.mjs';

const articles = await loadArticles(fileURLToPath(new URL('../content/articles/', import.meta.url)));
const routes = new Set([...renderSite(articles).keys(), 'assets/style.css', 'assets/archive.js']);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = url.pathname.slice(1).replace(/(^|\/)$/, '$1index.html');
  if (!routes.has(route)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL('../dist/' + route, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(route)] + '; charset=utf-8' }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + server.address().port + '/');
});
