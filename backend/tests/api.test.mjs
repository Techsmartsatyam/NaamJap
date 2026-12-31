import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../dist/app.js';
import { dbRepo } from '../dist/repositories/jsonStore.js';

let server;
let baseUrl;

test.before(async () => {
  await dbRepo.init();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns 200 ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.status, 'ok');
});

test('GET /api/content/granths returns 10 categories', async () => {
  const res = await fetch(`${baseUrl}/api/content/granths`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
  assert.ok(body.data.length >= 10);
});

test('Admin routes reject unauthenticated requests', async () => {
  const res = await fetch(`${baseUrl}/api/admin/overview`);
  assert.equal(res.status, 401);
});

test('User role cannot access admin routes, admin role with demo passcode can', async () => {
  const userLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Devotee', role: 'user' }),
  });
  const userBody = await userLogin.json();
  assert.equal(userLogin.status, 200);

  const forbiddenRes = await fetch(`${baseUrl}/api/admin/overview`, {
    headers: { Authorization: `Bearer ${userBody.data.token}` },
  });
  assert.equal(forbiddenRes.status, 403);

  const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'AdminDemo',
      role: 'admin',
      adminPasscode: 'RADHA-ADMIN-DEMO',
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminBody = await adminLogin.json();

  const okRes = await fetch(`${baseUrl}/api/admin/overview`, {
    headers: { Authorization: `Bearer ${adminBody.data.token}` },
  });
  assert.equal(okRes.status, 200);
});

test('POST /api/ai/ask returns deterministic demo response and honest fallback', async () => {
  const matchRes = await fetch(`${baseUrl}/api/ai/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'What does Bhagavad Gita say about karma and duty?' }),
  });
  assert.equal(matchRes.status, 200);
  const matchBody = await matchRes.json();
  assert.equal(matchBody.data.found, true);
  assert.equal(matchBody.data.mode, 'deterministic_demo');

  const missRes = await fetch(`${baseUrl}/api/ai/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'xyzzy quantum astrophysics' }),
  });
  assert.equal(missRes.status, 200);
  const missBody = await missRes.json();
  assert.equal(missBody.data.found, false);
});

test('POST /api/auth/google validates redirectUri allowlist and rejects invalid codes/tokens', async () => {
  const { env } = await import('../dist/config/env.js');
  const prevIds = [...env.googleClientIds];
  const prevWebId = env.googleWebClientId;
  const prevWebSecret = env.googleWebClientSecret;
  const prevRedirects = [...env.googleRedirectUris];

  env.googleClientIds = ['test-client-id'];
  env.googleWebClientId = 'test-client-id';
  env.googleWebClientSecret = 'test-client-secret';
  env.googleRedirectUris = ['http://localhost:8081'];

  try {
    const badRedirectRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'fake-auth-code',
        codeVerifier: 'fake-code-verifier-12345',
        redirectUri: 'https://evil.example.com/callback',
      }),
    });
    assert.equal(badRedirectRes.status, 400);
    const badRedirectBody = await badRedirectRes.json();
    assert.equal(badRedirectBody.error.code, 'INVALID_REDIRECT_URI');

    const badCodeRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'invalid-or-expired-code',
        codeVerifier: 'fake-code-verifier-12345',
        redirectUri: 'http://localhost:8081',
      }),
    });
    assert.equal(badCodeRes.status, 401);
    const badCodeBody = await badCodeRes.json();
    assert.equal(badCodeBody.error.code, 'INVALID_GOOGLE_CODE');

    const badTokenRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'invalid.jwt.token' }),
    });
    assert.equal(badTokenRes.status, 401);
    const badTokenBody = await badTokenRes.json();
    assert.equal(badTokenBody.error.code, 'INVALID_GOOGLE_TOKEN');
  } finally {
    env.googleClientIds = prevIds;
    env.googleWebClientId = prevWebId;
    env.googleWebClientSecret = prevWebSecret;
    env.googleRedirectUris = prevRedirects;
  }
});
