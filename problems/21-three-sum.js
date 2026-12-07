'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'three-sum',
  leetcode: '3sum',
  title: '3Sum',
  difficulty: 'Medium',
  tags: ['Arrays', 'Two Pointers', 'Sorting'],
  statement: `<p>Find all <b>unique</b> triplets of values <code>[a, b, c]</code> taken from three different positions of the array
such that <code>a + b + c = 0</code>.</p>
<p>Print each triplet in non-decreasing order (<code>a ≤ b ≤ c</code>), and print the triplets in lexicographic order.
If there are none, print nothing.</p>
<p>An <code>O(n³)</code> brute force is too slow for the large tests. Aim for <code>O(n²)</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers.</p>`,
  outputFormat: `<p>Print one triplet per line as <code>a b c</code>.</p>`,
  constraints: `<ul><li>3 ≤ n ≤ 3000</li><li>-10<sup>5</sup> ≤ a[i] ≤ 10<sup>5</sup></li></ul>`,
  samples: [
    { input: '6\n-1 0 1 2 -1 -4\n', output: '-1 -1 2\n-1 0 1' },
    { input: '3\n0 1 1\n', output: '', explanation: 'No triplet sums to 0, so the output is empty.' },
    { input: '4\n0 0 0 0\n', output: '0 0 0', explanation: 'Each distinct triplet is printed once.' },
  ],
  tests: [{ input: '3\n-2 1 1\n' }, { input: '5\n-3 1 2 -1 0\n' }],
  generate(rng) {
    const out = [];
    for (const [n, r] of [[20, 10], [300, 100], [3000, 100000], [3000, 20000]]) out.push(serialize(['int[]', Array.from({ length: n }, () => rng.int(-r, r))]));
    return out;
  },
  solve(input) {
    const a = reader(input).ints().sort((x, y) => x - y);
    const res = [];
    for (let i = 0; i < a.length - 2; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      let l = i + 1;
      let r = a.length - 1;
      while (l < r) {
        const s = a[i] + a[l] + a[r];
        if (s < 0) l++;
        else if (s > 0) r--;
        else {
          res.push(`${a[i]} ${a[l]} ${a[r]}`);
          while (l < r && a[l] === a[l + 1]) l++;
          while (l < r && a[r] === a[r - 1]) r--;
          l++;
          r--;
        }
      }
    }
    return res.join('\n');
  },
  starter: makeStarter({ fn: 'threeSum', params: [['nums', 'int[]']], ret: 'int[][]', hint: 'Return the triplets in the order described in the statement' }),
};
