'use strict';

// Loads every problem module in /problems. Each module exports:
//   id, title, difficulty, tags, statement (HTML), inputFormat, outputFormat, constraints,
//   samples: [{ input, output, explanation? }]   -- shown to the user
//   tests:   [{ input }]                          -- hidden, hand-written
//   generate(rng) -> [input, ...]                 -- hidden, generated (deterministic)
//   solve(input) -> output                        -- reference solution; computes expected outputs
//   starter: { python, javascript, cpp, java }
//   timeLimitMs (optional, default 2000 for C++; scaled per language)

const fs = require('fs');
const path = require('path');

const PROBLEM_DIR = path.join(__dirname, '..', 'problems');

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };
  return rng;
}

function loadProblems() {
  const files = fs
    .readdirSync(PROBLEM_DIR)
    .filter((f) => /^\d+-.*\.js$/.test(f))
    .sort();

  const problems = [];
  for (const file of files) {
    const p = require(path.join(PROBLEM_DIR, file));
    const warnings = [];
    p.samples.forEach((s, i) => {
      const expected = p.solve(s.input);
      if (normalize(expected) !== normalize(s.output)) {
        warnings.push(`sample ${i + 1}: statement says ${JSON.stringify(s.output)}, reference gives ${JSON.stringify(expected)}`);
      }
    });
    if (warnings.length) console.warn(`[problems] ${p.id}:\n  ${warnings.join('\n  ')}`);

    const problem = { ...p, timeLimitMs: p.timeLimitMs || 2000, warnings };
    // Hidden tests (and their expected outputs) are built on first use, which keeps startup fast.
    let hidden = null;
    Object.defineProperty(problem, 'hidden', {
      enumerable: false,
      get() {
        if (!hidden) {
          const rng = makeRng(hashString(p.id));
          const inputs = [...(p.tests || []).map((t) => t.input), ...(p.generate ? p.generate(rng) : [])];
          hidden = inputs.map((input) => ({ input, output: p.solve(input) }));
        }
        return hidden;
      },
    });
    problems.push(problem);
  }
  return problems;
}

function normalize(t) {
  return String(t).replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').replace(/\n+$/, '');
}

function publicSummary(p) {
  return { id: p.id, title: p.title, difficulty: p.difficulty, tags: p.tags };
}

function publicDetail(p) {
  return {
    ...publicSummary(p),
    statement: p.statement,
    inputFormat: p.inputFormat,
    outputFormat: p.outputFormat,
    constraints: p.constraints,
    samples: p.samples,
    starter: p.starter,
    timeLimitMs: p.timeLimitMs,
    hiddenCount: p.hidden.length,
  };
}

module.exports = { loadProblems, publicSummary, publicDetail, makeRng };
