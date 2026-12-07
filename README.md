# Online Assessment Simulator

A local, HackerRank-style app for practising coding interview problems and taking timed mock online assessments (OAs).

- **41 runnable problems** from Easy to Hard, mostly the questions companies ask most often: Two Sum, LRU Cache, Merge Intervals, Trapping Rain Water, Group Anagrams, 3Sum, Course Schedule, Sliding Window Maximum and more.
- **Company-wise lists** for 422 companies (Google, Amazon, Meta, Microsoft, Bloomberg, …), imported from
  [leetcode-company-wise-problems](https://github.com/KrishPokle/leetcode-company-wise-problems). Each company page lists every
  question it has asked, sorted by frequency, with time windows (last 30 days, 3 months, 6 months, older, all time). Questions you can
  solve in this app have a **Solve here** button; the rest link to LeetCode. You can also filter the problem list by company.
- **Company mock assessments**: pick a company and the test draws its questions, weighted by how often that company asks them.
- **4 languages**: Python 3, JavaScript (Node.js), C++17 and Java. Each problem has starter code with the input parsing already written.
- **Run Code** checks the sample tests and shows input, your output, expected output and the first differing line. You can also run with **custom input**.
- **Submit** judges against hidden tests, including large inputs that catch slow solutions (TLE), with per-test verdicts: Accepted, Wrong Answer, Runtime Error, Time Limit Exceeded or Compilation Error.
- **Mock assessment**: choose the number of questions, the time limit and the difficulty. It runs a countdown, auto-submits when time is up, scores partial credit by tests passed, records tab switches and keeps a history of reports.
- Progress, code drafts and preferences are saved in your browser (localStorage).

## Requirements

- **Node.js 18+** (required, runs the app and JavaScript submissions)
- Optional, for the other languages: **Python 3**, **g++** (C++17) and a **JDK** (`javac` + `java`)

Languages that aren't installed are shown as "(not installed)" in the language menu.

## Run it

```bash
npm start
```

Then open **http://localhost:3000**. There are no npm dependencies to install.

Use a different port with `PORT=4000 npm start`.

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl/Cmd + Enter` | Run code (samples or custom input) |
| `Ctrl/Cmd + Shift + Enter` | Submit (all tests) |

## Company data

`data/companies.json` is generated from the CSV files in
[leetcode-company-wise-problems](https://github.com/KrishPokle/leetcode-company-wise-problems). To refresh it after that repo changes:

```bash
npm run import-companies
```

This clones (or updates) the repo into `data/.cache/` and rebuilds the JSON. To import from a checkout you already have, pass its path
after `--`, for example `npm run import-companies -- ../leetcode-company-wise-problems`. Restart the server afterwards.

A local problem appears under a company when its `leetcode` field matches the slug of a question in that company's list.

## How judging works

Programs read from **stdin** and write to **stdout**, as on HackerRank. Output is compared line by line,
ignoring trailing whitespace and trailing blank lines.

The base time limit is 2 s per test for C++. Slower languages get more time: JavaScript ×1.5, Java ×2 and Python ×2.5.
The exact limit shows under each problem's title.

Hidden tests are generated deterministically from a seed, and their expected outputs come from a reference solution in each problem file.
That makes adding big stress tests cheap.

> **Security note:** submitted code runs as a normal process on your machine, without a sandbox. The server only listens on
> `127.0.0.1` by default. Don't expose it to a network you don't trust.

## Adding your own problems

Create `problems/NN-your-problem.js`. The number prefix sets the order. Copy an existing problem as a template
(`problems/13-best-time-to-buy-sell-stock.js` is a short one). Each file exports:

```js
module.exports = {
  id: 'your-problem',            // URL slug
  leetcode: 'leetcode-slug',     // optional: links it to company lists and LeetCode
  title: 'Your Problem',
  difficulty: 'Easy' | 'Medium' | 'Hard',
  tags: ['Arrays'],
  statement, inputFormat, outputFormat, constraints,   // HTML strings
  samples: [{ input, output, explanation? }],          // shown to the user
  tests: [{ input }],                                  // hidden, hand-written edge cases
  generate(rng) { return [input, ...]; },              // hidden, generated (rng.int, rng.pick, rng.shuffle)
  solve(input) { return output; },                     // reference solution (JS)
  starter: makeStarter({ fn, params, ret }),            // starter code in all 4 languages (see problems/_starter.js)
  timeLimitMs: 2000,                                   // optional
};
```

Restart the server to load changes. At startup, a warning is printed if a sample's output doesn't match `solve()`.

## Tests

```bash
npm test
```

The tests submit the reference solutions in `test/solutions/` and expect them to be accepted. Several of them are generated starters with the function filled in,
which checks the input parsing of every starter shape in every language. They check that a naive O(n²) solution gets a
Time Limit Exceeded, that runtime and compile errors are reported, and that every starter template compiles and runs in every installed
language. Use `npm test -- --quick` to skip the starter sweep.

## Project layout

```
server.js            HTTP server and API (/api/problems, /api/run, /api/submit)
src/judge.js         compiles and runs code with time and output limits
src/problems.js      loads problems and generates hidden tests (on first use)
src/companies.js     company-wise question lists, linked to local problems
problems/            one file per problem; _starter.js generates starter code
scripts/             import-companies.js builds data/companies.json
data/companies.json  imported company data
public/              single-page front end (vanilla JS); CodeMirror 5 vendored in public/vendor
test/                end-to-end judge tests and reference solutions
```
