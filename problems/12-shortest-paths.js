'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

// Minimal binary heap of [dist, node] pairs for the reference solution.
class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

module.exports = {
  id: 'shortest-paths',
  leetcode: 'network-delay-time',
  leetcodeSimilar: true, // same technique (Dijkstra), different question
  title: 'Shortest Paths from a Source',
  difficulty: 'Hard',
  tags: ['Graphs', "Dijkstra's Algorithm", 'Heap'],
  statement: `<p>You are given a <b>directed</b> graph with <code>n</code> nodes (numbered <code>1..n</code>) and <code>m</code>
weighted edges. All weights are non-negative.</p>
<p>For every node, print the length of the shortest path from the source node <code>s</code>, or <code>-1</code> if it is unreachable.</p>`,
  inputFormat: `<p>The first line contains <code>n</code> and <code>m</code>.<br>
Each of the next <code>m</code> lines contains <code>u v w</code>: an edge from <code>u</code> to <code>v</code> with weight <code>w</code>.<br>
The last line contains <code>s</code>.</p>`,
  outputFormat: `<p>Print <code>n</code> space-separated integers: the distance from <code>s</code> to nodes <code>1, 2, …, n</code>.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>0 ≤ m ≤ 2·10<sup>5</sup></li><li>0 ≤ w ≤ 10<sup>6</sup></li><li>Multiple edges and self-loops may appear.</li><li>Distances can exceed 32-bit integers.</li></ul>`,
  samples: [
    {
      input: '5 6\n1 2 4\n1 3 1\n3 2 2\n2 4 1\n3 4 5\n5 1 3\n1\n',
      output: '0 3 1 4 -1',
      explanation: 'Node 2 is reached via 1→3→2 (cost 3). Node 5 has no incoming path from 1.',
    },
  ],
  tests: [{ input: '1 0\n1\n' }, { input: '3 3\n1 2 5\n1 2 2\n2 2 0\n2\n' }],
  generate(rng) {
    const out = [];
    for (const [n, m, maxW] of [[10, 25, 20], [1000, 5000, 1000], [100000, 200000, 1e6]]) {
      const lines = [];
      for (let i = 0; i < m; i++) lines.push(`${rng.int(1, n)} ${rng.int(1, n)} ${rng.int(0, maxW)}`);
      out.push(`${n} ${m}\n${lines.join('\n')}\n${rng.int(1, n)}\n`);
    }
    // A long chain with heavy weights: distances exceed 2^31.
    const n = 100000;
    const lines = [];
    for (let i = 1; i < n; i++) lines.push(`${i} ${i + 1} ${rng.int(900000, 1000000)}`);
    for (let i = 0; i < 100000; i++) {
      const u = rng.int(1, n - 10);
      lines.push(`${u} ${u + rng.int(2, 10)} ${1000000}`);
    }
    out.push(`${n} ${lines.length}\n${lines.join('\n')}\n1\n`);
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(Number);
    const [n, m] = t;
    const adj = Array.from({ length: n + 1 }, () => []);
    for (let i = 0; i < m; i++) {
      const u = t[2 + 3 * i], v = t[3 + 3 * i], w = t[4 + 3 * i];
      adj[u].push(v, w);
    }
    const s = t[2 + 3 * m];
    const dist = new Array(n + 1).fill(-1);
    const done = new Uint8Array(n + 1);
    const heap = new MinHeap();
    dist[s] = 0;
    heap.push([0, s]);
    while (heap.size) {
      const [d, u] = heap.pop();
      if (done[u]) continue;
      done[u] = 1;
      const e = adj[u];
      for (let k = 0; k < e.length; k += 2) {
        const v = e[k], nd = d + e[k + 1];
        if (dist[v] === -1 || nd < dist[v]) {
          dist[v] = nd;
          heap.push([nd, v]);
        }
      }
    }
    return line(dist.slice(1));
  },
  starter: {
    python: `import sys

def shortest_paths(n, edges, s):
    # edges: list of (u, v, w). Return a list of n distances (-1 if unreachable).
    return [-1] * n

if __name__ == "__main__":
    data = list(map(int, sys.stdin.read().split()))
    n, m = data[0], data[1]
    edges = [(data[2 + 3 * i], data[3 + 3 * i], data[4 + 3 * i]) for i in range(m)]
    s = data[2 + 3 * m]
    print(" ".join(map(str, shortest_paths(n, edges, s))))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function shortestPaths(n, edges, s) {
    // edges: array of [u, v, w]. Return an array of n distances (-1 if unreachable).
    // Note: JavaScript has no built-in priority queue.
    return new Array(n).fill(-1);
}

const [n, m] = data;
const edges = [];
for (let i = 0; i < m; i++) edges.push([data[2 + 3 * i], data[3 + 3 * i], data[4 + 3 * i]]);
const s = data[2 + 3 * m];
console.log(shortestPaths(n, edges, s).join(' '));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

// edges: (u, v, w). Return n distances (-1 if unreachable).
vector<long long> shortestPaths(int n, const vector<array<int, 3>>& edges, int s) {
    // Write your code here
    return vector<long long>(n, -1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> edges(m);
    for (auto& e : edges) cin >> e[0] >> e[1] >> e[2];
    int s;
    cin >> s;
    vector<long long> d = shortestPaths(n, edges, s);
    string out;
    for (int i = 0; i < n; i++) {
        if (i) out += ' ';
        out += to_string(d[i]);
    }
    cout << out << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    // edges[i] = {u, v, w}. Return n distances (-1 if unreachable).
    static long[] shortestPaths(int n, int[][] edges, int s) {
        // Write your code here
        long[] d = new long[n];
        Arrays.fill(d, -1);
        return d;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[][] edges = new int[m][3];
        for (int i = 0; i < m; i++) {
            edges[i][0] = nextInt();
            edges[i][1] = nextInt();
            edges[i][2] = nextInt();
        }
        int s = nextInt();
        long[] d = shortestPaths(n, edges, s);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(d[i]);
        }
        System.out.println(sb);
    }
}
`,
  },
};
