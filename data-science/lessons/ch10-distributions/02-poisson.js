window.LESSONS.push({
  id: 'poisson',
  title: 'Counts in time',
  summary: 'Poisson, and counts that vary too much for it.',
  sections: [
    {
      heading: 'How many come in an hour?',
      html: `
<p>On average, 6 orders come in each hour. Sometimes 3, sometimes 10. There is no "number of tries" here, only a <b>rate</b>. If the orders arrive independently of each other at a steady rate, the counts follow the <b>Poisson distribution</b>. It has a single number, λ (lambda), the mean.</p>
<div class="ds-slot" data-i="0"></div>
<p>Its special mark: <b>the variance is as large as the mean</b>. With 100 per day, the counts therefore scatter by about ±10 (the root), without anything special having happened.</p>
`,
      examples: [
        { caption: 'Poisson in SciPy', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
six = stats.poisson(6)
print("exactly 6:   ", six.pmf(6).round(3))
print("10 or more:  ", six.sf(9).round(3))
print("none at all: ", six.pmf(0).round(4))
print("mean, var:   ", six.mean(), six.var())`, out: [{"k":"text","v":"exactly 6:    0.161\n10 or more:   0.084\nnone at all:  0.0025\nmean, var:    6.0 6.0\n"}] }
      ]
    },
    {
      heading: 'This saves you many meetings',
      html: `
<p>"Last week 16 complaints, this week 24! What happened?" Perhaps nothing. If both weeks had the same rate of 20, differences of this size are common.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'How often by chance alone?', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(2)
a, b = rng.poisson(20, (2, 100_000))
print("difference of 8 or more:", (abs(a - b) >= 8).mean().round(2))`, out: [{"k":"text","v":"difference of 8 or more: 0.24\n"}] }
      ]
    },
    {
      heading: 'More scatter than Poisson allows',
      html: `
<p>Real counts often scatter more. Look at the mean and the variance:</p>
<div class="ds-slot" data-i="0"></div>
<p>This is called <b>overdispersion</b>. It has two frequent causes: the rate isn't the same everywhere (beds of different sizes, Mondays and Saturdays), or the events pull others along (snails, orders after a newsletter). The <b>negative binomial</b> distribution has a second number for this extra scatter.</p>
`,
      examples: [
        { caption: 'Snails per bed, and orders per day', kind: 'cell', lang: 'python', code: `import pandas as pd
p = pd.read_csv("data/pests.csv")
d = pd.read_csv("data/daily_orders.csv")
for name, x in [("snails per bed", p["snails"]), ("orders per day", d["orders"])]:
    print(f"{name}: mean {x.mean():.1f}, variance {x.var():.1f}")`, out: [{"k":"text","v":"snails per bed: mean 5.0, variance 35.8\norders per day: mean 160.0, variance 2339.4\n"}] }
      ],
      tip: 'Check mean against variance before you use a Poisson model or read a p-value from one. If the variance is several times the mean, all intervals would be far too narrow.'
    }
  ],
  exercises: [
    {
      id: 'poisson-1',
      title: 'Rare events',
      instructions: `<p>On average, 1.8 deliveries a week arrive broken.</p>
<ol><li><code>p_none</code>: the probability of a week without a broken delivery.</li><li><code>p_five</code>: the probability of five or more in a week.</li><li><code>p_year</code>: the probability that in 52 weeks there is <b>at least one</b> week with five or more.</li><li><code>month</code>: the probability of at most 4 in <b>four</b> weeks. (The rates add up.)</li><li><code>ratio</code>: the variance divided by the mean for the counts in <code>weeks</code>. And <code>poisson_ok</code>: <code>True</code> or <code>False</code>?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(18); weeks = _r.poisson(_n.where(_r.random(120) < .15, 8.0, .75))`,
      cells: [`from scipy import stats
weeks[:20]`, ``],
      goals: [
      { t: 'No broken delivery', py: `assert near(p_none, stats.poisson.pmf(0, 1.8), 1e-6), "<code>stats.poisson(1.8).pmf(0)</code>"` },
      { t: 'Five or more', py: `assert near(p_five, stats.poisson.sf(4, 1.8), 1e-6), "<code>.sf(4)</code>"` },
      { t: 'At least once a year', py: `assert near(p_year, 1 - (1 - stats.poisson.sf(4, 1.8)) ** 52, 1e-4), "One minus the probability that all 52 weeks stay under five."` },
      { t: 'Four weeks', py: `assert near(month, stats.poisson.cdf(4, 7.2), 1e-6), "Four weeks have the rate 4 × 1.8 = 7.2."` },
      { t: 'Do the real weeks fit?', py: `assert near(ratio, weeks.var(ddof=1) / weeks.mean(), .05) and poisson_ok == False, "With Poisson, the ratio lies near 1."` }
    ],
      done: 'In the real weeks the scatter is several times the mean. Most weeks are calm, a few are awful. It is worth looking at what those weeks had in common.',
      hint: '<code>weeks.var(ddof=1) / weeks.mean()</code>',
      solution: `# %%
from scipy import stats
week = stats.poisson(1.8)
p_none = week.pmf(0)
p_five = week.sf(4)
p_year = 1 - (1 - p_five) ** 52
month = stats.poisson(7.2).cdf(4)
ratio = weeks.var(ddof=1) / weeks.mean()
poisson_ok = False
p_none, p_five, p_year, month, ratio`
    },
    {
      id: 'poisson-2',
      title: 'Two accidents',
      instructions: `<p>At the nursery there is an accident on average once a year. In March there were two within one week. The newspaper writes of "a black series". What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It can be chance, but we should look for a shared cause.', why: 'Yes. Chance alone does produce such lumps. But accidents that share a cause do too, and that would be worth finding.' },
      { text: 'It was to be expected in March.', why: 'Nothing says so.' },
      { text: 'Two in one week can\'t be chance.', why: 'Rare things do come in lumps, even when they are independent.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is special about the Poisson distribution?', options: ['It is always symmetrical', 'Its variance equals its mean', 'It needs a fixed number of tries', 'It has negative values'], answer: 1, explain: 'This is also the quickest test of whether it fits.' },
    { q: 'You usually have 100 orders a day. Today 108. What do you conclude?', options: ['The campaign works', 'Nothing yet. ±10 is ordinary scatter, even in the best case', '8% growth', 'A mistake in the system'], answer: 1, explain: '√100 = 10, and real counts tend to scatter even more.' },
    { q: 'The mean is 1.2 and the variance 9. What does this point to?', options: ['A mistake in the calculation', 'Counts that come in lumps, or groups with different rates', 'A Poisson distribution', 'Too little data'], answer: 1, explain: 'This is overdispersion.' }
  ],
  project:
  {
    id: 'poisson-p',
    title: 'How many people at the till?',
    instructions: `<p><code>h</code> holds the customers per opening hour (<code>day</code>, <code>hour</code>, <code>customers</code>) for 60 days.</p>
<ol><li><code>overall</code>: variance divided by mean for all the counts. Is it a single Poisson distribution?</li><li><code>by_hour</code>: a table with the mean, the variance and their ratio for each hour.</li><li>A chart with the mean per hour as bars, with <code>±2·√mean</code> as error bars.</li><li><code>staff</code>: a Series per hour with the 95% quantile of a Poisson distribution with that hour's mean: so many customers must be managed.</li><li><code>finding</code>: a sentence about where the scatter came from.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(610); _m = {9: 6, 10: 11, 11: 17, 12: 21, 13: 16, 14: 13, 15: 15, 16: 19, 17: 12}; h = _p.DataFrame([(d, k, int(_r.poisson(m))) for d in range(60) for k, m in _m.items()], columns=["day", "hour", "customers"])`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
h.head(3)`, ``, `finding = ""`],
    goals: [
    { t: 'All together', py: `assert near(overall, h.customers.var() / h.customers.mean(), .01), "<code>h[\\"customers\\"].var() / h[\\"customers\\"].mean()</code>"` },
    { t: 'For each hour', py: `g = h.groupby("hour").customers.agg(["mean", "var"]); v = np.asarray(by_hour, float); assert v.shape == (9, 3) and near(v[:, 0], g["mean"]) and near(v[:, 2], g["var"] / g["mean"]), "The columns mean, variance, ratio, in this order."` },
    { t: 'Bars with error bars', py: `assert any(len(a.patches) == 9 and a.containers for a in axes), "<code>ax.bar(hours, mean, yerr=2 * np.sqrt(mean))</code>"` },
    { t: 'How many must be managed?', py: `assert near(np.asarray(staff, float), stats.poisson.ppf(.95, h.groupby("hour").customers.mean())), "<code>stats.poisson.ppf(0.95, mean)</code> takes a whole Series."` },
    { t: 'The finding', py: `assert len(finding) > 40, "Compare the overall ratio with those of the hours."` }
  ],
    hint: 'Within an hour, the ratio lies near 1.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
c = h["customers"]
overall = c.var() / c.mean()
by_hour = h.groupby("hour")["customers"].agg(["mean", "var"])
by_hour["ratio"] = by_hour["var"] / by_hour["mean"]
fig, ax = plt.subplots(figsize=(6, 3))
ax.bar(by_hour.index, by_hour["mean"], yerr=2 * np.sqrt(by_hour["mean"]), capsize=3)
ax.set_xlabel("hour"); ax.set_ylabel("customers")
staff = pd.Series(stats.poisson.ppf(0.95, by_hour["mean"]), index=by_hour.index)
by_hour.round(2)
# %%
finding = f"All together scatter {overall:.1f} times as much as Poisson allows, but within each hour it fits well. So the extra scatter comes from the time of day."
finding`
  }
});
