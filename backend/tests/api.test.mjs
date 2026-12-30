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
