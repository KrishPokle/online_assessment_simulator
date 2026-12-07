'use strict';
const { makeStarter } = require('./_starter');

module.exports = {
  id: 'longest-palindromic-substring',
  leetcode: 'longest-palindromic-substring',
  title: 'Longest Palindromic Substring',
  difficulty: 'Medium',
  tags: ['Strings', 'Dynamic Programming', 'Two Pointers'],
  statement: `<p>Find the longest contiguous substring of <code>s</code> that reads the same forwards and backwards.</p>
<p>If several have the maximum length, print the one that <b>starts first</b>.</p>
<p>Expanding around each centre gives <code>O(n²)</code>, which is fast enough. Checking every substring (<code>O(n³)</code>) is not.</p>`,
  inputFormat: `<p>A single string <code>s</code>.</p>`,
  outputFormat: `<p>Print the longest palindromic substring.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 5000</li><li><code>s</code> consists of lowercase letters and digits.</li></ul>`,
  samples: [
    { input: 'babad\n', output: 'bab', explanation: '"aba" is also valid, but "bab" starts first.' },
    { input: 'cbbd\n', output: 'bb' },
  ],
  tests: [{ input: 'a\n' }, { input: 'ab\n' }, { input: 'racecar\n' }, { input: 'abacdfgdcaba\n' }],
  generate(rng) {
    const rand = (n, k) => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz'[rng.int(0, k - 1)]).join('');
    const out = [rand(50, 3), rand(1000, 2), rand(5000, 26), 'a'.repeat(5000)];
    const half = rand(1200, 4);
    out.push(rand(1000, 26) + half + half.split('').reverse().join('') + rand(1600, 26));
    return out.map((s) => s + '\n');
  },
  solve(input) {
    const s = input.trim();
    let bestStart = 0;
    let bestLen = 1;
    for (let c = 0; c < 2 * s.length - 1; c++) {
      let l = Math.floor(c / 2);
      let r = l + (c % 2);
      while (l >= 0 && r < s.length && s[l] === s[r]) {
        l--;
        r++;
      }
      const len = r - l - 1;
      if (len > bestLen || (len === bestLen && l + 1 < bestStart)) {
        bestLen = len;
        bestStart = l + 1;
      }
    }
    return s.substr(bestStart, bestLen);
  },
  starter: makeStarter({ fn: 'longestPalindrome', params: [['s', 'word']], ret: 'word' }),
};
