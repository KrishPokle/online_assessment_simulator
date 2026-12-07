'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'kth-largest-element',
  leetcode: 'kth-largest-element-in-an-array',
  title: 'Kth Largest Element in an Array',
  difficulty: 'Medium',
  tags: ['Heap', 'Sorting', 'Quickselect'],
  statement: `<p>Find the <code>k</code>-th largest element of the array. This is the <code>k</code>-th largest in sorted order,
counting duplicates, not the <code>k</code>-th largest distinct value.</p>
<p>Sorting works. Can you do better with a heap of size <code>k</code> or with quickselect?</p>`,
  inputFormat: `<p>The first line contains <code>n</code>, the second the <code>n</code> integers, the third <code>k</code>.</p>`,
  outputFormat: `<p>Print the <code>k</code>-th largest element.</p>`,
  constraints: `<ul><li>1 ≤ k ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i] ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '6\n3 2 1 5 6 4\n2\n', output: '5' },
    { input: '9\n3 2 3 1 2 4 5 5 6\n4\n', output: '4' },
  ],
  tests: [{ input: '1\n-7\n1\n' }, { input: '3\n2 2 2\n2\n' }],
  generate(rng) {
    return [[20, 100], [5000, 1e9], [200000, 1e9], [200000, 3]].map(([n, r]) => serialize(['int[]', Array.from({ length: n }, () => rng.int(-r, r))], ['int', rng.int(1, n)]));
  },
  solve(input) {
    const r = reader(input);
    const a = r.ints().sort((x, y) => y - x);
    return String(a[r.int() - 1]);
  },
  starter: makeStarter({ fn: 'findKthLargest', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int' }),
};
