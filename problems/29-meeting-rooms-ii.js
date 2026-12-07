'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'meeting-rooms-ii',
  leetcode: 'meeting-rooms-ii',
  title: 'Meeting Rooms II',
  difficulty: 'Medium',
  tags: ['Intervals', 'Sorting', 'Heap'],
  statement: `<p>Given <code>n</code> meetings with start and end times, find the minimum number of conference rooms needed
so that every meeting gets a room.</p>
<p>A meeting runs over <code>[start, end)</code>: a room that frees up at time <code>t</code> can host a meeting starting at <code>t</code>.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. Each of the next <code>n</code> lines contains <code>start end</code>.</p>`,
  outputFormat: `<p>Print the minimum number of rooms.</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 10<sup>5</sup></li><li>0 ≤ start &lt; end ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '3\n0 30\n5 10\n15 20\n', output: '2' },
    { input: '2\n7 10\n2 4\n', output: '1' },
    { input: '2\n1 5\n5 10\n', output: '1', explanation: 'The first meeting ends exactly when the second starts.' },
  ],
  tests: [{ input: '1\n0 1\n' }, { input: '3\n1 10\n2 10\n3 10\n' }],
  generate(rng) {
    const out = [];
    for (const [n, span, maxLen] of [[20, 100, 30], [2000, 1e6, 1e4], [100000, 1e9, 1e7], [100000, 1e6, 1e3]]) {
      out.push(serialize(['pairs', Array.from({ length: n }, () => {
        const s = rng.int(0, span - 1);
        return [s, Math.min(span, s + rng.int(1, maxLen))];
      })]));
    }
    return out;
  },
  solve(input) {
    const iv = reader(input).pairs();
    const ev = [];
    for (const [s, e] of iv) ev.push([s, 1], [e, -1]);
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let cur = 0;
    let best = 0;
    for (const [, d] of ev) best = Math.max(best, (cur += d));
    return String(best);
  },
  starter: makeStarter({ fn: 'minMeetingRooms', params: [['intervals', 'pairs']], ret: 'int' }),
};
