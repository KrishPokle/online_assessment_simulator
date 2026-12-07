'use strict';
const { makeStarter } = require('./_starter');

module.exports = {
  id: 'generate-parentheses',
  leetcode: 'generate-parentheses',
  title: 'Generate Parentheses',
  difficulty: 'Medium',
  tags: ['Backtracking', 'Recursion'],
  statement: `<p>Print every well-formed string made of <code>n</code> pairs of parentheses, in lexicographic order
(<code>(</code> comes before <code>)</code>).</p>`,
  inputFormat: `<p>A single integer <code>n</code>.</p>`,
  outputFormat: `<p>Print one string per line, in lexicographic order.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10</li></ul>`,
  samples: [
    { input: '3\n', output: '((()))\n(()())\n(())()\n()(())\n()()()' },
    { input: '1\n', output: '()' },
  ],
  tests: [{ input: '2\n' }, { input: '4\n' }],
  generate: () => ['6\n', '8\n', '10\n'],
  solve(input) {
    const n = parseInt(input, 10);
    const res = [];
    const go = (s, open, close) => {
      if (s.length === 2 * n) return res.push(s);
      if (open < n) go(s + '(', open + 1, close);
      if (close < open) go(s + ')', open, close + 1);
    };
    go('', 0, 0);
    return res.join('\n');
  },
  starter: makeStarter({ fn: 'generateParenthesis', params: [['n', 'int']], ret: 'word[]', hint: 'Return the strings in lexicographic order' }),
};
