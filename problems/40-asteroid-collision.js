'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'asteroid-collision',
  leetcode: 'asteroid-collision',
  title: 'Asteroid Collision',
  difficulty: 'Medium',
  tags: ['Stack', 'Simulation'],
  statement: `<p>Asteroids move along a line at the same speed. The absolute value of each number is the asteroid's size, and its sign
gives its direction: positive moves right, negative moves left.</p>
<p>When two asteroids meet, the smaller one explodes. If they are the same size, both explode. Asteroids moving in the same
direction never meet. Print the asteroids that survive, in order.</p>`,
  inputFormat: `<p>The first line contains <code>n</code>. The second line contains the <code>n</code> non-zero integers.</p>`,
  outputFormat: `<p>Print the surviving asteroids, space-separated (an empty line if none survive).</p>`,
  constraints: `<ul><li>1 ≤ n ≤ 2·10<sup>5</sup></li><li>-1000 ≤ a[i] ≤ 1000, a[i] ≠ 0</li></ul>`,
  samples: [
    { input: '3\n5 10 -5\n', output: '5 10', explanation: '10 and -5 collide; -5 explodes.' },
    { input: '2\n8 -8\n', output: '', explanation: 'Equal sizes: both explode.' },
    { input: '4\n-2 -1 1 2\n', output: '-2 -1 1 2', explanation: 'They move apart and never meet.' },
  ],
  tests: [{ input: '3\n10 2 -5\n' }, { input: '1\n-3\n' }],
  generate(rng) {
    const nz = (m) => (rng.next() < 0.5 ? -1 : 1) * rng.int(1, m);
    return [[20, 10], [3000, 1000], [200000, 1000], [200000, 3]].map(([n, m]) => serialize(['int[]', Array.from({ length: n }, () => nz(m))]));
  },
  solve(input) {
    const st = [];
    for (const x of reader(input).ints()) {
      let alive = true;
      while (alive && x < 0 && st.length && st[st.length - 1] > 0) {
        const top = st[st.length - 1];
        if (top < -x) st.pop();
        else {
          if (top === -x) st.pop();
          alive = false;
        }
      }
      if (alive) st.push(x);
    }
    return st.join(' ');
  },
  starter: makeStarter({ fn: 'asteroidCollision', params: [['asteroids', 'int[]']], ret: 'int[]' }),
};
