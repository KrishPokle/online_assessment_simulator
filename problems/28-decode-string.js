'use strict';
const { makeStarter } = require('./_starter');

function decode(s) {
  const stack = [['', 1]];
  let num = 0;
  for (const c of s) {
    if (c >= '0' && c <= '9') num = num * 10 + Number(c);
    else if (c === '[') {
      stack.push(['', num]);
      num = 0;
    } else if (c === ']') {
      const [str, k] = stack.pop();
      stack[stack.length - 1][0] += str.repeat(k);
    } else stack[stack.length - 1][0] += c;
  }
  return stack[0][0];
}

module.exports = {
  id: 'decode-string',
  leetcode: 'decode-string',
  title: 'Decode String',
  difficulty: 'Medium',
  tags: ['Strings', 'Stack', 'Recursion'],
  statement: `<p>An encoded string uses the rule <code>k[text]</code>, meaning <code>text</code> repeated <code>k</code> times.
Encodings can be nested. Decode the string.</p>
<p>The input is always valid, and digits only appear as repeat counts.</p>`,
  inputFormat: `<p>A single string <code>s</code>.</p>`,
  outputFormat: `<p>Print the decoded string.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 3·10<sup>4</sup></li><li>1 ≤ k ≤ 300</li><li>The decoded string has length at most 2·10<sup>5</sup>.</li></ul>`,
  samples: [
    { input: '3[a]2[bc]\n', output: 'aaabcbc' },
    { input: '3[a2[c]]\n', output: 'accaccacc' },
    { input: '2[abc]3[cd]ef\n', output: 'abcabccdcdcdef' },
  ],
  tests: [{ input: 'abc\n' }, { input: '10[x]\n' }, { input: '1[a1[b1[c]]]\n' }],
  generate(rng) {
    // Builds a random encoding whose decoded length stays within budget.
    const gen = (depth, budget) => {
      let s = '';
      let len = 0;
      const parts = rng.int(1, 4);
      for (let i = 0; i < parts && len < budget; i++) {
        if (depth > 0 && rng.next() < 0.6) {
          const k = rng.int(1, 12);
          const inner = gen(depth - 1, Math.max(1, Math.floor((budget - len) / k)));
          if (inner.len * k + len > budget || inner.len === 0) continue;
          s += `${k}[${inner.s}]`;
          len += inner.len * k;
        } else {
          const w = Array.from({ length: rng.int(1, 4) }, () => 'abcxyz'[rng.int(0, 5)]).join('');
          s += w;
          len += w.length;
        }
      }
      if (!s) {
        s = 'q';
        len = 1;
      }
      return { s, len };
    };
    return [[2, 50], [4, 2000], [6, 150000], [8, 200000]].map(([d, b]) => gen(d, b).s + '\n').concat('300[a2[bc]300[d]]\n');
  },
  solve: (input) => decode(input.trim()),
  starter: makeStarter({ fn: 'decodeString', params: [['s', 'word']], ret: 'word' }),
};
