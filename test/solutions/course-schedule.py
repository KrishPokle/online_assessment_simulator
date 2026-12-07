import sys


def can_finish(num_courses, prerequisites):
    from collections import deque
    adj = [[] for _ in range(num_courses)]
    deg = [0] * num_courses
    for a, b in prerequisites:
        adj[b].append(a)
        deg[a] += 1
    q = deque(i for i in range(num_courses) if deg[i] == 0)
    seen = 0
    while q:
        u = q.popleft()
        seen += 1
        for v in adj[u]:
            deg[v] -= 1
            if deg[v] == 0:
                q.append(v)
    return seen == num_courses


class Input:
    def __init__(self):
        self.lines = sys.stdin.read().split("\n")
        self.i = 0
        self.toks = []

    def token(self):
        while not self.toks:
            if self.i >= len(self.lines):
                return ""
            self.toks = self.lines[self.i].split()[::-1]
            self.i += 1
        return self.toks.pop()

    def int(self):
        return int(self.token())

    def line(self):
        self.toks = []
        s = self.lines[self.i] if self.i < len(self.lines) else ""
        self.i += 1
        return s.rstrip("\r")


if __name__ == "__main__":
    inp = Input()
    num_courses = inp.int()
    prerequisites = [[inp.int(), inp.int()] for _ in range(inp.int())]
    result = can_finish(num_courses, prerequisites)
    print("true" if result else "false")
