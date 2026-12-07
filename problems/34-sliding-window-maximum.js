'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'sliding-window-maximum',
  leetcode: 'sliding-window-maximum',
  title: 'Sliding Window Maximum',
  difficulty: 'Hard',
  tags: ['Arrays', 'Deque', 'Monotonic Queue'],
  statement: `<p>A window of size <code>k</code> slides over the array from left to right, one position at a time.
Print the maximum of every window.</p>
<p>Scanning every window costs <code>O(n·k)</code>, which is too slow for the large tests. A monotonic deque does it in <code>O(n)</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>, the second the <code>n</code> integers, the third <code>k</code>.</p>`,
  outputFormat: `<p>Print the <code>n − k + 1</code> window maxima, space-separated.</p>`,
  constraints: `<ul><li>1 ≤ k ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>4</sup> ≤ a[i] ≤ 10<sup>4</sup></li></ul>`,
  samples: [
    { input: '8\n1 3 -1 -3 5 3 6 7\n3\n', output: '3 3 5 5 6 7' },
    { input: '1\n1\n1\n', output: '1' },
  ],
  tests: [{ input: '4\n4 3 2 1\n2\n' }, { input: '3\n1 2 3\n3\n' }],
  generate(rng) {
    return [[20, 4], [5000, 100], [200000, 100000], [200000, 2]]
      .map(([n, k]) => serialize(['int[]', Array.from({ length: n }, () => rng.int(-10000, 10000))], ['int', k]))
      .concat(serialize(['int[]', Array.from({ length: 200000 }, (_, i) => 10000 - (i % 20001))], ['int', 50000]));
  },
  solve(input) {
    const r = reader(input);
    const a = r.ints();
    const k = r.int();
    const dq = new Int32Array(a.length);
    let h = 0;
    let t = 0;
    const res = [];
    for (let i = 0; i < a.length; i++) {
      while (t > h && a[dq[t - 1]] <= a[i]) t--;
      dq[t++] = i;
      if (dq[h] <= i - k) h++;
      if (i >= k - 1) res.push(a[dq[h]]);
    }
    return res.join(' ');
  },
  starter: makeStarter({ fn: 'maxSlidingWindow', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int[]' }),
};
