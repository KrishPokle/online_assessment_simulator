'use strict';
const { JAVA_IMPORTS } = require('./_templates');

module.exports = {
  id: 'longest-unique-substring',
  leetcode: 'longest-substring-without-repeating-characters',
  title: 'Longest Substring Without Repeats',
  difficulty: 'Medium',
  tags: ['Strings', 'Sliding Window', 'Hash Map'],
  statement: `<p>Given a string <code>s</code>, find the length of the longest <b>substring</b> (contiguous) in which no character appears more than once.</p>`,
  inputFormat: `<p>A single line containing <code>s</code>.</p>`,
  outputFormat: `<p>Print the length of the longest substring without repeating characters.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 2·10<sup>5</sup></li><li><code>s</code> consists of lowercase letters and digits.</li></ul>`,
  samples: [
    { input: 'abcabcbb\n', output: '3', explanation: '<code>"abc"</code> has length 3.' },
    { input: 'bbbbb\n', output: '1' },
    { input: 'pwwkew\n', output: '3', explanation: '<code>"wke"</code>. Note <code>"pwke"</code> is a subsequence, not a substring.' },
  ],
  tests: [{ input: 'a\n' }, { input: 'abba\n' }, { input: 'dvdf\n' }, { input: 'abcdefghijklmnopqrstuvwxyz0123456789\n' }],
  generate(rng) {
    const out = [];
    for (const [n, k] of [[100, 5], [10000, 26], [200000, 36], [200000, 3]]) {
      const alpha = 'abcdefghijklmnopqrstuvwxyz0123456789'.slice(0, k);
      let s = '';
      for (let i = 0; i < n; i++) s += alpha[rng.int(0, k - 1)];
      out.push(s + '\n');
    }
    return out;
  },
  solve(input) {
    const s = input.trim();
    const last = new Map();
    let best = 0;
    let left = 0;
    for (let i = 0; i < s.length; i++) {
      if (last.has(s[i]) && last.get(s[i]) >= left) left = last.get(s[i]) + 1;
      last.set(s[i], i);
      best = Math.max(best, i - left + 1);
    }
    return String(best);
  },
  starter: {
    python: `import sys

def longest_unique_substring(s):
    # Write your code here
    return 0

if __name__ == "__main__":
    s = sys.stdin.readline().strip()
    print(longest_unique_substring(s))
`,
    javascript: `const s = require('fs').readFileSync(0, 'utf8').trim();

function longestUniqueSubstring(s) {
    // Write your code here
    return 0;
}

console.log(String(longestUniqueSubstring(s)));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int longestUniqueSubstring(const string& s) {
    // Write your code here
    return 0;
}

int main() {
    string s;
    cin >> s;
    cout << longestUniqueSubstring(s) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static int longestUniqueSubstring(String s) {
        // Write your code here
        return 0;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        System.out.println(longestUniqueSubstring(s));
    }
}
`,
  },
};
