import sys, heapq
d = list(map(int, sys.stdin.read().split()))
n, m = d[0], d[1]
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[d[2 + 3 * i]].append((d[3 + 3 * i], d[4 + 3 * i]))
s = d[2 + 3 * m]
dist = [-1] * (n + 1)
dist[s] = 0
pq = [(0, s)]
while pq:
    du, u = heapq.heappop(pq)
    if du != dist[u]:
        continue
    for v, w in adj[u]:
        nd = du + w
        if dist[v] == -1 or nd < dist[v]:
            dist[v] = nd
            heapq.heappush(pq, (nd, v))
print(" ".join(map(str, dist[1:])))
