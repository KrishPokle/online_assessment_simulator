'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'best-time-to-buy-sell-stock',
  leetcode: 'best-time-to-buy-and-sell-stock',
  title: 'Best Time to Buy and Sell Stock',
  difficulty: 'Easy',
  tags: ['Arrays', 'Greedy'],
  statement: `<p>You are given the price of a stock on each of <code>n</code> consecutive days. You may buy one share on one day
and sell it on a <b>later</b> day. Find the maximum profit you can make.</p>
<p>If no trade makes money, the answer is <code>0</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> prices.</p>`,
  outputFormat: `<p>Print the maximum profit.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>0 ≤ price ≤ 10<sup>4</sup></li></ul>`,
  samples: [
    { input: '6\n7 1 5 3 6 4\n', output: '5', explanation: 'Buy at 1 (day 2) and sell at 6 (day 5).' },
    { input: '5\n7 6 4 3 1\n', output: '0', explanation: 'Prices only fall, so it is best not to trade.' },
  ],
  tests: [{ input: '1\n5\n' }, { input: '2\n1 2\n' }, { input: '4\n2 4 1 3\n' }],
  generate(rng) {
    const out = [];
    for (const n of [20, 2000, 200000]) out.push(serialize(['int[]', Array.from({ length: n }, () => rng.int(0, 10000))]));
    out.push(serialize(['int[]', Array.from({ length: 200000 }, (_, i) => 200000 - i)]));
    return out;
  },
  solve(input) {
    const a = reader(input).ints();
    let lo = Infinity;
    let best = 0;
    for (const x of a) {
      lo = Math.min(lo, x);
      best = Math.max(best, x - lo);
    }
    return String(best);
  },
  starter: makeStarter({ fn: 'maxProfit', params: [['prices', 'int[]']], ret: 'int' }),
};
