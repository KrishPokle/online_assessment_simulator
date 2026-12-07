'use strict';
const { JAVA_READER, JAVA_IMPORTS } = require('./_templates');

function simulate(input) {
  const t = input.trim().split(/\s+/);
  let i = 0;
  const cap = Number(t[i++]);
  const q = Number(t[i++]);
  const cache = new Map(); // Map keeps insertion order: first key = least recently used
  const out = [];
  for (let k = 0; k < q; k++) {
    const op = t[i++];
    const key = Number(t[i++]);
    if (op === 'get') {
      if (cache.has(key)) {
        const v = cache.get(key);
        cache.delete(key);
        cache.set(key, v);
        out.push(v);
      } else out.push(-1);
    } else {
      const val = Number(t[i++]);
      cache.delete(key);
      cache.set(key, val);
      if (cache.size > cap) cache.delete(cache.keys().next().value);
    }
  }
  return out.join('\n');
}

module.exports = {
  id: 'lru-cache',
  leetcode: 'lru-cache',
  title: 'LRU Cache',
  difficulty: 'Medium',
  tags: ['Design', 'Hash Map', 'Linked List'],
  statement: `<p>Design a <b>Least Recently Used (LRU) cache</b> with a fixed capacity that supports two operations, each in <code>O(1)</code> average time:</p>
<ul>
<li><code>get key</code>: return the value stored for <code>key</code>, or <code>-1</code> if it is not in the cache.</li>
<li><code>put key value</code>: insert or update <code>key</code>. If this makes the cache exceed its capacity,
evict the <b>least recently used</b> key.</li>
</ul>
<p>Both <code>get</code> (when the key exists) and <code>put</code> count as a "use" of that key.</p>
<p>The classic approach is a hash map plus a doubly linked list.</p>`,
  inputFormat: `<p>The first line contains <code>capacity</code> and <code>q</code>.<br>
Each of the next <code>q</code> lines is <code>get key</code> or <code>put key value</code>.</p>`,
  outputFormat: `<p>For every <code>get</code>, print its result on its own line.</p>`,
  constraints: `<ul><li>1 ≤ capacity ≤ 3000</li><li>1 ≤ q ≤ 2·10<sup>5</sup></li><li>0 ≤ key ≤ 10<sup>4</sup>, 0 ≤ value ≤ 10<sup>5</sup></li></ul>`,
  samples: [
    {
      input: '2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n',
      output: '1\n-1\n-1\n3\n4',
      explanation: '<code>put 3 3</code> evicts key 2 (key 1 was used more recently). <code>put 4 4</code> then evicts key 1.',
    },
  ],
  tests: [{ input: '1 4\nput 5 5\nput 5 6\nget 5\nget 4\n' }, { input: '1 3\nput 1 1\nput 2 2\nget 1\n' }],
  generate(rng) {
    const out = [];
    for (const [cap, q, keys] of [[3, 30, 6], [50, 3000, 100], [3000, 200000, 10001], [1, 200000, 3]]) {
      const lines = [];
      for (let i = 0; i < q; i++) {
        const key = rng.int(0, keys - 1);
        lines.push(rng.next() < 0.5 ? `get ${key}` : `put ${key} ${rng.int(0, 100000)}`);
      }
      out.push(`${cap} ${q}\n${lines.join('\n')}\n`);
    }
    return out;
  },
  solve: simulate,
  starter: {
    python: `import sys


class LRUCache:
    def __init__(self, capacity):
        # Write your code here
        pass

    def get(self, key):
        # Write your code here
        return -1

    def put(self, key, value):
        # Write your code here
        pass


if __name__ == "__main__":
    data = sys.stdin.read().split()
    capacity, q = int(data[0]), int(data[1])
    cache = LRUCache(capacity)
    out = []
    i = 2
    for _ in range(q):
        if data[i] == "get":
            out.append(str(cache.get(int(data[i + 1]))))
            i += 2
        else:
            cache.put(int(data[i + 1]), int(data[i + 2]))
            i += 3
    print("\\n".join(out))
`,
    javascript: `class LRUCache {
    constructor(capacity) {
        // Write your code here
    }

    get(key) {
        // Write your code here
        return -1;
    }

    put(key, value) {
        // Write your code here
    }
}

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);
const cache = new LRUCache(Number(data[0]));
const q = Number(data[1]);
const out = [];
let i = 2;
for (let k = 0; k < q; k++) {
    if (data[i] === 'get') {
        out.push(cache.get(Number(data[i + 1])));
        i += 2;
    } else {
        cache.put(Number(data[i + 1]), Number(data[i + 2]));
        i += 3;
    }
}
console.log(out.join('\\n'));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

class LRUCache {
public:
    LRUCache(int capacity) {
        // Write your code here
    }

    int get(int key) {
        // Write your code here
        return -1;
    }

    void put(int key, int value) {
        // Write your code here
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int capacity, q;
    cin >> capacity >> q;
    LRUCache cache(capacity);
    string op, out;
    for (int i = 0; i < q; i++) {
        int key, value;
        cin >> op >> key;
        if (op == "get") {
            out += to_string(cache.get(key));
            out += '\\n';
        } else {
            cin >> value;
            cache.put(key, value);
        }
    }
    cout << out;
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static class LRUCache {
        LRUCache(int capacity) {
            // Write your code here
        }

        int get(int key) {
            // Write your code here
            return -1;
        }

        void put(int key, int value) {
            // Write your code here
        }
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int capacity = nextInt(), q = nextInt();
        LRUCache cache = new LRUCache(capacity);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String op = next();
            int key = nextInt();
            if (op.equals("get")) sb.append(cache.get(key)).append('\\n');
            else cache.put(key, nextInt());
        }
        System.out.print(sb);
    }
}
`,
  },
};
