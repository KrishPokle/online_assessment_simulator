'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

module.exports = {
  id: 'longest-increasing-subsequence',
  leetcode: 'longest-increasing-subsequence',
  title: 'Longest Increasing Subsequence',
  difficulty: 'Hard',
  tags: ['Dynamic Programming', 'Binary Search'],
  statement: `<p>Given an array of <code>n</code> integers, find the length of its longest <b>strictly increasing subsequence</b>.</p>
<p>A subsequence keeps the original order but may skip elements.</p>
<p>The classic <code>O(n²)</code> DP passes the small tests only. The large tests need <code>O(n log n)</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>.<br>The second line contains <code>n</code> space-separated integers.</p>`,
  outputFormat: `<p>Print the length of the longest strictly increasing subsequence.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i] ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '8\n10 9 2 5 3 7 101 18\n', output: '4', explanation: 'One answer is <code>[2, 3, 7, 101]</code>.' },
    { input: '6\n0 1 0 3 2 3\n', output: '4' },
    { input: '4\n7 7 7 7\n', output: '1', explanation: 'The subsequence must be <i>strictly</i> increasing.' },
  ],
  tests: [{ input: '1\n42\n' }, { input: '5\n5 4 3 2 1\n' }, { input: '5\n1 2 3 4 5\n' }],
  generate(rng) {
    const out = [];
    for (const [n, maxV] of [[100, 50], [3000, 1e9], [200000, 1e9], [200000, 1000]]) {
      out.push(`${n}\n${line(Array.from({ length: n }, () => rng.int(-maxV, maxV)))}\n`);
    }
    // Mostly increasing with noise: long answer.
    const n = 200000;
    out.push(`${n}\n${line(Array.from({ length: n }, (_, i) => i * 5000 - 5e8 + rng.int(-20000, 20000)))}\n`);
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(Number);
    const n = t[0];
    const tails = [];
    for (let i = 1; i <= n; i++) {
      const x = t[i];
      let lo = 0, hi = tails.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (tails[mid] < x) lo = mid + 1;
        else hi = mid;
      }
      tails[lo] = x;
    }
    return String(tails.length);
  },
  starter: {
    python: `import sys

def lis_length(a):
    # Write your code here
    return 0

if __name__ == "__main__":
    data = sys.stdin.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    print(lis_length(a))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function lisLength(a) {
    // Write your code here
    return 0;
}

const n = data[0];
console.log(String(lisLength(data.slice(1, 1 + n))));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int lisLength(const vector<long long>& a) {
    // Write your code here
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cout << lisLength(a) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static int lisLength(long[] a) {
        // Write your code here
        return 0;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        System.out.println(lisLength(a));
    }
}
`,
  },
};
