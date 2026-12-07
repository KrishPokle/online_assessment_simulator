'use strict';

// Generates starter code (Python, JavaScript, C++, Java) from a function signature, with the
// input parsing and output printing already written, so new problems don't need hand-written
// boilerplate in four languages.
//
// makeStarter({ fn: 'maxProfit', params: [['prices', 'int[]']], ret: 'int' })
//
// Input types (read in order from stdin):
//   int, long     a single integer token
//   word          a single token without spaces
//   line          a whole line (may contain spaces)
//   int[]         a count n, then n integers
//   long[]        a count n, then n integers (64-bit)
//   word[]        a count n, then n tokens
//   pairs         a count m, then m lines "a b"
//   grid          "r c", then r rows of c integers
//   lists         a count k, then k lines "len v1 v2 ... v_len"
// Return types (printed to stdout):
//   int, long, word, line   printed as is
//   bool                    printed as true / false
//   int[]                   space-separated on one line
//   word[]                  one per line
//   int[][], word[][]       one row per line, space-separated

const { JAVA_IMPORTS } = require('./_templates');

const camelToSnake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());

// ---------- Python ----------
const PY_READ = {
  int: (v) => `${v} = inp.int()`,
  long: (v) => `${v} = inp.int()`,
  word: (v) => `${v} = inp.token()`,
  line: (v) => `${v} = inp.line()`,
  'int[]': (v) => `${v} = [inp.int() for _ in range(inp.int())]`,
  'long[]': (v) => `${v} = [inp.int() for _ in range(inp.int())]`,
  'word[]': (v) => `${v} = [inp.token() for _ in range(inp.int())]`,
  pairs: (v) => `${v} = [[inp.int(), inp.int()] for _ in range(inp.int())]`,
  grid: (v) => `r, c = inp.int(), inp.int()\n    ${v} = [[inp.int() for _ in range(c)] for _ in range(r)]`,
  lists: (v) => `${v} = [[inp.int() for _ in range(inp.int())] for _ in range(inp.int())]`,
};
const PY_DEFAULT = { int: '0', long: '0', bool: 'False', word: '""', line: '""' };
const PY_PRINT = {
  int: 'print(result)',
  long: 'print(result)',
  word: 'print(result)',
  line: 'print(result)',
  bool: 'print("true" if result else "false")',
  'int[]': 'print(" ".join(map(str, result)))',
  'word[]': 'print("\\n".join(result))',
  'int[][]': 'print("\\n".join(" ".join(map(str, row)) for row in result))',
  'word[][]': 'print("\\n".join(" ".join(row) for row in result))',
};

function python({ fn, params, ret, hint }) {
  const name = camelToSnake(fn);
  const args = params.map(([n]) => camelToSnake(n));
  return `import sys


def ${name}(${args.join(', ')}):
    # ${hint || 'Write your code here'}
    return ${PY_DEFAULT[ret] || '[]'}


class Input:
    def __init__(self):
        self.lines = sys.stdin.read().split("\\n")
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
        return s.rstrip("\\r")


if __name__ == "__main__":
    inp = Input()
    ${params.map(([n, t]) => PY_READ[t](camelToSnake(n))).join('\n    ')}
    result = ${name}(${args.join(', ')})
    ${PY_PRINT[ret]}
`;
}

// ---------- JavaScript ----------
const JS_READ = {
  int: (v) => `const ${v} = readInt();`,
  long: (v) => `const ${v} = readInt();`,
  word: (v) => `const ${v} = token();`,
  line: (v) => `const ${v} = line();`,
  'int[]': (v) => `const ${v} = Array.from({ length: readInt() }, readInt);`,
  'long[]': (v) => `const ${v} = Array.from({ length: readInt() }, readInt);`,
  'word[]': (v) => `const ${v} = Array.from({ length: readInt() }, token);`,
  pairs: (v) => `const ${v} = Array.from({ length: readInt() }, () => [readInt(), readInt()]);`,
  grid: (v) => `const [r, c] = [readInt(), readInt()];\nconst ${v} = Array.from({ length: r }, () => Array.from({ length: c }, readInt));`,
  lists: (v) => `const ${v} = Array.from({ length: readInt() }, () => Array.from({ length: readInt() }, readInt));`,
};
const JS_DEFAULT = { int: '0', long: '0', bool: 'false', word: "''", line: "''" };
const JS_PRINT = {
  int: 'console.log(String(result));',
  long: 'console.log(String(result));',
  word: 'console.log(result);',
  line: 'console.log(result);',
  bool: "console.log(result ? 'true' : 'false');",
  'int[]': "console.log(result.join(' '));",
  'word[]': "console.log(result.join('\\n'));",
  'int[][]': "console.log(result.map((row) => row.join(' ')).join('\\n'));",
  'word[][]': "console.log(result.map((row) => row.join(' ')).join('\\n'));",
};

