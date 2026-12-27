window.LESSONS.push({
  id: 'waiting',
  title: 'Waiting and lasting',
  summary: 'Exponential, log-normal and long tails.',
  sections: [
    {
      heading: 'How long until the next one?',
      html: `
<p>If events follow a Poisson process, the <b>time between them</b> follows the <b>exponential distribution</b>. Short gaps are common, long ones rare. It has a strange property: <b>no memory</b>. If you have already waited ten minutes for the next customer, the remaining time is on average as long as at the start.</p>
<div class="ds-slot" data-i="0"></div>
<p>For people and machines, that is usually wrong. The older, the more likely it breaks. Then the <b>Weibull</b> distribution fits better. Chapter 18 deals with it.</p>
`,
      examples: [
        { caption: 'The next customer', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(9)
gap = stats.expon(scale=4)                    # on average 4 minutes
print("more than 10 minutes:", gap.sf(10).round(3))
x = gap.rvs(200_000, random_state=rng)
print("mean rest after 10 minutes of waiting:", (x[x > 10] - 10).mean().round(2))`, out: [{"k":"text","v":"more than 10 minutes: 0.082\nmean rest after 10 minutes of waiting: 3.94\n"}] }
      ]
    },
    {
      heading: 'Multiplied influences',
      html: `
<p>If many influences are <b>multiplied</b>, you get the <b>log-normal distribution</b>: its logarithm is a bell. Prices, incomes, file sizes, time spent on a page, order values: all of them have a hump near the left and a tail to the right.</p>
`
    },
    {
      heading: 'Long tails, and what they do to you',
      html: `
<p>Some tails are so long that single values decide the total. In wealth, city sizes, video views and damage by storms, a handful make up half. For these <b>heavy tails</b> the mean settles down very slowly, or never.</p>
<div class="ds-slot" data-i="0"></div>
<div class="ds-slot" data-i="1"></div>
<p>Eight samples with 5,000 customers each. In the wild case the mean jumps about, although 5,000 sounds like a lot.</p>
`,
      examples: [
        { caption: 'Two shops with the same true mean (28)', kind: 'cell', lang: 'python', code: `a = stats.lognorm(s=0.5, scale=np.exp(3.2)).rvs(5000, random_state=1)     # tame
b = stats.pareto(1.3, scale=6.4).rvs(5000, random_state=1)                # wild
for name, x in [("tame", a), ("wild", b)]:
    top = np.sort(x)[-50:].sum() / x.sum()
    print(f"{name}: mean {x.mean():5.1f}  median {np.median(x):5.1f}  the largest 1% hold {top:.0%} of the total")`, out: [{"k":"text","v":"tame: mean  28.2  median  24.9  the largest 1% hold 3% of the total\nwild: mean  23.2  median  11.0  the largest 1% hold 23% of the total\n"}] },
        { caption: 'How calm does the mean get?', kind: 'cell', lang: 'python', code: `for name, dist in [("tame", stats.lognorm(s=0.5, scale=np.exp(3.2))), ("wild", stats.pareto(1.3, scale=6.4))]:
    means = dist.rvs((8, 5000), random_state=3).mean(axis=1)
    print(name, means.round(1))`, out: [{"k":"text","v":"tame [27.3 27.5 28.  27.5 27.8 27.6 28.  28. ]\nwild [24.2 23.2 24.9 29.1 31.2 88.7 25.1 29.2]\n"}] }
      ],
      tip: 'First question for any amount of money: how much of the total comes from the largest 1%? If it is a lot, work with the median, the logarithm, or limit the largest values (Lesson 15.5).'
    }
  ],
  exercises: [
    {
      id: 'waiting-1',
      title: 'Take the logarithm',
      instructions: `<p><code>v</code> contains the time in seconds that 3,000 visitors spent on a page.</p>
<ol><li><code>mean</code> and <code>median</code> of <code>v</code>.</li><li><code>logs</code>: the natural logarithm of <code>v</code>.</li><li>A figure with two histograms: <code>v</code> on the left, <code>logs</code> on the right.</li><li><code>typical</code>: the exponential of the mean of <code>logs</code>. (The <b>geometric mean</b>.) Which of the two values from 1 does it resemble?</li><li><code>top1</code>: the share of the total time that comes from the longest 1% (30 visitors).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
v = _n.round(_n.exp(_n.random.default_rng(300).normal(3.6, 1.0, 3000)), 1)`,
      cells: [`import numpy as np
import matplotlib.pyplot as plt
v[:8]`, ``],
      goals: [
      { t: 'Mean and median', py: `assert near(mean, v.mean()) and near(median, np.median(v)), "<code>v.mean()</code>, <code>np.median(v)</code>"` },
      { t: 'The logarithm', py: `assert near(logs, np.log(v)), "<code>np.log(v)</code>"` },
      { t: 'Two histograms', py: `assert len([a for a in axes if len(a.patches) >= 10]) >= 2, "<code>plt.subplots(1, 2)</code>"` },
      { t: 'The typical value', py: `assert near(typical, np.exp(np.log(v).mean())), "<code>np.exp(logs.mean())</code>"` },
      { t: 'The longest 1%', py: `assert near(top1, np.sort(v)[-30:].sum() / v.sum()), "<code>np.sort(v)[-30:].sum() / v.sum()</code>"` }
    ],
      done: 'After taking the logarithm, there is a clean bell. Many methods that need a bell can be saved by this one step. But the results then speak of <b>factors</b>, not of differences.',
      hint: 'Between the mean and the median lies a factor of about 1.6.',
      solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
mean, median = v.mean(), np.median(v)
logs = np.log(v)
fig, ax = plt.subplots(1, 2, figsize=(7, 2.8))
ax[0].hist(v, bins=50); ax[0].set_title("seconds")
ax[1].hist(logs, bins=40); ax[1].set_title("logarithm")
typical = np.exp(logs.mean())
top1 = np.sort(v)[-30:].sum() / v.sum()
mean, median, typical, top1`
    },
    {
      id: 'waiting-2',
      title: 'Which shape would you expect?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bell', 'Exponential', 'Log-normal', 'Heavy tail'],
      items: [
      { text: 'Weight of eggs of one kind of hen', bucket: 'Bell', why: 'Many small influences, added up.' },
      { text: 'Measuring error of a good thermometer', bucket: 'Bell', why: 'The classic case.' },
      { text: 'Minutes until the next phone call', bucket: 'Exponential', why: 'Independent events at a steady rate.' },
      { text: 'Time that visitors stay on a page', bucket: 'Log-normal', why: 'Many factors multiply.' },
      { text: 'Order values in a shop', bucket: 'Log-normal', why: 'A hump on the left, a tail on the right.' },
      { text: 'Views per video', bucket: 'Heavy tail', why: 'A few have millions, most have hardly any.' },
      { text: 'Damage per storm', bucket: 'Heavy tail', why: 'One storm can cost more than a hundred others.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "no memory" mean for waiting times?', options: ['They are all equally long', 'Having waited already changes nothing about the rest', 'They are forgotten', 'They get shorter and shorter'], answer: 1, explain: 'That fits customers who arrive independently, but not things that wear out.' },
    { q: 'The logarithm of a quantity is normal. What is its shape?', options: ['Also a bell', 'A hump on the left and a long tail on the right', 'Flat', 'Two humps'], answer: 1, explain: 'It is called log-normal, and it comes from multiplied influences.' },
    { q: 'The largest 1% make up 40% of the total. What is dangerous?', options: ['The median', 'Planning with the mean of a sample', 'Sorting', 'A histogram'], answer: 1, explain: 'Whether a giant is in the sample or not decides everything.' }
  ],
  project:
  {
    id: 'waiting-p',
    title: 'What is an average customer worth?',
    instructions: `<p><code>w</code> holds what 2,000 customers of a business partner spent in one year. Tess wants to plan with "average × number of customers".</p>
<ol><li><code>total</code>, <code>mean</code>, <code>median</code>.</li><li><code>share_top</code>: how much of the total comes from the 20 largest customers?</li><li><code>lose3</code>: by how many percent does the total fall if the three largest leave?</li><li>A chart: customers sorted by size on the x axis (share of customers), the cumulated share of the total on the y axis (<b>Lorenz curve</b>), plus the diagonal as a comparison.</li><li><code>plan</code>: two sentences for Tess: what is dangerous about the average here?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
w = _n.round(60 * (1 - _n.random.default_rng(77).random(2000)) ** (-1 / 1.25), 2)`,
    cells: [`import numpy as np
import matplotlib.pyplot as plt
w[:6]`, ``, `plan = ""`],
    goals: [
    { t: 'Total, mean, median', py: `assert near([total, mean, median], [w.sum(), w.mean(), np.median(w)]), "Three calls."` },
    { t: 'The 20 largest', py: `assert near(share_top, np.sort(w)[-20:].sum() / w.sum()), "Sort, take the last 20, divide by the total."` },
    { t: 'Three leave', py: `assert near(lose3, 100 * np.sort(w)[-3:].sum() / w.sum(), .01), "In percent of the total."` },
    { t: 'The Lorenz curve', py: `k = np.cumsum(np.sort(w)) / w.sum(); assert any(any(len(l.get_ydata()) >= 2000 and near(np.asarray(l.get_ydata())[-2000:], k, .01) for l in a.lines) and len(a.lines) >= 2 for a in axes), "<code>np.cumsum(np.sort(w)) / w.sum()</code>, and a second line from (0, 0) to (1, 1)."` },
    { t: 'A plan', py: `assert len(plan) > 60, "Who carries the average?"` }
  ],
    hint: '<code>ax.plot(np.arange(1, 2001) / 2000, share)</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
s = np.sort(w)
total, mean, median = w.sum(), w.mean(), np.median(w)
share_top = s[-20:].sum() / total
lose3 = 100 * s[-3:].sum() / total
fig, ax = plt.subplots(figsize=(4.6, 3.6))
ax.plot(np.arange(1, 2001) / 2000, np.cumsum(s) / total, label="customers")
ax.plot([0, 1], [0, 1], linestyle="--", linewidth=1, label="all equal")
ax.set_xlabel("share of customers, small to large"); ax.set_ylabel("share of revenue")
ax.legend()
total, mean, median, share_top, lose3
# %%
plan = f"The average of {mean:.0f} dollars is carried by a few giants: 1% of the customers bring {share_top:.0%}. A typical new customer brings about {median:.0f} dollars, so plan the large ones one by one and the rest with the median."
plan`
  }
});
