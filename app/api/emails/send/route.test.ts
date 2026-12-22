import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { NextRequest } from 'next/server';
import { POST } from './route.ts';

const env = process.env as Record<string, string | undefined>;
const originalEnv = { ...env };
const originalError = console.error;
const originalWarn = console.warn;

afterEach(() => {
  for (const key of ['NODE_ENV', 'CONVEX_WEBHOOK_SECRET']) {
    if (originalEnv[key] === undefined) delete env[key];
    else env[key] = originalEnv[key];
  }
  console.error = originalError;
  console.warn = originalWarn;
});

function post(authorization?: string) {
  return POST(
    new NextRequest('http://localhost/api/emails/send', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(authorization ? { authorization } : {}),
      },
      body: JSON.stringify({ type: 'probe', data: {} }),
    })
  );
}

test('production refuses anonymous requests when the secret is unset', async () => {
  console.error = () => {};
  console.warn = () => {};
  env.NODE_ENV = 'production';
  delete env.CONVEX_WEBHOOK_SECRET;

  const response = await post();

  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Email webhook is not configured' });
});

test('production rejects a wrong token', async () => {
  env.NODE_ENV = 'production';
  env.CONVEX_WEBHOOK_SECRET = 'super-secret';

  const response = await post('Bearer wrong-secret');

  assert.equal(response.status, 401);
});

test('production lets a matching token through to the mailer', async () => {
  env.NODE_ENV = 'production';
  env.CONVEX_WEBHOOK_SECRET = 'super-secret';

  const response = await post('Bearer super-secret');

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Unknown email type' });
});
