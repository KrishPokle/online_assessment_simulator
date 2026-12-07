'use strict';
const { JAVA_READER, JAVA_IMPORTS } = require('./_templates');

module.exports = {
  id: 'merge-intervals',
  leetcode: 'merge-intervals',
  title: 'Merge Intervals',
  difficulty: 'Medium',
  tags: ['Sorting', 'Intervals'],
  statement: `<p>Given <code>n</code> closed intervals <code>[l, r]</code>, merge all overlapping intervals and print the result sorted by start.</p>
<p>Intervals that only touch (e.g. <code>[1, 3]</code> and <code>[3, 5]</code>) overlap and must be merged.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>.<br>Each of the next <code>n</code> lines contains two integers <code>l r</code>.</p>`,
  outputFormat: `<p>Print each merged interval on its own line as <code>l r</code>, in increasing order of <code>l</code>.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>0 ≤ l ≤ r ≤ 10<sup>9</sup></li><li>Intervals are given in arbitrary order.</li></ul>`,
  samples: [
    { input: '4\n1 3\n2 6\n8 10\n15 18\n', output: '1 6\n8 10\n15 18', explanation: '<code>[1,3]</code> and <code>[2,6]</code> overlap.' },
    { input: '2\n4 5\n1 4\n', output: '1 5', explanation: 'Touching intervals are merged.' },
  ],
  tests: [{ input: '1\n5 5\n' }, { input: '3\n1 10\n2 3\n4 5\n' }, { input: '3\n5 6\n1 2\n3 4\n' }],
  generate(rng) {
    const out = [];
    for (const [n, maxV, maxLen] of [[20, 100, 10], [2000, 1e6, 500], [100000, 1e9, 20000], [100000, 1e9, 1e7]]) {
      const lines = [];
      for (let i = 0; i < n; i++) {
        const l = rng.int(0, maxV);
        lines.push(`${l} ${Math.min(maxV, l + rng.int(0, maxLen))}`);
      }
      out.push(`${n}\n${lines.join('\n')}\n`);
    }
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(Number);
    const n = t[0];
    const iv = [];
    for (let i = 0; i < n; i++) iv.push([t[1 + 2 * i], t[2 + 2 * i]]);
    iv.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const res = [];
    for (const [l, r] of iv) {
      const last = res[res.length - 1];
      if (last && l <= last[1]) last[1] = Math.max(last[1], r);
      else res.push([l, r]);
    }
    return res.map((x) => x.join(' ')).join('\n');
  },
  starter: {
    python: `import sys

def merge_intervals(intervals):
    # intervals: list of (l, r). Return a list of merged (l, r).
    return intervals

if __name__ == "__main__":
    data = list(map(int, sys.stdin.read().split()))
    n = data[0]
    intervals = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(n)]
    print("\\n".join(f"{l} {r}" for l, r in merge_intervals(intervals)))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function mergeIntervals(intervals) {
    // intervals: array of [l, r]. Return an array of merged [l, r].
    return intervals;
}

const n = data[0];
const intervals = [];
for (let i = 0; i < n; i++) intervals.push([data[1 + 2 * i], data[2 + 2 * i]]);
console.log(mergeIntervals(intervals).map(([l, r]) => l + ' ' + r).join('\\n'));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

vector<pair<long long, long long>> mergeIntervals(vector<pair<long long, long long>> intervals) {
    // Write your code here
    return intervals;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<long long, long long>> iv(n);
    for (auto& [l, r] : iv) cin >> l >> r;
    for (auto& [l, r] : mergeIntervals(iv)) cout << l << " " << r << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    // Each interval is a long[]{l, r}
    static List<long[]> mergeIntervals(List<long[]> intervals) {
        // Write your code here
        return intervals;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        List<long[]> iv = new ArrayList<>();
        for (int i = 0; i < n; i++) iv.add(new long[]{nextLong(), nextLong()});
        StringBuilder sb = new StringBuilder();
        for (long[] x : mergeIntervals(iv)) sb.append(x[0]).append(' ').append(x[1]).append('\\n');
        System.out.print(sb);
    }
}
`,
  },
};
