const test = require('node:test');
const assert = require('node:assert/strict');
const { registerAccount } = require('./registration.cjs');

const config = { googleClientId: 'test-client', botToken: 'test-token', chatId: '123' };
const account = { sub: 'google-user', email: 'person@example.com', email_verified: true, name: 'Private Name' };
const input = { credential: 'signed-google-token', consent: true };

test('requires explicit consent before verifying or sending anything', async () => {
  const forbidden = () => { throw new Error('Unexpected external call'); };
  const result = await registerAccount({ ...input, consent: false }, config, {
    verifyToken: forbidden, request: forbidden
  });
  assert.equal(result.status, 400);
});

test('sends only verified Google email, never the browser-supplied email, name or token', async () => {
  let sent;
  const result = await registerAccount({ ...input, email: 'forged@example.com' }, config, {
    verifyToken: async (token, audience) => {
      assert.equal(token, input.credential);
      assert.equal(audience, config.googleClientId);
      return account;
    },
    request: async (url, options) => {
      assert.equal(url, 'https://api.telegram.org/bottest-token/sendMessage');
      sent = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true }) };
    }
  });
  assert.equal(result.status, 200);
  assert.equal(result.body.profile.email, account.email);
  assert.deepEqual(sent, { chat_id: '123', text: 'Saytga Google orqali kirildi\nEmail: person@example.com' });
});

test('invalid signature and unverified email cannot trigger a Telegram message', async () => {
  let sends = 0;
  for (const verifier of [async () => { throw new Error('Invalid signature'); },
    async () => ({ ...account, email_verified: false })]) {
    const result = await registerAccount(input, config, {
      verifyToken: verifier, request: async () => { sends++; }
    });
    assert.equal(result.status, 401);
    assert.equal(result.body.profile, undefined);
  }
  assert.equal(sends, 0);
});

test('Telegram errors and timeouts do not return a successful registration', async () => {
  for (const request of [
    async () => ({ ok: false, json: async () => ({ ok: false }) }),
    async () => ({ ok: true, json: async () => ({ ok: false }) }),
    async () => { throw new Error('Timed out'); }
  ]) {
    const result = await registerAccount(input, config, { verifyToken: async () => account, request });
    assert.equal(result.status, 502);
    assert.equal(result.body.profile, undefined);
  }
});

test('missing server settings and empty credentials fail clearly', async () => {
  assert.equal((await registerAccount(input, { ...config, chatId: '' })).status, 503);
  assert.equal((await registerAccount({ ...input, credential: '' }, config)).status, 400);
});
