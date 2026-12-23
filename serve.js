// Tiny static file server for local review — zero dependencies.
// Supports /ar/, legacy Base44 aliases, 404.html, WebP/WOFF2, and mock POST /contact.php.
// Usage: node serve.js [port]
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.argv[2] || 4174);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const aliases = {
  '/Home': '/index.html',
  '/home': '/index.html',
  '/About': '/about.html',
  '/about': '/about.html',
  '/Services': '/services.html',
  '/services': '/services.html',
  '/QBA-Courses': '/qba-courses.html',
  '/qba-courses': '/qba-courses.html',
  '/Contact': '/contact.html',
  '/contact': '/contact.html',
  '/ar': '/ar/index.html',
  '/ar/': '/ar/index.html'
};

function handleContactMock(req, res) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 64 * 1024) req.destroy();
  });
  req.on('end', () => {
    let data = {};
    try {
      data = JSON.parse(body || '{}');
    } catch (_) {
      res.writeHead(400, { 'Content-Type': types['.json'] });
      return res.end(JSON.stringify({ ok: false, message: 'Invalid JSON payload.' }));
    }
    if (data.website) {
      res.writeHead(200, { 'Content-Type': types['.json'] });
      return res.end(JSON.stringify({ ok: true, mode: 'local-preview', message: 'Thank you!' }));
    }
    if (!data.name || !data.email || !data.phone || !data.service) {
      res.writeHead(422, { 'Content-Type': types['.json'] });
      return res.end(JSON.stringify({ ok: false, message: 'Please complete all required fields.' }));
    }
    res.writeHead(200, { 'Content-Type': types['.json'] });
    res.end(
      JSON.stringify({
        ok: true,
        mode: 'local-preview',
        message: "[Local preview] Inquiry validated successfully. On production (Hostinger), this is sent via SMTP to info@lifebuoyaba.com."
      })
    );
  });
}

http
  .createServer((req, res) => {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);

    if (p === '/contact.php' && req.method === 'POST') {
      return handleContactMock(req, res);
    }

    if (p === '/') p = '/index.html';
    if (aliases[p]) p = aliases[p];
    if (!p.endsWith('/') && !path.extname(p)) p += '.html';
    if (p.endsWith('/')) p += 'index.html';

    const file = path.resolve(root, p.replace(/^\/+/, ''));
    if (!file.startsWith(root)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('Forbidden');
    }

    fs.readFile(file, (err, data) => {
      if (err) {
        const notFoundPage = path.join(root, '404.html');
        if (fs.existsSync(notFoundPage)) {
          res.writeHead(404, { 'Content-Type': types['.html'] });
          return res.end(fs.readFileSync(notFoundPage));
        }
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        return res.end('Not found: ' + p);
      }
      res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => console.log(`Lifebuoy ABA LLC preview: http://127.0.0.1:${port}/`));
