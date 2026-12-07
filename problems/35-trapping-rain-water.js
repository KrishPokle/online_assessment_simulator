'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'trapping-rain-water',
  leetcode: 'trapping-rain-water',
  title: 'Trapping Rain Water',
  difficulty: 'Hard',
  tags: ['Arrays', 'Two Pointers', 'Stack'],
  statement: `<p>An elevation map is made of <code>n</code> bars of width 1 and heights <code>h[i]</code>. After it rains,
how many units of water are trapped between the bars?</p>
<p>The water above bar <code>i</code> is <code>min(maxLeft, maxRight) − h[i]</code>, where <code>maxLeft</code> and
<code>maxRight</code> are the tallest bars on each side, including <code>i</code> itself.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> heights.</p>`,
  outputFormat: `<p>Print the total trapped water. It can exceed 32-bit integers.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>0 ≤ h[i] ≤ 10<sup>5</sup></li></ul>`,
  samples: [
    { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n', output: '6' },
    { input: '6\n4 2 0 3 2 5\n', output: '9' },
  ],
  tests: [{ input: '1\n5\n' }, { input: '3\n2 0 2\n' }, { input: '4\n1 2 3 4\n' }],
  generate(rng) {
    return [[20, 10], [3000, 1000], [200000, 100000]].map(([n, m]) => serialize(['int[]', Array.from({ length: n }, () => rng.int(0, m))]))
      .concat(serialize(['int[]', Array.from({ length: 200000 }, (_, i) => (i === 0 || i === 199999 ? 100000 : 0))]));
  },
  solve(input) {
    const h = reader(input).ints();
    let l = 0;
    let r = h.length - 1;
    let lm = 0;
    let rm = 0;
    let water = 0;
    while (l < r) {
      if (h[l] < h[r]) {
        lm = Math.max(lm, h[l]);
        water += lm - h[l++];
      } else {
        rm = Math.max(rm, h[r]);
        water += rm - h[r--];
      }
    }
    return String(water);
  },
  starter: makeStarter({ fn: 'trap', params: [['heights', 'int[]']], ret: 'long' }),
};
