import sys
d = list(map(int, sys.stdin.read().split()))
n = d[0]; a = d[1:1 + n]; t = d[1 + n]
seen = {}
for j, v in enumerate(a):
    if t - v in seen:
        print(seen[t - v], j)
        break
    seen.setdefault(v, j)
