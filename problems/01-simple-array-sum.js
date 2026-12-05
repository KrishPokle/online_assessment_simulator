'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

module.exports = {
  id: 'simple-array-sum',
  title: 'Simple Array Sum',
  difficulty: 'Easy',
  tags: ['Arrays', 'Warm-up'],
  statement: `<p>Given an array of <code>n</code> integers, find the sum of its elements.</p>
<p>Watch out: the sum can be larger than a 32-bit integer can hold.</p>`,
  inputFormat: `<p>The first line contains an integer <code>n</code>, the size of the array.<br>
The second line contains <code>n</code> space-separated integers <code>a[i]</code>.</p>`,
  outputFormat: `<p>Print the sum of the array elements.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>0 ≤ a[i] ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '6\n1 2 3 4 10 11\n', output: '31', explanation: '1 + 2 + 3 + 4 + 10 + 11 = 31' },
    { input: '3\n1000000000 1000000000 1000000000\n', output: '3000000000', explanation: 'The sum overflows a 32-bit int.' },
  ],
  tests: [{ input: '1\n0\n' }, { input: '1\n7\n' }],
  generate(rng) {
    const out = [];
    for (const n of [10, 1000, 100000]) {
      const a = Array.from({ length: n }, () => rng.int(0, 1e9));
      out.push(`${n}\n${line(a)}\n`);
    }
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(BigInt);
    const n = Number(t[0]);
    let s = 0n;
    for (let i = 1; i <= n; i++) s += t[i];
    return String(s);
  },
  starter: {
    python: `import sys

def simple_array_sum(arr):
    # Write your code here
    return 0

if __name__ == "__main__":
    data = sys.stdin.read().split()
    n = int(data[0])
    arr = list(map(int, data[1:1 + n]))
    print(simple_array_sum(arr))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function simpleArraySum(arr) {
    // Write your code here
    return 0;
}

const n = data[0];
const arr = data.slice(1, 1 + n);
console.log(String(simpleArraySum(arr)));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

long long simpleArraySum(const vector<long long>& arr) {
    // Write your code here
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> arr(n);
    for (auto& x : arr) cin >> x;
    cout << simpleArraySum(arr) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static long simpleArraySum(long[] arr) {
        // Write your code here
        return 0;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] arr = new long[n];
        for (int i = 0; i < n; i++) arr[i] = nextLong();
        System.out.println(simpleArraySum(arr));
    }
}
`,
  },
};
