'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'container-with-most-water',
  leetcode: 'container-with-most-water',
  title: 'Container With Most Water',
  difficulty: 'Medium',
  tags: ['Arrays', 'Two Pointers', 'Greedy'],
  statement: `<p>There are <code>n</code> vertical lines; line <code>i</code> stands at x = <code>i</code> and has height <code>h[i]</code>.
Choose two lines that, together with the x-axis, form a container. Its area is
<code>min(h[i], h[j]) × (j − i)</code>.</p>
<p>Find the largest possible area. Checking every pair is too slow for the large tests.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> heights.</p>`,
  outputFormat: `<p>Print the maximum area.</p>`,
  constraints: `<ul><li>2 ≤ n ≤ 2·10<sup>5</sup></li><li>0 ≤ h[i] ≤ 10<sup>5</sup></li><li>The answer can exceed 32-bit integers.</li></ul>`,
  samples: [
    { input: '9\n1 8 6 2 5 4 8 3 7\n', output: '49', explanation: 'Lines at x = 1 and x = 8: min(8, 7) × 7 = 49.' },
    { input: '2\n1 1\n', output: '1' },
  ],
  tests: [{ input: '3\n0 0 0\n' }, { input: '4\n1 2 4 3\n' }],
  generate(rng) {
    return [[30, 100], [3000, 100000], [200000, 100000]].map(([n, m]) => serialize(['int[]', Array.from({ length: n }, () => rng.int(0, m))]))
      .concat(serialize(['int[]', Array.from({ length: 200000 }, (_, i) => Math.min(100000, i + 1))]));
  },
  solve(input) {
    const h = reader(input).ints();
    let l = 0;
    let r = h.length - 1;
    let best = 0;
    while (l < r) {
      best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
      if (h[l] < h[r]) l++;
      else r--;
    }
    return String(best);
  },
  starter: makeStarter({ fn: 'maxArea', params: [['heights', 'int[]']], ret: 'long' }),
};
