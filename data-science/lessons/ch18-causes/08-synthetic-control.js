window.LESSONS.push({
  id: 'synthetic-control',
  title: 'Building a comparison',
  summary: 'Synthetic control for one shop or town.',
  sections: [
    {
      heading: 'One shop, no twin',
      html: `
<p>Our partner shop in Oakford opened a café in week 61. No other shop is like Oakford: it is larger than one and more seasonal than the next. But perhaps a <b>mixture</b> is: half Saltmarsh, a third Northcote, and a bit of Ashby.</p>
<p><b>Synthetic control</b> looks for weights so that the mixture follows Oakford as closely as possible <b>before</b> the café. After the opening, the mixture shows what Oakford would have sold without it.</p>
`
    },
    {
      heading: 'The rules of mixing',
      html: `
<ul><li>All weights are 0 or more, and add up to 1. So the mixture never leaves the range of the real shops.</li><li>Only the time <b>before</b> decides the weights.</li><li>The longer and the more closely the two curves agree before, the more you can believe the gap after.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>The weights aren't the "true" ones, because several shops look alike. This doesn't matter: what counts is that the mixture fits before.</p>
`,
      examples: [
        { caption: 'The weights with SciPy', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from scipy.optimize import nnls
w = pd.read_csv("data/partner_shops.csv").set_index("week")
others = w.drop(columns="Oakford")
def mix(target, pool, before=60):
    X, y = pool.iloc[:before].to_numpy(), target.iloc[:before].to_numpy()
    X1, y1 = np.vstack([X, 1000 * np.ones(X.shape[1])]), np.append(y, 1000)    # an extra row that forces the sum to 1
    return pd.Series(nnls(X1, y1)[0], index=pool.columns)
b = mix(w["Oakford"], others)
print(b[b > 0.01].round(2).to_dict())
gap = w["Oakford"] - others @ b
print(f"typical gap before: {gap.iloc[:60].abs().mean():.2f}   mean gap after: {gap.iloc[60:].mean():.2f} (sales in $1,000)")
print(f"that is {100 * (gap / (others @ b)).iloc[60:].mean():.0f}% more than without the café")`, out: [{"k":"text","v":"{'Saltmarsh': 0.31, 'Elmhurst': 0.17, 'Northcote': 0.12, 'Riverton': 0.21, 'Hillside': 0.01, 'Ashby': 0.09, 'Kingsmoor': 0.07}\ntypical gap before: 0.06   mean gap after: 0.53 (sales in $1,000)\nthat is 8% more than without the café\n"}] }
      ]
    },
    {
      heading: 'Is the gap more than chance?',
      html: `
<p>One shop, one gap: there is no ordinary p-value. Instead, <b>placebos</b>: do the same for every other shop, as if <b>it</b> had opened a café in week 61. If Oakford's gap is by far the largest, chance is hardly an explanation.</p>
`,
      tip: 'Leave out shops that were themselves affected, for example the one next door that lost customers to the café.'
    }
  ],
  exercises: [
    {
      id: 'synthetic-control-1',
      title: 'Oakford without the café',
      instructions: `<ol><li><code>weights</code>: the weights for the nine others (Series), only from weeks 1 to 60: none negative, sum 1.</li><li><code>synth</code>: the mixture for all 100 weeks.</li><li>A chart with both curves and a vertical line at week 60.5.</li><li><code>rmse</code>: the root of the mean squared gap before the café.</li><li><code>lift</code>: by how much percent are Oakford's sales above the mixture after the opening (mean of the weekly percentages)?</li><li><code>simple</code>: for comparison: Oakford's mean after against before, in percent. Why isn't this the effect?</li></ol>`,
      kind: 'nb',
      data: ['partner_shops'],
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy.optimize import nnls
w = pd.read_csv("data/partner_shops.csv").set_index("week")`, ``, `why = ""`],
      goals: [
      { t: 'Weights', py: `assert len(weights) == 9 and weights.min() >= -1e-9 and near(weights.sum(), 1, .005), "<code>nnls</code> with an extra row of large numbers forces the sum to 1."` },
      { t: 'A good fit before', py: `X_ = w.drop(columns="Oakford"); r_ = ((w.Oakford - X_ @ weights.reindex(X_.columns)).iloc[:60] ** 2).mean() ** .5; assert r_ < .0865 and near(rmse, r_, 1e-3), "Only weeks 1 to 60. A root mean squared gap of about 0.084 is possible."` },
      { t: 'The picture', py: `assert any(len(a.lines) >= 3 for a in axes), "Oakford, the mixture, and <code>ax.axvline(60.5)</code>"` },
      { t: 'The effect', py: `X_ = w.drop(columns="Oakford"); g_ = (w.Oakford / (X_ @ weights.reindex(X_.columns)) - 1).iloc[60:].mean() * 100; assert near(lift, g_, .02), "<code>(w[\\"Oakford\\"] / synth - 1).iloc[60:].mean() * 100</code>"` },
      { t: 'After against before', py: `assert near(simple, (w.Oakford.iloc[60:].mean() / w.Oakford.iloc[:60].mean() - 1) * 100, .02) and len(why) > 40, "What else changed between the first 60 weeks and the last 40?"` }
    ],
      hint: '<code>synth = others @ weights</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy.optimize import nnls
w = pd.read_csv("data/partner_shops.csv").set_index("week")
# %%
others = w.drop(columns="Oakford")
X, y = others.iloc[:60].to_numpy(), w["Oakford"].iloc[:60].to_numpy()
coef, _ = nnls(np.vstack([X, 1000 * np.ones(9)]), np.append(y, 1000))
weights = pd.Series(coef, index=others.columns)
synth = others @ weights
fig, ax = plt.subplots(figsize=(7, 3.2))
ax.plot(w.index, w["Oakford"], label="Oakford"); ax.plot(w.index, synth, linestyle="--", label="mixture")
ax.axvline(60.5, color="gray"); ax.set_xlabel("week"); ax.set_ylabel("sales ($1,000)"); ax.legend()
rmse = np.sqrt(((w["Oakford"] - synth).iloc[:60] ** 2).mean())
lift = (w["Oakford"] / synth - 1).iloc[60:].mean() * 100
simple = (w["Oakford"].iloc[60:].mean() / w["Oakford"].iloc[:60].mean() - 1) * 100
print(weights.round(2).to_dict())
rmse, lift, simple
# %%
why = "The seasons and the general trend also changed between the two periods. The mixture has the same seasons, the simple comparison ignores them."`
    },
    {
      id: 'synthetic-control-2',
      title: 'The perfect mixture',
      instructions: `<p>With 200 possible shops and 10 weeks before the opening, your mixture fits perfectly. Good news?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, because 200 shops are more representative.', why: 'This isn\'t about representative shops, but about one good twin.' },
      { text: 'Yes, a smaller gap can\'t be had.', why: 'Before the opening. But will it stay like this afterwards?' },
      { text: 'No. With so many shops and so few weeks, chance alone gives a perfect fit.', why: 'Yes. It has learned the noise by heart. You need a long time before, and few, similar shops.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which weeks decide the weights?', options: ['All', 'Only those before the change', 'Only those after it', 'The best ones'], answer: 1, explain: 'Otherwise the mixture would explain the effect away.' },
    { q: 'Oakford has the largest gap of ten shops. How small can the placebo p-value be at best?', options: ['0.05', '0.01', '0.1', '0'], answer: 2, explain: '1 of 10.' },
    { q: 'Why no negative weights?', options: ['So that the mixture stays between real shops and doesn\'t guess beyond them', 'Because sales are positive', 'Because of the rounding', 'Because the computer can\'t do it'], answer: 0, explain: 'It should be a mixture, not a trick calculation.' }
  ],
  project:
  {
    id: 'synthetic-control-p',
    title: 'Ten cafés that don\'t exist',
    instructions: `<ol><li>A function <code>gap_of(name)</code>: the mixture for this shop from all other shops <b>except Oakford</b> (weights from weeks 1 to 60). It returns the mean percentage gap after week 60, divided by the typical percentage gap before (the root of the mean square). Call this number the <b>ratio</b>.</li><li>For Oakford itself, use the nine others.</li><li><code>R</code>: a Series with the ratio of all ten shops.</li><li><code>rank</code>: Oakford's place if you sort by the absolute ratio, largest first.</li><li><code>p</code>: the share of all ten shops with an absolute ratio at least as large as Oakford's.</li><li><code>early</code>: Oakford's mean percentage gap in weeks 41 to 60 if you only use weeks 1 to 40 for the weights (a placebo in time).</li></ol>`,
    kind: 'nb',
    data: ['partner_shops'],
    cells: [`import numpy as np, pandas as pd
from scipy.optimize import nnls
w = pd.read_csv("data/partner_shops.csv").set_index("week")`, ``],
    goals: [
    { t: 'Oakford\'s ratio', py: `o_ = w.drop(columns="Oakford"); b_ = nnls(np.vstack([o_.iloc[:60], 1000 * np.ones(9)]), np.append(w.Oakford.iloc[:60], 1000))[0]; g_ = w.Oakford / (o_ @ b_) - 1; assert near(R["Oakford"], g_.iloc[60:].mean() / (g_.iloc[:60] ** 2).mean() ** .5, .05), "Mean gap after / root mean square gap before, both in percent (or both as shares)"` },
    { t: 'Nine placebos', py: `assert len(R) == 10 and R.drop("Oakford").abs().max() < abs(R["Oakford"]), "For the others: leave out the shop itself <b>and</b> Oakford."` },
    { t: 'Rank and p', py: `assert rank == int((R.abs() >= abs(R["Oakford"])).sum()) and near(p, (R.abs() >= abs(R["Oakford"])).mean()), "First of ten gives p = 0.1: with ten shops it can't get any smaller."` },
    { t: 'A placebo in time', py: `o_ = w.drop(columns="Oakford"); b_ = nnls(np.vstack([o_.iloc[:40], 1000 * np.ones(9)]), np.append(w.Oakford.iloc[:40], 1000))[0]; g_ = 100 * (w.Oakford / (o_ @ b_) - 1); assert near(early, g_.iloc[40:60].mean(), .05), "Weights from weeks 1 to 40, gap in weeks 41 to 60, in percent"` }
  ],
    hint: 'Write <code>fit(target, pool, before)</code> first, which returns the percentage gap for all weeks.',
    solution: `# %%
import numpy as np, pandas as pd
from scipy.optimize import nnls
w = pd.read_csv("data/partner_shops.csv").set_index("week")
# %%
def gaps(name, pool, before):
    X, y = w[pool].iloc[:before].to_numpy(), w[name].iloc[:before].to_numpy()
    b, _ = nnls(np.vstack([X, 1000 * np.ones(len(pool))]), np.append(y, 1000))
    return 100 * (w[name] / (w[pool] @ b) - 1)

def gap_of(name):
    pool = [c for c in w.columns if c not in (name, "Oakford")]
    g = gaps(name, pool, 60)
    return g.iloc[60:].mean() / np.sqrt((g.iloc[:60] ** 2).mean())

R = pd.Series({name: gap_of(name) for name in w.columns})
rank = int((R.abs() >= abs(R["Oakford"])).sum())
p = (R.abs() >= abs(R["Oakford"])).mean()
early = gaps("Oakford", [c for c in w.columns if c != "Oakford"], 40).iloc[40:60].mean()
print(rank, p, round(early, 2))
R.round(1).sort_values()`
  }
});
