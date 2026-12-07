'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'product-except-self',
  leetcode: 'product-of-array-except-self',
  title: 'Product of Array Except Self',
  difficulty: 'Medium',
  tags: ['Arrays', 'Prefix Sum'],
  statement: `<p>For every index <code>i</code>, compute the product of all array elements <b>except</b> <code>a[i]</code>.</p>
<p>Solve it in <code>O(n)</code> <b>without using division</b>. Division also breaks when the array contains zeros.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers.</p>`,
  outputFormat: `<p>Print the <code>n</code> products, space-separated.</p>`,
  constraints: `<ul><li>2 ≤ n ≤ 2·10<sup>5</sup></li><li>-30 ≤ a[i] ≤ 30</li><li>Every product of a prefix or suffix fits in a 32-bit integer.</li></ul>`,
  samples: [
    { input: '4\n1 2 3 4\n', output: '24 12 8 6' },
    { input: '5\n-1 1 0 -3 3\n', output: '0 0 9 0 0' },
  ],
  tests: [{ input: '2\n5 7\n' }, { input: '3\n0 0 2\n' }],
  generate(rng) {
    const out = [];
    for (const [n, zeros] of [[10, 0], [2000, 1], [200000, 0], [200000, 2]]) {
      const a = Array.from({ length: n }, () => (rng.next() < 0.5 ? 1 : -1));
      for (let i = 0; i < 15; i++) a[rng.int(0, n - 1)] = rng.pick([2, -2, 3, -3]);
      for (let i = 0; i < zeros; i++) a[rng.int(0, n - 1)] = 0;
      out.push(serialize(['int[]', a]));
    }
    return out;
  },
  solve(input) {
    const a = reader(input).ints();
    const n = a.length;
    const res = new Array(n).fill(1);
    let p = 1;
    for (let i = 0; i < n; i++) {
      res[i] = p;
      p *= a[i];
    }
    p = 1;
    for (let i = n - 1; i >= 0; i--) {
      res[i] *= p;
      p *= a[i];
    }
    return res.map((x) => String(x === 0 ? 0 : x)).join(' ');
  },
  starter: makeStarter({ fn: 'productExceptSelf', params: [['nums', 'int[]']], ret: 'int[]' }),
};
