'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'course-schedule',
  leetcode: 'course-schedule',
  title: 'Course Schedule',
  difficulty: 'Medium',
  tags: ['Graphs', 'Topological Sort'],
  statement: `<p>There are <code>n</code> courses numbered <code>0..n−1</code>. Each prerequisite pair <code>a b</code> means
you must take course <code>b</code> before course <code>a</code>.</p>
<p>Print <code>true</code> if it is possible to finish all courses, otherwise <code>false</code>. In other words, decide whether the
prerequisite graph has a cycle.</p>
<p>Recursive DFS may overflow the stack on long chains in some languages.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>.<br>The next line contains <code>m</code>, followed by <code>m</code> lines <code>a b</code>.</p>`,
  outputFormat: `<p><code>true</code> or <code>false</code>.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>0 ≤ m ≤ 2·10<sup>5</sup></li><li>0 ≤ a, b &lt; n; all pairs are distinct</li></ul>`,
  samples: [
    { input: '2\n1\n1 0\n', output: 'true', explanation: 'Take course 0, then course 1.' },
    { input: '2\n2\n1 0\n0 1\n', output: 'false', explanation: 'Each course requires the other.' },
  ],
  tests: [{ input: '1\n0\n' }, { input: '1\n1\n0 0\n' }, { input: '4\n3\n1 0\n2 1\n3 2\n' }],
  generate(rng) {
    const out = [];
    const dag = (n, m) => {
      const perm = rng.shuffle(Array.from({ length: n }, (_, i) => i));
      const seen = new Set();
      const edges = [];
      while (edges.length < m) {
        let x = rng.int(0, n - 1);
        let y = rng.int(0, n - 1);
        if (x === y) continue;
        if (x > y) [x, y] = [y, x];
        const key = perm[y] * n + perm[x];
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push([perm[y], perm[x]]);
      }
      return edges;
    };
    for (const [n, m, cyclic] of [[10, 15, false], [10, 15, true], [100000, 200000, false], [100000, 199999, true]]) {
      const edges = dag(n, m);
      if (cyclic) {
        const [a, b] = edges[rng.int(0, edges.length - 1)];
        edges.push([b, a]);
      }
      out.push(serialize(['int', n], ['pairs', rng.shuffle(edges)]));
    }
    // A single long chain.
    const n = 100000;
    out.push(serialize(['int', n], ['pairs', Array.from({ length: n - 1 }, (_, i) => [i + 1, i])]));
    return out;
  },
  solve(input) {
    const r = reader(input);
    const n = r.int();
    const edges = r.pairs();
    const indeg = new Int32Array(n);
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
      adj[b].push(a);
      indeg[a]++;
    }
    const queue = [];
    for (let i = 0; i < n; i++) if (!indeg[i]) queue.push(i);
    for (let h = 0; h < queue.length; h++) for (const v of adj[queue[h]]) if (--indeg[v] === 0) queue.push(v);
    return String(queue.length === n);
  },
  starter: makeStarter({ fn: 'canFinish', params: [['numCourses', 'int'], ['prerequisites', 'pairs']], ret: 'bool' }),
};
