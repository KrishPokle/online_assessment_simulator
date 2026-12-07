import sys
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.d = OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]

    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)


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
    print("\n".join(out))
