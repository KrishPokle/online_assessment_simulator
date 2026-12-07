'use strict';
const { makeStarter } = require('./_starter');

const VALUES = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const toRoman = (n) => VALUES.reduce((s, [v, r]) => {
  while (n >= v) { s += r; n -= v; }
  return s;
}, '');

module.exports = {
  id: 'roman-to-integer',
  leetcode: 'roman-to-integer',
  title: 'Roman to Integer',
  difficulty: 'Easy',
  tags: ['Strings', 'Math', 'Hash Map'],
  statement: `<p>Roman numerals use the symbols <code>I=1</code>, <code>V=5</code>, <code>X=10</code>, <code>L=50</code>,
<code>C=100</code>, <code>D=500</code> and <code>M=1000</code>. Symbols are normally written from largest to smallest and added up,
but a smaller symbol placed before a larger one is subtracted. That gives <code>IV=4</code>, <code>IX=9</code>, <code>XL=40</code>,
<code>XC=90</code>, <code>CD=400</code> and <code>CM=900</code>.</p>
<p>Convert the given valid Roman numeral to an integer.</p>`,
  inputFormat: `<p>A single string <code>s</code>.</p>`,
  outputFormat: `<p>Print the integer value.</p>`,
  constraints: `<ul><li><code>s</code> is a valid Roman numeral for a value in <code>[1, 3999]</code>.</li></ul>`,
  samples: [
    { input: 'III\n', output: '3' },
    { input: 'LVIII\n', output: '58', explanation: 'L = 50, V = 5, III = 3.' },
    { input: 'MCMXCIV\n', output: '1994', explanation: 'M = 1000, CM = 900, XC = 90, IV = 4.' },
  ],
  tests: [{ input: 'I\n' }, { input: 'IV\n' }, { input: 'MMMCMXCIX\n' }, { input: 'CDXLIV\n' }],
  generate(rng) {
    return Array.from({ length: 6 }, () => toRoman(rng.int(1, 3999)) + '\n');
  },
  solve(input) {
    const s = input.trim();
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) total += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]];
    return String(total);
  },
  starter: makeStarter({ fn: 'romanToInt', params: [['s', 'word']], ret: 'int' }),
};
