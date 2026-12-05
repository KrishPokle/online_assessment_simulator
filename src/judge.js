'use strict';

// Compiles and runs user code against test cases, HackerRank-style (stdin -> stdout).
// NOTE: code runs as a normal process on this machine with no sandbox. This app is
// meant for practising locally with your own code; do not expose it to a network.

const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const IS_WIN = process.platform === 'win32';
const MAX_OUTPUT_BYTES = 4 * 1024 * 1024;
const COMPILE_TIMEOUT_MS = 30000;

function commandWorks(cmd, args) {
  try {
    const r = spawnSync(cmd, args, { stdio: 'ignore', timeout: 10000 });
    return r.status === 0;
  } catch {
    return false;
  }
}

function findPython() {
  for (const cmd of IS_WIN ? ['python', 'py', 'python3'] : ['python3', 'python']) {
    if (commandWorks(cmd, ['--version'])) return cmd;
  }
  return null;
}

const PYTHON = findPython();
const BINARY = IS_WIN ? 'main.exe' : 'main';

const LANGUAGES = {
  python: {
    name: 'Python 3',
    file: 'main.py',
    available: !!PYTHON,
    timeFactor: 2.5,
    run: () => [PYTHON, ['-u', 'main.py']],
  },
  javascript: {
    name: 'JavaScript (Node.js)',
    file: 'main.js',
    available: true,
    timeFactor: 1.5,
    run: () => [process.execPath, ['--stack-size=65500', 'main.js']],
  },
  cpp: {
    name: 'C++17',
    file: 'main.cpp',
    available: commandWorks('g++', ['--version']),
    timeFactor: 1,
    compile: () => ['g++', ['-std=c++17', '-O2', '-o', BINARY, 'main.cpp']],
    run: (dir) => [path.join(dir, BINARY), []],
  },
  java: {
    name: 'Java',
    file: 'Main.java',
    available: commandWorks('javac', ['-version']) && commandWorks('java', ['-version']),
    timeFactor: 2,
    compile: () => ['javac', ['-encoding', 'UTF-8', 'Main.java']],
    run: () => ['java', ['-Xss256m', '-XX:+UseSerialGC', '-cp', '.', 'Main']],
  },
};

function runProcess(cmd, args, { cwd, input = '', timeoutMs }) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    let stdout = [];
    let stderr = [];
    let outBytes = 0;
    let errBytes = 0;
    let timedOut = false;
    let outputExceeded = false;
    let settled = false;

    let child;
    try {
      child = spawn(cmd, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (e) {
      resolve({ code: -1, signal: null, stdout: '', stderr: String(e), timeMs: 0, timedOut: false, outputExceeded: false });
      return;
    }

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      outBytes += chunk.length;
      if (outBytes > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        child.kill('SIGKILL');
        return;
      }
      stdout.push(chunk);
    });
    child.stderr.on('data', (chunk) => {
      if (errBytes < 64 * 1024) stderr.push(chunk);
      errBytes += chunk.length;
    });

    const finish = (code, signal, extraErr) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const timeMs = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({
        code,
        signal,
        stdout: Buffer.concat(stdout).toString('utf8'),
        stderr: Buffer.concat(stderr).toString('utf8') + (extraErr || ''),
        timeMs: Math.round(timeMs),
        timedOut,
        outputExceeded,
      });
    };

    child.on('error', (e) => finish(-1, null, String(e)));
    child.on('close', (code, signal) => finish(code, signal));

    // A program that exits without reading all of stdin causes EPIPE; that is fine.
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

function normalize(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');
}

function outputsMatch(actual, expected) {
  return normalize(actual) === normalize(expected);
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

/**
 * Judge `code` in `language` against `tests` ([{input, output?}]).
 * Tests without `output` are only executed (custom input).
 * Returns { compileError } or { results: [{status, timeMs, stdout, stderr}] }.
 */
async function judge({ language, code, tests, timeLimitMs = 2000 }) {
  const lang = LANGUAGES[language];
  if (!lang) throw new Error(`Unknown language: ${language}`);
  if (!lang.available) throw new Error(`${lang.name} is not installed on this machine.`);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oa-judge-'));
  try {
    fs.writeFileSync(path.join(dir, lang.file), code);

    if (lang.compile) {
      const [cmd, args] = lang.compile(dir);
      const c = await runProcess(cmd, args, { cwd: dir, timeoutMs: COMPILE_TIMEOUT_MS });
      if (c.code !== 0) {
        const msg = c.timedOut ? 'Compilation timed out.' : (c.stderr || c.stdout || 'Compilation failed.');
        return { compileError: msg.split(dir + path.sep).join('') };
      }
    }

    const limit = Math.round(timeLimitMs * lang.timeFactor);
    const concurrency = Math.max(1, Math.min(4, os.cpus().length - 1));
    const [cmd, args] = lang.run(dir);

    const results = await mapLimit(tests, concurrency, async (test) => {
      const r = await runProcess(cmd, args, { cwd: dir, input: test.input, timeoutMs: limit });
      let status;
      if (r.timedOut) status = 'Time Limit Exceeded';
      else if (r.outputExceeded) status = 'Output Limit Exceeded';
      else if (r.code !== 0) status = 'Runtime Error';
      else if (test.output === undefined) status = 'Executed';
      else status = outputsMatch(r.stdout, test.output) ? 'Accepted' : 'Wrong Answer';
      return {
        status,
        timeMs: r.timedOut ? limit : r.timeMs,
        stdout: r.stdout,
        stderr: r.stderr.split(dir + path.sep).join(''),
        exitCode: r.code,
      };
    });
    return { results, timeLimitMs: limit };
  } finally {
    fs.rm(dir, { recursive: true, force: true }, () => {});
  }
}

function languageList() {
  return Object.entries(LANGUAGES).map(([id, l]) => ({ id, name: l.name, available: l.available, timeFactor: l.timeFactor }));
}

module.exports = { judge, languageList, outputsMatch, LANGUAGES };
