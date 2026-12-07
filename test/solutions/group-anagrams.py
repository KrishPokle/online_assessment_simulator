import sys


def group_anagrams(words):
    g = {}
    for w in words:
        g.setdefault("".join(sorted(w)), []).append(w)
    return sorted(sorted(v) for v in g.values())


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
    words = [inp.token() for _ in range(inp.int())]
    result = group_anagrams(words)
    print("\n".join(" ".join(row) for row in result))
