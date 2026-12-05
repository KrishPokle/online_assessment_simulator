import sys
d = sys.stdin.read().split()
pair = {")": "(", "]": "[", "}": "{"}
out = []
for s in d[1:1 + int(d[0])]:
    st = []
    ok = True
    for c in s:
        if c in "([{":
            st.append(c)
        elif not st or st.pop() != pair[c]:
            ok = False
            break
    out.append("YES" if ok and not st else "NO")
print("\n".join(out))
