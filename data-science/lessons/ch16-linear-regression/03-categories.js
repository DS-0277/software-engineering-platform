window.LESSONS.push({
  id: 'categories',
  title: 'Categories',
  summary: 'Dummy variables and the base group.',
  sections: [
    {
      heading: 'How do you calculate with "Roma"?',
      html: `
<p>A regression needs numbers. Three varieties are <b>not</b> 1, 2, 3: otherwise Sungold would be "twice as much" as Gardener. Instead there is a yes/no column for each category except one: <b>dummy variables</b>.</p>
<div class="tbl"><table><tr><th>variety</th><th>Roma?</th><th>Sungold?</th></tr><tr><td>Gardener</td><td>0</td><td>0</td></tr><tr><td>Roma</td><td>1</td><td>0</td></tr><tr><td>Sungold</td><td>0</td><td>1</td></tr></table></div>
<p>Gardener, with zeros everywhere, is the <b>base group</b>. Each coefficient is the difference from it.</p>
<div class="ds-slot" data-i="0"></div>
<p>Without other columns, the regression simply returns the group means: the intercept is the mean of the base group, the rest are differences.</p>
`,
      examples: [
        { caption: 'statsmodels does it by itself', kind: 'cell', lang: 'python', code: `import pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
print(smf.ols("yield_kg ~ variety", t).fit().params.round(3).to_string())
print(t.groupby("variety")["yield_kg"].mean().round(3).to_dict())`, out: [{"k":"text","v":"Intercept             4.037\nvariety[T.Roma]       0.039\nvariety[T.Sungold]   -0.069\n{'Gardener': 4.037, 'Roma': 4.076, 'Sungold': 3.967}\n"}] }
      ]
    },
    {
      heading: 'Choosing the base',
      html: `
<p>The base should be something people know: the old version, the largest shop, "no feed". By default the first one in the alphabet is taken.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Another base, the same model', kind: 'cell', lang: 'python', code: `m1 = smf.ols("yield_kg ~ sun_hours + variety", t).fit()
m2 = smf.ols("yield_kg ~ sun_hours + C(variety, Treatment('Roma'))", t).fit()
print(m1.params.round(2).to_dict())
print({k.split("[")[-1].strip("T.]") : round(v, 2) for k, v in m2.params.items()})
print("same predictions:", bool((m1.fittedvalues - m2.fittedvalues).abs().max() < 1e-9))`, out: [{"k":"text","v":"{'Intercept': 0.54, 'variety[T.Roma]': 0.42, 'variety[T.Sungold]': 0.05, 'sun_hours': 0.52}\n{'Intercept': 0.97, 'Gardener': -0.42, 'Sungold': -0.37, 'sun_hours': 0.52}\nsame predictions: True\n"}] }
      ]
    },
    {
      heading: 'Is the variety important at all?',
      html: `
<p>Don't look at the single p-values: they depend on the base. Test all the dummies <b>together</b> with an F-test.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'One question, one test', kind: 'cell', lang: 'python', code: `import statsmodels.api as sm
print(sm.stats.anova_lm(m1, typ=2).round(4))`, out: [{"k":"text","v":"             sum_sq     df         F  PR(>F)\nvariety      6.6643    2.0    7.9921  0.0005\nsun_hours  204.5788    1.0  490.6822  0.0000\nResidual    73.3792  176.0       NaN     NaN\n"}] }
      ],
      tip: 'With many categories (40 towns, 300 products), dummies become shaky, because each one only has a few rows. Then pull them together (Lessons 13.5 and 17.4).'
    }
  ],
  exercises: [
    {
      id: 'categories-1',
      title: 'Weekdays',
      instructions: `<p><code>data/deliveries.csv</code>: how do the hours depend on the weekday?</p>
<ol><li><code>m</code>: the regression <code>hours ~ distance_km + rain + weekday</code> with <b>Wed</b> as the base.</li><li><code>mon</code>: the coefficient for Monday. <code>fri_vs_mon</code>: the difference Friday − Monday (from the coefficients).</li><li><code>p_day</code>: the p-value of the F-test for the weekday as a whole.</li><li><code>wrong</code>: a regression with the weekday as a number (Mon = 1 … Fri = 5): R². And <code>r2</code>: that of <code>m</code>.</li><li><code>pred</code>: the prediction for Monday, 20 km, rain.</li></ol>`,
      kind: 'nb',
      cells: [`import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")`, ``],
      goals: [
      { t: 'Base Wednesday', py: `k = smf.ols("hours ~ distance_km + rain + C(weekday, Treatment('Wed'))", d).fit(); assert near(mon, [v for q, v in k.params.items() if "Mon" in q][0]) and near(m.rsquared, k.rsquared), "<code>C(weekday, Treatment('Wed'))</code>"` },
      { t: 'Friday against Monday', py: `k = smf.ols("hours ~ distance_km + rain + C(weekday, Treatment('Mon'))", d).fit(); assert near(fri_vs_mon, [v for q, v in k.params.items() if "Fri" in q][0]), "Subtract the two coefficients. The base drops out."` },
      { t: 'The day as a whole', py: `k = sm.stats.anova_lm(m, typ=2); assert near(p_day, k.loc[[i for i in k.index if "weekday" in i][0], "PR(>F)"], 1e-9), "<code>sm.stats.anova_lm(m, typ=2)</code>, row weekday, column <code>PR(>F)</code>"` },
      { t: 'As a number', py: `assert near(wrong, smf.ols("hours ~ distance_km + rain + n", d.assign(n=d.weekday.map({"Mon": 1, "Tue": 2, "Wed": 3, "Thu": 4, "Fri": 5}))).fit().rsquared) and near(r2, m.rsquared), "<code>d[\\"weekday\\"].map({\\"Mon\\": 1, ...})</code>"` },
      { t: 'A prediction', py: `assert near(float(np.asarray(pred).ravel()[0]), float(m.predict(pd.DataFrame({"weekday": ["Mon"], "distance_km": [20], "rain": [1]})).iloc[0])), "<code>m.predict(pd.DataFrame({...}))</code>"` }
    ],
      hint: 'Print <code>m.params</code> first, to see the long names.',
      solution: `# %%
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
# %%
m = smf.ols("hours ~ distance_km + rain + C(weekday, Treatment('Wed'))", d).fit()
p = {k.split("T.")[-1].strip("]"): v for k, v in m.params.items()}
mon, fri_vs_mon = p["Mon"], p["Fri"] - p["Mon"]
table = sm.stats.anova_lm(m, typ=2)
p_day = table.loc["C(weekday, Treatment('Wed'))", "PR(>F)"]
d["n"] = d["weekday"].map({"Mon": 1, "Tue": 2, "Wed": 3, "Thu": 4, "Fri": 5})
wrong = smf.ols("hours ~ distance_km + rain + n", d).fit().rsquared
r2 = m.rsquared
pred = m.predict(pd.DataFrame({"weekday": ["Mon"], "distance_km": [20], "rain": [1]})).iloc[0]
mon, fri_vs_mon, p_day, wrong, r2, pred`
    },
    {
      id: 'categories-2',
      title: '"Not significant"',
      instructions: `<p>In the model with the base Gardener, Sungold has p = 0.65, Roma p = 0.0003. A colleague deletes the Sungold column. What happens?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The model becomes better.', why: 'It only becomes a different one.' },
      { text: 'Nothing, it wasn\'t significant.', why: 'The meaning of the other numbers changes.' },
      { text: 'Sungold silently becomes part of the base. Now Roma is compared with "Gardener or Sungold".', why: 'Yes. A category stays in as a whole or goes out as a whole.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How many dummy columns are needed for five weekdays (with an intercept)?', options: ['5', '4', '1', '7'], answer: 1, explain: 'The fifth one is the base. With all five plus the intercept, one column would be superfluous.' },
    { q: 'In <code>y ~ shop</code> with the base "Online", the coefficient of "Mill Lane" is −4. What does it mean?', options: ['Mill Lane has the value −4', 'Mill Lane is on average 4 lower than Online', 'Online is 4 lower', 'The difference is 4%'], answer: 1, explain: 'Each coefficient is a difference from the base.' },
    { q: 'How do you test whether the category matters at all?', options: ['By the smallest p-value among the dummies', 'With an F-test of all the dummies together', 'By leaving out the base', 'By R² alone'], answer: 1, explain: 'Single p-values change with the base, the F-test doesn\'t.' }
  ],
  project:
  {
    id: 'categories-p',
    title: 'A fair ranking of the shops',
    instructions: `<p>Which shop has the most valuable orders, if you take the season and the discount into account?</p>
<p><code>o</code> is ready: <code>shop</code>, <code>value</code> (order value), <code>discount</code>, <code>month</code>, only completed orders.</p>
<ol><li><code>raw</code>: the mean value for each shop (a Series).</li><li><code>m</code>: <code>value ~ C(shop) + C(month) + discount</code>.</li><li><code>adj</code>: for each shop the mean prediction if <b>all</b> orders came from this shop: put the shop into a copy of <code>o</code>, predict, take the mean.</li><li><code>change</code>: adj − raw.</li><li><code>ci</code>: the 95% interval for the difference between Online and Harbour Street.</li><li>A bar chart with raw and adjusted side by side. <code>note</code>: a sentence.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'shops', 'order_lines', 'products'],
    setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv", parse_dates=["order_date"]).merge(_p.read_csv("data/shops.csv"), on="shop_id"); _l = _p.read_csv("data/order_lines.csv"); _l = _l.merge(_p.read_csv("data/products.csv")[["product_id"]], on="product_id"); _o["value"] = _o.order_id.map((_l.quantity * _l.unit_price).groupby(_l.order_id).sum()); _o["month"] = _o.order_date.dt.month; o = _o.loc[(_o.status == "complete") & _o.value.notna(), ["shop", "value", "discount", "month"]].reset_index(drop=True)`,
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
o.head(3)`, ``, `note = ""`],
    goals: [
    { t: 'Raw means', py: `assert near(raw["Online"], o[o.shop == "Online"].value.mean()) and len(raw) == 4, "<code>o.groupby(\\"shop\\")[\\"value\\"].mean()</code>"` },
    { t: 'The model', py: `assert near(m.rsquared, smf.ols("value ~ C(shop) + C(month) + discount", o).fit().rsquared), "Month as a category, not as a number."` },
    { t: 'Adjusted means', py: `assert all(near(adj[s_], m.predict(o.assign(shop=s_)).mean()) for s_ in raw.index) and near(change["Online"], adj["Online"] - raw["Online"]), "<code>m.predict(o.assign(shop=s)).mean()</code>"` },
    { t: 'The interval', py: `k = m.conf_int(); assert near(list(ci), k.loc["C(shop)[T.Online]"].tolist()), "Harbour Street is the base, so it is directly in <code>conf_int()</code>."` },
    { t: 'A chart and a note', py: `assert any(len(a.patches) >= 8 for a in axes) and len(note) > 40, "<code>pd.DataFrame({\\"raw\\": raw, \\"adjusted\\": adj}).plot.bar()</code>"` }
  ],
    hint: '<code>adj = pd.Series({s: m.predict(o.assign(shop=s)).mean() for s in raw.index})</code>',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
raw = o.groupby("shop")["value"].mean()
m = smf.ols("value ~ C(shop) + C(month) + discount", o).fit()
adj = pd.Series({s: m.predict(o.assign(shop=s)).mean() for s in raw.index})
change = adj - raw
ci = tuple(m.conf_int().loc["C(shop)[T.Online]"])
pd.DataFrame({"raw": raw, "adjusted": adj}).plot.bar(figsize=(6, 3), rot=0, ylabel="order value")
raw, adj, change, ci
# %%
note = f"The order of the shops stays the same after the adjustment, and the largest change is {change.abs().max():.2f} dollars. Season and discount don't explain the differences between the shops."`
  }
});
