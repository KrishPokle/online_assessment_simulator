'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'rotting-oranges',
  leetcode: 'rotting-oranges',
  title: 'Rotting Oranges',
  difficulty: 'Medium',
  tags: ['Graphs', 'BFS/DFS', 'Grid'],
  statement: `<p>Each cell of a grid is <code>0</code> (empty), <code>1</code> (a fresh orange) or <code>2</code> (a rotten orange).
Every minute, each fresh orange that is horizontally or vertically next to a rotten orange becomes rotten.</p>
<p>Print the minimum number of minutes until no fresh orange is left, or <code>-1</code> if that never happens.</p>`,
  inputFormat: `<p>The first line contains <code>r c</code>. Each of the next <code>r</code> lines contains <code>c</code> space-separated values.</p>`,
  outputFormat: `<p>Print the number of minutes, or <code>-1</code>.</p>`,
  constraints: `<ul><li>1 ≤ r, c ≤ 500</li></ul>`,
  samples: [
    { input: '3 3\n2 1 1\n1 1 0\n0 1 1\n', output: '4' },
    { input: '3 3\n2 1 1\n0 1 1\n1 0 1\n', output: '-1', explanation: 'The orange in the bottom-left corner can never rot.' },
    { input: '1 2\n0 2\n', output: '0', explanation: 'There are no fresh oranges at the start.' },
  ],
  tests: [{ input: '1 1\n1\n' }, { input: '1 1\n0\n' }, { input: '2 2\n2 1\n1 1\n' }],
  generate(rng) {
    const out = [];
    for (const [r, c, pRot, pEmpty] of [[5, 5, 0.1, 0.2], [60, 80, 0.01, 0.1], [500, 500, 0.00002, 0.05], [500, 500, 0.001, 0.3]]) {
      out.push(serialize(['grid', Array.from({ length: r }, () => Array.from({ length: c }, () => {
        const x = rng.next();
        return x < pRot ? 2 : x < pRot + pEmpty ? 0 : 1;
      }))]));
    }
    // Long snake of fresh oranges: many minutes.
    const g = Array.from({ length: 200 }, (_, i) => Array.from({ length: 200 }, (_, j) => (i % 2 === 0 ? 1 : (i % 4 === 1 ? j === 199 : j === 0) ? 1 : 0)));
    g[0][0] = 2;
    out.push(serialize(['grid', g]));
    return out;
  },
  solve(input) {
    const g = reader(input).grid();
    const r = g.length;
    const c = g[0].length;
    let queue = [];
    let fresh = 0;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
      if (g[i][j] === 2) queue.push([i, j]);
      else if (g[i][j] === 1) fresh++;
    }
    let minutes = 0;
    while (queue.length && fresh) {
      const next = [];
      for (const [i, j] of queue) {
        for (const [y, x] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (y >= 0 && x >= 0 && y < r && x < c && g[y][x] === 1) {
            g[y][x] = 2;
            fresh--;
            next.push([y, x]);
          }
        }
      }
      queue = next;
      minutes++;
    }
    return String(fresh ? -1 : minutes);
  },
  starter: makeStarter({ fn: 'orangesRotting', params: [['grid', 'grid']], ret: 'int' }),
};
