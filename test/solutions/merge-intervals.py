import sys
d = list(map(int, sys.stdin.read().split()))
iv = sorted(zip(d[1::2][:d[0]], d[2::2][:d[0]]))
res = []
for l, r in iv:
    if res and l <= res[-1][1]:
        res[-1][1] = max(res[-1][1], r)
    else:
        res.append([l, r])
print("\n".join(f"{l} {r}" for l, r in res))
