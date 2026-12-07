'use strict';
const { JAVA_READER, JAVA_IMPORTS } = require('./_templates');

function isBalanced(s) {
  const stack = [];
  const match = { ')': '(', ']': '[', '}': '{' };
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') stack.push(c);
    else if (stack.pop() !== match[c]) return false;
  }
  return stack.length === 0;
}

module.exports = {
  id: 'balanced-brackets',
  leetcode: 'valid-parentheses',
  title: 'Balanced Brackets',
  difficulty: 'Easy',
  tags: ['Stack', 'Strings'],
  statement: `<p>A string of brackets is <b>balanced</b> if every opening bracket <code>(</code>, <code>[</code>, <code>{</code>
is closed by the matching bracket of the same type, and brackets close in the correct order.</p>
<p>For each of <code>t</code> strings, print <code>YES</code> if it is balanced and <code>NO</code> otherwise.</p>`,
  inputFormat: `<p>The first line contains <code>t</code>, the number of strings.<br>
Each of the next <code>t</code> lines contains a non-empty string <code>s</code> of the characters <code>()[]{}</code>.</p>`,
  outputFormat: `<p>For each string print <code>YES</code> or <code>NO</code> on its own line.</p>`,
  constraints: `<ul><li>1 ≤ t ≤ 1000</li><li>1 ≤ |s| ≤ 10<sup>4</sup></li><li>The total length of all strings is at most 2·10<sup>5</sup></li></ul>`,
  samples: [
    {
      input: '3\n{[()]}\n{[(])}\n{{[[(())]]}}\n',
      output: 'YES\nNO\nYES',
      explanation: 'In the second string, <code>[</code> is closed by <code>)</code> before <code>(</code> is closed.',
    },
  ],
  tests: [{ input: '4\n(\n)\n)(\n()[]{}\n' }, { input: '2\n((((\n}}}}\n' }],
  generate(rng) {
    const pairs = ['()', '[]', '{}'];
    const balanced = (len) => {
      // Build a random balanced string of even length `len`.
      const out = [];
      const stack = [];
      let open = len / 2;
      while (out.length < len) {
        if (open > 0 && (stack.length === 0 || rng.next() < 0.5)) {
          const p = rng.pick(pairs);
          out.push(p[0]);
          stack.push(p[1]);
          open--;
        } else {
          out.push(stack.pop());
        }
      }
      return out.join('');
    };
    const corrupt = (s) => {
      const a = s.split('');
      const i = rng.int(0, a.length - 1);
      a[i] = rng.pick('()[]{}'.split('').filter((c) => c !== a[i]));
      return a.join('');
    };
    const tests = [];
    for (const [t, maxLen] of [[50, 20], [200, 1000], [20, 10000]]) {
      const lines = [];
      for (let i = 0; i < t; i++) {
        const len = 2 * rng.int(1, maxLen / 2);
        const s = balanced(len);
        lines.push(rng.next() < 0.5 ? s : corrupt(s));
      }
      tests.push(`${t}\n${lines.join('\n')}\n`);
    }
    return tests;
  },
  solve(input) {
    const lines = input.split('\n').map((l) => l.trim());
    const t = parseInt(lines[0], 10);
    const out = [];
    for (let i = 1; i <= t; i++) out.push(isBalanced(lines[i]) ? 'YES' : 'NO');
    return out.join('\n');
  },
  starter: {
    python: `import sys

def is_balanced(s):
    # Write your code here
    return False

if __name__ == "__main__":
    data = sys.stdin.read().split()
    t = int(data[0])
    out = []
    for s in data[1:1 + t]:
        out.append("YES" if is_balanced(s) else "NO")
    print("\\n".join(out))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);

function isBalanced(s) {
    // Write your code here
    return false;
}

const t = parseInt(data[0], 10);
const out = [];
for (let i = 1; i <= t; i++) out.push(isBalanced(data[i]) ? 'YES' : 'NO');
console.log(out.join('\\n'));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

bool isBalanced(const string& s) {
    // Write your code here
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t;
    cin >> t;
    while (t--) {
        string s;
        cin >> s;
        cout << (isBalanced(s) ? "YES" : "NO") << "\\n";
    }
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static boolean isBalanced(String s) {
        // Write your code here
        return false;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < t; i++) sb.append(isBalanced(next()) ? "YES" : "NO").append('\\n');
        System.out.print(sb);
    }
}
`,
  },
};
