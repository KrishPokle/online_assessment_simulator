import sys


def subarray_sum(nums, k):
    seen = {0: 1}
    s = cnt = 0
    for x in nums:
        s += x
        cnt += seen.get(s - k, 0)
        seen[s] = seen.get(s, 0) + 1
    return cnt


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
    nums = [inp.int() for _ in range(inp.int())]
    k = inp.int()
    result = subarray_sum(nums, k)
    print(result)
