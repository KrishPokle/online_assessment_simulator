'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { judge, languageList } = require('./src/judge');
const { loadProblems, publicSummary, publicDetail } = require('./src/problems');
const { loadCompanies } = require('./src/companies');

const PORT = Number(process.env.PORT) || 3000;
// Bound to localhost on purpose: submitted code runs unsandboxed on this machine.
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY = 1024 * 1024;
const MAX_SHOWN = 20000;

const problems = loadProblems();
const byId = new Map(problems.map((p) => [p.id, p]));
const companies = loadCompanies(problems);

const summaryOf = (p) => ({
  ...publicSummary(p),
  leetcode: p.leetcode || null,
  leetcodeSimilar: !!p.leetcodeSimilar,
  companyCount: companies ? companies.askedBy(p.id).length : 0,
});
const detailOf = (p) => ({ ...publicDetail(p), ...summaryOf(p), askedBy: companies ? companies.askedBy(p.id) : [] });

// Judge one submission at a time so timings are not skewed by parallel jobs.
let queue = Promise.resolve();
function enqueue(job) {
  const result = queue.then(job, job);
  queue = result.catch(() => {});
  return result;
}

const clip = (s) => (s && s.length > MAX_SHOWN ? s.slice(0, MAX_SHOWN) + '\n… (truncated)' : s);

function send(res, status, body, type = 'application/json; charset=utf-8') {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(data);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Request too large'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function getSubmission(body) {
  const p = byId.get(body.problemId);
  if (!p) throw Object.assign(new Error('Unknown problem'), { status: 404 });
  if (typeof body.code !== 'string' || !body.code.trim()) throw Object.assign(new Error('Code is empty'), { status: 400 });
  if (typeof body.language !== 'string') throw Object.assign(new Error('Missing language'), { status: 400 });
  return p;
}

function summarize(tests) {
  const passed = tests.filter((t) => t.status === 'Accepted').length;
  const firstFail = tests.find((t) => t.status !== 'Accepted');
  return {
    verdict: firstFail ? firstFail.status : 'Accepted',
    passed,
    total: tests.length,
    maxTimeMs: Math.max(0, ...tests.map((t) => t.timeMs)),
  };
}

async function handleRun(body) {
  const p = getSubmission(body);
  const custom = typeof body.customInput === 'string';
  const cases = custom ? [{ input: body.customInput }] : p.samples.map((s) => ({ input: s.input, output: s.output }));
  const r = await enqueue(() => judge({ language: body.language, code: body.code, tests: cases, timeLimitMs: p.timeLimitMs }));
  if (r.compileError) return { verdict: 'Compilation Error', compileError: clip(r.compileError), tests: [] };
  const tests = r.results.map((res, i) => ({
    name: custom ? 'Custom input' : `Sample ${i + 1}`,
    status: res.status,
    timeMs: res.timeMs,
    input: clip(cases[i].input),
    expected: clip(cases[i].output),
    stdout: clip(res.stdout),
    stderr: clip(res.stderr),
  }));
  if (custom) return { verdict: tests[0].status, tests, timeLimitMs: r.timeLimitMs };
  return { ...summarize(tests), tests, timeLimitMs: r.timeLimitMs };
}

async function handleSubmit(body) {
  const p = getSubmission(body);
  const cases = [
    ...p.samples.map((s) => ({ input: s.input, output: s.output, hidden: false })),
    ...p.hidden.map((h) => ({ ...h, hidden: true })),
  ];
  const r = await enqueue(() => judge({ language: body.language, code: body.code, tests: cases, timeLimitMs: p.timeLimitMs }));
  if (r.compileError) return { verdict: 'Compilation Error', compileError: clip(r.compileError), tests: [], passed: 0, total: cases.length };
  let sample = 0;
  let hidden = 0;
  const tests = r.results.map((res, i) => {
    const c = cases[i];
    const base = { name: c.hidden ? `Test case ${++hidden}` : `Sample ${++sample}`, hidden: c.hidden, status: res.status, timeMs: res.timeMs };
    if (c.hidden) {
      // Like a real OA: hidden tests show no input/output, only the tail of stderr.
      return { ...base, stderr: res.stderr ? clip(res.stderr.split('\n').slice(-6).join('\n')) : '' };
    }
    return { ...base, input: clip(c.input), expected: clip(c.output), stdout: clip(res.stdout), stderr: clip(res.stderr) };
  });
  return { ...summarize(tests), tests, timeLimitMs: r.timeLimitMs };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, data) => {
    if (err) {
      // Single-page app: unknown non-file paths get index.html.
      if (!path.extname(rel)) return serveStatic(req, res, '/');
      return send(res, 404, 'Not found', 'text/plain');
    }
    send(res, 200, data, MIME[path.extname(file)] || 'application/octet-stream');
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;
  try {
    if (req.method === 'GET' && pathname === '/api/meta') {
      return send(res, 200, { languages: languageList(), companies: companies ? companies.meta : null });
    }
    if (req.method === 'GET' && pathname === '/api/problems') {
      return send(res, 200, problems.map(summaryOf));
    }
    const m = pathname.match(/^\/api\/problems\/([\w-]+)$/);
    if (req.method === 'GET' && m) {
      const p = byId.get(m[1]);
      return p ? send(res, 200, detailOf(p)) : send(res, 404, { error: 'Unknown problem' });
    }
    if (req.method === 'GET' && pathname === '/api/companies') {
      return send(res, 200, companies ? companies.list() : []);
    }
    const cm = pathname.match(/^\/api\/companies\/([^/]+)$/);
    if (req.method === 'GET' && cm) {
      const c = companies && companies.company(decodeURIComponent(cm[1]), url.searchParams.get('window') || 'all');
      return c ? send(res, 200, c) : send(res, 404, { error: 'Unknown company' });
    }
    if (req.method === 'POST' && pathname === '/api/run') {
      return send(res, 200, await handleRun(await readJson(req)));
    }
    if (req.method === 'POST' && pathname === '/api/submit') {
      return send(res, 200, await handleSubmit(await readJson(req)));
    }
    if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found' });
    if (req.method !== 'GET') return send(res, 405, 'Method not allowed', 'text/plain');
    return serveStatic(req, res, pathname);
  } catch (e) {
    send(res, e.status || 500, { error: e.message || 'Server error' });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const langs = languageList().map((l) => `${l.name}${l.available ? '' : ' (not installed)'}`).join(', ');
    console.log(`${problems.length} problems loaded. Languages: ${langs}`);
    if (companies) console.log(`${companies.list().length} companies loaded from the company-wise problem lists.`);
    console.log(`\n  Online Assessment Simulator running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}\n`);
  });
}

module.exports = { server, handleRun, handleSubmit, problems };