function javascript({ fn, params, ret, hint }) {
  return `function ${fn}(${params.map(([n]) => n).join(', ')}) {
    // ${hint || 'Write your code here'}
    return ${JS_DEFAULT[ret] || '[]'};
}

// ---- input / output (already done for you) ----
const lines = require('fs').readFileSync(0, 'utf8').split('\\n');
let li = 0, toks = [], ti = 0;
function token() {
    while (ti >= toks.length) {
        if (li >= lines.length) return '';
        toks = lines[li++].trim().split(/\\s+/).filter(Boolean);
        ti = 0;
    }
    return toks[ti++];
}
function readInt() { return Number(token()); }
function line() { toks = []; ti = 0; return (lines[li++] || '').replace(/\\r$/, ''); }

${params.map(([n, t]) => JS_READ[t](n)).join('\n')}
const result = ${fn}(${params.map(([n]) => n).join(', ')});
${JS_PRINT[ret]}
`;
}

// ---------- C++ ----------
const CPP_TYPE = {
  int: 'int',
  long: 'long long',
  word: 'string',
  line: 'string',
  bool: 'bool',
  'int[]': 'vector<int>',
  'long[]': 'vector<long long>',
  'word[]': 'vector<string>',
  pairs: 'vector<vector<int>>',
  grid: 'vector<vector<int>>',
  lists: 'vector<vector<int>>',
  'int[][]': 'vector<vector<int>>',
  'word[][]': 'vector<vector<string>>',
};
const CPP_PARAM = (t, n) => (['int', 'long', 'bool'].includes(t) ? `${CPP_TYPE[t]} ${n}` : `${CPP_TYPE[t]}& ${n}`);
const CPP_DEFAULT = { int: '0', long: '0', bool: 'false', word: '""', line: '""' };
const CPP_READ = {
  int: (v) => `int ${v};\n    cin >> ${v};`,
  long: (v) => `long long ${v};\n    cin >> ${v};`,
  word: (v) => `string ${v};\n    cin >> ${v};`,
  line: (v, afterTokens) => `string ${v};\n    ${afterTokens ? 'cin.ignore(numeric_limits<streamsize>::max(), \'\\n\');\n    ' : ''}getline(cin, ${v});\n    if (!${v}.empty() && ${v}.back() == '\\r') ${v}.pop_back();`,
  'int[]': (v) => `int ${v}N;\n    cin >> ${v}N;\n    vector<int> ${v}(${v}N);\n    for (auto& x : ${v}) cin >> x;`,
  'long[]': (v) => `int ${v}N;\n    cin >> ${v}N;\n    vector<long long> ${v}(${v}N);\n    for (auto& x : ${v}) cin >> x;`,
  'word[]': (v) => `int ${v}N;\n    cin >> ${v}N;\n    vector<string> ${v}(${v}N);\n    for (auto& x : ${v}) cin >> x;`,
  pairs: (v) => `int ${v}N;\n    cin >> ${v}N;\n    vector<vector<int>> ${v}(${v}N, vector<int>(2));\n    for (auto& p : ${v}) cin >> p[0] >> p[1];`,
  grid: (v) => `int r, c;\n    cin >> r >> c;\n    vector<vector<int>> ${v}(r, vector<int>(c));\n    for (auto& row : ${v}) for (auto& x : row) cin >> x;`,
  lists: (v) => `int ${v}N;\n    cin >> ${v}N;\n    vector<vector<int>> ${v}(${v}N);\n    for (auto& l : ${v}) {\n        int len;\n        cin >> len;\n        l.resize(len);\n        for (auto& x : l) cin >> x;\n    }`,
};
const CPP_PRINT = {
  int: 'cout << result << "\\n";',
  long: 'cout << result << "\\n";',
  word: 'cout << result << "\\n";',
  line: 'cout << result << "\\n";',
  bool: 'cout << (result ? "true" : "false") << "\\n";',
  'int[]': 'for (size_t i = 0; i < result.size(); i++) cout << (i ? " " : "") << result[i];\n    cout << "\\n";',
  'word[]': 'for (auto& s : result) cout << s << "\\n";',
  'int[][]': 'for (auto& row : result) {\n        for (size_t i = 0; i < row.size(); i++) cout << (i ? " " : "") << row[i];\n        cout << "\\n";\n    }',
  'word[][]': 'for (auto& row : result) {\n        for (size_t i = 0; i < row.size(); i++) cout << (i ? " " : "") << row[i];\n        cout << "\\n";\n    }',
};

