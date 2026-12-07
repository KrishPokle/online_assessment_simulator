'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'group-anagrams',
  leetcode: 'group-anagrams',
  title: 'Group Anagrams',
  difficulty: 'Medium',
  tags: ['Strings', 'Hash Map', 'Sorting'],
  statement: `<p>Two words are <b>anagrams</b> if one can be rearranged into the other (e.g. <code>eat</code> and <code>tea</code>).
Group the given words so that each group contains exactly the words that are anagrams of each other.</p>
<p>So the answer is unique, print it in this canonical order:</p>
<ul><li>words inside a group are sorted lexicographically (duplicates are kept),</li>
<li>groups are sorted lexicographically by their first word.</li></ul>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> words.</p>`,
  outputFormat: `<p>Print one group per line, its words separated by spaces.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>1 ≤ |word| ≤ 10</li><li>Words consist of lowercase letters.</li></ul>`,
  samples: [
    { input: '6\neat tea tan ate nat bat\n', output: 'ate eat tea\nbat\nnat tan' },
    { input: '1\na\n', output: 'a' },
  ],
  tests: [{ input: '3\nab ba ab\n' }, { input: '4\nabc def fed cab\n' }],
  generate(rng) {
    const out = [];
    for (const [n, k, maxLen] of [[30, 3, 3], [2000, 4, 4], [100000, 6, 6], [100000, 26, 10]]) {
      const words = Array.from({ length: n }, () => Array.from({ length: rng.int(1, maxLen) }, () => String.fromCharCode(97 + rng.int(0, k - 1))).join(''));
      out.push(serialize(['word[]', words]));
    }
    return out;
  },
  solve(input) {
    const groups = new Map();
    for (const w of reader(input).words()) {
      const key = w.split('').sort().join('');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(w);
    }
    const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    return [...groups.values()].map((g) => g.sort(cmp)).sort((a, b) => cmp(a[0], b[0])).map((g) => g.join(' ')).join('\n');
  },
  starter: makeStarter({ fn: 'groupAnagrams', params: [['words', 'word[]']], ret: 'word[][]', hint: 'Return the groups in the canonical order described in the statement' }),
};
