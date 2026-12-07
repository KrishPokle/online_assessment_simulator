'use strict';
const { JAVA_IMPORTS } = require('./_templates');

module.exports = {
  id: 'reverse-words',
  leetcode: 'reverse-words-in-a-string',
  title: 'Reverse Words in a Sentence',
  difficulty: 'Easy',
  tags: ['Strings'],
  statement: `<p>Given a sentence, reverse the order of its words.</p>
<p>A word is a maximal run of non-space characters. The input may contain leading, trailing or repeated spaces;
the output must contain the words separated by <b>exactly one</b> space, with no leading or trailing spaces.</p>`,
  inputFormat: `<p>A single line containing the sentence <code>s</code>.</p>`,
  outputFormat: `<p>Print the words of <code>s</code> in reverse order.</p>`,
  constraints: `<ul><li>1 ≤ |s| ≤ 10<sup>5</sup></li><li><code>s</code> contains letters, digits, punctuation and spaces, and at least one word.</li></ul>`,
  samples: [
    { input: 'the sky is blue\n', output: 'blue is sky the' },
    { input: '  hello   world  \n', output: 'world hello', explanation: 'Extra spaces are removed.' },
  ],
  tests: [{ input: 'a\n' }, { input: '   single   \n' }, { input: 'Bob loves Alice.\n' }],
  generate(rng) {
    const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?';
    const out = [];
    for (const words of [20, 2000, 15000]) {
      const parts = [' '.repeat(rng.int(0, 3))];
      for (let i = 0; i < words; i++) {
        let w = '';
        const len = rng.int(1, 6);
        for (let k = 0; k < len; k++) w += alphabet[rng.int(0, alphabet.length - 1)];
        parts.push(w, ' '.repeat(rng.int(1, 3)));
      }
      out.push(parts.join('') + '\n');
    }
    return out;
  },
  solve(input) {
    const s = input.split('\n')[0];
    return s.split(' ').filter(Boolean).reverse().join(' ');
  },
  starter: {
    python: `import sys

def reverse_words(s):
    # Write your code here
    return s

if __name__ == "__main__":
    s = sys.stdin.readline().rstrip("\\n")
    print(reverse_words(s))
`,
    javascript: `const s = require('fs').readFileSync(0, 'utf8').split('\\n')[0];

function reverseWords(s) {
    // Write your code here
    return s;
}

console.log(reverseWords(s));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

string reverseWords(const string& s) {
    // Write your code here
    return s;
}

int main() {
    string s;
    getline(cin, s);
    cout << reverseWords(s) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static String reverseWords(String s) {
        // Write your code here
        return s;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        System.out.println(reverseWords(s == null ? "" : s));
    }
}
`,
  },
};
