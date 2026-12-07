function spiralOrder(matrix) {
    const r = []; let t = 0, b = matrix.length - 1, l = 0, h = matrix[0].length - 1;
    while (t <= b && l <= h) {
        for (let j = l; j <= h; j++) r.push(matrix[t][j]);
        for (let i = t + 1; i <= b; i++) r.push(matrix[i][h]);
        if (t < b) for (let j = h - 1; j >= l; j--) r.push(matrix[b][j]);
        if (l < h) for (let i = b - 1; i > t; i--) r.push(matrix[i][l]);
        t++; b--; l++; h--;
    }
    return r;
}

// ---- input / output (already done for you) ----
const lines = require('fs').readFileSync(0, 'utf8').split('\n');
let li = 0, toks = [], ti = 0;
function token() {
    while (ti >= toks.length) {
        if (li >= lines.length) return '';
        toks = lines[li++].trim().split(/\s+/).filter(Boolean);
        ti = 0;
    }
    return toks[ti++];
}
function readInt() { return Number(token()); }
function line() { toks = []; ti = 0; return (lines[li++] || '').replace(/\r$/, ''); }

const [r, c] = [readInt(), readInt()];
const matrix = Array.from({ length: r }, () => Array.from({ length: c }, readInt));
const result = spiralOrder(matrix);
console.log(result.join(' '));
