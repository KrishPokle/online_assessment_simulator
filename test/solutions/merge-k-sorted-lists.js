function mergeKLists(lists) {
    return lists.flat().sort((a, b) => a - b);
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

const lists = Array.from({ length: readInt() }, () => Array.from({ length: readInt() }, readInt));
const result = mergeKLists(lists);
console.log(result.join(' '));
