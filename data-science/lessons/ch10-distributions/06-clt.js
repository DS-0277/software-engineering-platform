window.LESSONS.push({
  id: 'clt',
  title: 'The central limit theorem',
  summary: 'Why averages behave, and when they don\'t.',
  sections: [
    {
      heading: 'The most useful theorem of statistics',
      html: `
<p>Take a sample from <b>almost any</b> distribution, however crooked. Calculate the mean. Do it again and again. The means form a <b>bell</b>. It gets narrower with the square root of the sample size.</p>
<div class="ds-slot" data-i="0"></div>
<p>The single values stay as crooked as they were. Only the <b>means</b> become normal. This is why you may put an interval around a mean although the data isn't normal at all.</p>
`,
      examples: [
        { caption: 'From a crooked distribution to a bell', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(1)
for n in [1, 5, 30, 200]:
    means = rng.exponential(20, (20_000, n)).mean(axis=1)
    print(f"n = {n:>3}: sd of the means {means.std():5.2f} (theory {20 / n ** 0.5:5.2f}), skewness {stats.skew(means):.2f}")`, out: [{"k":"text","v":"n =   1: sd of the means 19.91 (theory 20.00), skewness 1.96\nn =   5: sd of the means  8.93 (theory  8.94), skewness 0.88\nn =  30: sd of the means  3.64 (theory  3.65), skewness 0.38\nn = 200: sd of the means  1.42 (theory  1.41), skewness 0.16\n"}] }
      ]
    },
    {
      heading: 'Not a promise for everything',
      html: `
<p><b>It needs enough data.</b> For slightly crooked data 30 is enough. For order values with giants, you may need thousands.</p>
<p><b>It needs independent values.</b> 1,000 measurements from 5 plants aren't 1,000 pieces of information.</p>
<p><b>It fails for very heavy tails.</b> With them, one value decides the mean.</p>
<p><b>It is about sums and means.</b> The maximum, for example, never becomes normal.</p>
<div class="ds-slot" data-i="0"></div>
<p>With 30 customers, the sample usually contains none of the spenders. Every textbook that says "n ≥ 30 is enough" means tamer data than this.</p>
`,
      examples: [
        { caption: 'Rare and huge: when is n large enough?', kind: 'cell', lang: 'python', code: `# 1 in 200 customers spends $2,000, the others nothing
for n in [30, 500, 10_000]:
    m = rng.binomial(n, 1 / 200, 20_000) * 2000 / n
    print(f"n = {n:>6}: {(m == 0).mean():.0%} of the samples have a mean of 0, skewness {stats.skew(m):.2f}")`, out: [{"k":"text","v":"n =     30: 86% of the samples have a mean of 0, skewness 2.60\nn =    500: 8% of the samples have a mean of 0, skewness 0.64\nn =  10000: 0% of the samples have a mean of 0, skewness 0.15\n"}] }
      ],
      tip: 'Unsure whether your n is large enough? Simulate it: draw many samples <b>from your own data</b>, calculate the mean each time, and look at the histogram. This is almost a bootstrap already (Lesson 11.2).'
    }
  ],
  exercises: [
    {
      id: 'clt-1',
      title: 'Test the rule of 30',
      instructions: `<p><code>pop</code> holds the order values of 100,000 customers: 92% don't buy anything.</p>
<ol><li>A function <code>means(n)</code>: 5,000 samples of size n from <code>pop</code> (with <code>rng.choice</code>), and the mean of each.</li><li><code>skew</code>: a dictionary with the skewness of the means for n = 30, 300 and 3,000.</li><li><code>sd_ratio</code>: the sd of the means for n = 30 divided by that for n = 3,000. What does the root law say?</li><li><code>enough</code>: the smallest of the three n at which the skewness is under 0.3.</li><li>Three histograms side by side.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(92); pop = _n.where(_r.random(100000) < .08, _r.lognormal(3.6, .8, 100000), 0).round(2)`,
      cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(30)
pop[:12]`, ``],
      goals: [
      { t: 'The function', py: `m = means(50); assert len(m) == 5000 and abs(np.mean(m) - pop.mean()) < .4, "<code>rng.choice(pop, (5000, n)).mean(axis=1)</code>"` },
      { t: 'The skewness', py: `assert set(skew) == {30, 300, 3000} and skew[30] > skew[300] > skew[3000], "<code>{n: stats.skew(means(n)) for n in [30, 300, 3000]}</code>"` },
      { t: 'The root law', py: `assert abs(sd_ratio - 10) < 1, "100 times as much data: 10 times as exact."` },
      { t: 'From when on is it enough?', py: `assert enough == min(n for n in skew if skew[n] < .3), "Look at the three numbers."` },
      { t: 'Three histograms', py: `assert len([a for a in axes if len(a.patches) >= 10]) >= 3, "<code>plt.subplots(1, 3)</code>"` }
    ],
      hint: 'Keep the results in a dictionary: <code>M = {n: means(n) for n in [30, 300, 3000]}</code>',
      solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(30)
def means(n):
    return rng.choice(pop, (5000, n)).mean(axis=1)

M = {n: means(n) for n in [30, 300, 3000]}
skew = {n: stats.skew(m) for n, m in M.items()}
sd_ratio = M[30].std() / M[3000].std()
enough = min(n for n in skew if skew[n] < 0.3)
fig, ax = plt.subplots(1, 3, figsize=(8, 2.6))
for a, (n, m) in zip(ax, M.items()):
    a.hist(m, bins=40); a.set_title(f"n = {n}")
skew, sd_ratio, enough`
    },
    {
      id: 'clt-2',
      title: 'What becomes normal?',
      instructions: `<p>You collect more and more order values. What does their histogram do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It shows the true, crooked shape more and more clearly. Only the mean of samples becomes a bell.', why: 'Right. This is the most common misunderstanding about the theorem.' },
      { text: 'It becomes flat.', why: 'It takes on the shape of the distribution the values come from.' },
      { text: 'It becomes a bell because of the central limit theorem.', why: 'The theorem isn\'t about the single values.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does the central limit theorem say?', options: ['Large amounts of data are normal', 'The means of many samples form a bell, nearly regardless of the shape of the data', 'Every distribution has a middle', '30 values are always enough'], answer: 1, explain: 'It is about means and sums, not about single values.' },
    { q: 'Your data has a few giants. What does this mean for the mean of 30 customers?', options: ['It is normally distributed', 'It is still crooked, and an interval of ±1.96 SE isn\'t reliable', 'It is exact', 'It is always too large'], answer: 1, explain: 'The more extreme the data, the larger n has to be.' },
    { q: 'You want your average ten times as exact. How much more data?', options: ['10 times', '20 times', '100 times', 'Twice'], answer: 2, explain: 'The sd of the mean falls with the root of n.' }
  ],
  project:
  {
    id: 'clt-p',
    title: 'How exact is the average?',
    instructions: `<p>Tess asks: "From how many customers do we need the values to know the average order to within $1?"</p>
<p><code>orders_all</code> holds the values of all orders.</p>
<ol><li><code>sd</code>: the standard deviation of a single order.</li><li><code>se</code>: a dictionary with the theoretical sd of the mean for n = 100, 400, 1,600, 6,400: sd / √n.</li><li><code>sim</code>: the same by simulation, with 3,000 samples each.</li><li><code>need</code>: the smallest n for which 1.96 × sd / √n is at most 1.</li><li>A chart with theory and simulation against n, both axes logarithmic, with a legend.</li><li><code>answer</code>: a sentence for Tess. What does it cost to get twice as exact?</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
_l = _p.read_csv("data/order_lines.csv"); orders_all = (_l.quantity * _l.unit_price).groupby(_l.order_id).sum().values`,
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(64)
orders_all[:6]`, ``, `answer = ""`],
    goals: [
    { t: 'Theory', py: `assert near(sd, orders_all.std(ddof=1), .01) and all(near(se[n], orders_all.std(ddof=1) / n ** .5, .01) for n in (100, 400, 1600, 6400)), "sd / √n"` },
    { t: 'Simulation', py: `assert all(abs(sim[n] / se[n] - 1) < .08 for n in (100, 400, 1600, 6400)), "<code>rng.choice(orders_all, (3000, n)).mean(axis=1).std()</code>"` },
    { t: 'How many are needed?', py: `assert abs(need - (1.96 * orders_all.std(ddof=1)) ** 2) <= 2, "Solve for n: (1.96 × sd / 1)², rounded up."` },
    { t: 'The chart', py: `assert any(a.get_xscale() == "log" and a.get_yscale() == "log" and len(a.lines) + len(a.collections) >= 2 and a.get_legend() for a in axes), "<code>ax.loglog(...)</code> twice, and a legend."` },
    { t: 'The answer', py: `assert len(answer) > 50 and any(c.isdigit() for c in answer), "Twice as exact needs four times as much."` }
  ],
    hint: 'For n = 6,400, draw in smaller portions if the memory gets tight: a loop of 3,000 rounds also works.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(64)
# %%
N = [100, 400, 1600, 6400]
sd = orders_all.std(ddof=1)
se = {n: sd / np.sqrt(n) for n in N}
sim = {n: np.std([rng.choice(orders_all, n).mean() for _ in range(3000)]) for n in N}
need = int(np.ceil((1.96 * sd) ** 2))
fig, ax = plt.subplots(figsize=(5.5, 3))
ax.loglog(N, list(se.values()), label="theory")
ax.loglog(N, list(sim.values()), "o", label="simulation")
ax.set_xlabel("orders in the sample"); ax.set_ylabel("sd of the mean in $")
ax.legend()
sd, se, sim, need
# %%
answer = f"About {need} orders are enough for plus or minus 1 dollar. For 50 cents you would need four times as many, about {4 * need}."
answer`
  }
});
