'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

const hoursAt = (piles, s) => piles.reduce((h, p) => h + Math.ceil(p / s), 0);

module.exports = {
  id: 'koko-eating-bananas',
  leetcode: 'koko-eating-bananas',
  title: 'Koko Eating Bananas',
  difficulty: 'Medium',
  tags: ['Binary Search'],
  statement: `<p>There are <code>n</code> piles of bananas and the guards return in <code>h</code> hours. Koko picks an eating speed
of <code>s</code> bananas per hour. Each hour she chooses one pile and eats <code>s</code> bananas from it. If the pile has fewer
than <code>s</code>, she eats all of it and does nothing else that hour.</p>
<p>Find the minimum integer speed <code>s</code> that lets her finish all piles within <code>h</code> hours.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>, the second the <code>n</code> pile sizes, the third <code>h</code>.</p>`,
  outputFormat: `<p>Print the minimum speed.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>n ≤ h ≤ 10<sup>9</sup></li><li>1 ≤ pile ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '4\n3 6 7 11\n8\n', output: '4' },
    { input: '5\n30 11 23 4 20\n5\n', output: '30', explanation: 'With h = n she must finish one pile per hour.' },
    { input: '5\n30 11 23 4 20\n6\n', output: '23' },
  ],
  tests: [{ input: '1\n1000000000\n2\n' }, { input: '1\n1\n1000000000\n' }],
  generate(rng) {
    const out = [];
    for (const [n, m] of [[10, 100], [1000, 1e6], [100000, 1e9], [100000, 1e9]]) {
      const piles = Array.from({ length: n }, () => rng.int(1, m));
      out.push(serialize(['int[]', piles], ['int', rng.int(n, Math.min(1e9, n * 50))]));
    }
    return out;
  },
  solve(input) {
    const r = reader(input);
    const piles = r.ints();
    const h = r.int();
    let lo = 1;
    let hi = Math.max(...piles);
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (hoursAt(piles, mid) <= h) hi = mid;
      else lo = mid + 1;
    }
    return String(lo);
  },
  starter: makeStarter({ fn: 'minEatingSpeed', params: [['piles', 'int[]'], ['h', 'int']], ret: 'int', hint: 'Careful: the total hours can overflow 32-bit integers' }),
};
