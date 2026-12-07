'use strict';
const { makeStarter } = require('./_starter');

module.exports = {
  id: 'string-compression',
  leetcode: 'string-compression',
  title: 'String Compression',
  difficulty: 'Easy',
  tags: ['Strings', 'Two Pointers'],
  statement: `<p>Compress a string by replacing every maximal run of the same character with the character followed by the run length.
A run of length 1 is written as just the character (no <code>1</code>).</p>
<p>For example <code>aabcccccaaa</code> becomes <code>a2bc5a3</code>.</p>`,
  inputFormat: `<p>A single string <code>s</code>.</p>`,
  outputFormat: `<p>Print the compressed string.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 2·10<sup>5</sup></li><li><code>s</code> consists of lowercase letters.</li></ul>`,
  samples: [
    { input: 'aabbccc\n', output: 'a2b2c3' },
    { input: 'abc\n', output: 'abc' },
    { input: 'abbbbbbbbbbbb\n', output: 'ab12', explanation: 'Counts can have more than one digit.' },
  ],
  tests: [{ input: 'a\n' }, { input: 'zzzzzzzzzz\n' }],
  generate(rng) {
    const out = [];
    for (const [n, k] of [[30, 3], [5000, 2], [200000, 26], [200000, 1]]) {
      let s = '';
      while (s.length < n) s += String.fromCharCode(97 + rng.int(0, k - 1)).repeat(Math.min(n - s.length, rng.int(1, 15)));
      out.push(s + '\n');
    }
    return out;
  },
  solve(input) {
    return input.trim().replace(/(.)\1*/g, (run, c) => c + (run.length > 1 ? run.length : ''));
  },
  starter: makeStarter({ fn: 'compress', params: [['s', 'word']], ret: 'word' }),
};
