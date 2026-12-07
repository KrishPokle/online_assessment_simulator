'use strict';
const { makeStarter } = require('./_starter');

const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

module.exports = {
  id: 'valid-palindrome',
  leetcode: 'valid-palindrome',
  title: 'Valid Palindrome',
  difficulty: 'Easy',
  tags: ['Strings', 'Two Pointers'],
  statement: `<p>A phrase is a palindrome if, after converting all uppercase letters to lowercase and removing every character
that is not a letter or digit, it reads the same forwards and backwards.</p>
<p>Print <code>true</code> if the given line is a palindrome, otherwise <code>false</code>.</p>`,
  inputFormat: `<p>A single line <code>s</code>. It may contain spaces and punctuation, and may be empty after cleaning.</p>`,
  outputFormat: `<p><code>true</code> or <code>false</code>.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 2·10<sup>5</sup></li><li><code>s</code> contains printable ASCII characters.</li></ul>`,
  samples: [
    { input: 'A man, a plan, a canal: Panama\n', output: 'true', explanation: 'Cleaned, it becomes "amanaplanacanalpanama".' },
    { input: 'race a car\n', output: 'false' },
    { input: ' \n', output: 'true', explanation: 'An empty string after cleaning is a palindrome.' },
  ],
  tests: [{ input: '0P\n' }, { input: 'ab_a\n' }, { input: 'No lemon, no melon\n' }, { input: 'a.\n' }],
  generate(rng) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const noise = ' ,.:;!?-_\'';
    const make = (n, pal) => {
      const half = Array.from({ length: n }, () => chars[rng.int(0, chars.length - 1)]);
      let core = half.concat(rng.next() < 0.5 ? [chars[rng.int(0, 61)]] : [], half.slice().reverse().map((c) => (rng.next() < 0.5 ? c.toLowerCase() : c.toUpperCase())));
      if (!pal) {
        const i = rng.int(0, half.length - 1);
        core[i] = core[i] === 'x' ? 'y' : 'x';
        core[core.length - 1 - i] = 'z';
      }
      return core.map((c) => (rng.next() < 0.2 ? noise[rng.int(0, noise.length - 1)] + c : c)).join('') + '\n';
    };
    return [make(10, true), make(10, false), make(60000, true), make(60000, false)];
  },
  solve(input) {
    const s = clean(input.split('\n')[0]);
    return String(s === s.split('').reverse().join(''));
  },
  starter: makeStarter({ fn: 'isPalindrome', params: [['s', 'line']], ret: 'bool' }),
};
