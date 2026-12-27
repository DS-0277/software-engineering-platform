window.LESSONS.push({
  id: 'many-groups',
  title: 'More than two groups',
  summary: 'ANOVA and what to compare afterwards.',
  sections: [
    {
      heading: 'Six soils',
      html: `
<p>Six soils, 12 pots each. With two groups you do one test. With six there are 15 pairs, and with 15 tests, chance strikes quickly: 1 − 0.95¹⁵ is about 54%.</p>
<p><b>ANOVA</b> (analysis of variance) asks one question first: do the groups differ <b>at all</b>? It compares two kinds of scatter:</p>
<p>F = scatter <b>between</b> the group means / scatter <b>within</b> the groups</p>
<p>If the soils don't matter, F is about 1.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'One test for all six', kind: 'cell', lang: 'python', code: `import pandas as pd
from scipy import stats
s = pd.read_csv("data/soils.csv")
groups = [g["yield_g"].values for _, g in s.groupby("soil")]
print(s.groupby("soil")["yield_g"].agg(["mean", "std"]).round(0).T)
f = stats.f_oneway(*groups)
print(f"F = {f.statistic:.2f}, p = {f.pvalue:.4f}")`, out: [{"k":"text","v":"soil   bark   clay  compost mix   loam  peat-free   sand\nmean  409.0  393.0        480.0  438.0      419.0  409.0\nstd    33.0   83.0         56.0   45.0       55.0   65.0\nF = 3.32, p = 0.0097\n"}] }
      ]
    },
    {
      heading: 'And where is the difference?',
      html: `
<p><b>Tukey's HSD</b> compares all pairs and widens the intervals in such a way that <b>all together</b> are right in 95% of cases.</p>
`
    },
    {
      heading: 'Often you don\'t need all pairs',
      html: `
<p>If you only want to know whether something is better than the <b>usual</b> soil, five comparisons are enough. <b>Dunnett's test</b> is made for this, and has more power than Tukey.</p>
<div class="ds-slot" data-i="0"></div>
<p>Compared with loam nothing is certain, although the compost mix looks best of all. The question decides what you find.</p>
`,
      examples: [
        { caption: 'Each soil against loam', kind: 'cell', lang: 'python', code: `others = [n for n in sorted(s["soil"].unique()) if n != "loam"]
r = stats.dunnett(*[s.loc[s["soil"] == n, "yield_g"] for n in others], control=s.loc[s["soil"] == "loam", "yield_g"], random_state=1)
for n, p in zip(others, r.pvalue):
    print(f"{n:<12} p = {p:.2f}")`, out: [{"k":"text","v":"bark         p = 0.63\nclay         p = 0.23\ncompost mix  p = 0.28\npeat-free    p = 0.89\nsand         p = 0.61\n"}] }
      ]
    },
    {
      heading: 'Questions planned beforehand',
      html: `
<p>Even better: decide <b>before</b> the trial on one or two comparisons that matter. Those you may test directly. Everything you only notice while looking needs a correction.</p>
`,
      tip: 'ANOVA assumes similar scatter in all groups. If it differs clearly, use Welch\'s ANOVA (<code>stats.f_oneway(..., equal_var=False)</code>), or bootstrap.'
    }
  ],
  exercises: [
    {
      id: 'many-groups-1',
      title: 'Four fertilisers',
      instructions: `<p><code>y</code> holds <code>feed</code> ("none", "algae", "compost", "horn") and <code>kg</code>.</p>
<ol><li><code>f</code>: the ANOVA over the four groups (<code>stats.f_oneway</code>).</li><li><code>F_hand</code>: F by hand: the variance of the group means × 15, divided by the mean of the group variances. (15 plants per group)</li><li><code>tk</code>: the result of Tukey's test, with the groups in alphabetical order.</li><li><code>pairs</code>: the number of pairs with p < 0.05 according to Tukey.</li><li><code>versus_none</code>: the p-values of Dunnett's test against "none", as a dictionary {feed: p}. (<code>random_state=1</code>)</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(415); y = _p.DataFrame({"feed": _n.repeat(["none", "algae", "compost", "horn"], 15), "kg": _n.concatenate([_r.normal(m, .8, 15) for m in (4.0, 4.5, 5.2, 4.7)]).round(2)})`,
      cells: [`import numpy as np, pandas as pd
from scipy import stats
y.groupby("feed")["kg"].agg(["mean", "std", "size"]).round(2)`, ``],
      goals: [
      { t: 'ANOVA', py: `k = stats.f_oneway(*[g.kg for _, g in y.groupby("feed")]); assert near(f.statistic, k.statistic) and near(f.pvalue, k.pvalue, 1e-6), "<code>stats.f_oneway(*groups)</code>. The star hands over the four groups one by one."` },
      { t: 'F by hand', py: `assert near(F_hand, f.statistic, .001), "<code>g.mean().var() * 15 / g.var().mean()</code>"` },
      { t: 'Tukey', py: `k = stats.tukey_hsd(*[g.kg for _, g in y.groupby("feed")]); assert near(tk.pvalue, k.pvalue, 1e-6) and pairs == int((k.pvalue[np.triu_indices(4, 1)] < .05).sum()), "Each pair appears twice in the table. Only count the upper half: <code>np.triu_indices(4, 1)</code>"` },
      { t: 'Against none', py: `G = {n: g.kg for n, g in y.groupby("feed")}; k = stats.dunnett(*[G[n] for n in ("algae", "compost", "horn")], control=G["none"], random_state=1).pvalue; assert near([versus_none[n] for n in ("algae", "compost", "horn")], k, .006), "<code>stats.dunnett(..., control=...)</code>"` }
    ],
      hint: '<code>G = {n: g["kg"].values for n, g in y.groupby("feed")}</code>',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
# %%
g = y.groupby("feed")["kg"]
G = {n: x.values for n, x in g}
f = stats.f_oneway(*G.values())
F_hand = g.mean().var() * 15 / g.var().mean()
tk = stats.tukey_hsd(*G.values())
pairs = int((tk.pvalue[np.triu_indices(4, 1)] < 0.05).sum())
rest = ["algae", "compost", "horn"]
versus_none = dict(zip(rest, stats.dunnett(*[G[n] for n in rest], control=G["none"], random_state=1).pvalue))
f, F_hand, pairs, versus_none`
    },
    {
      id: 'many-groups-2',
      title: 'ANOVA says yes, Tukey says nothing',
      instructions: `<p>ANOVA gives p = 0.04, but no single pair differs according to Tukey. How is that possible?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Then take the pair with the smallest p.', why: 'That is exactly what the correction is meant to prevent.' },
      { text: 'A mistake in the calculation.', why: 'It happens quite regularly.' },
      { text: 'Both questions are different: "somewhere" is easier to answer than "exactly here".', why: 'Yes. Report just that: there are signs of differences, but we can\'t say between which.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a large F mean?', options: ['Large groups', 'The means of the groups differ more than the scatter within them would explain', 'All groups are different from each other', 'The scatter is equal'], answer: 1, explain: 'It doesn\'t say which ones differ.' },
    { q: 'Why not simply 15 t-tests between six groups?', options: ['They take too long', 'The chance of at least one false alarm is then over 50%', 'They need the same group sizes', 'It isn\'t allowed by law'], answer: 1, explain: 'Tukey takes care of all pairs together.' },
    { q: 'You only want to compare everything with the current standard. Which test?', options: ['Tukey', 'Dunnett', 'Fisher', 'None'], answer: 1, explain: 'Fewer comparisons, more power.' }
  ],
  project:
  {
    id: 'many-groups-p',
    title: 'Which soil should we sell?',
    instructions: `<p>Rosa has to choose one of the six soils. She currently sells <b>bark</b>. The prices per bag are in <code>price</code>.</p>
<ol><li><code>mean_ci</code>: a table with the index <code>soil</code> and the columns <code>mean</code>, <code>low</code>, <code>high</code> (95% t-interval for each mean).</li><li>A chart of it, sorted by the mean, with points and error bars.</li><li><code>vs_bark</code>: a dictionary {soil: p} with Dunnett's test against bark (<code>random_state=1</code>).</li><li><code>better</code>: a list of the soils that are better than bark with p < 0.05.</li><li><code>per_dollar</code>: the mean yield divided by the price for each soil (Series), and <code>value</code>: the name of the best one by this measure.</li><li><code>advice</code>: two sentences for Rosa.</li></ol>`,
    kind: 'nb',
    data: ['soils'],
    setup: `import pandas as _p
price = _p.Series({"bark": 4.0, "clay": 3.2, "compost mix": 6.5, "loam": 4.8, "peat-free": 5.0, "sand": 2.9})`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
s = pd.read_csv("data/soils.csv")`, ``, `advice = ""`],
    goals: [
    { t: 'Means with intervals', py: `g = s.groupby("soil").yield_g; h = stats.t.ppf(.975, 11) * g.sem(); M = mean_ci.loc[g.mean().index]; assert near(M["mean"], g.mean()) and near(M["low"], g.mean() - h, .01) and near(M["high"], g.mean() + h, .01), "mean ± t × sem, with 11 degrees of freedom (12 pots per soil)."` },
    { t: 'The chart', py: `assert any(a.containers for a in axes), "<code>ax.errorbar(..., xerr=...)</code> or <code>yerr</code>"` },
    { t: 'Against bark', py: `G = {n: x.yield_g for n, x in s.groupby("soil")}; o = [n for n in G if n != "bark"]; k = stats.dunnett(*[G[n] for n in o], control=G["bark"], random_state=1).pvalue; assert near([vs_bark[n] for n in o], k, .01) and sorted(better) == sorted(n for n, p in zip(o, k) if p < .05), "<code>stats.dunnett</code> with <code>control</code> = bark."` },
    { t: 'Yield for the money', py: `k = s.groupby("soil").yield_g.mean() / price; assert near(per_dollar.sort_index(), k.sort_index()) and value == k.idxmax(), "Mean ÷ price. pandas matches the names."` },
    { t: 'Advice', py: `assert len(advice) > 60, "The best soil isn't necessarily the best offer."` }
  ],
    hint: '<code>g.sem()</code> gives the standard error of each mean.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
s = pd.read_csv("data/soils.csv")
# %%
g = s.groupby("soil")["yield_g"]
half = stats.t.ppf(0.975, g.size() - 1) * g.sem()
mean_ci = pd.DataFrame({"mean": g.mean(), "low": g.mean() - half, "high": g.mean() + half}).sort_values("mean")
fig, ax = plt.subplots(figsize=(6, 3))
ax.errorbar(mean_ci["mean"], mean_ci.index, xerr=mean_ci["mean"] - mean_ci["low"], fmt="o", capsize=4)
ax.set_xlabel("yield in g, with 95% interval")
G = {n: x.values for n, x in g}
rest = [n for n in G if n != "bark"]
vs_bark = dict(zip(rest, stats.dunnett(*[G[n] for n in rest], control=G["bark"], random_state=1).pvalue))
better = [n for n, p in vs_bark.items() if p < 0.05]
per_dollar = g.mean() / price
value = per_dollar.idxmax()
print(vs_bark, value)
per_dollar.sort_values().round(0)
# %%
advice = "The compost mix is the only soil that is clearly better than bark, about 70 g per pot. But it costs 6.50 dollars, so offer it as the premium soil and keep a cheap one for customers who fill whole beds."`
  }
});
