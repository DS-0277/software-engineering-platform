window.LESSONS.push({
  id: 'groups-in-groups',
  title: 'Groups inside groups',
  summary: 'Mixed models: plants in beds, beds in gardens.',
  sections: [
    {
      heading: '384 plants, but how many experiments?',
      html: `
<p>Twelve school gardens took part. Six water by hand, six with a hose. Each garden has four beds with eight plants: 384 plants.</p>
<p>But plants in the same garden share the soil, the weather and the children. If one garden does well, <b>all 32</b> plants do well. For the question "hand or hose?" there aren't 384 independent results. There are closer to <b>twelve</b>.</p>
`
    },
    {
      heading: 'Three ways to calculate it',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>All three find the same difference. But the first one claims to know it four times as precisely. With twelve gardens, 1.8 cm isn't clearly more than chance.</p>
`,
      examples: [
        { caption: 'Too sure, simple, and complete', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from scipy import stats
g = pd.read_csv("data/school_gardens.csv")
naive = smf.ols("height_cm ~ watering", g).fit()
print(f"every plant counts:  {naive.params.iloc[1]:.2f}, standard error {naive.bse.iloc[1]:.2f}, p = {naive.pvalues.iloc[1]:.1e}")
m = g.groupby(["garden", "watering"], as_index=False)["height_cm"].mean()
a, b = (m.loc[m["watering"] == w, "height_cm"] for w in ["by hose", "by hand"])
t = stats.ttest_ind(a, b)
print(f"12 garden means:     {a.mean() - b.mean():.2f}, standard error {np.sqrt(a.var() / 6 + b.var() / 6):.2f}, p = {t.pvalue:.2f}")
mix = smf.mixedlm("height_cm ~ watering", g, groups="garden", re_formula="1", vc_formula={"bed": "0 + C(bed)"}).fit()
print(f"mixed model:         {mix.params.iloc[1]:.2f}, standard error {mix.bse.iloc[1]:.2f}, p = {mix.pvalues.iloc[1]:.2f}")`, out: [{"k":"text","v":"every plant counts:  -1.82, standard error 0.31, p = 1.5e-08\n12 garden means:     -1.82, standard error 1.32, p = 0.20\nmixed model:         -1.82, standard error 1.32, p = 0.17\n"}] }
      ]
    },
    {
      heading: 'What is a mixed model?',
      html: `
<p>It has <b>fixed effects</b> (the question: hand or hose) and <b>random effects</b> (every garden and every bed gets its own small plus or minus, drawn from a bell curve). It estimates how wide these bells are:</p>
<div class="ds-slot" data-i="0"></div>
<p>The gardens differ the most. So <b>more gardens</b> would help, and more plants per garden hardly at all.</p>
`,
      examples: [
        { caption: 'How much scatter on each level?', kind: 'cell', lang: 'python', code: `print("between gardens (sd):", round(float(np.sqrt(mix.cov_re.iloc[0, 0])), 2))
print("between beds    (sd):", round(float(np.sqrt(mix.vcomp[0])), 2))
print("between plants  (sd):", round(float(np.sqrt(mix.scale)), 2))`, out: [{"k":"text","v":"between gardens (sd): 2.14\nbetween beds    (sd): 1.45\nbetween plants  (sd): 1.9\n"}] }
      ]
    },
    {
      heading: 'Small groups borrow from the others',
      html: `
<p>Mixed models have a second use: many groups, some of them tiny. A driver with two trips has a mean, but it is mostly luck. The model pulls each group's estimate towards the overall mean: a lot for small groups, a little for large ones (<b>shrinkage</b>, or partial pooling).</p>
`,
      tip: 'Always ask: "What was the lot drawn over?" If whole gardens (shops, classes, days) got the treatment, the garden is the unit. Lesson 14.2 calls this the unit of the experiment.'
    }
  ],
  exercises: [
    {
      id: 'groups-in-groups-1',
      title: 'One unit too many',
      instructions: `<p><code>c</code> holds 10 shops with 60 customers each: <code>shop</code>, <code>music</code> (1 = with music, always the whole shop), <code>basket</code> (in $).</p>
<ol><li><code>naive_p</code>: the p-value of <code>music</code> if every customer counts (<code>smf.ols</code>).</li><li><code>M</code>: a table with one row per shop: <code>shop</code>, <code>music</code>, <code>basket</code> (the mean).</li><li><code>shop_p</code>: the p-value of a t-test on these ten means.</li><li><code>mix</code>: the mixed model with <code>groups="shop"</code>. <code>sd_shop</code>, <code>sd_customer</code>: the two standard deviations.</li><li><code>icc</code>: the share of the variance that lies between the shops.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1742); _b = _r.normal(0, 4.5, 10); _m = _r.permutation([0] * 5 + [1] * 5); c = _p.DataFrame({"shop": _n.repeat([f"S{i + 1:02d}" for i in range(10)], 60), "music": _n.repeat(_m, 60)}); c["basket"] = (38 + 1.5 * c.music + _n.repeat(_b, 60) + _r.normal(0, 11, 600)).round(2)`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from scipy import stats
c.head(3)`, ``],
      goals: [
      { t: 'Everybody counts', py: `assert near(naive_p, smf.ols("basket ~ music", c).fit().pvalues["music"], 1e-6), "<code>smf.ols(\\"basket ~ music\\", c).fit().pvalues[\\"music\\"]</code>"` },
      { t: 'Ten rows', py: `assert len(M) == 10 and near(M.sort_values("shop")["basket"].tolist(), c.groupby("shop").basket.mean().tolist()), "<code>groupby([\\"shop\\", \\"music\\"], as_index=False)</code>"` },
      { t: 'Ten means', py: `k = c.groupby(["shop", "music"], as_index=False).basket.mean(); assert near(shop_p, stats.ttest_ind(k[k.music == 1].basket, k[k.music == 0].basket).pvalue, .01), "<code>stats.ttest_ind</code> with the two times five means"` },
      { t: 'The mixed model', py: `m = smf.mixedlm("basket ~ music", c, groups="shop").fit(); assert near(sd_shop, m.cov_re.iloc[0, 0] ** .5, .02) and near(sd_customer, m.scale ** .5, .02), "Square roots of <code>mix.cov_re.iloc[0, 0]</code> and <code>mix.scale</code>"` },
      { t: 'The share', py: `assert near(icc, sd_shop ** 2 / (sd_shop ** 2 + sd_customer ** 2), 1e-3), "Variance between shops / (between shops + within)"` }
    ],
      hint: '<code>smf.mixedlm("basket ~ music", c, groups="shop").fit()</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from scipy import stats
# %%
naive_p = smf.ols("basket ~ music", c).fit().pvalues["music"]
M = c.groupby(["shop", "music"], as_index=False)["basket"].mean()
shop_p = stats.ttest_ind(M.loc[M["music"] == 1, "basket"], M.loc[M["music"] == 0, "basket"]).pvalue
mix = smf.mixedlm("basket ~ music", c, groups="shop").fit()
sd_shop, sd_customer = np.sqrt(mix.cov_re.iloc[0, 0]), np.sqrt(mix.scale)
icc = sd_shop ** 2 / (sd_shop ** 2 + sd_customer ** 2)
naive_p, shop_p, sd_shop, sd_customer, icc`
    },
    {
      id: 'groups-in-groups-2',
      title: 'What is the unit?',
      instructions: `<p>How many independent cases does each study have?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['2', '20', '4,000'],
      items: [
      { text: 'One shop with a new sign, one without, 4,000 customers', bucket: '2', why: 'With two shops you can\'t separate the sign from the shop.' },
      { text: 'Twenty schools, ten with a garden, 900 children', bucket: '20', why: 'Whole schools were chosen.' },
      { text: 'Ten days with music, ten without, 6,000 customers', bucket: '20', why: 'The lot was drawn over days.' },
      { text: 'Each of 4,000 visitors to the website gets a page by lot', bucket: '4,000', why: 'Here the person really is the unit.' }
    ]
    }
  ],
  quiz: [
    { q: 'Six shops with music, six without, 9,000 customers. Roughly how many independent cases are there?', options: ['9,000', '750', '12', '2'], answer: 2, explain: 'The music was given to whole shops.' },
    { q: 'What does a random effect describe?', options: ['Measurement errors', 'How much the groups differ among themselves', 'A column with random numbers', 'The effect of a lottery'], answer: 1, explain: 'Each group gets its own plus or minus from a common bell curve.' },
    { q: 'Whose estimate is pulled to the middle the most?', options: ['The largest groups', 'The smallest groups', 'All equally', 'The best groups'], answer: 1, explain: 'With two trips, the mean is mostly luck.' }
  ],
  project:
  {
    id: 'groups-in-groups-p',
    title: 'Who drives fastest?',
    instructions: `<p><code>r</code> holds trips by 30 drivers: <code>driver</code>, <code>late</code> (minutes late). Some drove twice, some 80 times. <code>truth</code> holds the true mean of each driver, which you normally never know.</p>
<ol><li><code>raw</code>: each driver's mean (Series, index <code>driver</code>).</li><li><code>mix</code>: a mixed model <code>late ~ 1</code> with a random effect per driver.</li><li><code>pulled</code>: the model's estimate per driver: the intercept plus the driver's random effect (Series, index <code>driver</code>).</li><li><code>err_raw</code>, <code>err_pulled</code>: the mean absolute distance from <code>truth</code>.</li><li><code>best_raw</code>: the driver with the lowest raw mean. <code>n_best</code>: how many trips did they make?</li><li>A chart: raw mean on the x axis, pulled on the y axis, one dot per driver, the size by the number of trips.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1748); _k = _r.permutation(_n.repeat([2, 3, 5, 12, 30, 80], 5)); _tr = _r.normal(9, 3, 30); _id = [f"D{i + 1:02d}" for i in range(30)]; truth = _p.Series(_tr, index=_p.Index(_id, name="driver")); r = _p.DataFrame({"driver": _n.repeat(_id, _k)}); r["late"] = (_n.repeat(_tr, _k) + _r.normal(0, 9, len(r))).round(1)`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
r.head(3)`, ``],
    goals: [
    { t: 'Raw means', py: `assert near(raw.sort_index().tolist(), r.groupby("driver").late.mean().tolist()), "<code>groupby(\\"driver\\")[\\"late\\"].mean()</code>"` },
    { t: 'Pulled to the middle', py: `m = smf.mixedlm("late ~ 1", r, groups="driver").fit(); assert near(pulled.sort_index().tolist(), [m.params["Intercept"] + m.random_effects[k].iloc[0] for k in sorted(m.random_effects)], .02), "<code>mix.random_effects[driver].iloc[0]</code> plus <code>mix.params[\\"Intercept\\"]</code>"` },
    { t: 'Closer to the truth', py: `assert near(err_raw, (r.groupby("driver").late.mean() - truth).abs().mean(), .01) and near(err_pulled, (pulled - truth).abs().mean(), .01) and err_pulled < err_raw, "<code>(raw - truth).abs().mean()</code>"` },
    { t: 'The lucky winner', py: `q = r.groupby("driver").late.agg(["mean", "size"]); assert best_raw == q["mean"].idxmin() and n_best == q["size"][best_raw], "<code>idxmin</code>, then count their rows"` },
    { t: 'The chart', py: `assert any(len(x.collections) and len(x.collections[0].get_offsets()) == 30 for x in axes), "<code>plt.scatter(raw, pulled, s=n * 3)</code>"` }
  ],
    hint: '<code>pd.Series({k: v.iloc[0] for k, v in mix.random_effects.items()})</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
# %%
raw = r.groupby("driver")["late"].mean()
n = r.groupby("driver").size()
mix = smf.mixedlm("late ~ 1", r, groups="driver").fit()
pulled = mix.params["Intercept"] + pd.Series({k: v.iloc[0] for k, v in mix.random_effects.items()}).rename_axis("driver")
err_raw, err_pulled = (raw - truth).abs().mean(), (pulled - truth).abs().mean()
best_raw = raw.idxmin()
n_best = int(n[best_raw])
fig, ax = plt.subplots(figsize=(5, 4))
ax.scatter(raw, pulled.reindex(raw.index), s=8 + n * 2, alpha=0.6)
ax.axline((9, 9), slope=1, linestyle="--")
ax.set_xlabel("raw mean (minutes late)"); ax.set_ylabel("pulled towards the middle")
print(err_raw, err_pulled, best_raw, n_best)`
  }
});
