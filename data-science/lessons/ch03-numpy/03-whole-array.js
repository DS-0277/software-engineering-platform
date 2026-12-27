window.LESSONS.push({
  id: 'whole-array',
  title: 'Whole-array maths',
  summary: 'Calculating without loops, missing and infinite values.',
  sections: [
    {
      heading: 'Say it once for all',
      html: `
<p>With arrays you write the formula as if it were for a single number. NumPy carries it out for every place. This is called <b>vectorised</b> code.</p>
<div class="ds-slot" data-i="0"></div>
<p>Functions such as <code>np.sqrt</code>, <code>np.log</code>, <code>np.exp</code> and <code>np.abs</code> work place by place. Others boil the array down to one number: <code>sum</code>, <code>mean</code>, <code>std</code>, <code>max</code>, and <code>argmax</code>, which gives the <b>place</b> of the maximum.</p>
`,
      examples: [
        { caption: 'From Fahrenheit to Celsius, for all at once', kind: 'cell', lang: 'python', code: `import numpy as np
fahrenheit = np.array([59.0, 64.4, 71.6, 68.0])
celsius = (fahrenheit - 32) * 5 / 9
print(celsius.round(1))
print(np.sqrt(celsius).round(2), np.log(celsius).round(2))`, out: [{"k":"text","v":"[15. 18. 22. 20.]\n[3.87 4.24 4.69 4.47] [2.71 2.89 3.09 3.  ]\n"}] }
      ]
    },
    {
      heading: 'Missing values',
      html: `
<p><code>np.nan</code> means "not a number". It stands for a value that is missing, and it spreads: whatever is calculated with it is missing too.</p>
<div class="ds-slot" data-i="0"></div>
<p>Two things to remember. The normal functions answer <code>nan</code> as soon as one value is missing. That is honest. The <code>nan</code> functions such as <code>np.nanmean</code> leave the gaps out, and <b>you</b> decide that this is all right. And <code>nan</code> is not even equal to itself, so test with <code>np.isnan</code>.</p>
<p>pandas does it the other way round: its <code>mean()</code> skips gaps without asking.</p>
`,
      examples: [
        { caption: 'One gap is enough', kind: 'cell', lang: 'python', code: `t = np.array([18.2, np.nan, 19.6, 21.0])
print(t.mean(), np.nanmean(t).round(2))
print(np.nan == np.nan, np.isnan(t))`, out: [{"k":"text","v":"nan 19.6\nFalse [False  True False False]\n"}] }
      ]
    },
    {
      heading: 'Infinity, and tiny errors',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Decimal numbers are stored in binary and are off by a hair. Never compare them with <code>==</code>. Use <code>np.isclose</code>.</p>
`,
      examples: [
        { caption: 'Dividing by zero gives a warning, not an error', kind: 'cell', lang: 'python', code: `with np.errstate(divide="ignore", invalid="ignore"):
    print(np.array([1.0, 0.0]) / 0)
print(0.1 + 0.2 == 0.3, np.isclose(0.1 + 0.2, 0.3))`, out: [{"k":"text","v":"[inf nan]\nFalse True\n"}] }
      ],
      tip: 'If you write <code>for i in range(len(a))</code> with arrays, stop for a moment. There is nearly always a form without a loop, and it is shorter, quicker, and has fewer places for mistakes.'
    }
  ],
  exercises: [
    {
      id: 'whole-array-1',
      title: 'Growth in percent',
      instructions: `<p><code>start</code> and <code>end</code> are the heights of eight plants before and after. One plant died, so its value is missing.</p>
<ol><li><code>growth</code>: by how many percent has each plant grown?</li><li><code>average</code>: the mean growth of the plants that lived.</li><li><code>best</code>: the place (starting at 0) of the plant that grew the most.</li><li><code>doubled</code>: how many plants at least doubled their height?</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
start = np.array([8.0, 7.5, 9.0, 6.0, 8.2, 7.0, 10.0, 6.5])
end = np.array([18.0, 14.0, 19.8, np.nan, 17.5, 13.0, 21.0, 15.6])`, ``],
      goals: [
      { t: 'The growth in percent', py: `assert near(growth, 100 * (end - start) / start), "New minus old, divided by old, times 100. For the whole array at once."` },
      { t: 'The average of those that lived', py: `assert near(average, np.nanmean(100 * (end - start) / start)), "<code>np.nanmean</code> leaves out the gap."` },
      { t: 'The best plant', py: `assert best == np.nanargmax((end - start) / start), "<code>np.nanargmax</code> gives the place of the largest value."` },
      { t: 'How many doubled', py: `assert doubled == 5, "Doubled means a growth of 100% or more. A comparison with <code>nan</code> is false."` }
    ],
      hint: '<code>(growth &gt;= 100).sum()</code>',
      solution: `# %%
import numpy as np
start = np.array([8.0, 7.5, 9.0, 6.0, 8.2, 7.0, 10.0, 6.5])
end = np.array([18.0, 14.0, 19.8, np.nan, 17.5, 13.0, 21.0, 15.6])
growth = 100 * (end - start) / start
average = np.nanmean(growth)
best = np.nanargmax(growth)
doubled = (growth >= 100).sum()
average, best, doubled`
    },
    {
      id: 'whole-array-2',
      title: 'Silent or loud?',
      instructions: `<p>The mean of 1,000 readings comes out as <code>nan</code>. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'First count the gaps and see where they are, then decide whether leaving them out is all right.', why: 'Yes. If the sensor always fails in the heat, the average without gaps is too cold.' },
      { text: 'Replace the gaps by zero.', why: 'Then a missing reading becomes a frosty night.' },
      { text: 'Use np.nanmean and go on.', why: 'It gives a number. But you still don\'t know how many are missing, or why.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is <code>np.array([1, 2, np.nan]).mean()</code>?', options: ['1.5', '1.0', 'nan', 'An error'], answer: 2, explain: 'NumPy says openly that something is missing. <code>np.nanmean</code> gives 1.5.' },
    { q: 'How do you find missing values in an array <code>a</code>?', options: ['<code>a == np.nan</code>', '<code>np.isnan(a)</code>', '<code>a is None</code>', '<code>a &lt; 0</code>'], answer: 1, explain: '<code>nan</code> is not equal to anything, not even to itself.' },
    { q: 'Why not <code>0.1 + 0.2 == 0.3</code>?', options: ['Python can\'t add decimals', 'The result is a text', 'Decimals are stored with tiny errors, so the comparison is false', 'It is too slow'], answer: 2, explain: '<code>np.isclose</code> compares with a little tolerance.' }
  ],
  project:
  {
    id: 'whole-array-p',
    title: 'No loops, please',
    instructions: `<p>A colleague wrote this with loops. Replace each loop by whole-array maths. The results have to stay the same.</p>
<ol><li><code>feels</code>: the felt temperature of each hour.</li><li><code>alarms</code>: how many hours were above 30 degrees felt.</li><li><code>steps</code>: the change from each hour to the next. <code>np.diff</code> helps.</li><li><code>longest_jump</code>: the largest change, up or down, without its sign.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
_r = _n.random.default_rng(8)
temp = (22 + 8*_n.sin((_n.arange(200)-8)*_n.pi/12) + _r.normal(0, 1, 200)).round(1)
hum = (70 - 1.2*(temp-22) + _r.normal(0, 4, 200)).round(0)`,
    cells: [`import numpy as np

feels = []
for i in range(len(temp)):
    feels.append(temp[i] + 0.05 * (hum[i] - 50))

count = 0
for f in feels:
    if f > 30:
        count += 1
count`],
    goals: [
    { t: 'The felt temperature as an array', py: `assert isinstance(feels, np.ndarray) and near(feels, temp + 0.05 * (hum - 50)), "Write the formula once, for the whole of <code>temp</code> and <code>hum</code>."` },
    { t: 'The number of alarms', py: `assert alarms == (temp + 0.05 * (hum - 50) > 30).sum(), "The sum of a mask counts what is true."` },
    { t: 'The steps and the largest one', py: `assert near(steps, np.diff(temp + 0.05 * (hum - 50))), "<code>np.diff(feels)</code>"
assert near(longest_jump, np.abs(np.diff(temp + 0.05 * (hum - 50))).max()), "First take away the sign with <code>np.abs</code>, then the maximum."` },
    { t: 'No loop is left', py: `assert "for " not in src and "for\\t" not in src, "There is still a loop in one of the cells."` }
  ],
    hint: 'Replace the first cell completely. Three lines are enough.',
    solution: `# %%
import numpy as np
feels = temp + 0.05 * (hum - 50)
alarms = (feels > 30).sum()
steps = np.diff(feels)
longest_jump = np.abs(steps).max()
alarms, longest_jump`
  }
});
