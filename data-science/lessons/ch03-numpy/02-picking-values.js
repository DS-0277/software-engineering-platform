window.LESSONS.push({
  id: 'picking-values',
  title: 'Picking values',
  summary: 'Slices, masks, index arrays, views and copies.',
  sections: [
    {
      heading: 'Three ways to pick',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Row first, then column. A colon alone means "all of them".</p>
<div class="ds-slot" data-i="1"></div>
<p>The condition makes an array of the same shape, filled with true and false. Put into the brackets, it lets through the places that are true. This is the most useful trick of all, and pandas works the same way.</p>
`,
      examples: [
        { caption: 'Places, ranges, conditions', kind: 'cell', lang: 'python', code: `import numpy as np
h = np.array([[21, 23, 19, 22],
              [24, 22, 25, 23],
              [20, 21, 18, 26]])
print(h[1, 2])          # row 1, column 2
print(h[0])             # the whole first row
print(h[:, 1])          # the second column of all rows
print(h[1:, :2])        # rows from 1 on, the first two columns`, out: [{"k":"text","v":"25\n[21 23 19 22]\n[23 22 21]\n[[24 22]\n [20 21]]\n"}] },
        { caption: 'A mask: one true or false for every place', kind: 'cell', lang: 'python', code: `tall = h > 22
print(tall)
print(h[tall])`, out: [{"k":"text","v":"[[False  True False False]\n [ True False  True  True]\n [False False False  True]]\n[23 24 25 23 26]\n"}] }
      ]
    },
    {
      heading: 'Combining conditions',
      html: `
<p><code>and</code> and <code>or</code> don't work for whole arrays. Use <code>&amp;</code>, <code>|</code> and <code>~</code>, with <b>brackets around every condition</b>:</p>
<div class="ds-slot" data-i="0"></div>
<p><code>np.where(condition, a, b)</code> chooses for every place: <code>a</code> if true, otherwise <code>b</code>.</p>
`,
      examples: [
        { caption: 'Two conditions at once', kind: 'cell', lang: 'python', code: `print(h[(h > 20) & (h < 24)])
print(h[~tall].size, "of", h.size, "are not tall")
print(np.where(h > 22, "tall", "short")[0])`, out: [{"k":"text","v":"[21 23 22 22 23 21]\n7 of 12 are not tall\n['short' 'tall' 'short' 'short']\n"}] }
      ]
    },
    {
      heading: 'A window is not a copy',
      html: `
<p>A slice is <b>a window into the same array</b>. Whoever writes through the window changes the original:</p>
<div class="ds-slot" data-i="0"></div>
<p>NumPy does this to save time and memory. Picking by a mask or by a list of places always makes a copy. If you want to change a slice and keep the original, write <code>.copy()</code>.</p>
`,
      examples: [
        { caption: 'A nasty surprise', kind: 'cell', lang: 'python', code: `row = h[0]
row[0] = 99
print(h[0], "the original has changed")

safe = h[1].copy()
safe[0] = 99
print(h[1], "this one hasn't")`, out: [{"k":"text","v":"[99 23 19 22] the original has changed\n[24 22 25 23] this one hasn't\n"}] }
      ],
      tip: 'The mean of a mask is a share: <code>(h &gt; 22).mean()</code> says which part of all plants is taller than 22 cm.'
    }
  ],
  exercises: [
    {
      id: 'picking-values-1',
      title: 'Pick the right plants',
      instructions: `<p><code>h</code> holds the height of 6 beds (rows) with 10 plants each (columns).</p>
<ol><li><code>bed3</code>: all plants of the third bed.</li><li><code>first_plants</code>: the first plant of every bed.</li><li><code>middle</code>: all plants between 20 and 24 cm, both borders included.</li><li><code>share_tall</code>: which share of all plants is above 25 cm?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
h = _n.random.default_rng(12).normal(22, 3, (6, 10)).round(1)`,
      cells: [`import numpy as np
h`, ``],
      goals: [
      { t: 'The third bed', py: `assert near(bed3, h[2]), "Counting starts at 0."` },
      { t: 'The first plant of every bed', py: `assert near(first_plants, h[:, 0]), "All rows, column 0."` },
      { t: 'The plants from 20 to 24 cm', py: `assert near(np.sort(middle), np.sort(h[(h >= 20) & (h <= 24)])), "Two conditions with <code>&amp;</code>, both in brackets."` },
      { t: 'The share of tall plants', py: `assert near(share_tall, (h > 25).mean()), "The mean of a mask is a share."` }
    ],
      hint: '<code>h[(h &gt;= 20) &amp; (h &lt;= 24)]</code>',
      solution: `# %%
import numpy as np
bed3 = h[2]
first_plants = h[:, 0]
middle = h[(h >= 20) & (h <= 24)]
share_tall = (h > 25).mean()
share_tall`
    },
    {
      id: 'picking-values-2',
      title: 'The correction',
      instructions: `<p><code>week1 = temps[:7]</code>, then <code>week1 += 1</code> to correct the thermometer of the first week. Later somebody uses <code>temps</code>. What do they see?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The old values. week1 is something of its own.', why: 'It would be for a list. A slice of an array is a window.' },
      { text: 'The corrected values, because week1 is only a window into temps.', why: 'Right. Perhaps you wanted this, perhaps not. Write it so that everybody can see.' },
      { text: 'An error.', why: 'No message at all. That\'s the trouble.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '<code>h</code> has the shape (3, 4). What is <code>h[:, 0]</code>?', options: ['The first row', 'The first column', 'The first value', 'An error'], answer: 1, explain: 'All rows, column 0.' },
    { q: 'Which expression picks values between 20 and 24?', options: ['<code>h[20 &lt; h &lt; 24]</code>', '<code>h[h &gt; 20 and h &lt; 24]</code>', '<code>h[(h &gt; 20) &amp; (h &lt; 24)]</code>', '<code>h[h &gt; 20 &amp; h &lt; 24]</code>'], answer: 2, explain: '<code>&amp;</code> binds more strongly than <code>&gt;</code>, so the brackets are needed.' },
    { q: 'What does a slice such as <code>h[0:2]</code> give you?', options: ['A window into the same array', 'A copy', 'A list', 'A mask'], answer: 0, explain: 'Changes go through to the original. <code>.copy()</code> makes it independent.' }
  ],
  project:
  {
    id: 'picking-values-p',
    title: 'Rescue the broken thermometer',
    instructions: `<p><code>temps</code> holds 24 hourly temperatures for 5 days, with the shape (5, 24). The thermometer writes −999 when it fails.</p>
<ol><li><code>bad</code>: how many readings failed?</li><li><code>clean</code>: a <b>copy</b> of <code>temps</code> in which each −999 is replaced by <code>np.nan</code>. The original must stay as it is.</li><li><code>noon</code>: the temperature at 12 o'clock on each day, from <code>clean</code>.</li><li><code>warm_days</code>: the numbers of the days (starting at 0) on which <code>noon</code> was above 20. Use <code>np.where</code>.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
_r = _n.random.default_rng(5)
temps = (16 + 6*_n.sin((_n.arange(24)-8)*_n.pi/12) + _n.array([0, 2.5, -4, 1, 3])[:, None] + _r.normal(0, .5, (5, 24))).round(1)
temps[1, 3] = temps[2, 17] = temps[4, 21] = temps[0, 0] = -999`,
    cells: [`import numpy as np
temps.shape`, ``],
    goals: [
    { t: 'The number of failed readings', py: `assert bad == 4, "Count the places that are equal to −999."` },
    { t: 'A clean copy, and an untouched original', py: `assert (temps == -999).sum() == 4, "The original has changed. Write <code>temps.copy()</code>, or use <code>np.where</code>."
assert np.isnan(clean).sum() == 4 and clean.shape == (5, 24), "<code>np.where(temps == -999, np.nan, temps)</code>"` },
    { t: 'Noon on each day', py: `assert near(noon, clean[:, 12]), "All days, hour 12."` },
    { t: 'The warm days', py: `assert list(np.ravel(warm_days)) == list(np.where(clean[:, 12] > 20)[0]), "<code>np.where(noon > 20)[0]</code> gives the places."` }
  ],
    hint: '<code>np.where</code> with one condition gives the places where it is true. With three parts it chooses between two values.',
    solution: `# %%
import numpy as np
bad = (temps == -999).sum()
clean = np.where(temps == -999, np.nan, temps)
noon = clean[:, 12]
warm_days = np.where(noon > 20)[0]
bad, noon, warm_days`
  }
});
