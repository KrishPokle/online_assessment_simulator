'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'move-zeroes',
  leetcode: 'move-zeroes',
  title: 'Move Zeroes',
  difficulty: 'Easy',
  tags: ['Arrays', 'Two Pointers'],
  statement: `<p>Move all the <code>0</code>s in the array to the end while keeping the relative order of the non-zero elements.</p>
<p>In an interview you would be asked to do this <b>in place</b>, with <code>O(1)</code> extra space. Try to!</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> integers.</p>`,
  outputFormat: `<p>Print the rearranged array, space-separated.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i] ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '5\n0 1 0 3 12\n', output: '1 3 12 0 0' },
    { input: '1\n0\n', output: '0' },
  ],
  tests: [{ input: '3\n1 2 3\n' }, { input: '4\n0 0 0 5\n' }],
  generate(rng) {
    return [20, 2000, 200000].map((n) => serialize(['int[]', Array.from({ length: n }, () => (rng.next() < 0.4 ? 0 : rng.int(-1e9, 1e9)))]));
  },
  solve(input) {
    const a = reader(input).ints();
    const nz = a.filter((x) => x !== 0);
    return nz.concat(Array(a.length - nz.length).fill(0)).join(' ');
  },
  starter: makeStarter({ fn: 'moveZeroes', params: [['nums', 'int[]']], ret: 'int[]', hint: 'Return the rearranged array (modifying nums in place is fine)' }),
};
