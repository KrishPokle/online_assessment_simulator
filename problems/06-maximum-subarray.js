'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

module.exports = {
  id: 'maximum-subarray',
  leetcode: 'maximum-subarray',
  title: 'Maximum Subarray Sum',
  difficulty: 'Medium',
  tags: ['Arrays', 'Dynamic Programming'],
  statement: `<p>Given an array of <code>n</code> integers, find the largest possible sum of a <b>non-empty contiguous</b> subarray.</p>
<p>The array may be entirely negative.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>.<br>The second line contains <code>n</code> space-separated integers.</p>`,
  outputFormat: `<p>Print the maximum subarray sum.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>4</sup> ≤ a[i] ≤ 10<sup>4</sup></li></ul>`,
  samples: [
    { input: '9\n-2 1 -3 4 -1 2 1 -5 4\n', output: '6', explanation: 'The subarray <code>[4, -1, 2, 1]</code> has sum 6.' },
    { input: '3\n-3 -1 -2\n', output: '-1', explanation: 'The subarray must be non-empty, so the best is <code>[-1]</code>.' },
  ],
  tests: [{ input: '1\n5\n' }, { input: '1\n-5\n' }, { input: '5\n5 4 -1 7 8\n' }],
  generate(rng) {
    const out = [];
    for (const n of [50, 5000, 200000]) {
      out.push(`${n}\n${line(Array.from({ length: n }, () => rng.int(-10000, 10000)))}\n`);
    }
    out.push(`200000\n${line(Array.from({ length: 200000 }, () => rng.int(-10000, -1)))}\n`);
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(Number);
    const n = t[0];
    let best = -Infinity;
    let cur = 0;
    for (let i = 1; i <= n; i++) {
      cur = Math.max(t[i], cur + t[i]);
      best = Math.max(best, cur);
    }
    return String(best);
  },
  starter: {
    python: `import sys

def max_subarray(a):
    # Write your code here
    return 0

if __name__ == "__main__":
    data = sys.stdin.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    print(max_subarray(a))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function maxSubarray(a) {
    // Write your code here
    return 0;
}

const n = data[0];
console.log(String(maxSubarray(data.slice(1, 1 + n))));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

long long maxSubarray(const vector<long long>& a) {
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
    cout << maxSubarray(a) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static long maxSubarray(long[] a) {
        // Write your code here
        return 0;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        System.out.println(maxSubarray(a));
    }
}
`,
  },
};
