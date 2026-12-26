#!/usr/bin/env node
// Executable verification driver for jobs-scraper-web using a local PostgREST/Storage mock.
// Subcommands:
//   mock-supabase [--port 54329]
//   doctor [--url http://127.0.0.1:3106] [--mock-url http://127.0.0.1:54329]
//   verify-pdf-route [--url http://127.0.0.1:3106] [--out <file.json>]
//   run <journey.json> [--url http://127.0.0.1:3106] [--evidence-dir /tmp/verify-evidence/jobs-scraper-web]
import http from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_URL = 'http://127.0.0.1:3106';
const DEFAULT_MOCK_PORT = 54329;
const DEFAULT_EVIDENCE_DIR = '/tmp/verify-evidence/jobs-scraper-web';
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);
const CHROMIUM_RELATIVE_PATHS = [
  path.join('chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
  path.join('chrome-mac', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
  path.join('chrome-linux', 'chrome'),
];

const SUPPORTED_STEPS = new Set([
  'goto',
  'clickRole',
  'clickText',
  'clickSelector',
  'expectText',
  'reload',
  'waitMs',
  'snapshot',
  'screenshot',
]);

export const MOCK_JOBS = [
  {
    job_id: 'verify-job-1',
    title: 'Staff Platform Engineer (Verify)',
    company: 'Acme Verify Corp',
    location: 'Remote',
    provider: 'linkedin',
    status: 'new',
    match_score: 92,
    legitimacy_tier: 'VERIFIED',
    is_active: true,
    is_expired: false,
    is_interested: true,
    job_url: 'https://example.invalid/jobs/1',
    description: 'Verification fixture job listing.',
    posted_at: '2026-12-20T12:00:00Z',
    created_at: '2026-12-20T12:00:00Z',
    updated_at: '2026-12-20T12:00:00Z',
    applied_at: null,
  },
];

export const MOCK_RESUME = {
  id: 'verify-resume-1',
  email: 'verify@example.invalid',
  full_name: 'Verify Candidate',
  resume_data: { name: 'Verify Candidate', summary: 'Mock resume for verification.' },
};

export function assertLoopbackUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL "${rawUrl}".`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || !LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error(`Refusing non-loopback URL "${rawUrl}".`);
  }
  return parsed.origin;
}

export function assertValidJourney(journey) {
  if (!journey || typeof journey !== 'object') throw new Error('Journey must be a JSON object.');
  if (!journey.id || typeof journey.id !== 'string') throw new Error('Journey requires a non-empty string "id".');
  if (!Array.isArray(journey.steps) || journey.steps.length === 0) throw new Error('Journey requires a non-empty "steps" array.');
  for (const [i, step] of journey.steps.entries()) {
    if (!step || typeof step !== 'object' || !SUPPORTED_STEPS.has(step.action)) {
      throw new Error(`Step ${i} has unsupported action "${step?.action}".`);
    }
    if (step.action === 'goto' && typeof step.path !== 'string') {
      throw new Error(`Step ${i} (goto) requires string "path".`);
    }
    if ((step.action === 'snapshot' || step.action === 'screenshot') && typeof step.name !== 'string') {
      throw new Error(`Step ${i} (${step.action}) requires string "name".`);
    }
  }
  return true;
}

export function buildMockSupabaseResponse(method, pathname, acceptHeader = '') {
  const isSingle = acceptHeader.includes('application/vnd.pgrst.object+json');
  if (pathname === '/health') return { status: 200, body: { ok: true }, headers: {} };
  if (pathname.includes('/rest/v1/rpc/')) {
    if (pathname.includes('count')) return { status: 200, body: 1, headers: {} };
    return { status: 200, body: MOCK_JOBS, headers: { 'content-range': '0-0/1' } };
  }
  if (pathname.startsWith('/rest/v1/base_resume') || pathname.startsWith('/rest/v1/user_profile')) {
    return { status: 200, body: isSingle ? MOCK_RESUME : [MOCK_RESUME], headers: { 'content-range': '0-0/1' } };
  }
  if (pathname.startsWith('/rest/v1/jobs')) {
    if (method === 'HEAD') return { status: 200, body: null, headers: { 'content-range': '0-0/1' } };
    return { status: 200, body: isSingle ? MOCK_JOBS[0] : MOCK_JOBS, headers: { 'content-range': '0-0/1' } };
  }
  if (pathname.startsWith('/rest/v1/job_reports') || pathname.startsWith('/rest/v1/customized_resumes')) {
    return { status: 200, body: isSingle ? {} : [], headers: { 'content-range': '*/0' } };
  }
  if (pathname.startsWith('/storage/v1/')) {
    return { status: 200, body: [], headers: {} };
  }
  return { status: 200, body: isSingle ? {} : [], headers: { 'content-range': '*/0' } };
}

function startMockSupabase(port) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    const reply = buildMockSupabaseResponse(req.method || 'GET', reqUrl.pathname, req.headers.accept || '');
    res.writeHead(reply.status, {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
      'access-control-expose-headers': 'content-range',
      ...reply.headers,
    });
    if (reply.body === null || req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(JSON.stringify(reply.body));
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`mock-supabase listening on http://127.0.0.1:${port}`);
  });
}

