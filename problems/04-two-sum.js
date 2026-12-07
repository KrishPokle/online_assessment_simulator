'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

function parse(input) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0];
  return { a: t.slice(1, 1 + n), target: t[1 + n] };
}

function solvePair(a, target) {
  const seen = new Map();
  for (let j = 0; j < a.length; j++) {
    const need = target - a[j];
    if (seen.has(need)) return [seen.get(need), j];
    if (!seen.has(a[j])) seen.set(a[j], j);
  }
  return null;
}

module.exports = {
  id: 'two-sum',
  leetcode: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  tags: ['Arrays', 'Hash Map'],
  statement: `<p>Given an array <code>a</code> of <code>n</code> integers and an integer <code>target</code>, find the two
distinct indices <code>i &lt; j</code> such that <code>a[i] + a[j] = target</code>.</p>
<p>Exactly one such pair exists. Indices are 0-based.</p>
<p>An <code>O(n²)</code> scan will be too slow for the largest tests. Can you do it in <code>O(n)</code>?</p>`,
  inputFormat: `<p>The first line contains <code>n</code>.<br>
The second line contains <code>n</code> space-separated integers <code>a[i]</code>.<br>
The third line contains <code>target</code>.</p>`,
  outputFormat: `<p>Print <code>i</code> and <code>j</code> separated by a space.</p>`,
  constraints: `<ul><li>2 ≤ n ≤ 2·10<sup>5</sup></li><li>-10<sup>9</sup> ≤ a[i], target ≤ 10<sup>9</sup></li><li>Exactly one valid pair exists.</li></ul>`,
  samples: [
    { input: '4\n2 7 11 15\n9\n', output: '0 1', explanation: 'a[0] + a[1] = 2 + 7 = 9' },
    { input: '3\n3 2 4\n6\n', output: '1 2' },
  ],
  tests: [{ input: '2\n3 3\n6\n' }, { input: '5\n-1 -2 -3 -4 -5\n-8\n' }],
  generate(rng) {
    const out = [];
    for (const n of [10, 1000, 200000]) {
      // Every value is a multiple of 4 except the answer pair, which is 1 (mod 4).
      // So the only pair summing to 2 (mod 4) is the answer: uniqueness by construction.
      const a = Array.from({ length: n - 2 }, () => 4 * rng.int(-1.2e8, 1.2e8));
      const x = 4 * rng.int(-1.2e8, 1.2e8) + 1;
      const y = 4 * rng.int(-1.2e8, 1.2e8) + 1;
      a.splice(rng.int(0, a.length), 0, x);
      a.splice(rng.int(0, a.length), 0, y);
      out.push(`${n}\n${line(a)}\n${x + y}\n`);
    }
    return out;
  },
  solve(input) {
    const { a, target } = parse(input);
    return line(solvePair(a, target));
  },
  starter: {
    python: `import sys

def two_sum(a, target):
    # Return a tuple (i, j) with i < j
    return (0, 0)

if __name__ == "__main__":
    data = sys.stdin.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    target = int(data[1 + n])
    i, j = two_sum(a, target)
    print(i, j)
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function twoSum(a, target) {
    // Return [i, j] with i < j
    return [0, 0];
}

const n = data[0];
const a = data.slice(1, 1 + n);
const target = data[1 + n];
console.log(twoSum(a, target).join(' '));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

pair<int, int> twoSum(const vector<long long>& a, long long target) {
    // Return {i, j} with i < j
    return {0, 0};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long target;
    cin >> target;
    auto [i, j] = twoSum(a, target);
    cout << i << " " << j << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static int[] twoSum(long[] a, long target) {
        // Return {i, j} with i < j
        return new int[]{0, 0};
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        long target = nextLong();
        int[] r = twoSum(a, target);
        System.out.println(r[0] + " " + r[1]);
    }
}
`,
  },
};
