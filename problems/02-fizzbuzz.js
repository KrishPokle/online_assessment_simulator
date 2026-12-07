'use strict';
const { JAVA_READER, JAVA_IMPORTS } = require('./_templates');

module.exports = {
  id: 'fizzbuzz',
  leetcode: 'fizz-buzz',
  title: 'FizzBuzz',
  difficulty: 'Easy',
  tags: ['Warm-up', 'Math'],
  statement: `<p>For every integer <code>i</code> from <code>1</code> to <code>n</code>, print one line:</p>
<ul>
<li><code>FizzBuzz</code> if <code>i</code> is divisible by both 3 and 5,</li>
<li><code>Fizz</code> if <code>i</code> is divisible by 3 only,</li>
<li><code>Buzz</code> if <code>i</code> is divisible by 5 only,</li>
<li>otherwise <code>i</code> itself.</li>
</ul>`,
  inputFormat: `<p>A single integer <code>n</code>.</p>`,
  outputFormat: `<p>Print <code>n</code> lines as described.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li></ul>`,
  samples: [{ input: '15\n', output: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz' }],
  tests: [{ input: '1\n' }, { input: '3\n' }, { input: '5\n' }, { input: '30\n' }],
  generate: () => ['1000\n', '200000\n'],
  solve(input) {
    const n = parseInt(input, 10);
    const out = [];
    for (let i = 1; i <= n; i++) {
      out.push(i % 15 === 0 ? 'FizzBuzz' : i % 3 === 0 ? 'Fizz' : i % 5 === 0 ? 'Buzz' : String(i));
    }
    return out.join('\n');
  },
  starter: {
    python: `import sys

def fizzbuzz(n):
    # Return a list of strings, one per line
    return []

if __name__ == "__main__":
    n = int(sys.stdin.readline())
    sys.stdout.write("\\n".join(fizzbuzz(n)) + "\\n")
`,
    javascript: `const n = parseInt(require('fs').readFileSync(0, 'utf8'), 10);

function fizzbuzz(n) {
    // Return an array of strings, one per line
    return [];
}

console.log(fizzbuzz(n).join('\\n'));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

vector<string> fizzbuzz(int n) {
    // Return one string per line
    return {};
}

int main() {
    int n;
    cin >> n;
    string out;
    for (const string& s : fizzbuzz(n)) { out += s; out += '\\n'; }
    cout << out;
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static List<String> fizzbuzz(int n) {
        // Return one string per line
        return new ArrayList<>();
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        StringBuilder sb = new StringBuilder();
        for (String s : fizzbuzz(n)) sb.append(s).append('\\n');
        System.out.print(sb);
    }
}
`,
  },
};
