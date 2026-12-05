'use strict';

// End-to-end checks: reference solutions get Accepted, a naive solution gets TLE,
// and every starter template compiles and runs in every installed language.
// Usage: npm test            (full)
//        npm test -- --quick (skip the starter-template sweep)

const fs = require('fs');
const path = require('path');
const { handleSubmit, handleRun, problems } = require('../server');
const { languageList } = require('../src/judge');

const SOL = path.join(__dirname, 'solutions');
const EXT = { py: 'python', js: 'javascript', cpp: 'cpp', java: 'java' };
const available = new Set(languageList().filter((l) => l.available).map((l) => l.id));
const quick = process.argv.includes('--quick');

let failures = 0;
function check(label, ok, detail = '') {
  console.log(`${ok ? '  ok ' : 'FAIL '} ${label}${detail ? '  ' + detail : ''}`);
  if (!ok) failures++;
}

async function submitFile(problemId, file) {
  const language = EXT[path.extname(file).slice(1)];
  if (!available.has(language)) {
    console.log(` skip  ${file} (${language} not installed)`);
    return null;
  }
  const code = fs.readFileSync(path.join(SOL, file), 'utf8');
  return handleSubmit({ problemId, language, code });
}

(async () => {
  console.log('Reference solutions should be Accepted:');
  for (const file of fs.readdirSync(SOL).sort()) {
    const id = file.replace(/\.\w+$/, '');
    if (!problems.some((p) => p.id === id)) continue;
    const r = await submitFile(id, file);
    if (!r) continue;
    const failed = r.tests.filter((t) => t.status !== 'Accepted').map((t) => `${t.name}: ${t.status}`);
    check(file, r.verdict === 'Accepted', `${r.passed}/${r.total}, max ${r.maxTimeMs}ms ${failed.join(', ')}${r.compileError || ''}`);
  }

  console.log('\nNaive O(n^2) LIS should hit the time limit:');
  const naive = await submitFile('longest-increasing-subsequence', 'lis-naive.py');
  if (naive) check('lis-naive.py', naive.verdict === 'Time Limit Exceeded', `${naive.verdict}, ${naive.passed}/${naive.total}`);

  console.log('\nCustom input run:');
  const custom = await handleRun({ problemId: 'reverse-words', language: 'python', code: 'print(input()[::-1])', customInput: 'abc\n' });
  check('custom input echoes output', custom.tests[0].stdout.trim() === 'cba', JSON.stringify(custom.tests[0].stdout));

  console.log('\nRuntime and compile errors are reported:');
  const re = await handleRun({ problemId: 'fizzbuzz', language: 'python', code: 'raise ValueError("boom")' });
  check('runtime error', re.verdict === 'Runtime Error' && /boom/.test(re.tests[0].stderr));
  if (available.has('cpp')) {
    const ce = await handleRun({ problemId: 'fizzbuzz', language: 'cpp', code: 'int main() { return x; }' });
    check('compile error', ce.verdict === 'Compilation Error' && /x/.test(ce.compileError));
  }

  if (!quick) {
    console.log('\nStarter templates compile, run and fail (not crash) on samples:');
    for (const p of problems) {
      for (const lang of Object.keys(p.starter)) {
        if (!available.has(lang)) continue;
        const r = await handleRun({ problemId: p.id, language: lang, code: p.starter[lang] });
        const ok = r.verdict === 'Wrong Answer' || r.verdict === 'Accepted';
        const why = r.compileError || (r.tests.find((t) => t.stderr) || {}).stderr || '';
        check(`${p.id} / ${lang}`, ok, ok ? '' : `${r.verdict}\n${why}`);
      }
    }
  }

  console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
  process.exit(failures ? 1 : 0);
})();