function cpp({ fn, params, ret, hint }) {
  let tokensRead = false;
  const reads = params.map(([n, t]) => {
    const code = CPP_READ[t](n, tokensRead);
    if (t !== 'line') tokensRead = true;
    return code;
  });
  return `#include <bits/stdc++.h>
using namespace std;

${CPP_TYPE[ret]} ${fn}(${params.map(([n, t]) => CPP_PARAM(t, n)).join(', ')}) {
    // ${hint || 'Write your code here'}
    return ${CPP_DEFAULT[ret] || '{}'};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    ${reads.join('\n    ')}
    ${CPP_TYPE[ret]} result = ${fn}(${params.map(([n]) => n).join(', ')});
    ${CPP_PRINT[ret]}
    return 0;
}
`;
}

// ---------- Java ----------
const JAVA_TYPE = {
  int: 'int',
  long: 'long',
  word: 'String',
  line: 'String',
  bool: 'boolean',
  'int[]': 'int[]',
  'long[]': 'long[]',
  'word[]': 'String[]',
  pairs: 'int[][]',
  grid: 'int[][]',
  lists: 'int[][]',
  'int[][]': 'List<List<Integer>>',
  'word[][]': 'List<List<String>>',
};
const JAVA_RET = { ...JAVA_TYPE, 'word[]': 'List<String>' };
const JAVA_DEFAULT = { int: '0', long: '0', bool: 'false', word: '""', line: '""', 'int[]': 'new int[0]', 'long[]': 'new long[0]' };
const JAVA_READ = {
  int: (v) => `int ${v} = nextInt();`,
  long: (v) => `long ${v} = nextLong();`,
  word: (v) => `String ${v} = next();`,
  line: (v) => `String ${v} = nextLine();`,
  'int[]': (v) => `int[] ${v} = new int[nextInt()];\n        for (int i = 0; i < ${v}.length; i++) ${v}[i] = nextInt();`,
  'long[]': (v) => `long[] ${v} = new long[nextInt()];\n        for (int i = 0; i < ${v}.length; i++) ${v}[i] = nextLong();`,
  'word[]': (v) => `String[] ${v} = new String[nextInt()];\n        for (int i = 0; i < ${v}.length; i++) ${v}[i] = next();`,
  pairs: (v) => `int[][] ${v} = new int[nextInt()][2];\n        for (int[] p : ${v}) { p[0] = nextInt(); p[1] = nextInt(); }`,
  grid: (v) => `int r = nextInt(), c = nextInt();\n        int[][] ${v} = new int[r][c];\n        for (int[] row : ${v}) for (int j = 0; j < c; j++) row[j] = nextInt();`,
  lists: (v) => `int[][] ${v} = new int[nextInt()][];\n        for (int i = 0; i < ${v}.length; i++) {\n            ${v}[i] = new int[nextInt()];\n            for (int j = 0; j < ${v}[i].length; j++) ${v}[i][j] = nextInt();\n        }`,
};
const JAVA_PRINT = {
  int: 'System.out.println(result);',
  long: 'System.out.println(result);',
  word: 'System.out.println(result);',
  line: 'System.out.println(result);',
  bool: 'System.out.println(result ? "true" : "false");',
  'int[]': 'StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < result.length; i++) sb.append(i > 0 ? " " : "").append(result[i]);\n        System.out.println(sb);',
  'word[]': 'StringBuilder sb = new StringBuilder();\n        for (String s : result) sb.append(s).append(\'\\n\');\n        System.out.print(sb);',
  'int[][]': 'StringBuilder sb = new StringBuilder();\n        for (List<Integer> row : result) {\n            for (int i = 0; i < row.size(); i++) sb.append(i > 0 ? " " : "").append(row.get(i));\n            sb.append(\'\\n\');\n        }\n        System.out.print(sb);',
  'word[][]': 'StringBuilder sb = new StringBuilder();\n        for (List<String> row : result) sb.append(String.join(" ", row)).append(\'\\n\');\n        System.out.print(sb);',
};

