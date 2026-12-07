'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'top-k-frequent-elements',
  leetcode: 'top-k-frequent-elements',
  title: 'Top K Frequent Elements',
  difficulty: 'Medium',
  tags: ['Hash Map', 'Heap', 'Sorting'],
  statement: `<p>Return the <code>k</code> most frequent values in the array.</p>
<p>Order the answer by frequency, highest first. Break ties by the smaller value first.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers. The third line contains <code>k</code>.</p>`,
  outputFormat: `<p>Print the <code>k</code> values, space-separated.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i] ≤ 10<sup>9</sup></li><li>1 ≤ k ≤ number of distinct values</li></ul>`,
  samples: [
    { input: '6\n1 1 1 2 2 3\n2\n', output: '1 2' },
    { input: '5\n4 4 -1 -1 7\n3\n', output: '-1 4 7', explanation: '-1 and 4 both appear twice, so the smaller value (-1) comes first.' },
  ],
  tests: [{ input: '1\n5\n1\n' }, { input: '4\n3 2 1 0\n4\n' }],
  generate(rng) {
    const out = [];
    for (const [n, range] of [[30, 5], [3000, 300], [200000, 50000], [200000, 1e9]]) {
      const a = Array.from({ length: n }, () => rng.int(-range, range));
      const distinct = new Set(a).size;
      out.push(serialize(['int[]', a], ['int', rng.int(1, Math.min(distinct, 1000))]));
    }
    return out;
  },
  solve(input) {
    const r = reader(input);
    const a = r.ints();
    const k = r.int();
    const freq = new Map();
    for (const x of a) freq.set(x, (freq.get(x) || 0) + 1);
    return [...freq].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, k).map((e) => e[0]).join(' ');
  },
  starter: makeStarter({ fn: 'topKFrequent', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int[]' }),
};
