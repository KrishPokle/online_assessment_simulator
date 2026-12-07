function isPalindrome(s) {
    const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return t === [...t].reverse().join('');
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

const s = line();
const result = isPalindrome(s);
console.log(result ? 'true' : 'false');
