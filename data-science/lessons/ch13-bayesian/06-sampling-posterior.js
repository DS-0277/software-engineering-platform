window.LESSONS.push({
  id: 'sampling-posterior',
  title: 'Sampling a posterior',
  summary: 'A small Metropolis sampler by hand, and what PyMC and Stan do.',
  sections: [
    {
      heading: 'When the grid gets too large',
      html: `
<p>One unknown: 1,000 grid points. Two: a million. Ten unknowns: more points than there are atoms in you. The way out: don't calculate the whole landscape. <b>Walk through it</b>, and be more often where it is high.</p>
`
    },
    {
      heading: 'The wandering gardener',
      html: `
<p>A gardener walks over a hilly landscape in the fog. At each step they:</p>
<ol><li>suggest a random step to a neighbouring place,</li><li>compare the heights: uphill? They always go. Downhill? They go with the probability (new height / old height),</li><li>write down where they stand (even if they stayed).</li></ol>
<p>After many steps, the notes are a <b>sample from the posterior</b>. This is the <b>Metropolis algorithm</b>, and it only needs ratios of heights, never the total.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'In twelve lines', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(17)

def log_post(r):                                     # 14 of 20 seeds, prior Beta(2, 2)
    if not 0 < r < 1: return -np.inf
    return stats.beta.logpdf(r, 2, 2) + 14 * np.log(r) + 6 * np.log(1 - r)

here, path = 0.2, []
for _ in range(20_000):
    there = here + rng.normal(0, 0.15)
    if np.log(rng.random()) < log_post(there) - log_post(here):
        here = there
    path.append(here)
path = np.array(path[1000:])                         # throw away the walk to the hill
print("sampler:", path.mean().round(3), np.quantile(path, [0.025, 0.975]).round(2))
print("exact:  ", round(16 / 24, 3), np.round(stats.beta(16, 8).interval(0.95), 2))`, out: [{"k":"text","v":"sampler: 0.666 [0.47 0.84]\nexact:   0.667 [0.47 0.84]\n"}] }
      ]
    },
    {
      heading: 'How do you see that it worked?',
      html: `
<ul><li><b>Burn-in</b>: throw away the beginning, before the gardener has found the hill.</li><li><b>The path</b> should look like a hairy caterpillar, without drifts or long flat pieces.</li><li><b>Several chains</b> from different starting points must arrive at the same result. The measure <b>R̂</b> ("R-hat") compares the scatter between the chains with that within them. It should be under 1.01.</li><li><b>Effective sample size</b>: neighbouring steps are alike, so 10,000 steps may only be worth 1,000 independent values.</li></ul>
`
    },
    {
      heading: 'What the professionals use',
      html: `
<p><b>PyMC</b> (Python) and <b>Stan</b> (its own language, usable from Python and R) do this for models with thousands of unknowns. They don't wander blindly, but roll down the slope like a ball (<b>Hamiltonian Monte Carlo, NUTS</b>). You only write the model:</p>
<div class="ds-slot" data-i="0"></div>
<div class="home-box"><b>Run it on your own computer</b><p>On your own computer, install PyMC with one line:</p><pre>pip install pymc</pre><p>Then you can run the code above. It shows R̂ and the effective sample size without being asked.</p></div>
`,
      examples: [
        { caption: 'The same model in PyMC (not run here, install it on your own computer)', kind: 'cell', lang: 'python', code: `import pymc as pm
import arviz as az

with pm.Model():
    rate = pm.Beta("rate", 2, 2)
    pm.Binomial("up", n=20, p=rate, observed=14)
    trace = pm.sample()

az.summary(trace)          # mean, interval, R-hat, effective sample size` }
      ],
      tip: 'First try whether a beta, a grid or a bootstrap is enough. For many everyday questions they are. PyMC pays off for models with groups, missing values or unusual shapes.'
    }
  ],
  exercises: [
    {
      id: 'sampling-posterior-1',
      title: 'Build the sampler',
      instructions: `<p>Write a sampler that works for <b>any</b> log-posterior.</p>
<ol><li>A function <code>metropolis(logp, start, step, n)</code> that returns an array with n values.</li><li><code>wait</code> holds waiting times. The model: exponential with the mean <code>m</code>, prior for <code>m</code>: exponential with the mean 10. <code>logp(m)</code>: the log-posterior (−inf for m ≤ 0).</li><li><code>chain</code>: 20,000 steps with <code>step=1</code>, starting at 1. Leave out the first 1,000.</li><li><code>mean</code>, <code>low</code>, <code>high</code>: the posterior mean and the 95% interval.</li><li><code>p8</code>: the probability that the mean waiting time is over 8 minutes.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
wait = _n.random.default_rng(71).exponential(7, 25).round(1)`,
      cells: [`import numpy as np
from scipy import stats
rng = np.random.default_rng(2)
wait`, ``],
      goals: [
      { t: 'A general sampler', py: `c = metropolis(lambda x: -0.5 * (x - 3) ** 2, 0.0, 2.0, 8000); c = np.asarray(c)[500:]; assert len(c) == 7500 and abs(c.mean() - 3) < .2 and abs(c.std() - 1) < .12, "Suggest, compare the logarithms, move or stay, write it down in <b>every</b> round."` },
      { t: 'The log-posterior', py: `d = logp(6.0) - logp(9.0); k = (stats.expon.logpdf(wait, scale=6).sum() - 6 / 10) - (stats.expon.logpdf(wait, scale=9).sum() - 9 / 10); assert near(d, k, 1e-6) and logp(-1) == -np.inf, "<code>stats.expon.logpdf(wait, scale=m).sum() + stats.expon.logpdf(m, scale=10)</code>"` },
      { t: 'The result', py: `g = np.linspace(.5, 40, 8000); q = np.array([logp(x) for x in g]); q = np.exp(q - q.max()); q /= q.sum(); C = np.cumsum(q); assert len(chain) == 19000 and abs(mean - (g * q).sum()) < .15 and abs(low - g[np.searchsorted(C, .025)]) < .3 and abs(high - g[np.searchsorted(C, .975)]) < .7, "Leave out the first 1,000, then mean and quantiles."` },
      { t: 'Over 8 minutes', py: `assert near(p8, (np.asarray(chain) > 8).mean()), "<code>(chain > 8).mean()</code>"` }
    ],
      hint: 'Store <code>logp(here)</code> so that you don\'t have to calculate it twice.',
      solution: `# %%
import numpy as np
from scipy import stats
rng = np.random.default_rng(2)
# %%
def metropolis(logp, start, step, n):
    here, lp, out = start, logp(start), np.empty(n)
    for i in range(n):
        there = here + rng.normal(0, step)
        lq = logp(there)
        if np.log(rng.random()) < lq - lp:
            here, lp = there, lq
        out[i] = here
    return out

total, count = wait.sum(), len(wait)
def logp(m):
    if m <= 0:
        return -np.inf
    return -count * np.log(m) - total / m - m / 10

chain = metropolis(logp, 1.0, 1.0, 20_000)[1000:]
mean = chain.mean()
low, high = np.quantile(chain, [0.025, 0.975])
p8 = (chain > 8).mean()
mean, low, high, p8`
    },
    {
      id: 'sampling-posterior-2',
      title: 'One step of the wandering gardener',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Stand at a place and know its height', 'Suggest a random place nearby', 'Calculate the ratio of the new height to the old one', 'Go there if a random number between 0 and 1 is smaller than this ratio, otherwise stay', 'Write down the place where you now stand']
    }
  ],
  quiz: [
    { q: 'Why do you wander instead of calculating a grid?', options: ['It looks nicer', 'With many unknowns, a grid has far too many points', 'A grid is less exact with one unknown', 'Because of the prior'], answer: 1, explain: 'With one or two unknowns, a grid is often the better choice.' },
    { q: 'Four chains from different starts end in different places. What do you do?', options: ['Take the mean of all four', 'Take the best one', 'Don\'t trust the result: more steps, other step lengths, or a better model', 'Leave out the start'], answer: 2, explain: 'R̂ would be far above 1.' },
    { q: 'What do you do if the suggested place is lower?', options: ['Never go there', 'Always go there', 'Go there with the probability new height ÷ old height', 'Start again'], answer: 2, explain: 'Otherwise the gardener would only stand on the summit and never explore the hill.' }
  ],
  project:
  {
    id: 'sampling-posterior-p',
    title: 'Did the chains find each other?',
    instructions: `<p>Two unknowns at once: the middle <code>mu</code> and the scatter <code>sd</code> of <code>x</code>. The prior: mu ~ Normal(0, 50), log(sd) ~ Normal(0, 2).</p>
<ol><li><code>logp(theta)</code> for <code>theta = [mu, log_sd]</code>.</li><li><code>walk(start, n, step)</code>: a sampler for two dimensions. Return an array (n, 2).</li><li><code>chains</code>: a list of 4 chains with 6,000 steps each, from the four starting points in <code>starts</code>. Leave out the first 1,000 of each.</li><li>A function <code>rhat(c)</code> for a list of one-dimensional chains: W = mean of the variances within the chains, B = variance of the chain means, R̂ = √((W + B) / W).</li><li><code>r_mu</code>, <code>r_sd</code>: R̂ for both parameters. Both should be under 1.05.</li><li>A chart with the four paths of <code>mu</code> on top of each other. And <code>p25</code>: the probability that <code>mu</code> is over 25.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
x = _n.random.default_rng(62).normal(26, 6, 40).round(1); starts = [[0.0, 0.0], [60.0, 3.0], [10.0, 3.0], [40.0, 1.0]]`,
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(6)`, ``],
    goals: [
    { t: 'The log-posterior', py: `f = lambda t: stats.norm.logpdf(x, t[0], np.exp(t[1])).sum() + stats.norm.logpdf(t[0], 0, 50) + stats.norm.logpdf(t[1], 0, 2); assert near(logp(np.array([20., 2.])) - logp(np.array([28., 1.5])), f([20., 2.]) - f([28., 1.5]), 1e-6), "Data + prior for mu + prior for log_sd, all as logarithms."` },
    { t: 'Four chains', py: `assert len(chains) == 4 and all(np.asarray(c).shape == (5000, 2) for c in chains), "6,000 steps, without the first 1,000."` },
    { t: 'R-hat', py: `assert near(rhat([np.array([0., 1, 0, 1]), np.array([0., 1, 0, 1])]), 1) and rhat([np.array([0., 1, 0, 1]), np.array([5., 6, 5, 6])]) > 3, "W: mean of the variances. B: variance of the means."` },
    { t: 'They found each other', py: `assert r_mu < 1.05 and r_sd < 1.05 and near(r_mu, rhat([c[:, 0] for c in chains])), "If not: change the step, for example <code>[1.5, 0.15]</code>."` },
    { t: 'The chart and the answer', py: `a_ = np.concatenate([c[:, 0] for c in chains]); assert any(len([l for l in q.lines if len(l.get_ydata()) >= 5000]) >= 4 for q in axes) and near(p25, (a_ > 25).mean()), "Put all four chains together for the probability."` }
  ],
    hint: '<code>there = here + rng.normal(0, 1, 2) * step</code> with <code>step = np.array([1.5, 0.15])</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(6)
# %%
def logp(t):
    mu, ls = t
    return -len(x) * ls - 0.5 * (((x - mu) / np.exp(ls)) ** 2).sum() - 0.5 * (mu / 50) ** 2 - 0.5 * (ls / 2) ** 2

def walk(start, n, step):
    here = np.array(start, float)
    lp, out = logp(here), np.empty((n, 2))
    for i in range(n):
        there = here + rng.normal(0, 1, 2) * step
        lq = logp(there)
        if np.log(rng.random()) < lq - lp:
            here, lp = there, lq
        out[i] = here
    return out

chains = [walk(s, 6000, np.array([1.5, 0.15]))[1000:] for s in starts]
def rhat(c):
    W = np.mean([np.var(k, ddof=1) for k in c])
    B = np.var([np.mean(k) for k in c], ddof=1)
    return np.sqrt((W + B) / W)

r_mu, r_sd = rhat([c[:, 0] for c in chains]), rhat([c[:, 1] for c in chains])
fig, ax = plt.subplots(figsize=(7, 2.8))
for c in chains:
    ax.plot(c[:, 0], linewidth=0.5)
ax.set_ylabel("mu")
p25 = (np.concatenate([c[:, 0] for c in chains]) > 25).mean()
r_mu, r_sd, p25`
  }
});
