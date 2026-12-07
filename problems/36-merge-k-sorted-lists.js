'use strict';
const { makeStarter, serialize, reader } = require('./_starter');

module.exports = {
  id: 'merge-k-sorted-lists',
  leetcode: 'merge-k-sorted-lists',
  title: 'Merge K Sorted Lists',
  difficulty: 'Hard',
  tags: ['Heap', 'Divide and Conquer', 'Linked List'],
  statement: `<p>You are given <code>k</code> lists, each sorted in non-decreasing order. Merge them into one sorted list.</p>
<p>(The original interview question uses linked lists. Here the lists come as arrays, but the algorithm is the same.)</p>
<p>Merging the lists one after another can be too slow when <code>k</code> is large. Use a min-heap or divide and conquer.</p>`,
  inputFormat: `<p>The first line contains <code>k</code>. Each of the next <code>k</code> lines starts with the list length
<code>len</code>, followed by its <code>len</code> values.</p>`,
  outputFormat: `<p>Print the merged list, space-separated (an empty line if all lists are empty).</p>`,
  constraints: `<ul><li>0 ≤ k ≤ 10<sup>4</sup></li><li>The total number of values is at most 2·10<sup>5</sup>.</li><li>-10<sup>9</sup> ≤ value ≤ 10<sup>9</sup></li></ul>`,
  samples: [
    { input: '3\n3 1 4 5\n3 1 3 4\n2 2 6\n', output: '1 1 2 3 4 4 5 6' },
    { input: '2\n0\n1 7\n', output: '7', explanation: 'A list can be empty.' },
  ],
  tests: [{ input: '0\n' }, { input: '1\n0\n' }, { input: '2\n2 -5 -5\n1 -5\n' }],
  generate(rng) {
    const out = [];
    for (const [k, total] of [[5, 30], [100, 5000], [10000, 200000], [2, 200000]]) {
      const lists = Array.from({ length: k }, () => []);
      for (let i = 0; i < total; i++) lists[rng.int(0, k - 1)].push(rng.int(-1e9, 1e9));
      out.push(serialize(['lists', lists.map((l) => l.sort((a, b) => a - b))]));
    }
    return out;
  },
  solve(input) {
    return reader(input).lists().flat().sort((a, b) => a - b).join(' ');
  },
  starter: makeStarter({ fn: 'mergeKLists', params: [['lists', 'lists']], ret: 'int[]' }),
};
