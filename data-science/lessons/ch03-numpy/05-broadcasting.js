window.LESSONS.push({
  id: 'broadcasting',
  title: 'Broadcasting',
  summary: 'How different shapes combine, and the silent mistakes.',
  sections: [
    {
      heading: 'Stretching the smaller one',
      html: `
<p>What is a table plus a single number? The number is added everywhere. NumPy acts as if it were stretched to the size of the table. This stretching is called <b>broadcasting</b>, and it also works with rows and columns.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A correction for each column', kind: 'cell', lang: 'python', code: `import numpy as np
temps = np.array([[18.0, 19.0, 21.0],
                  [17.5, 18.5, 20.0]])       # 2 days, 3 thermometers
offset = np.array([0.5, 0.0, -1.0])          # one correction for each thermometer
print(temps + offset)`, out: [{"k":"text","v":"[[18.5 19.  20. ]\n [18.  18.5 19. ]]\n"}] }
      ]
    },
    {
      heading: 'The rule, from the right',
      html: `
<p>Write both shapes below each other, <b>lined up on the right</b>. In every place, the two numbers have to be equal, or one of them has to be 1 or missing.</p>
<div class="tbl"><table><tr><th>Table</th><th>Other</th><th>Fits?</th></tr><tr><td>(2, 3)</td><td>(3,)</td><td>yes, the 3 matches</td></tr><tr><td>(2, 3)</td><td>(2,)</td><td>no, 3 against 2</td></tr><tr><td>(2, 3)</td><td>(2, 1)</td><td>yes, the 1 is stretched</td></tr><tr><td>(4, 1)</td><td>(6,)</td><td>yes, and it becomes (4, 6)</td></tr></table></div>
<p>A correction for each <b>day</b> needs the shape (2, 1), a column. <code>[:, None]</code> turns a line into one:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A correction for each row', kind: 'cell', lang: 'python', code: `per_day = np.array([1.0, 2.0])
print(per_day[:, None].shape)
print(temps + per_day[:, None])`, out: [{"k":"text","v":"(2, 1)\n[[19.  20.  22. ]\n [19.5 20.5 22. ]]\n"}] }
      ]
    },
    {
      heading: 'The silent mistake',
      html: `
<p>The last line of the table is the dangerous one. Two arrays with 4 numbers each, one lying and one standing, don't give 4 numbers. They give 16:</p>
<div class="ds-slot" data-i="0"></div>
<p>Both hold the same numbers, so the difference should be 0. The result is 2.5, and there is no error message. <b>Compare the shapes</b> whenever a result looks odd: <code>a.shape</code>, <code>b.shape</code>.</p>
`,
      examples: [
        { caption: 'Four plus four makes sixteen', kind: 'cell', lang: 'python', code: `a = np.array([1, 2, 3, 4])
b = np.array([[1], [2], [3], [4]])      # a column, as it often comes out of a table
print((a - b).shape)
print("mean of the squares:", ((a - b) ** 2).mean())`, out: [{"k":"text","v":"(4, 4)\nmean of the squares: 2.5\n"}] }
      ]
    },
    {
      heading: 'A useful side: every one with every one',
      html: `
<p>You can also want it. Prices for all combinations of size and discount, in one line:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A price list for all combinations', kind: 'cell', lang: 'python', code: `prices = np.array([4.5, 12.0, 24.0])
discounts = np.array([0, 0.1, 0.2, 0.5])
print(prices[:, None] * (1 - discounts))`, out: [{"k":"text","v":"[[ 4.5   4.05  3.6   2.25]\n [12.   10.8   9.6   6.  ]\n [24.   21.6  19.2  12.  ]]\n"}] }
      ],
      tip: 'Put <code>assert a.shape == b.shape</code> in front of any formula where both should have the same length. It costs a second and catches the sixteen.'
    }
  ],
  exercises: [
    {
      id: 'broadcasting-1',
      title: 'Line them up',
      instructions: `<ol><li><code>centred</code>: <code>yields</code> minus the mean of each <b>column</b>.</li><li><code>share</code>: each value of <code>yields</code> divided by the sum of its <b>row</b>.</li><li><code>distance</code>: a table with the distance between every pair of the places in <code>x</code>: 5 rows, 5 columns, no negative values.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
yields = np.array([[4.0, 5.0, 9.0], [2.0, 6.0, 4.0], [3.0, 1.0, 8.0], [5.0, 4.0, 3.0]])
x = np.array([0, 2, 3, 7, 10])`, ``],
      goals: [
      { t: 'Minus the mean of each column', py: `assert near(centred, yields - yields.mean(axis=0)), "The means of the columns have the shape (3,), and that fits."` },
      { t: 'The share of its row', py: `assert near(share, yields / yields.sum(axis=1, keepdims=True)), "The sums of the rows need the shape (4, 1): <code>keepdims=True</code>."` },
      { t: 'Every place with every place', py: `assert distance.shape == (5, 5) and near(distance, np.abs(x[:, None] - x)), "A column minus a line: <code>x[:, None] - x</code>, then without the sign."` }
    ],
      hint: '<code>np.abs(x[:, None] - x)</code>',
      solution: `# %%
import numpy as np
yields = np.array([[4.0, 5.0, 9.0], [2.0, 6.0, 4.0], [3.0, 1.0, 8.0], [5.0, 4.0, 3.0]])
x = np.array([0, 2, 3, 7, 10])
centred = yields - yields.mean(axis=0)
share = yields / yields.sum(axis=1, keepdims=True)
distance = np.abs(x[:, None] - x)
distance`
    },
    {
      id: 'broadcasting-2',
      title: 'Does it fit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fits', 'Doesn\'t fit'],
      items: [
      { text: '(6, 4) with (4,)', bucket: 'Fits', why: 'The 4 matches.' },
      { text: '(6, 4) with (6, 1)', bucket: 'Fits', why: 'The 1 is stretched to 4.' },
      { text: '(1, 4) with (6, 1)', bucket: 'Fits', why: 'Both are stretched, the result is (6, 4).' },
      { text: '(6, 4) with (6,)', bucket: 'Doesn\'t fit', why: 'From the right: 4 against 6.' },
      { text: '(3, 5) with (5, 3)', bucket: 'Doesn\'t fit', why: '5 against 3. Perhaps one of them should be turned with <code>.T</code>.' },
      { text: '(2, 6, 4) with (6, 4)', bucket: 'Fits', why: 'The missing place on the left is filled up.' }
    ]
    }
  ],
  quiz: [
    { q: 'From which side are two shapes compared?', options: ['From the left', 'From the right', 'From the larger number', 'In any order'], answer: 1, explain: '(2, 3) and (3,) match in the last place.' },
    { q: '<code>a</code> has the shape (100,), <code>b</code> has (100, 1). What shape is <code>a - b</code>?', options: ['(100,)', '(100, 1)', '(100, 100)', 'An error'], answer: 2, explain: 'Every one with every one. No message appears, and the mean of it is nonsense.' },
    { q: 'You want to subtract one number per row from a table of shape (5, 8). Which shape do the numbers need?', options: ['(5,)', '(8,)', '(5, 1)', '(1, 5)'], answer: 2, explain: '<code>keepdims=True</code> or <code>[:, None]</code> gives it.' }
  ],
  project:
  {
    id: 'broadcasting-p',
    title: 'Put everything on the same scale',
    instructions: `<p>A model compares plants by height, weight and number of leaves. The numbers have different sizes, so the weight in grams would drown everything else. The usual cure: subtract the mean of each column and divide by its standard deviation.</p>
<ol><li><code>z</code>: the scaled table, same shape as <code>plants</code>.</li><li><code>check_mean</code> and <code>check_std</code>: mean and standard deviation of each column of <code>z</code>.</li><li><code>odd</code>: the row of the plant that is farthest from average, by the sum of the squared values of its row.</li><li>A new plant comes in: <code>new = np.array([24.0, 300.0, 9.0])</code>. Scale it with <b>the old means and deviations</b> and call it <code>new_z</code>.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
_r = _n.random.default_rng(14)
plants = _n.column_stack([_r.normal(22, 3, 40), _r.normal(260, 45, 40), _r.poisson(8, 40)]).round(1)
plants[17] = [29.5, 90.0, 15.0]`,
    cells: [`import numpy as np
plants[:4]`, ``],
    goals: [
    { t: 'The scaled table', py: `assert near(z, (plants - plants.mean(axis=0)) / plants.std(axis=0)), "Column by column: minus its mean, divided by its standard deviation."` },
    { t: 'Mean 0, deviation 1', py: `assert near(check_mean, np.zeros(3), 1e-9) and near(check_std, np.ones(3), 1e-9), "Work it out along <code>axis=0</code>."` },
    { t: 'The odd plant', py: `assert odd == 17, "<code>(z ** 2).sum(axis=1).argmax()</code>"` },
    { t: 'The new plant on the same scale', py: `assert near(new_z, (np.array([24.0, 300.0, 9.0]) - plants.mean(axis=0)) / plants.std(axis=0)), "Use the means and deviations of <code>plants</code>, not of the new plant."` }
  ],
    done: 'You will meet this scaling again in Chapters 20 and 24, and so will the rule: new data gets the old scale.',
    hint: 'Store <code>m = plants.mean(axis=0)</code> and <code>s = plants.std(axis=0)</code>. You need them twice.',
    solution: `# %%
import numpy as np
m, s = plants.mean(axis=0), plants.std(axis=0)
z = (plants - m) / s
check_mean, check_std = z.mean(axis=0), z.std(axis=0)
# %%
odd = (z ** 2).sum(axis=1).argmax()
new = np.array([24.0, 300.0, 9.0])
new_z = (new - m) / s
odd, new_z.round(2)`
  }
});