function java({ fn, params, ret, hint }) {
  return `${JAVA_IMPORTS}

public class Main {
    static ${JAVA_RET[ret]} ${fn}(${params.map(([n, t]) => `${JAVA_TYPE[t]} ${n}`).join(', ')}) {
        // ${hint || 'Write your code here'}
        return ${JAVA_DEFAULT[ret] || 'new ArrayList<>()'};
    }

    // ---- input / output (already done for you) ----
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;

    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) {
            String l = br.readLine();
            if (l == null) return "";
            st = new StringTokenizer(l);
        }
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }
    static String nextLine() throws IOException {
        st = null;
        String l = br.readLine();
        return l == null ? "" : l;
    }

    public static void main(String[] args) throws IOException {
        ${params.map(([n, t]) => JAVA_READ[t](n)).join('\n        ')}
        ${JAVA_RET[ret]} result = ${fn}(${params.map(([n]) => n).join(', ')});
        ${JAVA_PRINT[ret]}
    }
}
`;
}

function makeStarter(spec) {
  return { python: python(spec), javascript: javascript(spec), cpp: cpp(spec), java: java(spec) };
}

// ---------- matching input-format text and test serializers ----------
const fmt = {
  int: (x) => `${x}`,
  word: (x) => `${x}`,
  line: (x) => `${x}`,
  'int[]': (a) => `${a.length}\n${a.join(' ')}`,
  'word[]': (a) => `${a.length}\n${a.join(' ')}`,
  pairs: (a) => `${a.length}${a.map((p) => `\n${p[0]} ${p[1]}`).join('')}`,
  grid: (g) => `${g.length} ${g[0] ? g[0].length : 0}${g.map((r) => '\n' + r.join(' ')).join('')}`,
  lists: (ls) => `${ls.length}${ls.map((l) => `\n${[l.length, ...l].join(' ')}`).join('')}`,
};

/** Serializes values into an input string, one value per block, e.g. serialize(['int[]', [1,2]], ['int', 3]). */
function serialize(...parts) {
  return parts.map(([t, v]) => fmt[t](v)).join('\n') + '\n';
}

/** Tokenizer over an input string for reference solutions. */
function reader(input) {
  const lines = input.split('\n');
  let li = 0;
  let toks = [];
  let ti = 0;
  const token = () => {
    while (ti >= toks.length) {
      if (li >= lines.length) return '';
      toks = lines[li++].trim().split(/\s+/).filter(Boolean);
      ti = 0;
    }
    return toks[ti++];
  };
  const int = () => Number(token());
  return {
    token,
    int,
    line: () => {
      toks = [];
      ti = 0;
      return (lines[li++] || '').replace(/\r$/, '');
    },
    ints: () => Array.from({ length: int() }, int),
    words: () => Array.from({ length: int() }, token),
    pairs: () => Array.from({ length: int() }, () => [int(), int()]),
    grid: () => {
      const r = int();
      const c = int();
      return Array.from({ length: r }, () => Array.from({ length: c }, int));
    },
    lists: () => Array.from({ length: int() }, () => Array.from({ length: int() }, int)),
  };
}

module.exports = { makeStarter, serialize, reader };
