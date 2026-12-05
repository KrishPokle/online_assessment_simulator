import sys
d = sys.stdin.read().split()
r, c = int(d[0]), int(d[1])
g = [bytearray(row, "ascii") for row in d[2:2 + r]]
count = 0
for i in range(r):
    for j in range(c):
        if g[i][j] == 49:
            count += 1
            g[i][j] = 48
            st = [(i, j)]
            while st:
                y, x = st.pop()
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < r and 0 <= nx < c and g[ny][nx] == 49:
                        g[ny][nx] = 48
                        st.append((ny, nx))
print(count)
