'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'subarray-sum-equals-k',
  leetcode: 'subarray-sum-equals-k',
  title: 'Subarray Sum Equals K',
  difficulty: 'Medium',
  tags: ['Arrays', 'Hash Map', 'Prefix Sum'],
  statement: `<p>Count the number of non-empty <b>contiguous</b> subarrays whose elements add up to exactly <code>k</code>.</p>
<p>Values can be negative, so a sliding window does not work. Checking every subarray is too slow for the large tests.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers. The third line contains <code>k</code>.</p>`,
  outputFormat: `<p>Print the count. It can exceed 32-bit integers.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-1000 ≤ a[i] ≤ 1000</li><li>-10<sup>7</sup> ≤ k ≤ 10<sup>7</sup></li></ul>`,
  samples: [
    { input: '3\n1 1 1\n2\n', output: '2' },
    { input: '3\n1 2 3\n3\n', output: '2', explanation: '<code>[1, 2]</code> and <code>[3]</code>.' },
  ],
  tests: [{ input: '1\n0\n0\n' }, { input: '4\n1 -1 1 -1\n0\n' }],
  generate(rng) {
    const out = [];
    for (const [n, r, k] of [[30, 5, 3], [3000, 10, 0], [200000, 1000, 500], [200000, 1, 0]]) out.push(serialize(['int[]', Array.from({ length: n }, () => rng.int(-r, r))], ['int', k]));
    out.push(serialize(['int[]', Array(200000).fill(0)], ['int', 0]));
    return out;
  },
  solve(input) {
    const r = reader(input);
    const a = r.ints();
    const k = r.int();
    const seen = new Map([[0, 1]]);
    let sum = 0;
    let count = 0;
    for (const x of a) {
      sum += x;
      count += seen.get(sum - k) || 0;
      seen.set(sum, (seen.get(sum) || 0) + 1);
    }
    return String(count);
  },
  starter: makeStarter({ fn: 'subarraySum', params: [['nums', 'int[]'], ['k', 'int']], ret: 'long' }),
};
