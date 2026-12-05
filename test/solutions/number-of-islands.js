const d = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = +d[0], c = +d[1];
const g = d.slice(2, 2 + r);
const seen = new Uint8Array(r * c);
let count = 0;
for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
  if (g[i][j] !== '1' || seen[i * c + j]) continue;
  count++;
  const st = [i * c + j]; seen[i * c + j] = 1;
  while (st.length) {
    const cur = st.pop(), y = (cur / c) | 0, x = cur % c;
    for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
      if (ny >= 0 && nx >= 0 && ny < r && nx < c && g[ny][nx] === '1' && !seen[ny * c + nx]) { seen[ny * c + nx] = 1; st.push(ny * c + nx); }
    }
  }
}
console.log(count);
