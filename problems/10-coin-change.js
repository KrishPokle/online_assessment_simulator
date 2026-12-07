'use strict';
const { JAVA_READER, JAVA_IMPORTS, line } = require('./_templates');

module.exports = {
  id: 'coin-change',
  leetcode: 'coin-change',
  title: 'Coin Change',
  difficulty: 'Medium',
  tags: ['Dynamic Programming'],
  statement: `<p>You have <code>n</code> coin denominations, with an unlimited supply of each.
Find the <b>minimum number of coins</b> needed to make exactly <code>amount</code>.</p>
<p>Print <code>-1</code> if the amount cannot be made. Making <code>0</code> needs <code>0</code> coins.</p>
<p>Greedy (always take the largest coin) does not always work!</p>`,
  inputFormat: `<p>The first line contains <code>n</code> and <code>amount</code>.<br>The second line contains <code>n</code> distinct coin values.</p>`,
  outputFormat: `<p>Print the minimum number of coins, or <code>-1</code>.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 50</li><li>1 ≤ coin ≤ 2·10<sup>4</sup></li><li>0 ≤ amount ≤ 2·10<sup>4</sup></li></ul>`,
  samples: [
    { input: '3 11\n1 2 5\n', output: '3', explanation: '11 = 5 + 5 + 1' },
    { input: '1 3\n2\n', output: '-1' },
    { input: '3 6\n1 3 4\n', output: '2', explanation: 'Greedy picks 4 + 1 + 1, but 3 + 3 uses only 2 coins.' },
  ],
  tests: [{ input: '1 0\n7\n' }, { input: '2 7\n2 4\n' }, { input: '4 100\n1 5 10 25\n' }],
  generate(rng) {
    const out = [];
    for (const [n, maxCoin, amount] of [[5, 50, 300], [20, 1000, 20000], [50, 20000, 20000], [3, 10, 19999]]) {
      const set = new Set();
      while (set.size < n) set.add(rng.int(2, maxCoin));
      out.push(`${n} ${amount}\n${line([...set])}\n`);
    }
    return out;
  },
  solve(input) {
    const t = input.trim().split(/\s+/).map(Number);
    const [n, amount] = t;
    const coins = t.slice(2, 2 + n);
    const INF = 1e9;
    const dp = new Int32Array(amount + 1).fill(INF);
    dp[0] = 0;
    for (let v = 1; v <= amount; v++) {
      for (const c of coins) if (c <= v && dp[v - c] + 1 < dp[v]) dp[v] = dp[v - c] + 1;
    }
    return String(dp[amount] >= INF ? -1 : dp[amount]);
  },
  starter: {
    python: `import sys

def coin_change(coins, amount):
    # Write your code here
    return -1

if __name__ == "__main__":
    data = list(map(int, sys.stdin.read().split()))
    n, amount = data[0], data[1]
    coins = data[2:2 + n]
    print(coin_change(coins, amount))
`,
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);

function coinChange(coins, amount) {
    // Write your code here
    return -1;
}

const [n, amount] = data;
console.log(String(coinChange(data.slice(2, 2 + n), amount)));
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    // Write your code here
    return -1;
}

int main() {
    int n, amount;
    cin >> n >> amount;
    vector<int> coins(n);
    for (auto& c : coins) cin >> c;
    cout << coinChange(coins, amount) << "\\n";
    return 0;
}
`,
    java: `${JAVA_IMPORTS}

public class Main {
    static int coinChange(int[] coins, int amount) {
        // Write your code here
        return -1;
    }

${JAVA_READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int amount = nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = nextInt();
        System.out.println(coinChange(coins, amount));
    }
}
`,
  },
};
