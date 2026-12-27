window.LESSONS.push({
  id: 'beta-prior',
  title: 'Shares with a beta prior',
  summary: 'Updating a rate one result at a time.',
  sections: [
    {
      heading: 'A distribution for shares',
      html: `
<p>For an unknown share between 0 and 1 there is a made-to-measure distribution: <b>Beta(a, b)</b>. Read it like this: "I believe as if I had already seen a successes and b failures."</p>
<div class="tbl"><table><tr><th>Beta</th><th>Means</th></tr><tr><td>Beta(1, 1)</td><td>flat: everything between 0 and 1 is equally likely</td></tr><tr><td>Beta(2, 8)</td><td>about 20%, but very unsure</td></tr><tr><td>Beta(20, 80)</td><td>about 20%, fairly sure</td></tr><tr><td>Beta(200, 800)</td><td>about 20%, very sure</td></tr></table></div>
<p>Its mean is a / (a + b).</p>
`
    },
    {
      heading: 'Updating means adding',
      html: `
<p>The wonderful part: with a beta prior you don't need a grid. You <b>add</b>:</p>
<p>Beta(a, b) + k successes and m failures = <b>Beta(a + k, b + m)</b></p>
<div class="ds-slot" data-i="0"></div>
<p>The posterior mean lies between the belief and the data. How much each counts is decided by the numbers: 30 "imagined" visitors against 80 real ones.</p>
`,
      examples: [
        { caption: 'A new button', kind: 'cell', lang: 'python', code: `from scipy import stats
a, b = 3, 27                            # belief before: about 10%, as if from 30 visitors
bought, visitors = 14, 80               # the data
post = stats.beta(a + bought, b + visitors - bought)
print(f"prior mean {a / (a + b):.1%}, data {bought / visitors:.1%}, posterior mean {post.mean():.1%}")
print("95%:", [round(float(v), 3) for v in post.interval(0.95)])`, out: [{"k":"text","v":"prior mean 10.0%, data 17.5%, posterior mean 15.5%\n95%: [0.094, 0.227]\n"}] }
      ]
    },
    {
      heading: 'Day by day',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>You never have to keep the old data. Two numbers are enough. This is exactly how the bandits in Lesson 15.10 learn.</p>
`,
      examples: [
        { caption: 'Every day a little cleverer', kind: 'cell', lang: 'python', code: `days = [(2, 9), (0, 11), (3, 14), (1, 10), (4, 16)]     # bought, visitors
a, b = 3, 27
for k, n in days:
    a, b = a + k, b + n - k
    print(f"after {n:>2} more visitors: mean {a / (a + b):.1%}, sd {stats.beta(a, b).std():.3f}")`, out: [{"k":"text","v":"after  9 more visitors: mean 12.8%, sd 0.053\nafter 11 more visitors: mean 10.0%, sd 0.042\nafter 14 more visitors: mean 12.5%, sd 0.041\nafter 10 more visitors: mean 12.2%, sd 0.038\nafter 16 more visitors: mean 14.4%, sd 0.037\n"}] }
      ],
      tip: 'Such pairs (beta and yes/no counts) are called <b>conjugate</b>. For counts per time there is the gamma distribution with Poisson, for means the normal distribution with itself.'
    }
  ],
  exercises: [
    {
      id: 'beta-prior-1',
      title: 'Reviews with few votes',
      instructions: `<p>In the shop, products are sorted by the share of positive reviews. In first place: a product with 2 of 2 positive reviews.</p>
<p><code>r</code> holds <code>product</code>, <code>good</code> and <code>n</code>.</p>
<ol><li>A column <code>raw</code>: good / n.</li><li>A column <code>bayes</code>: the posterior mean with the prior Beta(8, 2). (On average, 80% of the reviews are positive.)</li><li><code>first_raw</code> and <code>first_bayes</code>: the names in first place by each measure.</li><li>A column <code>low</code>: the 5% quantile of the posterior. <code>first_low</code>: the first place by it.</li><li><code>need</code>: how many positive reviews in a row does a new product need until its <code>bayes</code> value is over 0.95?</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
r = _p.DataFrame({"product": ["Copper can", "Glass bell", "Leaf shears", "Seed tin", "Cork mat", "Rain gauge"], "good": [2, 47, 188, 9, 410, 3], "n": [2, 50, 200, 9, 450, 6]})`,
      cells: [`import pandas as pd
from scipy import stats
r`, ``],
      goals: [
      { t: 'The raw share', py: `assert near(r["raw"], r.good / r.n), "good ÷ n"` },
      { t: 'With a prior', py: `assert near(r["bayes"], (r.good + 8) / (r.n + 10)), "(good + 8) / (n + 10)"` },
      { t: 'Who comes first?', py: `assert first_raw in ("Copper can", "Seed tin") and first_bayes == r.loc[((r.good + 8) / (r.n + 10)).idxmax(), "product"], "<code>r.loc[r[\\"bayes\\"].idxmax(), \\"product\\"]</code>"` },
      { t: 'The careful order', py: `k = stats.beta.ppf(.05, r.good + 8, r.n - r.good + 2); assert near(r["low"], k) and first_low == r.loc[k.argmax(), "product"], "<code>stats.beta.ppf(0.05, 8 + good, 2 + n - good)</code>"` },
      { t: 'How many in a row?', py: `assert need == 31, "(k + 8) / (k + 10) > 0.95"` }
    ],
      hint: 'At exactly 0.95 it isn\'t <b>over</b> 0.95 yet.',
      solution: `# %%
import pandas as pd
from scipy import stats
# %%
r["raw"] = r["good"] / r["n"]
r["bayes"] = (r["good"] + 8) / (r["n"] + 10)
r["low"] = stats.beta.ppf(0.05, r["good"] + 8, r["n"] - r["good"] + 2)
first_raw = r.loc[r["raw"].idxmax(), "product"]
first_bayes = r.loc[r["bayes"].idxmax(), "product"]
first_low = r.loc[r["low"].idxmax(), "product"]
need = next(k for k in range(1, 1000) if (k + 8) > 0.95 * (k + 10) + 1e-9)
print(first_raw, first_bayes, first_low, need)
r.round(3)`
    },
    {
      id: 'beta-prior-2',
      title: 'Which beta fits the belief?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Beta(1, 1)', 'Beta(5, 95)', 'Beta(500, 9500)', 'Beta(5, 5)'],
      items: [
      { text: '"I have no idea at all."', bucket: 'Beta(1, 1)', why: 'Flat.' },
      { text: '"About 5%, but it could also be 2% or 10%."', bucket: 'Beta(5, 95)', why: 'As if from 100 visitors.' },
      { text: '"It has been 5% for years, on 10,000 visitors a day."', bucket: 'Beta(500, 9500)', why: 'Very firm.' },
      { text: '"Probably near one half, more or less."', bucket: 'Beta(5, 5)', why: 'Wide around 0.5.' }
    ]
    }
  ],
  quiz: [
    { q: 'Prior Beta(2, 8), then 5 successes and 5 failures. What is the posterior?', options: ['Beta(5, 5)', 'Beta(7, 13)', 'Beta(10, 40)', 'Beta(2, 8)'], answer: 1, explain: 'Add the successes to a and the failures to b.' },
    { q: 'How firm is Beta(200, 800) compared with Beta(2, 8)?', options: ['Equally firm, both say 20%', 'Much firmer: as if you had already seen 1,000 cases', 'Less firm', 'It can\'t be compared'], answer: 1, explain: 'The mean is the same, the width isn\'t.' },
    { q: 'Why is the prior Beta(1, 1) called "flat"?', options: ['It has a value of 1', 'Every share between 0 and 1 is equally likely', 'It has no mean', 'It doesn\'t change anything'], answer: 1, explain: 'Then the posterior only follows the data.' }
  ],
  project:
  {
    id: 'beta-prior-p',
    title: 'The prior out of the past',
    instructions: `<p>Where does a good prior come from? From earlier cases! <code>past</code> holds the results of 60 earlier newsletters: <code>opened</code> and <code>sent</code>.</p>
<ol><li><code>rates</code>: the share of opened mails for each newsletter.</li><li><code>m</code>, <code>v</code>: the mean and the variance (<code>ddof=1</code>) of <code>rates</code>.</li><li><code>a</code>, <code>b</code>: a beta with this mean and variance: <code>s = m(1−m)/v − 1</code>, <code>a = m·s</code>, <code>b = (1−m)·s</code>.</li><li>A histogram of <code>rates</code> (<code>density=True</code>) with the density of the beta on top.</li><li>The new newsletter: after the first 40 mails, 16 were opened (40%). <code>now</code>: the posterior mean. <code>p30</code>: the probability that the true rate is over 30%.</li><li><code>note</code>: a sentence: is this the best newsletter of all time?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(60); _t = _r.beta(24, 76, 60); past = _p.DataFrame({"sent": _r.integers(1500, 4000, 60)}); past["opened"] = _r.binomial(past.sent, _t)`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
past.head(3)`, ``, `note = ""`],
    goals: [
    { t: 'Mean and variance', py: `q = past.opened / past.sent; assert near(rates, q) and near([m, v], [q.mean(), q.var()], 1e-6), "<code>rates.var()</code> in pandas divides by n − 1."` },
    { t: 'The beta', py: `q = past.opened / past.sent; s_ = q.mean() * (1 - q.mean()) / q.var() - 1; assert near([a, b], [q.mean() * s_, (1 - q.mean()) * s_], .01), "Put the numbers into the formulas."` },
    { t: 'The picture', py: `assert any(len(x.patches) >= 6 and x.lines for x in axes), "<code>ax.hist(rates, density=True)</code> and <code>ax.plot(x, stats.beta.pdf(x, a, b))</code>"` },
    { t: 'The new one', py: `assert near(now, (a + 16) / (a + b + 40)) and near(p30, stats.beta.sf(.3, a + 16, b + 24), .001), "Beta(a + 16, b + 24)"` },
    { t: 'The note', py: `assert len(note) > 40, "How much do 40 mails count against 60 newsletters?"` }
  ],
    hint: '<code>stats.beta(a + 16, b + 24).sf(0.30)</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
# %%
rates = past["opened"] / past["sent"]
m, v = rates.mean(), rates.var()
s = m * (1 - m) / v - 1
a, b = m * s, (1 - m) * s
x = np.linspace(0.05, 0.5, 300)
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(rates, bins=12, density=True, alpha=0.5)
ax.plot(x, stats.beta.pdf(x, a, b))
post = stats.beta(a + 16, b + 24)
now, p30 = post.mean(), post.sf(0.30)
a, b, now, p30
# %%
note = f"Not yet: 40% of the first 40 mails is promising, but after 60 earlier newsletters I expect about {now:.0%}, and there is only a {p30:.0%} chance that it is really over 30%."
note`
  }
});
