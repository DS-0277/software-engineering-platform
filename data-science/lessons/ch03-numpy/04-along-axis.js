window.LESSONS.push({
  id: 'along-axis',
  title: 'Along an axis',
  summary: 'Totals and averages by row or column.',
  sections: [
    {
      heading: 'Which direction disappears?',
      html: `
<p><code>h.mean()</code> gives one number for the whole table. With <code>axis</code> you say <b>which direction is folded up</b>.</p>
<ul><li><code>axis=0</code>: the rows are folded onto each other. What remains is <b>one number per column</b>.</li><li><code>axis=1</code>: the columns are folded. What remains is <b>one number per row</b>.</li></ul>
<p>Most people get this wrong at first, because they read <code>axis=0</code> as "per row". Read it as: <i>direction 0 disappears.</i></p>
<div class="ds-slot" data-i="0"></div>
<p>The shape helps you check. From (4, 3), <code>axis=0</code> takes away the 4, and 3 numbers are left.</p>
`,
      examples: [
        { caption: 'The same table, three totals', kind: 'cell', lang: 'python', code: `import numpy as np
litres = np.array([[12, 15, 9],       # bed A: Monday, Tuesday, Wednesday
                   [10, 14, 8],       # bed B
                   [20, 22, 18],      # bed C
                   [11, 13, 10]])     # bed D
print("all:    ", litres.sum())
print("per day:", litres.sum(axis=0))
print("per bed:", litres.sum(axis=1))`, out: [{"k":"text","v":"all:     162\nper day: [53 64 45]\nper bed: [36 32 60 34]\n"}] }
      ]
    },
    {
      heading: 'Keep the direction',
      html: `
<p>Often you want to compare each value with the average of its row. Then the result has to keep its shape, as a table with one column:</p>
<div class="ds-slot" data-i="0"></div>
<p>Without <code>keepdims</code> NumPy would have to guess how four averages fit onto three columns, and it would refuse. More on this in the next lesson.</p>
`,
      examples: [
        { caption: 'Compared with the average of its own bed', kind: 'cell', lang: 'python', code: `per_bed = litres.mean(axis=1, keepdims=True)
print(per_bed.shape)
print((litres - per_bed).round(1))`, out: [{"k":"text","v":"(4, 1)\n[[ 0.   3.  -3. ]\n [-0.7  3.3 -2.7]\n [ 0.   2.  -2. ]\n [-0.3  1.7 -1.3]]\n"}] }
      ]
    },
    {
      heading: 'Other things along an axis',
      html: `
<p>Sorting, running totals and places of maxima work along an axis as well:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'On which day did each bed get the most?', kind: 'cell', lang: 'python', code: `days = np.array(["Mon", "Tue", "Wed"])
print(days[litres.argmax(axis=1)])
print(litres.cumsum(axis=1)[0], "running total of bed A")`, out: [{"k":"text","v":"['Tue' 'Tue' 'Tue' 'Tue']\n[12 27 36] running total of bed A\n"}] }
      ],
      tip: 'Not sure about the axis? Try it on a small table where you can add up in your head. Ten seconds against an hour of searching.'
    }
  ],
  exercises: [
    {
      id: 'along-axis-1',
      title: 'Fold in the right direction',
      instructions: `<p><code>temps</code> has 7 days (rows) and 24 hours (columns).</p>
<ol><li><code>per_day</code>: the mean temperature of each day.</li><li><code>per_hour</code>: the mean of each hour over all days.</li><li><code>coldest_hour</code>: at which hour is it coldest on average?</li><li><code>hot_days</code>: on how many days did the maximum go above 24?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(21)
temps = (17 + 6*_n.sin((_n.arange(24)-9)*_n.pi/12) + _r.normal(0, 2, 7)[:, None] + _r.normal(0, .7, (7, 24))).round(1)`,
      cells: [`import numpy as np
temps.shape`, ``],
      goals: [
      { t: 'One mean for each day', py: `assert near(per_day, temps.mean(axis=1)), "Seven numbers have to remain, so direction 1 is folded."` },
      { t: 'One mean for each hour', py: `assert near(per_hour, temps.mean(axis=0)), "24 numbers have to remain, so direction 0 is folded."` },
      { t: 'The coldest hour', py: `assert coldest_hour == temps.mean(axis=0).argmin(), "<code>argmin</code> of the hourly means."` },
      { t: 'The hot days', py: `assert hot_days == (temps.max(axis=1) > 24).sum(), "First the maximum of each day, then count."` }
    ],
      hint: 'Shape (7, 24): <code>axis=1</code> leaves 7 numbers.',
      solution: `# %%
import numpy as np
per_day = temps.mean(axis=1)
per_hour = temps.mean(axis=0)
coldest_hour = per_hour.argmin()
hot_days = (temps.max(axis=1) > 24).sum()
coldest_hour, hot_days`
    },
    {
      id: 'along-axis-2',
      title: 'What is left?',
      instructions: `<p>An array has the shape (5, 6, 8): tables, rows, pots. You calculate <code>levels.mean(axis=2)</code>. What do you get?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The mean of each row on each table, shape (5, 6).', why: 'Yes. The pots are folded up, tables and rows remain.' },
      { text: 'One number per table, shape (5,).', why: 'For that, two directions have to go: <code>axis=(1, 2)</code>.' },
      { text: 'The mean of each pot place, shape (5, 6).', why: 'The shape is right, the words are not.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A table has the shape (100, 5): 100 plants, 5 weeks. Which call gives the mean of each week?', options: ['<code>mean(axis=0)</code>', '<code>mean(axis=1)</code>', '<code>mean()</code>', '<code>mean(axis=5)</code>'], answer: 0, explain: 'The 100 plants are folded up, 5 numbers remain.' },
    { q: 'What does <code>argmax</code> give you?', options: ['The largest value', 'The place of the largest value', 'The number of maxima', 'The mean of the largest values'], answer: 1, explain: 'With it you can look up which day or which bed it was.' },
    { q: 'What is <code>keepdims=True</code> for?', options: ['To save memory', 'To keep missing values', 'The result keeps its direction, so that it still fits onto the table', 'To round'], answer: 2, explain: '(4, 30) minus (4, 1) works. (4, 30) minus (4,) doesn\'t.' }
  ],
  project:
  {
    id: 'along-axis-p',
    title: 'Which bed is thirsty?',
    instructions: `<p><code>water</code> has 4 beds and 30 days, in litres.</p>
<ol><li><code>per_bed</code>: total litres of each bed.</li><li><code>share</code>: the share of each bed in the grand total. All four together must make 1.</li><li><code>relative</code>: each value minus the mean of <b>its bed</b>, with the shape (4, 30).</li><li><code>busiest</code>: the day (starting at 0) with the most water over all beds.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
water = _n.random.default_rng(4).gamma(9, 1.5, (4, 30)).round(1)
water[2] *= 1.5`,
    cells: [`import numpy as np
water.shape`, ``],
    goals: [
    { t: 'The total of each bed', py: `assert near(per_bed, water.sum(axis=1)), "Four numbers, one per bed."` },
    { t: 'The shares', py: `assert near(share, water.sum(axis=1) / water.sum()) and near(np.sum(share), 1), "The total of the bed divided by the total of everything."` },
    { t: 'Compared with the bed\'s own mean', py: `assert relative.shape == (4, 30) and near(relative, water - water.mean(axis=1, keepdims=True)), "The mean of each row, with <code>keepdims=True</code>."` },
    { t: 'The busiest day', py: `assert busiest == water.sum(axis=0).argmax(), "Sum over the beds first, then the place of the maximum."` }
  ],
    hint: '<code>water - water.mean(axis=1, keepdims=True)</code>',
    solution: `# %%
import numpy as np
per_bed = water.sum(axis=1)
share = per_bed / per_bed.sum()
relative = water - water.mean(axis=1, keepdims=True)
busiest = water.sum(axis=0).argmax()
share.round(2), busiest`
  }
});
