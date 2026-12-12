const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const { registerAccount } = require('./registration.cjs');

const config = {
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim(),
  botToken: process.env.TELEGRAM_BOT_TOKEN?.trim(),
  chatId: process.env.TELEGRAM_CHAT_ID?.trim()
};
const allowedOrigins = new Set((process.env.ALLOWED_ORIGINS
  || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3001,https://mohinur.online')
  .split(',').map((origin) => origin.trim()));
const dist = path.resolve(__dirname, '../dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp' };

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function handle(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/register') {
    const origin = req.headers.origin;
    if (origin && !allowedOrigins.has(origin)) return json(res, 403, { error: 'Domen ruxsat etilmagan.' });
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (req.method !== 'POST') return json(res, 405, { error: 'POST talab qilinadi.' });
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return json(res, 415, { error: 'JSON talab qilinadi.' });
    }
    let raw = '';
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 16384) return json(res, 413, { error: 'So‘rov juda katta.' });
      raw += chunk.toString('utf8');
    }
    let body;
    try { body = JSON.parse(raw); } catch { return json(res, 400, { error: 'JSON noto‘g‘ri.' }); }
    const result = await registerAccount(body, config);
    return json(res, result.status, result.body);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Ruxsat etilmagan usul.' });
  // Only built public assets are served; server config and secrets are outside dist.
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return json(res, 400, { error: 'Manzil noto‘g‘ri.' }); }
  const file = path.resolve(dist, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(dist + path.sep)) return json(res, 403, { error: 'Ruxsat yo‘q.' });
  try {
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    json(res, 404, { error: 'Sahifa topilmadi. Avval npm.cmd run build buyrug‘ini bajaring.' });
  }
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(() => {
    if (!res.headersSent) json(res, 500, { error: 'Server xatosi.' });
    else res.end();
  });
});
server.requestTimeout = 30000;
server.listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1', () => {
  console.log(`Sayt/API tayyor: http://localhost:${server.address().port}`);
  if (!config.googleClientId || !config.botToken || !config.chatId) {
    console.log('Kirish uchun functions/.env ichidagi uchta qiymatni to‘ldiring.');
  }
});
