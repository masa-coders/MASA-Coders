#!/usr/bin/env node

import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const explicitBaseUrl = process.env.SMOKE_BASE_URL;
const strictMode = process.env.SMOKE_STRICT === 'true';

const isPlaceholderValue = (value) => {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return normalized.length === 0 || normalized.includes('your_supabase_service_role_key') || normalized.includes('placeholder');
};

const resolveBaseUrl = async () => {
  if (explicitBaseUrl) return explicitBaseUrl;

  const candidates = ['http://localhost:3000', 'http://localhost:3001'];

  const scoreCandidate = async (candidate) => {
    let score = 0;

    const probes = [
      {
        path: '/api/chat',
        init: {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: '' }),
        },
        preferredStatuses: [400],
      },
      {
        path: '/api/tools/proposal',
        init: {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientName: '', projectType: '', description: '', estimatedCost: '' }),
        },
        preferredStatuses: [400],
      },
      {
        path: '/',
        init: { method: 'GET' },
        preferredStatuses: [200],
      },
    ];

    for (const probe of probes) {
      try {
        const response = await fetch(`${candidate}${probe.path}`, probe.init);
        if (probe.preferredStatuses.includes(response.status)) {
          score += 2;
        } else if (response.status < 500) {
          score += 0.5;
        }
      } catch {
        // No score for failed probe.
      }
    }

    return score;
  };

  let bestCandidate = 'http://localhost:3000';
  let bestScore = -1;

  for (const candidate of candidates) {
    const score = await scoreCandidate(candidate);
    if (score > bestScore) {
      bestScore = score;
      bestCandidate = candidate;
    }
  }

  if (bestScore < 2) {
    throw new Error(
      'Unable to find a healthy local server. Start the app and/or set SMOKE_BASE_URL explicitly (e.g., http://localhost:3001).'
    );
  }

  return bestCandidate;
};

const baselineTests = [
  {
    name: 'Account register validation',
    method: 'POST',
    path: '/api/account/register',
    body: { fullName: 'A', email: 'bad', password: '123' },
    expectedStatuses: [400],
  },
  {
    name: 'Account login validation',
    method: 'POST',
    path: '/api/account/login',
    body: { email: 'bad', password: '' },
    expectedStatuses: [400],
  },
  {
    name: 'Account me unauthorized',
    method: 'GET',
    path: '/api/account/me',
    expectedStatuses: [401],
  },
  {
    name: 'Account profile unauthorized (GET)',
    method: 'GET',
    path: '/api/account/profile',
    expectedStatuses: [401],
  },
  {
    name: 'Account profile unauthorized (PATCH)',
    method: 'PATCH',
    path: '/api/account/profile',
    body: { fullName: 'User Updated' },
    expectedStatuses: [401],
  },
  {
    name: 'Account forgot password validation/config',
    method: 'POST',
    path: '/api/account/forgot-password',
    body: { email: 'not-an-email' },
    expectedStatuses: [400, 503],
  },
  {
    name: 'Account reset password validation',
    method: 'POST',
    path: '/api/account/reset-password',
    body: { token: '', newPassword: '' },
    expectedStatuses: [400],
  },
  {
    name: 'Account send verification unauthorized/config',
    method: 'POST',
    path: '/api/account/send-verification',
    body: {},
    expectedStatuses: [401, 503],
  },
  {
    name: 'Account verify validation',
    method: 'GET',
    path: '/api/account/verify',
    expectedStatuses: [400],
  },
  {
    name: 'Account logout',
    method: 'POST',
    path: '/api/account/logout',
    body: {},
    expectedStatuses: [200],
  },
  {
    name: 'Admin login invalid credentials',
    method: 'POST',
    path: '/api/admin/login',
    body: { username: 'wrong', password: 'wrong' },
    expectedStatuses: [401, 423],
  },
  {
    name: 'Admin logout',
    method: 'POST',
    path: '/api/admin/logout',
    body: {},
    expectedStatuses: [200],
  },
  {
    name: 'Admin analytics unauthorized',
    method: 'GET',
    path: '/api/admin/analytics',
    expectedStatuses: [401],
  },
  {
    name: 'Admin leads unauthorized',
    method: 'GET',
    path: '/api/admin/leads',
    expectedStatuses: [401],
  },
  {
    name: 'Admin lead update unauthorized',
    method: 'PUT',
    path: '/api/admin/leads/test-id',
    body: { contacted: true },
    expectedStatuses: [401],
  },
  {
    name: 'Admin lead delete unauthorized',
    method: 'DELETE',
    path: '/api/admin/leads/test-id',
    expectedStatuses: [401],
  },
  {
    name: 'Admin lead audit unauthorized',
    method: 'GET',
    path: '/api/admin/leads/test-id/audit',
    expectedStatuses: [401],
  },
  {
    name: 'Admin lead restore unauthorized',
    method: 'POST',
    path: '/api/admin/leads/test-id/restore',
    body: {},
    expectedStatuses: [401],
  },
  {
    name: 'Admin lead push unauthorized',
    method: 'POST',
    path: '/api/admin/leads/test-id/push',
    body: {},
    expectedStatuses: [401],
  },
  {
    name: 'Public leads validation',
    method: 'POST',
    path: '/api/leads',
    body: { name: 'A', email: 'bad', message: 'tiny' },
    expectedStatuses: [400],
  },
  {
    name: 'Public chat validation',
    method: 'POST',
    path: '/api/chat',
    body: { message: '' },
    expectedStatuses: [400],
  },
  {
    name: 'Analytics event ingestion',
    method: 'POST',
    path: '/api/analytics/events',
    body: { type: 'smoke_test', pathname: '/smoke' },
    expectedStatuses: [200],
  },
  {
    name: 'Queue processing endpoint',
    method: 'POST',
    path: '/api/jobs/process',
    body: {},
    expectedStatuses: [200],
  },
  {
    name: 'Estimator validation',
    method: 'POST',
    path: '/api/tools/estimator',
    body: { projectType: '', features: 'bad' },
    expectedStatuses: [400],
  },
  {
    name: 'Proposal validation',
    method: 'POST',
    path: '/api/tools/proposal',
    body: { clientName: '', projectType: '', description: '', estimatedCost: '' },
    expectedStatuses: [400],
  },
];

