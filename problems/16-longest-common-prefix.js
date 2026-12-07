'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'longest-common-prefix',
  leetcode: 'longest-common-prefix',
  title: 'Longest Common Prefix',
  difficulty: 'Easy',
  tags: ['Strings'],
  statement: `<p>Find the longest string that is a prefix of <b>every</b> one of the given <code>n</code> words.</p>
<p>If there is no common prefix, print an empty line.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> words separated by spaces.</p>`,
  outputFormat: `<p>Print the longest common prefix (possibly an empty line).</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>4</sup></li><li>1 ≤ |word| ≤ 200</li><li>Words consist of lowercase letters.</li></ul>`,
  samples: [
    { input: '3\nflower flow flight\n', output: 'fl' },
    { input: '3\ndog racecar car\n', output: '', explanation: 'The words share no common prefix, so the output is an empty line.' },
  ],
  tests: [{ input: '1\nalone\n' }, { input: '2\nab a\n' }, { input: '3\nsame same same\n' }],
  generate(rng) {
    const word = (len) => Array.from({ length: len }, () => 'abc'[rng.int(0, 2)]).join('');
    const out = [];
    for (const [n, plen] of [[5, 3], [100, 0], [10000, 150], [10000, 1]]) {
      const prefix = word(plen);
      out.push(serialize(['word[]', Array.from({ length: n }, () => prefix + word(rng.int(0, 50)))]));
    }
    return out;
  },
  solve(input) {
    const words = reader(input).words();
    let p = words[0];
    for (const w of words) while (!w.startsWith(p)) p = p.slice(0, -1);
    return p;
  },
  starter: makeStarter({ fn: 'longestCommonPrefix', params: [['words', 'word[]']], ret: 'line' }),
};
