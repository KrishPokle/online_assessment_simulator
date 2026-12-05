import sys
d = list(map(int, sys.stdin.read().split()))
n, amount = d[0], d[1]
coins = d[2:2 + n]
INF = float("inf")
dp = [0] + [INF] * amount
for c in coins:
    for v in range(c, amount + 1):
        if dp[v - c] + 1 < dp[v]:
            dp[v] = dp[v - c] + 1
print(-1 if dp[amount] == INF else dp[amount])