const extractCookie = (response) => {
  const raw = response.headers.get('set-cookie');
  if (!raw) return null;
  return raw.split(';')[0];
};

const sendRequest = async (baseUrl, test, sessionCookie) => {
  const url = `${baseUrl}${test.path}`;
  const init = {
    method: test.method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (sessionCookie) {
    init.headers.Cookie = sessionCookie;
  }

  if (test.method !== 'GET' && test.body !== undefined) {
    init.body = JSON.stringify(test.body);
  }

  let response;
  let text = '';

  for (let attempt = 0; attempt < 2; attempt += 1) {
    response = await fetch(url, init);
    text = await response.text();

    if (response.status < 500 || attempt === 1) {
      break;
    }

    await new Promise((resolve) => setTimeout(resolve, 180));
  }

  return {
    status: response.status,
    snippet: text.slice(0, 180).replace(/\s+/g, ' ').trim(),
    cookie: extractCookie(response),
  };
};

const pushResult = (results, test, status, snippet) => {
  let ok = test.expectedStatuses.includes(status);

  if (ok && strictMode && test.forbidDemoMode) {
    const markers = ['"demomode":true', '"demo_mode":true', 'demo mode'];
    const lowered = String(snippet || '').toLowerCase();
    if (markers.some((marker) => lowered.includes(marker))) {
      ok = false;
      snippet = `${snippet} [strict-mode: demo fallback detected]`;
    }
  }

  results.push({
    ...test,
    status,
    ok,
    snippet,
  });
};

const run = async () => {
  const baseUrl = await resolveBaseUrl();
  const results = [];
  const startedAt = Date.now();

  if (strictMode) {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const serviceKeyConfigured = !isPlaceholderValue(serviceKey);
    results.push({
      name: 'Strict preflight: service role key configured',
      method: 'ENV',
      path: 'SUPABASE_SERVICE_ROLE_KEY',
      expectedStatuses: [1],
      status: serviceKeyConfigured ? 1 : 0,
      ok: serviceKeyConfigured,
      snippet: serviceKeyConfigured
        ? 'Configured'
        : 'Missing or placeholder key. Set SUPABASE_SERVICE_ROLE_KEY in .env.local for strict mode.',
    });
  }

  const strictAdjustedBaseline = baselineTests.map((test) => {
    if (!strictMode) return test;

    if (test.path === '/api/account/forgot-password') {
      return { ...test, expectedStatuses: [400] };
    }

    if (test.path === '/api/account/send-verification') {
      return { ...test, expectedStatuses: [401] };
    }

    return test;
  });

  for (const test of strictAdjustedBaseline) {
    try {
      const result = await sendRequest(baseUrl, test);
      pushResult(results, test, result.status, result.snippet);
    } catch (error) {
      pushResult(results, test, 0, String(error));
    }
  }

  // Authenticated happy-path smoke checks.
  const accountEmail = `smoke.${Date.now()}@example.com`;
  const accountPassword = 'Strong@123Smoke';
  let clientCookie = null;

  const accountTests = [
    {
      name: 'Account register happy path',
      method: 'POST',
      path: '/api/account/register',
      body: { fullName: 'Smoke Test User', email: accountEmail, password: accountPassword },
      expectedStatuses: [201],
      saveCookie: true,
      forbidDemoMode: true,
    },
    {
      name: 'Account me authorized',
      method: 'GET',
      path: '/api/account/me',
      expectedStatuses: [200],
      forbidDemoMode: true,
    },
    {
      name: 'Account profile authorized (GET)',
      method: 'GET',
      path: '/api/account/profile',
      expectedStatuses: [200],
      forbidDemoMode: true,
    },
    {
      name: 'Account profile authorized (PATCH)',
      method: 'PATCH',
      path: '/api/account/profile',
      body: { fullName: 'Smoke Updated User' },
      expectedStatuses: [200],
      forbidDemoMode: true,
    },
    {
      name: 'Account logout happy path',
      method: 'POST',
      path: '/api/account/logout',
      body: {},
      expectedStatuses: [200],
      clearCookie: true,
    },
    {
      name: 'Account me after logout',
      method: 'GET',
      path: '/api/account/me',
      expectedStatuses: [401],
    },
  ];

  for (const test of accountTests) {
    try {
      const result = await sendRequest(baseUrl, test, clientCookie);
      pushResult(results, test, result.status, result.snippet);

      if (test.saveCookie && result.cookie) {
        clientCookie = result.cookie;
      }

      if (test.clearCookie) {
        clientCookie = null;
      }
    } catch (error) {
      pushResult(results, test, 0, String(error));
    }
  }

  const adminUsername = process.env.SMOKE_ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.SMOKE_ADMIN_PASSWORD || 'password';
  let adminCookie = null;

  const adminLoginTest = {
    name: 'Admin login happy path',
    method: 'POST',
    path: '/api/admin/login',
    body: { username: adminUsername, password: adminPassword },
    expectedStatuses: [200],
    saveCookie: true,
  };

  try {
    const loginResult = await sendRequest(baseUrl, adminLoginTest);
    pushResult(results, adminLoginTest, loginResult.status, loginResult.snippet);
    if (loginResult.status === 200 && loginResult.cookie) {
      adminCookie = loginResult.cookie;
    }
  } catch (error) {
    pushResult(results, adminLoginTest, 0, String(error));
  }

  const adminTests = [
    {
      name: 'Admin analytics authorized',
      method: 'GET',
      path: '/api/admin/analytics',
      expectedStatuses: [200],
      forbidDemoMode: true,
    },
    {
      name: 'Admin leads authorized',
      method: 'GET',
      path: '/api/admin/leads',
      expectedStatuses: [200],
      forbidDemoMode: true,
    },
    {
      name: 'Admin logout happy path',
      method: 'POST',
      path: '/api/admin/logout',
      body: {},
      expectedStatuses: [200],
    },
  ];

  if (adminCookie) {
    for (const test of adminTests) {
      try {
        const result = await sendRequest(baseUrl, test, adminCookie);
        pushResult(results, test, result.status, result.snippet);
      } catch (error) {
        pushResult(results, test, 0, String(error));
      }
    }
  } else {
    const skipped = {
      status: 0,
      ok: false,
      snippet: 'Skipped because admin login did not succeed. Configure SMOKE_ADMIN_USERNAME and SMOKE_ADMIN_PASSWORD if needed.',
    };
    for (const test of adminTests) {
      results.push({ ...test, ...skipped });
    }
  }

  const durationMs = Date.now() - startedAt;
  const passed = results.filter((result) => result.ok).length;
  const failed = results.length - passed;

  console.log(`\\nAPI Smoke Test Summary (${baseUrl})`);
  if (strictMode) {
    console.log('Mode: STRICT (no demo fallbacks accepted)');
  }
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed} | Duration: ${durationMs}ms\\n`);

  for (const result of results) {
    const symbol = result.ok ? 'PASS' : 'FAIL';
    const expected = result.expectedStatuses.join('/');
    console.log(`${symbol} [${result.method}] ${result.path} -> ${result.status} (expected: ${expected})`);
    if (!result.ok) {
      console.log(`  Response: ${result.snippet}`);
    }
  }

  if (failed > 0) {
    process.exitCode = 1;
  }
};

run();