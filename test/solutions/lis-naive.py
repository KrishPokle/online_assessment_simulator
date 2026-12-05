import sys
d = list(map(int, sys.stdin.read().split()))
a = d[1:1 + d[0]]
dp = [1] * len(a)
for i in range(len(a)):
    for j in range(i):
        if a[j] < a[i] and dp[j] + 1 > dp[i]:
            dp[i] = dp[j] + 1
print(max(dp))
