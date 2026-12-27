window.LESSONS.push({
  id: 'bootstrap',
  title: 'The bootstrap',
  summary: 'Resampling your own data to see its uncertainty.',
  sections: [
    {
      heading: 'What if there is no formula?',
      html: `
<p>There is a simple formula for the SE of the mean. But for the median? For the ratio of two sums? For the value of the best 10%? The <b>bootstrap</b> answers all of these with the same trick:</p>
<ol><li>Your sample is the best picture you have of the whole. Treat it as if it <b>were</b> the whole.</li><li>Draw a new sample from it, just as large, <b>with replacement</b>. Some values come up twice, others not at all.</li><li>Calculate the number you want.</li><li>Repeat 5,000 times. The scatter of the results is your uncertainty.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>The last line is the <b>percentile interval</b>: the middle 95% of the results.</p>
`,
      examples: [
        { caption: 'The median, with uncertainty', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(12)
x = np.array([3.2, 4.1, 4.4, 4.9, 5.0, 5.3, 5.9, 6.2, 6.8, 7.7, 9.4, 14.0])

boot = np.array([np.median(rng.choice(x, len(x))) for _ in range(5000)])
print("median:       ", np.median(x))
print("bootstrap SE: ", boot.std().round(2))
print("95% interval: ", np.quantile(boot, [0.025, 0.975]).round(2))`, out: [{"k":"text","v":"median:        5.6\nbootstrap SE:  0.7\n95% interval:  [4.65 7.25]\n"}] }
      ]
    },
    {
      heading: 'Why with replacement?',
      html: `
<p>Without replacement you would draw the same 12 values each time, only in another order. There would be no scatter. With replacement, about 63% of the original values appear in each new sample.</p>
`
    },
    {
      heading: 'Two groups, whole rows',
      html: `
<p>Draw the way your data came about. Two groups: from each group separately. Columns that belong together: draw <b>whole rows</b>. Several measurements per plant: draw whole <b>plants</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>SciPy uses a corrected version (<b>BCa</b>) which works better for crooked distributions.</p>
`,
      examples: [
        { caption: 'The difference of two medians, and SciPy does it as well', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
d = pd.read_csv("data/deliveries.csv")
rain, dry = d.loc[d["rain"] == 1, "hours"].values, d.loc[d["rain"] == 0, "hours"].values
r = stats.bootstrap((rain, dry), lambda a, b, axis: np.median(a, axis=axis) - np.median(b, axis=axis), n_resamples=3000, random_state=1, vectorized=True)
print("difference:", (np.median(rain) - np.median(dry)).round(2))
print("95% interval:", r.confidence_interval.low.round(2), "to", r.confidence_interval.high.round(2))`, out: [{"k":"text","v":"difference: 1.68\n95% interval: 1.44 to 1.9\n"}] }
      ]
    },
    {
      heading: 'Where the bootstrap fails',
      html: `
<ul><li><b>Tiny samples</b>: with 8 values, it only knows these 8.</li><li><b>Extremes</b>: the maximum of the bootstrap can never be larger than your maximum.</li><li><b>Dependent data</b>: for time series, draw whole blocks of days.</li><li><b>A bad sample</b>: the bootstrap copies its mistakes faithfully.</li></ul>
`,
      tip: 'Bootstrapping doesn\'t make your data more. It doesn\'t create any knowledge, it only shows how shaky the knowledge you have is.'
    }
  ],
  exercises: [
    {
      id: 'bootstrap-1',
      title: 'An interval for anything',
      instructions: `<p><code>d</code> holds the deliveries.</p>
<ol><li><code>q90</code>: the time within which 90% of the deliveries arrive.</li><li><code>boot</code>: 2,000 bootstrap values of it. Draw as many deliveries as there are, with replacement.</li><li><code>low</code>, <code>high</code>: the 95% percentile interval.</li><li><code>corr_ci</code>: a pair with the 95% interval for the <b>correlation</b> between <code>distance_km</code> and <code>hours</code>. Draw whole rows for it!</li></ol>`,
      kind: 'nb',
      data: ['deliveries'],
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(90)
d = pd.read_csv("data/deliveries.csv")`, ``],
      goals: [
      { t: 'The estimate', py: `assert near(q90, d.hours.quantile(.9)), "<code>d[\\"hours\\"].quantile(0.9)</code>"` },
      { t: '2,000 bootstrap values', py: `assert len(boot) == 2000 and abs(np.mean(boot) - q90) < .3 and .05 < np.std(boot) < .6, "<code>np.quantile(rng.choice(hours, len(hours)), 0.9)</code>, 2,000 times."` },
      { t: 'The interval', py: `assert near([low, high], np.quantile(boot, [.025, .975])) and low < q90 < high, "<code>np.quantile(boot, [0.025, 0.975])</code>"` },
      { t: 'The correlation', py: `c = d.distance_km.corr(d.hours); assert corr_ci[0] < c < corr_ci[1] and .01 < corr_ci[1] - corr_ci[0] < .12, "Draw row numbers: <code>i = rng.integers(0, len(d), len(d))</code>, then use <code>x[i]</code> and <code>y[i]</code>."` }
    ],
      hint: 'If you draw x and y separately, their relation is lost and the correlation is about 0.',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(90)
d = pd.read_csv("data/deliveries.csv")
# %%
hours, km = d["hours"].values, d["distance_km"].values
q90 = np.quantile(hours, 0.9)
boot = np.array([np.quantile(rng.choice(hours, len(hours)), 0.9) for _ in range(2000)])
low, high = np.quantile(boot, [0.025, 0.975])
corr = []
for _ in range(2000):
    i = rng.integers(0, len(d), len(d))
    corr.append(np.corrcoef(km[i], hours[i])[0, 1])
corr_ci = np.quantile(corr, [0.025, 0.975])
q90, low, high, corr_ci`
    },
    {
      id: 'bootstrap-2',
      title: 'What do you have to draw?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Single rows', 'Whole groups', 'Blocks of time'],
      items: [
      { text: 'One order each from 3,000 different customers', bucket: 'Single rows', why: 'Each row stands on its own.' },
      { text: 'One height each from 80 plants', bucket: 'Single rows', why: 'Independent.' },
      { text: '6 measurements each from 20 plants', bucket: 'Whole groups', why: 'Draw plants, with all their measurements.' },
      { text: 'All visits of 500 customers', bucket: 'Whole groups', why: 'Draw customers, not visits.' },
      { text: 'Sales on 700 days in a row', bucket: 'Blocks of time', why: 'Neighbouring days are alike. Draw whole weeks, for example.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do you draw <b>with</b> replacement in the bootstrap?', options: ['It is faster', 'Otherwise you get the same values each time, and there is no scatter', 'So that the sample gets larger', 'Because values are missing'], answer: 1, explain: 'Same size, but some values twice and others not at all.' },
    { q: 'Each of 20 plants was measured 10 times. What do you draw?', options: ['200 single measurements', '20 plants, each with all its measurements', '10 measurements', 'One plant'], answer: 1, explain: 'The plants are the independent units.' },
    { q: 'What can\'t the bootstrap do?', options: ['Give an interval for the median', 'Give an interval for a ratio', 'Repair a badly chosen sample', 'Work without a formula'], answer: 2, explain: 'It takes the sample for the truth, with all its faults.' }
  ],
  project:
  {
    id: 'bootstrap-p',
    title: 'The ratio nobody has a formula for',
    instructions: `<p>Tess wants to know the average <b>price per item</b>: total revenue divided by total items, for complete orders of one shop. And how exact it is.</p>
<p><code>o</code> has one row per order with <code>money</code> and <code>items</code>.</p>
<ol><li><code>ratio</code>: the sum of <code>money</code> divided by the sum of <code>items</code>.</li><li><code>wrong</code>: the mean of <code>money / items</code> over the orders. Why is it something else?</li><li><code>boot</code>: 3,000 bootstrap values of <code>ratio</code> (whole orders).</li><li><code>low</code>, <code>high</code>: 95% interval.</li><li>A histogram of <code>boot</code> with vertical lines at <code>ratio</code>, <code>low</code> and <code>high</code>.</li><li><code>report</code>: a sentence with the number and the interval.</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
_l = _p.read_csv("data/order_lines.csv"); _o = _p.read_csv("data/orders.csv"); _m = _l.merge(_o[(_o.status == "complete") & (_o.shop_id == 2)], on="order_id"); _m["money"] = _m.quantity * _m.unit_price * (1 - _m.discount); o = _m.groupby("order_id").agg(money=("money", "sum"), items=("quantity", "sum")).reset_index(drop=True).head(600)`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
rng = np.random.default_rng(77)
o.head(3)`, ``, `report = ""`],
    goals: [
    { t: 'Both ways of dividing', py: `assert near(ratio, o.money.sum() / o["items"].sum()) and near(wrong, (o.money / o["items"]).mean()), "First add up, then divide. And the other way round for <code>wrong</code>."` },
    { t: 'The bootstrap', py: `assert len(boot) == 3000 and abs(np.mean(boot) - ratio) < .05 and .05 < np.std(boot) < .5, "Draw row numbers, then divide the two sums."` },
    { t: 'The interval', py: `assert near([low, high], np.quantile(boot, [.025, .975])), "<code>np.quantile</code>"` },
    { t: 'The histogram', py: `assert any(len(a.patches) >= 15 and len(a.lines) >= 3 for a in axes), "Three times <code>ax.axvline</code>"` },
    { t: 'The report', py: `assert len(report) > 40 and any(c.isdigit() for c in report), "For example: \\"An item costs … on average (95% interval … to …).\\""` }
  ],
    hint: '<code>i = rng.integers(0, len(o), len(o))</code> and then <code>money[i].sum() / items[i].sum()</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
rng = np.random.default_rng(77)
# %%
money, items = o["money"].values, o["items"].values
ratio = money.sum() / items.sum()
wrong = (money / items).mean()
boot = []
for _ in range(3000):
    i = rng.integers(0, len(o), len(o))
    boot.append(money[i].sum() / items[i].sum())
low, high = np.quantile(boot, [0.025, 0.975])
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(boot, bins=40)
for v in [low, ratio, high]:
    ax.axvline(v, color="C1")
ax.set_xlabel("$ per item")
ratio, wrong, low, high
# %%
report = f"An item brings {ratio:.2f} dollars on average (95% interval {low:.2f} to {high:.2f}, 600 orders)."
report`
  }
});
