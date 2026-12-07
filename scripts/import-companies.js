#!/usr/bin/env node
'use strict';

// Builds data/companies.json from the company-wise LeetCode problem lists in
// https://github.com/KrishPokle/leetcode-company-wise-problems
//
// Usage:
//   npm run import-companies                 # clones/updates the repo into data/.cache and imports it
//   npm run import-companies -- <path>       # imports from an existing local checkout
//
// Each company folder holds CSVs (Difficulty,Title,Frequency,Acceptance Rate,Link,Topics)
// for several time windows. The output keeps one shared problem table plus, for every
// company and window, a list of [problemIndex, frequency] sorted by frequency.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO_URL = 'https://github.com/KrishPokle/leetcode-company-wise-problems';
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'companies.json');
const CACHE = path.join(ROOT, 'data', '.cache', 'leetcode-company-wise-problems');

const WINDOWS = [
  { id: 'all', label: 'All time', file: '5. All.csv' },
  { id: '30d', label: 'Last 30 days', file: '1. Thirty Days.csv' },
  { id: '3m', label: 'Last 3 months', file: '2. Three Months.csv' },
  { id: '6m', label: 'Last 6 months', file: '3. Six Months.csv' },
  { id: 'older', label: 'Older than 6 months', file: '4. More Than Six Months.csv' },
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== '')) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] || '').trim()])));
}

function getSource() {
  const arg = process.argv[2];
  if (arg) return path.resolve(arg);
  if (fs.existsSync(path.join(CACHE, '.git'))) {
    console.log('Updating cached copy of the company problems repo...');
    execFileSync('git', ['-C', CACHE, 'pull', '--ff-only', '--depth', '1'], { stdio: 'inherit' });
  } else {
    console.log(`Cloning ${REPO_URL} ...`);
    fs.mkdirSync(path.dirname(CACHE), { recursive: true });
    execFileSync('git', ['clone', '--depth', '1', REPO_URL, CACHE], { stdio: 'inherit' });
  }
  return CACHE;
}

function slugOf(link) {
  const m = /leetcode\.com\/problems\/([^/?#]+)/.exec(link);
  return m ? m[1] : null;
}

function main() {
  const src = getSource();
  const companies = fs
    .readdirSync(src, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

  const problems = []; // [slug, title, difficulty, topicIndexes]
  const bySlug = new Map();
  const topics = [];
  const topicIndex = new Map();
  const out = {};

  const problemId = (r) => {
    const slug = slugOf(r.Link);
    if (!slug) return -1;
    if (!bySlug.has(slug)) {
      const t = (r.Topics || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => {
          if (!topicIndex.has(name)) {
            topicIndex.set(name, topics.length);
            topics.push(name);
          }
          return topicIndex.get(name);
        });
      const diff = { EASY: 'E', MEDIUM: 'M', HARD: 'H' }[r.Difficulty.toUpperCase()] || '?';
      bySlug.set(slug, problems.length);
      problems.push([slug, r.Title, diff, t]);
    }
    return bySlug.get(slug);
  };

  for (const company of companies) {
    const entry = {};
    for (const w of WINDOWS) {
      const file = path.join(src, company, w.file);
      if (!fs.existsSync(file)) continue;
      const seen = new Set();
      const list = [];
      for (const r of parseCsv(fs.readFileSync(file, 'utf8'))) {
        const id = problemId(r);
        if (id < 0 || seen.has(id)) continue;
        seen.add(id);
        list.push([id, Math.round(parseFloat(r.Frequency) * 10) / 10 || 0]);
      }
      list.sort((a, b) => b[1] - a[1]);
      if (list.length) entry[w.id] = list;
    }
    if (entry.all) out[company] = entry;
  }

  let commit = null;
  try {
    commit = execFileSync('git', ['-C', src, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    /* not a git checkout */
  }

  const data = {
    source: REPO_URL,
    commit,
    importedAt: new Date().toISOString(),
    windows: WINDOWS.map(({ id, label }) => ({ id, label })),
    topics,
    problems,
    companies: out,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(data));
  const kb = Math.round(fs.statSync(OUT).size / 1024);
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${Object.keys(out).length} companies, ${problems.length} problems (${kb} KB).`);
}

main();
