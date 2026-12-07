'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'house-robber',
  leetcode: 'house-robber',
  title: 'House Robber',
  difficulty: 'Medium',
  tags: ['Dynamic Programming'],
  statement: `<p>Houses along a street hold <code>a[i]</code> money each. You can take money from any set of houses,
but never from two <b>adjacent</b> houses.</p>
<p>Find the maximum total you can take.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> amounts.</p>`,
  outputFormat: `<p>Print the maximum total.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>0 ≤ a[i] ≤ 10<sup>4</sup></li></ul>`,
  samples: [
    { input: '4\n1 2 3 1\n', output: '4', explanation: 'Take houses 1 and 3: 1 + 3 = 4.' },
    { input: '5\n2 7 9 3 1\n', output: '12', explanation: '2 + 9 + 1 = 12.' },
  ],
  tests: [{ input: '1\n5\n' }, { input: '2\n1 9\n' }, { input: '3\n2 1 1\n' }],
  generate(rng) {
    return [20, 2000, 200000].map((n) => serialize(['int[]', Array.from({ length: n }, () => rng.int(0, 10000))]));
  },
  solve(input) {
    let take = 0;
    let skip = 0;
    for (const x of reader(input).ints()) [take, skip] = [skip + x, Math.max(take, skip)];
    return String(Math.max(take, skip));
  },
  starter: makeStarter({ fn: 'rob', params: [['nums', 'int[]']], ret: 'long' }),
};
