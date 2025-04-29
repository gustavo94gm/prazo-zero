const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

// Configurações do servidor
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3094', 10);

// Inicialize o aplicativo Next.js
const app = next({ dev: false, hostname, port, conf: { distDir: './.next' } });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, hostname, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
