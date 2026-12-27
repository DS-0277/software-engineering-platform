window.LESSONS.push({
  id: 'how-sure',
  title: 'How sure is each number?',
  summary: 'Standard errors, robust and clustered.',
  sections: [
    {
      heading: 'Reading the table',
      html: `
<p>The summary of a regression looks frightening, but you only need a few of its numbers. Run the cell, then find each column in the list below.</p>
`
    },
    {
      heading: 'Three assumptions behind the standard error',
      html: `
<ol><li>The residuals scatter <b>everywhere to the same extent</b>.</li><li>The rows are <b>independent</b> of each other.</li><li>The model has roughly the right form.</li></ol>
<p>The first one is often violated: large orders scatter more than small ones. The remedy costs nothing: <b>robust standard errors</b> (<code>cov_type="HC3"</code>). The coefficients stay the same, only their uncertainty is calculated differently.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Long routes scatter more', kind: 'cell', lang: 'python', code: `import pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
m = smf.ols("hours ~ distance_km + rain", d).fit()
r = m.get_robustcov_results("HC3")
print("spread of the residuals, short routes:", m.resid[d["distance_km"] < 10].std().round(2), " long ones:", m.resid[d["distance_km"] > 30].std().round(2))
print("std err of distance:", m.bse["distance_km"].round(4), "usual,", r.bse[1].round(4), "robust")`, out: [{"k":"text","v":"spread of the residuals, short routes: 1.15  long ones: 2.39\nstd err of distance: 0.0032 usual, 0.0039 robust\n"}] }
      ]
    },
    {
      heading: 'The second one is more dangerous',
      html: `
<p>Eight plants in a bed, 52 weeks of the same shop, 20 orders from one customer: such rows aren't independent. Then you need <b>clustered standard errors</b>: they allow the rows within a group to belong together.</p>
<div class="ds-slot" data-i="0"></div>
<p>The estimate is the same, but its uncertainty is four times as large. With fewer than about 30 groups, even the clustered error is still a little too small. Then the honest way is the group mean (Lesson 14.2) or a mixed model (Lesson 17.4).</p>
`,
      examples: [
        { caption: '384 plants, but only 12 gardens', kind: 'cell', lang: 'python', code: `g = pd.read_csv("data/school_gardens.csv")
f = "height_cm ~ C(watering, Treatment('by hand'))"
usual = smf.ols(f, g).fit()
cluster = smf.ols(f, g).fit(cov_type="cluster", cov_kwds={"groups": g["garden"]})
for name, k in [("usual", usual), ("clustered by garden", cluster)]:
    print(f"{name:<20} {k.params.iloc[1]:.2f} ± {k.bse.iloc[1]:.2f}, p = {k.pvalues.iloc[1]:.2g}")`, out: [{"k":"text","v":"usual                -1.82 ± 0.31, p = 1.5e-08\nclustered by garden  -1.82 ± 1.26, p = 0.15\n"}] }
      ],
      tip: 'By default, use HC3. If something was assigned or measured in groups, cluster by group. There is hardly ever a good reason for the "usual" standard errors.'
    }
  ],
  exercises: [
    {
      id: 'how-sure-1',
      title: 'Three standard errors',
      instructions: `<p><code>data/card_panel.csv</code>: monthly spend of 1,400 customers over 18 months. <code>joined</code> is the month in which someone got the card (empty: never).</p>
<ol><li>A column <code>has_card</code>: 1 if <code>month &gt;= joined</code>, otherwise 0 (never: 0).</li><li><code>m</code>: <code>spend ~ has_card + C(month)</code>. <code>b</code>: the coefficient of <code>has_card</code>.</li><li><code>se</code>: a dictionary with the standard error of <code>has_card</code>: <code>"usual"</code>, <code>"HC3"</code> and <code>"cluster"</code> (by <code>customer</code>).</li><li><code>ratio</code>: cluster ÷ usual.</li><li><code>low</code>, <code>high</code>: the 95% interval with the clustered error (± 1.96).</li><li><code>cause</code>: may you say that the card brings <code>b</code> dollars? <code>True</code>/<code>False</code></li></ol>`,
      kind: 'nb',
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
c = pd.read_csv("data/card_panel.csv")`, ``],
      goals: [
      { t: 'The card column', py: `assert c["has_card"].sum() == (c.month >= c.joined).sum() and set(c["has_card"].unique()) == {0, 1}, "<code>(c[\\"month\\"] >= c[\\"joined\\"]).astype(int)</code>. Comparisons with an empty value are False."` },
      { t: 'The coefficient', py: `k = smf.ols("spend ~ has_card + C(month)", c).fit(); assert near(b, k.params["has_card"]), "Month as a category"` },
      { t: 'Three errors', py: `k = smf.ols("spend ~ has_card + C(month)", c); assert near([se["usual"], se["HC3"], se["cluster"]], [k.fit().bse["has_card"], k.fit(cov_type="HC3").bse["has_card"], k.fit(cov_type="cluster", cov_kwds={"groups": c.customer}).bse["has_card"]], 1e-4) and near(ratio, se["cluster"] / se["usual"]), "<code>fit(cov_type=\\"cluster\\", cov_kwds={\\"groups\\": c[\\"customer\\"]})</code>"` },
      { t: 'The interval and the cause', py: `assert near([low, high], [b - 1.96 * se["cluster"], b + 1.96 * se["cluster"]]) and cause is False, "Who gets a card? Were they drawn by lot?"` }
    ],
      done: 'The truth in this data is $4.50. The model says much more, and its narrow interval doesn\'t help at all: card holders were keener gardeners before. Chapter 18 deals with that.',
      hint: '<code>model = smf.ols(...)</code>, then <code>model.fit(...)</code> three times',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
c = pd.read_csv("data/card_panel.csv")
# %%
c["has_card"] = (c["month"] >= c["joined"]).astype(int)
model = smf.ols("spend ~ has_card + C(month)", c)
m = model.fit()
b = m.params["has_card"]
se = {"usual": m.bse["has_card"], "HC3": model.fit(cov_type="HC3").bse["has_card"],
      "cluster": model.fit(cov_type="cluster", cov_kwds={"groups": c["customer"]}).bse["has_card"]}
ratio = se["cluster"] / se["usual"]
low, high = b - 1.96 * se["cluster"], b + 1.96 * se["cluster"]
cause = False
b, se, ratio, low, high`
    },
    {
      id: 'how-sure-2',
      title: 'Which standard error?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Robust (HC3)', 'Clustered'],
      items: [
      { text: 'Order value by discount, one order per customer', bucket: 'Robust (HC3)', why: 'Independent, but the scatter differs.' },
      { text: 'Harvest by sun hours, each plant in its own pot', bucket: 'Robust (HC3)', why: 'Independent rows.' },
      { text: 'Weekly sales of 40 shops over two years', bucket: 'Clustered', why: 'Cluster by shop.' },
      { text: 'Test marks of pupils, the teaching method was drawn per class', bucket: 'Clustered', why: 'Cluster by class.' },
      { text: 'Heights of seedlings, eight in each tray', bucket: 'Clustered', why: 'Cluster by tray.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do robust standard errors (HC3) change?', options: ['The coefficients', 'Only the uncertainty of the coefficients', 'R²', 'The data'], answer: 1, explain: 'The line stays where it is.' },
    { q: '50 shops, 100 weeks each. By what do you cluster?', options: ['By shop', 'By week number only', 'By sales', 'Not at all, there are 5,000 rows'], answer: 0, explain: 'The weeks of one shop resemble each other.' },
    { q: 'Which column of the table do you read first?', options: ['P>|t|', 't', 'The interval', 'std err'], answer: 2, explain: 'It shows the size and the uncertainty at the same time.' }
  ],
  project:
  {
    id: 'how-sure-p',
    title: 'Does the promise hold?',
    instructions: `<p>A 95% interval should contain the truth in 95% of cases. Test it on clustered data.</p>
<p>20 shops, 30 weeks each. Half of the shops have a new sign (<code>sign</code>; assigned per shop). True effect: <b>0</b>. <code>y</code> = shop level (sd 3) + noise (sd 5).</p>
<ol><li>A function <code>world()</code> that returns a DataFrame with <code>shop</code>, <code>sign</code>, <code>y</code> (600 rows, the ten shops with the sign are drawn by lot).</li><li>A function <code>covers(d)</code> that returns three <code>True</code>/<code>False</code> values: does the 95% interval of <code>sign</code> contain 0, for (a) usual, (b) clustered by shop, (c) a regression on the 20 shop means?</li><li><code>C</code>: a Series with the coverage over 300 worlds: <code>usual</code>, <code>cluster</code>, <code>means</code>.</li><li><code>width</code>: the mean widths of the three intervals (a Series with the same names).</li><li><code>lesson</code>: a sentence.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(166)`, ``, `lesson = ""`],
    goals: [
    { t: 'A world', py: `d_ = world(); assert len(d_) == 600 and d_.groupby("shop")["sign"].nunique().max() == 1 and d_.groupby("shop")["sign"].first().sum() == 10, "One value of <code>sign</code> per shop, ten shops with 1."` },
    { t: 'Three answers', py: `q = covers(world()); assert len(q) == 3, "Return three truth values."` },
    { t: 'The coverage', py: `assert C["usual"] < .6 and .84 < C["cluster"] < .98 and .9 < C["means"] <= .99, "300 worlds"` },
    { t: 'The width', py: `assert width["usual"] < width["cluster"] < width["means"] * 1.2, "<code>high - low</code> on average"` },
    { t: 'The lesson', py: `assert len(lesson) > 40, "Which interval lies, and by how much?"` }
  ],
    hint: 'Let one function return the interval limits, and calculate both the coverage and the width from them.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(166)
# %%
shop = np.repeat(np.arange(20), 30)
def world():
    sign = rng.permutation([0, 1] * 10)
    y = rng.normal(0, 3, 20)[shop] + rng.normal(0, 5, 600)
    return pd.DataFrame({"shop": shop, "sign": sign[shop], "y": y})

def limits(d):
    model = smf.ols("y ~ sign", d)
    means = d.groupby("shop", as_index=False)[["sign", "y"]].mean()
    fits = [model.fit(), model.fit(cov_type="cluster", cov_kwds={"groups": d["shop"]}), smf.ols("y ~ sign", means).fit()]
    return np.array([f.conf_int().loc["sign"] for f in fits])

def covers(d):
    L = limits(d)
    return (L[:, 0] < 0) & (L[:, 1] > 0)

A = np.array([limits(world()) for _ in range(300)])
names = ["usual", "cluster", "means"]
C = pd.Series(((A[:, :, 0] < 0) & (A[:, :, 1] > 0)).mean(axis=0), index=names)
width = pd.Series((A[:, :, 1] - A[:, :, 0]).mean(axis=0), index=names)
C, width
# %%
lesson = f"The usual interval contains the truth in only {C['usual']:.0%} of cases instead of 95%, because it takes 600 weeks for 600 independent facts. Clustered it is {C['cluster']:.0%}, with shop means {C['means']:.0%}."`
  }
});
