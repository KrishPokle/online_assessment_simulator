'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'search-rotated-sorted-array',
  leetcode: 'search-in-rotated-sorted-array',
  title: 'Search in Rotated Sorted Array',
  difficulty: 'Medium',
  tags: ['Arrays', 'Binary Search'],
  statement: `<p>An array of <b>distinct</b> integers was sorted in increasing order and then rotated at an unknown pivot.
For example <code>[0 1 2 4 5 6 7]</code> might have become <code>[4 5 6 7 0 1 2]</code>.</p>
<p>Answer <code>q</code> queries: for each target value, print its index in the array (0-based), or <code>-1</code> if it is not present.</p>
<p>With up to 10<sup>5</sup> queries, a linear scan per query is too slow. Each query should take <code>O(log n)</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>, the second the <code>n</code> array values.<br>
The third line contains <code>q</code>, the fourth the <code>q</code> targets.</p>`,
  outputFormat: `<p>Print the <code>q</code> answers, space-separated.</p>`,
  constraints: `<ul><li>1 ≤ n, q ≤ 10<sup>5</sup></li><li>-10<sup>9</sup> ≤ values ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '7\n4 5 6 7 0 1 2\n2\n0 3\n', output: '4 -1' },
    { input: '1\n1\n1\n1\n', output: '0' },
  ],
  tests: [{ input: '2\n3 1\n3\n1 3 2\n' }, { input: '5\n1 2 3 4 5\n2\n5 1\n' }],
  generate(rng) {
    const out = [];
    for (const [n, q] of [[10, 10], [1000, 1000], [100000, 100000], [100000, 100000]]) {
      const set = new Set();
      while (set.size < n) set.add(rng.int(-1e9, 1e9));
      const sorted = [...set].sort((a, b) => a - b);
      const k = rng.int(0, n - 1);
      const a = sorted.slice(k).concat(sorted.slice(0, k));
      const targets = Array.from({ length: q }, () => (rng.next() < 0.6 ? a[rng.int(0, n - 1)] : rng.int(-1e9, 1e9)));
      out.push(serialize(['int[]', a], ['int[]', targets]));
    }
    return out;
  },
  solve(input) {
    const r = reader(input);
    const a = r.ints();
    const pos = new Map(a.map((v, i) => [v, i]));
    return r.ints().map((t) => (pos.has(t) ? pos.get(t) : -1)).join(' ');
  },
  starter: makeStarter({ fn: 'search', params: [['nums', 'int[]'], ['targets', 'int[]']], ret: 'int[]', hint: 'Return the index of each target, or -1' }),
};