export function resolvePlaywrightCandidates({ homeDir = os.homedir(), env = process.env } = {}) {
  const candidates = [];
  if (env.PLAYWRIGHT_MODULE_PATH) candidates.push(env.PLAYWRIGHT_MODULE_PATH);
  candidates.push('playwright', 'playwright-core');
  const npxRoot = path.join(homeDir, '.npm', '_npx');
  if (existsSync(npxRoot)) {
    const discovered = [];
    for (const entry of readdirSync(npxRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      for (const [priority, pkg] of ['playwright', 'playwright-core'].entries()) {
        const pkgPath = path.join(npxRoot, entry.name, 'node_modules', pkg);
        if (!existsSync(pkgPath)) continue;
        let mtimeMs = 0;
        try {
          mtimeMs = statSync(pkgPath).mtimeMs;
        } catch {
          mtimeMs = 0;
        }
        discovered.push({ pkgPath, mtimeMs, priority });
      }
    }
    discovered.sort((a, b) => (b.mtimeMs - a.mtimeMs) || (a.priority - b.priority));
    for (const item of discovered) candidates.push(item.pkgPath);
  }
  return candidates;
}

export function findCachedChromium({ homeDir = os.homedir(), env = process.env } = {}) {
  if (env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH && existsSync(env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)) {
    return env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheRoots = [
    path.join(homeDir, 'Library', 'Caches', 'ms-playwright'),
    path.join(homeDir, '.cache', 'ms-playwright'),
  ];
  for (const cacheRoot of cacheRoots) {
    if (!existsSync(cacheRoot)) continue;
    const dirs = readdirSync(cacheRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^chromium-\d+$/.test(entry.name))
      .map((entry) => ({ name: entry.name, revision: Number(entry.name.slice('chromium-'.length)) }))
      .sort((a, b) => b.revision - a.revision);
    for (const dir of dirs) {
      for (const rel of CHROMIUM_RELATIVE_PATHS) {
        const candidate = path.join(cacheRoot, dir.name, rel);
        if (existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

function loadPlaywright() {
  const require = createRequire(import.meta.url);
  for (const candidate of resolvePlaywrightCandidates()) {
    try {
      const mod = require(candidate);
      if (mod && mod.chromium) return mod;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Playwright not found. Install playwright or set PLAYWRIGHT_MODULE_PATH.');
}

function parseFlags(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

async function runDoctor(rawUrl, mockUrl) {
  const baseUrl = assertLoopbackUrl(rawUrl);
  const checks = [];
  const check = async (name, fn) => {
    try {
      const detail = await fn();
      checks.push({ name, ok: true, detail });
    } catch (err) {
      checks.push({ name, ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  };
  if (mockUrl) {
    const mock = assertLoopbackUrl(mockUrl);
    await check('mock_supabase', async () => {
      const res = await fetch(`${mock}/health`);
      if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
      return 'HTTP 200';
    });
  }
  for (const p of ['/', '/jobs/new', '/jobs/top-matches', '/profile']) {
    await check(`route_${p}`, async () => {
      const res = await fetch(`${baseUrl}${p}`);
      if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
      return 'HTTP 200';
    });
  }
  const ok = checks.every((c) => c.ok);
  console.log(JSON.stringify({ ok, url: baseUrl, checks }, null, 2));
  process.exit(ok ? 0 : 1);
}

async function runVerifyPdfRoute(rawUrl, outFile) {
  const baseUrl = assertLoopbackUrl(rawUrl);
  const res = await fetch(`${baseUrl}/api/generate-resume`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  const ct = res.headers.get('content-type') || '';
  const summary = {
    ok: res.status >= 200 && res.status < 500,
    url: `${baseUrl}/api/generate-resume`,
    status: res.status,
    contentType: ct,
    isPdf: ct.includes('pdf'),
  };
  if (outFile) {
    mkdirSync(path.dirname(outFile), { recursive: true });
    writeFileSync(outFile, JSON.stringify(summary, null, 2) + '\n', 'utf8');
  }
  console.log(JSON.stringify(summary, null, 2));
  process.exit(summary.ok ? 0 : 1);
}

async function runJourney(journeyPath, rawUrl, evidenceDir) {
  const baseUrl = assertLoopbackUrl(rawUrl);
  const journey = JSON.parse(readFileSync(journeyPath, 'utf8'));
  assertValidJourney(journey);
  mkdirSync(evidenceDir, { recursive: true });

  const { chromium } = loadPlaywright();
  const launchOpts = { headless: true };
  const executablePath = findCachedChromium();
  if (executablePath) launchOpts.executablePath = executablePath;

  const browser = await chromium.launch(launchOpts);
  const pageErrors = [];
  const consoleErrors = [];
  const artifacts = [];
  const stepLog = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    for (const [index, step] of journey.steps.entries()) {
      const entry = { index, action: step.action, ok: false };
      try {
        switch (step.action) {
          case 'goto':
            await page.goto(new URL(step.path, baseUrl).toString(), { waitUntil: 'domcontentloaded' });
            entry.url = page.url();
            break;
          case 'clickRole':
            await page.getByRole(step.role, { name: step.name, exact: Boolean(step.exact) }).first().click();
            entry.name = step.name;
            break;
          case 'clickText':
            await page.getByText(step.text, { exact: Boolean(step.exact) }).first().click();
            entry.text = step.text;
            break;
          case 'clickSelector':
            await page.locator(step.selector).first().click();
            entry.selector = step.selector;
            break;
          case 'expectText':
            await page.getByText(step.text, { exact: Boolean(step.exact) }).first().waitFor({ state: 'visible', timeout: step.timeoutMs ?? 15000 });
            entry.text = step.text;
            break;
          case 'reload':
            await page.reload({ waitUntil: 'domcontentloaded' });
            entry.url = page.url();
            break;
          case 'waitMs':
            await page.waitForTimeout(step.ms ?? 250);
            break;
          case 'snapshot': {
            const text = await page.locator('body').ariaSnapshot();
            const out = path.join(evidenceDir, `${step.name}.aria.txt`);
            writeFileSync(out, text + '\n', 'utf8');
            artifacts.push(out);
            entry.artifact = out;
            break;
          }
          case 'screenshot': {
            const out = path.join(evidenceDir, `${step.name}.png`);
            await page.screenshot({ path: out, fullPage: Boolean(step.fullPage) });
            artifacts.push(out);
            entry.artifact = out;
            break;
          }
          default:
            throw new Error(`Unsupported step action "${step.action}".`);
        }
        entry.ok = true;
        stepLog.push(entry);
      } catch (err) {
        entry.error = err instanceof Error ? err.message : String(err);
        stepLog.push(entry);
        const transcript = { ok: false, id: journey.id, url: baseUrl, steps: stepLog, pageErrors, consoleErrors, artifacts };
        writeFileSync(path.join(evidenceDir, 'transcript.json'), JSON.stringify(transcript, null, 2) + '\n', 'utf8');
        console.error(JSON.stringify(transcript, null, 2));
        process.exit(1);
      }
    }

    const transcript = { ok: pageErrors.length === 0, id: journey.id, url: baseUrl, steps: stepLog, pageErrors, consoleErrors, artifacts };
    writeFileSync(path.join(evidenceDir, 'transcript.json'), JSON.stringify(transcript, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify({ ok: transcript.ok, id: journey.id, stepsPassed: stepLog.length, pageErrors: pageErrors.length, consoleErrors: consoleErrors.length, artifacts: artifacts.length }, null, 2));
    if (!transcript.ok) process.exit(1);
  } finally {
    await browser.close();
  }
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { positional, flags } = parseFlags(rest);
  switch (cmd) {
    case 'mock-supabase':
      startMockSupabase(Number(flags.port ?? DEFAULT_MOCK_PORT));
      return;
    case 'doctor':
      await runDoctor(
        typeof flags.url === 'string' ? flags.url : DEFAULT_URL,
        typeof flags['mock-url'] === 'string' ? flags['mock-url'] : null,
      );
      return;
    case 'verify-pdf-route':
      await runVerifyPdfRoute(
        typeof flags.url === 'string' ? flags.url : DEFAULT_URL,
        typeof flags.out === 'string' ? flags.out : null,
      );
      return;
    case 'run': {
      const journeyPath = positional[0];
      if (!journeyPath) throw new Error('Usage: node scripts/verify-jobs-scraper-web.mjs run <journey.json> [--url <url>] [--evidence-dir <dir>]');
      await runJourney(
        journeyPath,
        typeof flags.url === 'string' ? flags.url : DEFAULT_URL,
        typeof flags['evidence-dir'] === 'string' ? flags['evidence-dir'] : DEFAULT_EVIDENCE_DIR,
      );
      return;
    }
    default:
      throw new Error('Usage: node scripts/verify-jobs-scraper-web.mjs <mock-supabase | doctor | verify-pdf-route | run <journey.json>>');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
