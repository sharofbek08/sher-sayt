const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client();
const verifyToken = async (credential, clientId) => {
  const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
  return ticket.getPayload();
};

// Shared by the standalone Node server and the optional Firebase Function.
async function registerAccount(body, config, dependencies = {}) {
  const verify = dependencies.verifyToken || verifyToken;
  const request = dependencies.request || fetch;
  const failure = (status, error) => ({ status, body: { error } });
  if (!config.googleClientId || !config.botToken || !config.chatId) {
    return failure(503, 'Kirish xabarnomasi serverda hali sozlanmagan.');
  }
  if (body?.consent !== true) {
    return failure(400, 'Emailni yuborish uchun rozilik talab qilinadi.');
  }
  if (typeof body.credential !== 'string' || !body.credential || body.credential.length > 12000) {
    return failure(400, 'Google akkaunt ma’lumoti noto‘g‘ri.');
  }

  let payload;
  try {
    payload = await verify(body.credential, config.googleClientId);
  } catch {
    return failure(401, 'Google akkauntini tasdiqlab bo‘lmadi.');
  }
  if (typeof payload?.email !== 'string' || !payload.email || payload.email.length > 320
      || payload.email_verified !== true || !payload.sub) {
    return failure(401, 'Google akkaunt emaili tasdiqlanmagan.');
  }

  try {
    const response = await request(`https://api.telegram.org/bot${config.botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        chat_id: config.chatId,
        text: `Saytga Google orqali kirildi\nEmail: ${payload.email}`
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) {
      return failure(502, 'Telegram xabari yuborilmadi. Keyinroq qayta urinib ko‘ring.');
    }
  } catch {
    return failure(502, 'Telegram bilan bog‘lanib bo‘lmadi. Keyinroq qayta urinib ko‘ring.');
  }

  return {
    status: 200,
    body: {
      profile: {
        id: payload.sub,
        email: payload.email,
        name: typeof payload.name === 'string' ? payload.name.slice(0, 120) : '',
        picture: typeof payload.picture === 'string' ? payload.picture.slice(0, 2048) : ''
      }
    }
  };
}

module.exports = { registerAccount };
