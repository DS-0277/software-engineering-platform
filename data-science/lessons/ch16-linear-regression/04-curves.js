window.LESSONS.push({
  id: 'curves',
  title: 'Curves and logs',
  summary: 'Squares, logs and percent effects.',
  sections: [
    {
      heading: '"Linear" doesn\'t mean straight',
      html: `
<p>A little water helps, too much drowns the plant. A straight line can't say that. But a <b>square</b> can: <code>yield ~ water + water²</code> is a curve with a summit.</p>
<p>It is still called linear regression, because the <b>coefficients</b> are only multiplied and added. You may put anything into the columns: squares, roots, logarithms.</p>
<div class="ds-slot" data-i="0"></div>
<p>In the formula, you have to wrap powers in <code>I(...)</code>, because <code>**</code> means something else there.</p>
`,
      examples: [
        { caption: 'How much water is best?', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
m = smf.ols("yield_kg ~ water_l + I(water_l ** 2) + sun_hours + variety", t).fit()
b, c = m.params["water_l"], m.params["I(water_l ** 2)"]
print(f"slope {b:.2f}, square {c:.2f}, summit at {-b / (2 * c):.2f} litres")
print("p of the square:", m.pvalues["I(water_l ** 2)"].round(4))`, out: [{"k":"text","v":"slope 1.54, square -0.41, summit at 1.86 litres\np of the square: 0.0195\n"}] }
      ]
    },
    {
      heading: 'Logarithms: percent instead of units',
      html: `
<p>Order values, incomes, areas: these often grow by <b>multiplication</b>. An offer brings 35% more orders, not "40 more", on weak days and on strong days alike. The logarithm turns multiplying into adding.</p>
<div class="tbl"><table><tr><th>Model</th><th>One more unit of x means</th><th>Example</th></tr><tr><td>y ~ x</td><td>y + b</td><td>+ 0.5 kg</td></tr><tr><td><b>log(y) ~ x</b></td><td>y × e^b, for small b about + 100·b %</td><td>+ 35% orders on offer days</td></tr><tr><td>y ~ log(x)</td><td>1% more x: y + b/100</td><td></td></tr><tr><td><b>log(y) ~ log(x)</b></td><td>1% more x: + b % y (<b>elasticity</b>)</td><td>price up 1%, sales down 1.8%</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>For small coefficients, 100·b is close enough (0.05 is about 5%). For larger ones, calculate e^b.</p>
`,
      examples: [
        { caption: 'Offer days in percent', kind: 'cell', lang: 'python', code: `d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
d = d[d["holiday"] == 0].assign(month=lambda x: x["date"].dt.month, day=lambda x: x["date"].dt.dayofweek)
m = smf.ols("np.log(orders) ~ offer + sunshine_h + C(month) + C(day)", d).fit()
b = m.params["offer"]
print(f"coefficient {b:.3f} means a factor of {np.exp(b):.2f}, so {100 * (np.exp(b) - 1):+.0f}% orders")`, out: [{"k":"text","v":"coefficient 0.307 means a factor of 1.36, so +36% orders\n"}] }
      ]
    },
    {
      heading: 'Back to dollars',
      html: `
<p>The prediction of log(y) must be turned back with <code>exp</code>. But note: <code>exp(mean of the logs)</code> is rather the <b>median</b> than the mean of y. If you add up totals, this comes out too small. A simple correction: multiply by the mean of <code>exp(residuals)</code>.</p>
`,
      tip: 'Zeros have no logarithm. Don\'t simply add 1 to everything: the result then depends on whether you calculate in dollars or cents. For counts with zeros there is Poisson (Lesson 17.3).'
    }
  ],
  exercises: [
    {
      id: 'curves-1',
      title: 'Price and sales',
      instructions: `<p><code>p</code> holds 90 weeks: <code>price</code> (in $) and <code>sold</code> (pieces) of a houseplant.</p>
<ol><li><code>lin</code>: the regression <code>sold ~ price</code>. <code>loglog</code>: <code>np.log(sold) ~ np.log(price)</code>.</li><li><code>elastic</code>: the elasticity.</li><li><code>drop10</code>: by how many percent do sales change if the price rises by <b>10%</b>? (Exactly: 1.1^elastic − 1, in percent.)</li><li><code>at12_lin</code>, <code>at12_log</code>: the prediction for a price of $12 by both models. For the log model with the correction (mean of <code>exp(resid)</code>).</li><li><code>at30_lin</code>: the prediction of the line for $30. What is absurd about it?</li><li>A chart: the points, the line and the curve (for prices from 6 to 30).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(164); _q = _r.uniform(7, 24, 90); p = _p.DataFrame({"price": _q.round(2), "sold": _n.maximum(1, (_n.exp(8.2 - 1.75 * _n.log(_q) + _r.normal(0, .22, 90)))).round(0)})`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
p.head(3)`, ``],
      goals: [
      { t: 'Two models', py: `assert near(lin.params["price"], smf.ols("sold ~ price", p).fit().params["price"]) and near(loglog.params.iloc[1], smf.ols("np.log(sold) ~ np.log(price)", p).fit().params.iloc[1]), "NumPy functions are allowed in the formula."` },
      { t: 'The elasticity', py: `e_ = smf.ols("np.log(sold) ~ np.log(price)", p).fit().params.iloc[1]; assert near(elastic, e_) and near(drop10, 100 * (1.1 ** e_ - 1)), "<code>100 * (1.1 ** elastic - 1)</code>"` },
      { t: 'At 12 dollars', py: `L_ = smf.ols("np.log(sold) ~ np.log(price)", p).fit(); q = pd.DataFrame({"price": [12]}); f1 = lambda v: float(np.asarray(v).ravel()[0]); assert near(f1(at12_lin), f1(lin.predict(q))) and near(f1(at12_log), f1(np.exp(L_.predict(q))) * np.exp(L_.resid).mean()), "<code>np.exp(loglog.predict(...)) * np.exp(loglog.resid).mean()</code>"` },
      { t: 'At 30 dollars', py: `assert float(np.asarray(at30_lin).ravel()[0]) < 0, "The line promises negative sales."` },
      { t: 'The chart', py: `assert any(a.collections and len(a.lines) >= 2 for a in axes), "Scatter, line and curve"` }
    ],
      hint: '<code>x = pd.DataFrame({"price": np.linspace(6, 30, 100)})</code>, then both predictions over <code>x["price"]</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
lin = smf.ols("sold ~ price", p).fit()
loglog = smf.ols("np.log(sold) ~ np.log(price)", p).fit()
elastic = loglog.params.iloc[1]
drop10 = 100 * (1.1 ** elastic - 1)
fix = np.exp(loglog.resid).mean()
def at(price):
    q = pd.DataFrame({"price": [price]})
    return lin.predict(q).iloc[0], np.exp(loglog.predict(q).iloc[0]) * fix

at12_lin, at12_log = at(12)
at30_lin = at(30)[0]
x = pd.DataFrame({"price": np.linspace(6, 30, 100)})
fig, ax = plt.subplots(figsize=(6, 3.2))
ax.scatter(p["price"], p["sold"], alpha=0.5)
ax.plot(x["price"], lin.predict(x), label="line")
ax.plot(x["price"], np.exp(loglog.predict(x)) * fix, label="log-log")
ax.axhline(0, color="grey", linewidth=1); ax.legend(); ax.set_xlabel("price"); ax.set_ylabel("sold")
elastic, drop10, at12_lin, at12_log, at30_lin`
    },
    {
      id: 'curves-2',
      title: 'Which form fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Straight line', 'Curve with a summit (square)', 'log(y)', 'log(y) and log(x)'],
      items: [
      { text: 'Travel time by kilometres on the motorway', bucket: 'Straight line', why: 'Each kilometre costs about the same.' },
      { text: 'Harvest by the amount of water', bucket: 'Curve with a summit (square)', why: 'Too little and too much are both bad.' },
      { text: 'Germination by temperature', bucket: 'Curve with a summit (square)', why: 'There is a best temperature.' },
      { text: 'Sales on offer days compared with normal days', bucket: 'log(y)', why: '"+35%" on weak and strong days.' },
      { text: 'Salary by years at work', bucket: 'log(y)', why: 'Rises usually come in percent.' },
      { text: 'Demand by price', bucket: 'log(y) and log(x)', why: 'The elasticity.' }
    ]
    }
  ],
  quiz: [
    { q: '<code>log(y) ~ x</code> gives b = 0.70. What does one more unit of x mean?', options: ['+0.70', '+70%', 'About twice as much: e^0.70 ≈ 2.01', '+7%'], answer: 2, explain: 'For large b, "100·b %" no longer holds.' },
    { q: 'In <code>log(sales) ~ log(price)</code>, the coefficient is −1.8. The price rises by 1%. What happens?', options: ['Sales fall by about 1.8%', 'Sales fall by 1.8 pieces', 'Sales fall by 18%', 'Nothing'], answer: 0, explain: 'This is the price elasticity.' },
    { q: 'Why is <code>y ~ x + x²</code> still a "linear" regression?', options: ['Because the curve is straight', 'Because the coefficients are only multiplied by columns and added up', 'Because x is linear', 'It isn\'t one'], answer: 1, explain: 'What stands in the columns may be as curved as you like.' }
  ],
  project:
  {
    id: 'curves-p',
    title: 'Which curve does the sun make?',
    instructions: `<p>Do the tomatoes really gain the same for every hour of sun?</p>
<ol><li>Four models for <code>yield_kg</code> with <code>variety</code> and <code>feed_g</code> in all of them:</li></ol>
<p>   <code>line</code> (<code>sun_hours</code>), <code>square</code> (+ <code>I(sun_hours**2)</code>), <code>log</code> (<code>np.log(sun_hours)</code>) and <code>kink</code> (<code>sun_hours</code> + <code>extra</code>, with <code>extra</code> = max(sun − 6, 0)).</p>
<ol><li><code>T</code>: a table with the rows <code>line</code>, <code>square</code>, <code>log</code>, <code>kink</code> and the columns <code>r2</code>, <code>aic</code> and <code>sd</code> (√<code>mse_resid</code>).</li><li><code>best</code>: the name with the smallest AIC. (AIC rewards a good fit, and charges for every column.)</li><li><code>gap</code>: the AIC of the second best minus that of the best.</li><li>A chart: all four curves over the sun hours from 3 to 10 (Roma, 15 g feed), over the points.</li><li><code>honest</code>: a sentence: how sure are you of the winner? (Rule of thumb: a difference under 2 is no difference.)</li></ol>`,
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")`, ``, `honest = ""`],
    goals: [
    { t: 'Four models', py: `F_ = {"line": "sun_hours", "square": "sun_hours + I(sun_hours**2)", "log": "np.log(sun_hours)", "kink": "sun_hours + extra"}; u = t.assign(extra=(t.sun_hours - 6).clip(lower=0)); K_ = {k: smf.ols("yield_kg ~ variety + feed_g + " + f, u).fit() for k, f in F_.items()}
assert all(near(T.loc[k, "aic"], m.aic, 1e-3) and near(T.loc[k, "r2"], m.rsquared) and near(T.loc[k, "sd"], m.mse_resid ** .5) for k, m in K_.items()), "<code>fit.aic</code>, <code>fit.rsquared</code>, <code>fit.mse_resid ** 0.5</code>"` },
    { t: 'The best one', py: `assert best == T["aic"].idxmin() and near(gap, T["aic"].nsmallest(2).iloc[1] - T["aic"].min()), "<code>T[\\"aic\\"].idxmin()</code> and <code>nsmallest(2)</code>"` },
    { t: 'Four curves', py: `assert any(a.collections and len(a.lines) >= 4 for a in axes), "Predict for a table with 100 sun hours, Roma and 15 g."` },
    { t: 'Honest', py: `assert len(honest) > 40, "Name the gap."` }
  ],
    hint: 'The new table also needs the column <code>extra</code>.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
# %%
def add(d):
    return d.assign(extra=(d["sun_hours"] - 6).clip(lower=0))

t = add(t)
forms = {"line": "sun_hours", "square": "sun_hours + I(sun_hours**2)", "log": "np.log(sun_hours)", "kink": "sun_hours + extra"}
fits = {k: smf.ols("yield_kg ~ variety + feed_g + " + f, t).fit() for k, f in forms.items()}
T = pd.DataFrame({k: {"r2": m.rsquared, "aic": m.aic, "sd": np.sqrt(m.mse_resid)} for k, m in fits.items()}).T
best = T["aic"].idxmin()
two = T["aic"].nsmallest(2)
gap = two.iloc[1] - two.iloc[0]
x = add(pd.DataFrame({"sun_hours": np.linspace(3, 10, 100), "variety": "Roma", "feed_g": 15}))
fig, ax = plt.subplots(figsize=(6, 3.2))
ax.scatter(t["sun_hours"], t["yield_kg"], alpha=0.3)
for k, m in fits.items():
    ax.plot(x["sun_hours"], m.predict(x), label=k)
ax.legend(); ax.set_xlabel("sun hours"); ax.set_ylabel("kg")
print(best, gap)
T.round(3)
# %%
honest = f"The model '{best}' fits best, with an AIC advantage of {gap:.1f} over the next one. Within the range of the data, all the curves lie close together, so I would be careful with an explanation."`
  }
});
