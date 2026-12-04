import test from 'node:test';
import assert from 'node:assert/strict';

// Provide dummy env vars so db/auth clients initialize cleanly in isolated test runs
process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'https://example.supabase.co';
process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'dummy-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy-service-key';

const { createApp } = await import('../../app.js');

function startTestServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('Integration: GET /api/jobs without Bearer token returns 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/jobs`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.error, 'Authentication token required');
  } finally {
    server.close();
  }
});

test('Integration: GET /api/admin/users without token returns 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/admin/users`);
    assert.equal(res.status, 401);
  } finally {
    server.close();
  }
});

test('Integration: GET /api/analytics/summary without token returns 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/analytics/summary`);
    assert.equal(res.status, 401);
  } finally {
    server.close();
  }
});

test('Integration: GET /api/admin/records without token returns 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/admin/records`);
    assert.equal(res.status, 401);
  } finally {
    server.close();
  }
});

test('Integration: GET /health returns structured JSON payload', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/health`);
    // Either 200 (real DB) or 503 (dummy URL) — both must return valid health JSON
    assert.ok(res.status === 200 || res.status === 503);
    const body = await res.json();
    assert.equal(body.service, 'career-track-api');
    assert.ok(typeof body.uptimeSeconds === 'number');
  } finally {
    server.close();
  }
});
