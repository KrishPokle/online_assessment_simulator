'use strict';

// Company-wise question data (data/companies.json, built by scripts/import-companies.js),
// linked to the problems that can be solved and judged locally.

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'companies.json');
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };

function loadCompanies(localProblems) {
  if (!fs.existsSync(DATA_FILE)) {
    console.warn('[companies] data/companies.json not found. Run "npm run import-companies" to enable company lists.');
    return null;
  }
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

  // LeetCode slug -> local problem
  const localBySlug = new Map();
  for (const p of localProblems) if (p.leetcode) localBySlug.set(p.leetcode, p);

  const problemRow = (idx, freq) => {
    const [slug, title, d, topics] = data.problems[idx];
    const local = localBySlug.get(slug);
    return {
      slug,
      title,
      difficulty: DIFF[d] || d,
      frequency: freq,
      topics: topics.map((t) => data.topics[t]),
      url: `https://leetcode.com/problems/${slug}/`,
      localId: local ? local.id : null,
      similar: local ? !!local.leetcodeSimilar : false,
    };
  };

  // Company summaries
  const names = Object.keys(data.companies);
  const summaries = names.map((name) => {
    const all = data.companies[name].all;
    const local = all.filter(([i]) => localBySlug.has(data.problems[i][0])).length;
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    for (const [i] of all) counts[DIFF[data.problems[i][2]]]++;
    return { name, total: all.length, local, counts, recent: (data.companies[name]['30d'] || []).length };
  });

  // For each local problem: which companies ask it (all-time), by frequency, then by company size.
  const totalOf = new Map(summaries.map((c) => [c.name, c.total]));
  const askedBy = new Map();
  const slugIndex = new Map(data.problems.map((p, i) => [p[0], i]));
  for (const p of localProblems) {
    const idx = slugIndex.get(p.leetcode);
    if (idx === undefined) continue;
    const list = [];
    for (const name of names) {
      const hit = data.companies[name].all.find(([i]) => i === idx);
      if (hit) list.push({ name, frequency: hit[1] });
    }
    list.sort((a, b) => b.frequency - a.frequency || totalOf.get(b.name) - totalOf.get(a.name));
    askedBy.set(p.id, list);
  }

  const byLowerName = new Map(names.map((n) => [n.toLowerCase(), n]));

  return {
    meta: { source: data.source, commit: data.commit, importedAt: data.importedAt, windows: data.windows },
    list: () => summaries,
    askedBy: (problemId) => askedBy.get(problemId) || [],
    company(name, windowId = 'all') {
      const real = byLowerName.get(String(name).toLowerCase());
      if (!real) return null;
      const entry = data.companies[real];
      const win = entry[windowId] ? windowId : 'all';
      return {
        name: real,
        window: win,
        windows: data.windows.map((w) => ({ ...w, count: (entry[w.id] || []).length })),
        problems: entry[win].map(([i, f]) => problemRow(i, f)),
      };
    },
  };
}

module.exports = { loadCompanies };
