const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const { registerAccount } = require('./registration.cjs');

const telegramBotToken = defineSecret('TELEGRAM_BOT_TOKEN');
const telegramChatId = defineSecret('TELEGRAM_CHAT_ID');
const googleClientId = defineString('GOOGLE_CLIENT_ID');
const allowedOrigins = new Set([
  'https://mohinur.online', 'https://www.mohinur.online',
  'https://mohinur-uchun-b24af.web.app', 'https://mohinur-uchun-b24af.firebaseapp.com',
  'http://localhost:5173', 'http://127.0.0.1:5173'
]);

// Optional Firebase adapter. The standalone server does not require Blaze.
exports.registerGoogleUser = onRequest({
  region: 'us-central1', secrets: [telegramBotToken, telegramChatId]
}, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const origin = req.headers.origin;
  if (origin && !allowedOrigins.has(origin)) return res.status(403).json({ error: 'Domen ruxsat etilmagan.' });
  if (origin) { res.set('Access-Control-Allow-Origin', origin); res.set('Vary', 'Origin'); }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST talab qilinadi.' });
  const result = await registerAccount(req.body, {
    googleClientId: googleClientId.value().trim(),
    botToken: telegramBotToken.value().trim(),
    chatId: telegramChatId.value().trim()
  });
  return res.status(result.status).json(result.body);
});
