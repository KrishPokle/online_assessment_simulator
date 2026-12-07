'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'spiral-matrix',
  leetcode: 'spiral-matrix',
  title: 'Spiral Matrix',
  difficulty: 'Medium',
  tags: ['Arrays', 'Matrix', 'Simulation'],
  statement: `<p>Print all elements of an <code>r × c</code> matrix in <b>spiral order</b>: start at the top-left corner, go right
along the top row, then down the right column, left along the bottom row, up the left column, and repeat inwards.</p>`,
  inputFormat: `<p>The first line contains <code>r c</code>. Each of the next <code>r</code> lines contains <code>c</code> integers.</p>`,
  outputFormat: `<p>Print the <code>r·c</code> values in spiral order, space-separated.</p>`,
  constraints: `<ul><li>1 ≤ r, c ≤ 500</li><li>-1000 ≤ value ≤ 1000</li></ul>`,
  samples: [
    { input: '3 3\n1 2 3\n4 5 6\n7 8 9\n', output: '1 2 3 6 9 8 7 4 5' },
    { input: '3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n', output: '1 2 3 4 8 12 11 10 9 5 6 7' },
  ],
  tests: [{ input: '1 1\n7\n' }, { input: '1 4\n1 2 3 4\n' }, { input: '4 1\n1\n2\n3\n4\n' }, { input: '2 2\n1 2\n3 4\n' }],
  generate(rng) {
    return [[5, 7], [40, 3], [500, 500], [499, 2], [2, 499]].map(([r, c]) => serialize(['grid', Array.from({ length: r }, () => Array.from({ length: c }, () => rng.int(-1000, 1000)))]));
  },
  solve(input) {
    const g = reader(input).grid();
    const res = [];
    let top = 0;
    let bottom = g.length - 1;
    let left = 0;
    let right = g[0].length - 1;
    while (top <= bottom && left <= right) {
      for (let j = left; j <= right; j++) res.push(g[top][j]);
      for (let i = top + 1; i <= bottom; i++) res.push(g[i][right]);
      if (top < bottom) for (let j = right - 1; j >= left; j--) res.push(g[bottom][j]);
      if (left < right) for (let i = bottom - 1; i > top; i--) res.push(g[i][left]);
      top++;
      bottom--;
      left++;
      right--;
    }
    return res.join(' ');
  },
  starter: makeStarter({ fn: 'spiralOrder', params: [['matrix', 'grid']], ret: 'int[]' }),
};
