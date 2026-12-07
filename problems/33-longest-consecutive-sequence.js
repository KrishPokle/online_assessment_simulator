'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'longest-consecutive-sequence',
  leetcode: 'longest-consecutive-sequence',
  title: 'Longest Consecutive Sequence',
  difficulty: 'Medium',
  tags: ['Arrays', 'Hash Set'],
  statement: `<p>Find the length of the longest run of consecutive integers (<code>x, x+1, x+2, …</code>) whose values all appear
in the array. The values can be in any order in the array.</p>
<p>Sorting gives <code>O(n log n)</code>. A hash set gives <code>O(n)</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers.</p>`,
  outputFormat: `<p>Print the length of the longest consecutive run (<code>0</code> if the array is empty).</p>`,
  constraints: `<ul><li>0 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i] ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '6\n100 4 200 1 3 2\n', output: '4', explanation: 'The run is 1, 2, 3, 4.' },
    { input: '10\n0 3 7 2 5 8 4 6 0 1\n', output: '9' },
  ],
  tests: [{ input: '0\n\n' }, { input: '1\n5\n' }, { input: '4\n1 2 2 3\n' }],
  generate(rng) {
    return [[30, 50], [3000, 5000], [200000, 300000], [200000, 1e9]].map(([n, r]) => serialize(['int[]', Array.from({ length: n }, () => rng.int(-r, r))]));
  },
  solve(input) {
    const s = new Set(reader(input).ints());
    let best = 0;
    for (const x of s) {
      if (s.has(x - 1)) continue;
      let y = x;
      while (s.has(y + 1)) y++;
      best = Math.max(best, y - x + 1);
    }
    return String(best);
  },
  starter: makeStarter({ fn: 'longestConsecutive', params: [['nums', 'int[]']], ret: 'int' }),
};
