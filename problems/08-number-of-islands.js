'use strict';
const { JAVA_IMPORTS } = require('./_templates');

module.exports = {
  id: 'number-of-islands',
  leetcode: 'number-of-islands',
  title: 'Number of Islands',
  difficulty: 'Medium',
  tags: ['Graphs', 'BFS/DFS', 'Grid'],
  statement: `<p>You are given an <code>r × c</code> grid where <code>1</code> is land and <code>0</code> is water.
An <b>island</b> is a group of land cells connected horizontally or vertically (not diagonally).</p>
<p>Count the islands.</p>
<p>Tip: on the largest grids a recursive DFS may overflow the stack in some languages. An iterative BFS/DFS is safer.</p>`,
  inputFormat: `<p>The first line contains <code>r</code> and <code>c</code>.<br>
Each of the next <code>r</code> lines contains a string of <code>c</code> characters, each <code>0</code> or <code>1</code>.</p>`,
  outputFormat: `<p>Print the number of islands.</p>`,
  constraints: `<ul><li>1 ≤ r, c ≤ 600</li></ul>`,
  samples: [
    { input: '4 5\n11110\n11010\n11000\n00000\n', output: '1' },
    { input: '4 5\n11000\n11000\n00100\n00011\n', output: '3' },
  ],
  tests: [{ input: '1 1\n0\n' }, { input: '1 1\n1\n' }, { input: '3 3\n101\n010\n101\n' }],
  generate(rng) {
    const out = [];
    for (const [r, c, p] of [[10, 10, 0.5], [100, 200, 0.45], [600, 600, 0.4], [600, 600, 0.9]]) {
      const rows = [];
      for (let i = 0; i < r; i++) {
        let row = '';
        for (let j = 0; j < c; j++) row += rng.next() < p ? '1' : '0';
        rows.push(row);
      }
      out.push(`${r} ${c}\n${rows.join('\n')}\n`);
    }
    // A long snake-shaped island punishes recursive DFS without care.
    const r = 600, c = 600;
    const rows = [];
    for (let i = 0; i < r; i++) {
      if (i % 2 === 0) rows.push('1'.repeat(c));
      else rows.push(i % 4 === 1 ? '0'.repeat(c - 1) + '1' : '1' + '0'.repeat(c - 1));
    }
    out.push(`${r} ${c}\n${rows.join('\n')}\n`);
    return out;
  },
  solve(input) {
    const lines = input.trim().split('\n');
    const [r, c] = lines[0].trim().split(/\s+/).map(Number);
    const g = lines.slice(1, 1 + r).map((l) => l.trim());
    const seen = new Uint8Array(r * c);
    let count = 0;
    const stack = [];
    for (let i = 0; i < r; i++) {
      for (let j = 0; j < c; j++) {
        if (g[i][j] !== '1' || seen[i * c + j]) continue;
        count++;
        seen[i * c + j] = 1;
        stack.push(i * c + j);
        while (stack.length) {
          const cur = stack.pop();
          const y = Math.floor(cur / c), x = cur % c;
          for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ny = y + dy, nx = x + dx;
            if (ny < 0 || nx < 0 || ny >= r || nx >= c) continue;
            const id = ny * c + nx;
            if (g[ny][nx] === '1' && !seen[id]) {
              seen[id] = 1;
              stack.push(id);
            }
          }
        }
      }
    }
    return String(count);
  },
  starter: {
    python: `import sys

def count_islands(grid):
    # grid is a list of strings
    return 0

if __name__ == "__main__":
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    grid = data[2:2 + r]
    print(count_islands(grid))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);

function countIslands(grid) {
    // grid is an array of strings
    return 0;
}

const r = parseInt(data[0], 10);
const grid = data.slice(2, 2 + r);
console.log(String(countIslands(grid)));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int countIslands(const vector<string>& grid) {
    // Write your code here
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r, c;
    cin >> r >> c;
    vector<string> grid(r);
    for (auto& row : grid) cin >> row;
    cout << countIslands(grid) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static int countIslands(String[] grid) {
        // Write your code here
        return 0;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken());
        String[] grid = new String[r];
        for (int i = 0; i < r; i++) grid[i] = br.readLine().trim();
        System.out.println(countIslands(grid));
    }
}
`,
  },
};
