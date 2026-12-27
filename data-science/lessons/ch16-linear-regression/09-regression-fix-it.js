window.LESSONS.push({
  id: 'regression-fix-it',
  title: 'Fix-it set: five regressions that say too much',
  summary: 'Five regressions with a flaw.',
  sections: [
    {
      heading: 'Before you believe a coefficient',
      html: `
<ol><li><b>What is compared with what?</b> Say the sentence with "among ... with the same ...".</li><li><b>Are the rows independent?</b> Otherwise cluster.</li><li><b>Is there a pattern in the residuals?</b> Is one point pulling?</li><li><b>What does the 0 stand for?</b> Base group, interaction, intercept.</li><li><b>Is it a cause, or only a good predictor?</b></li></ol>
`,
      tip: 'Fix the code first, then write down in one sentence how the message has changed.'
    }
  ],
  exercises: [
    {
      id: 'regression-fix-it-1',
      title: 'Ticket 1: two plants, 40 kilos',
      instructions: `<p>"With one more hour of sun, a plant brings ..." The number comes out far too large and shaky, because two weights lack the decimal point (40 instead of 4.0).</p>
<p>Repair the two values (divide by 10 whatever is over 15 kg; don't delete them) and calculate <code>slope</code> and <code>se</code> (HC3) again.</p>`,
      kind: 'nb',
      data: ['harvest_raw'],
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
h = pd.read_csv("data/harvest_raw.csv").dropna()`, `m = smf.ols("weight_kg ~ sun_hours", h).fit()
slope, se = m.params["sun_hours"], m.bse["sun_hours"]
slope, se`],
      goals: [
      { t: 'Repaired, not deleted', py: `u = pd.read_csv("data/harvest_raw.csv").dropna(); u.loc[u.weight_kg > 15, "weight_kg"] /= 10; k = smf.ols("weight_kg ~ sun_hours", u).fit(cov_type="HC3"); assert near(slope, k.params["sun_hours"], 1e-5), "<code>h.loc[h[\\"weight_kg\\"] > 15, \\"weight_kg\\"] /= 10</code>"
assert near(se, k.bse["sun_hours"], 1e-5), "<code>fit(cov_type=\\"HC3\\")</code>"` }
    ],
      hint: 'Look at <code>h.nlargest(3, "weight_kg")</code> first.',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
h = pd.read_csv("data/harvest_raw.csv").dropna()
# %%
h.loc[h["weight_kg"] > 15, "weight_kg"] /= 10
m = smf.ols("weight_kg ~ sun_hours", h).fit(cov_type="HC3")
slope, se = m.params["sun_hours"], m.bse["sun_hours"]
slope, se`
    },
    {
      id: 'regression-fix-it-2',
      title: 'Ticket 2: the shop number',
      instructions: `<p>"Per shop number, the order value rises by ..." Someone put <code>shop_id</code> into the model as a number. Repair <code>m</code>, so that the shops are a <b>category</b> with Harbour Street (1) as the base, and <code>online</code>: how much higher or lower is the value of an online order (shop 4) than in Harbour Street?</p>`,
      kind: 'nb',
      data: ['orders', 'order_lines'],
      setup: `import pandas as _p
_l = _p.read_csv("data/order_lines.csv"); _o = _p.read_csv("data/orders.csv"); _o["value"] = _o.order_id.map((_l.quantity * _l.unit_price).groupby(_l.order_id).sum()); o = _o.dropna(subset=["value"])[["shop_id", "value"]].reset_index(drop=True)`,
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
o.head(3)`, `m = smf.ols("value ~ shop_id", o).fit()
online = m.params["shop_id"] * 3
m.params, online`],
      goals: [
      { t: 'A category', py: `assert len(m.params) == 4, "<code>C(shop_id)</code> gives three dummies plus the intercept."` },
      { t: 'Online against Harbour Street', py: `g_ = o.groupby("shop_id").value.mean(); assert near(online, g_[4] - g_[1], 1e-5), "The coefficient of shop 4"` }
    ],
      hint: '<code>m.params["C(shop_id)[T.4]"]</code>',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
# %%
m = smf.ols("value ~ C(shop_id)", o).fit()
online = m.params["C(shop_id)[T.4]"]
m.params, online`
    },
    {
      id: 'regression-fix-it-3',
      title: 'Ticket 3: "feed is harmful"',
      instructions: `<p>"The coefficient of feed is negative. Feed harms the tomatoes!" But the model contains an interaction, so this number is only the effect at 0 hours of sun.</p>
<p>Repair <code>effect</code>: a dictionary with the effect of <b>30 g</b> of feed at 4, 7 and 9 hours of sun.</p>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
m = smf.ols("yield_kg ~ sun_hours * feed_g + variety", t).fit()`, `effect = {4: 30 * m.params["feed_g"], 7: 30 * m.params["feed_g"], 9: 30 * m.params["feed_g"]}
effect`],
      goals: [
      { t: 'It depends on the sun', py: `q = m.params; assert all(near(effect[s_], 30 * (q["feed_g"] + s_ * q["sun_hours:feed_g"]), 1e-6) for s_ in (4, 7, 9)), "30 · (b_feed + hours · b_product)"` }
    ],
      hint: 'The product is called <code>m.params["sun_hours:feed_g"]</code>.',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
m = smf.ols("yield_kg ~ sun_hours * feed_g + variety", t).fit()
# %%
b, c = m.params["feed_g"], m.params["sun_hours:feed_g"]
effect = {s: 30 * (b + s * c) for s in (4, 7, 9)}
effect`
    },
    {
      id: 'regression-fix-it-4',
      title: 'Ticket 4: 208 weeks, four shops',
      instructions: `<p>"The new window raises sales, p = 0.004." Four shops over 52 weeks each, two of them with the new window. The usual standard error believes in 208 independent weeks.</p>
<p>Repair the evaluation: <code>d2</code> = one row per shop (mean of <code>sales</code>), and <code>p</code>: the p-value of the regression <code>sales ~ window</code> on these four rows.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1694); _s = _n.repeat([5200, 6100, 5400, 6600], 52); d = _p.DataFrame({"shop": _n.repeat(["A", "B", "C", "D"], 52), "week": _n.tile(range(1, 53), 4), "window": _n.repeat([0, 0, 1, 1], 52), "sales": (_s + _r.normal(0, 620, 208)).round(0)})`,
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
d.head(3)`, `d2 = d
p = smf.ols("sales ~ window", d2).fit().pvalues["window"]
p`],
      goals: [
      { t: 'One row per shop', py: `assert len(d2) == 4, "<code>d.groupby([\\"shop\\", \\"window\\"], as_index=False)[\\"sales\\"].mean()</code>"` },
      { t: 'The honest p', py: `k = d.groupby(["shop", "window"], as_index=False).sales.mean(); assert near(p, smf.ols("sales ~ window", k).fit().pvalues["window"], 1e-5) and p > .3, "The same formula with four rows."` }
    ],
      hint: 'Only four units: you would need far more shops, or a comparison with before (Lesson 18.5).',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
# %%
d2 = d.groupby(["shop", "window"], as_index=False)["sales"].mean()
p = smf.ols("sales ~ window", d2).fit().pvalues["window"]
p`
    }
  ],
  quiz: [
    { q: 'A model has R² = 0.99. What is your first thought?', options: ['Excellent', 'Does a column contain the answer already?', 'Too many rows', 'The p-values are too small'], answer: 1, explain: 'Such numbers are nearly always too good to be true.' },
    { q: 'Someone puts the postcode into the model as a number. What is wrong with that?', options: ['Nothing', 'The model believes that 90210 is "more" than 10001. A postcode is a category', 'Postcodes are too long', 'It needs a logarithm'], answer: 1, explain: 'For so many categories, group them or pull them together.' },
    { q: '"The effect isn\'t significant any more after I clustered." What do you do?', options: ['Leave the clustering out again', 'Report the clustered result: the earlier certainty was an illusion', 'Take HC3 instead', 'Collect more weeks from the same shops'], answer: 1, explain: 'More weeks hardly help. More shops do.' }
  ],
  project:
  {
    id: 'regression-fix-it-p',
    title: 'Ticket 5: R² = 0.99',
    instructions: `<p>"Our model explains 99% of the revenue!" The model for <code>data/habits.csv</code>: <code>year_spend ~ visits_a_month * basket</code>. Of course: the yearly spend <b>is</b> visits × basket × 12.</p>
<ol><li><code>r2_trick</code>: R² of this model.</li><li><code>m</code>: an honest model that only uses what you know about a <b>new</b> customer after the first order: <code>basket</code>, <code>share_online</code>, <code>share_tools</code>, <code>items_per_order</code>. With <code>np.log(year_spend)</code>.</li><li><code>r2_honest</code>: its R².</li><li><code>V</code>: the VIF of the four columns (Series).</li><li><code>err</code>: the typical error as a factor: e^(standard deviation of the residuals).</li><li><code>mail</code>: two sentences to the author: what is wrong with the 99%, and what is the honest model good for?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor
h = pd.read_csv("data/habits.csv")`, ``, `mail = ""`],
    goals: [
    { t: 'The trick', py: `assert near(r2_trick, smf.ols("year_spend ~ visits_a_month * basket", h).fit().rsquared), "R² of the author's model"` },
    { t: 'The honest model', py: `k = smf.ols("np.log(year_spend) ~ basket + share_online + share_tools + items_per_order", h).fit(); assert near(r2_honest, k.rsquared), "Without <code>visits_a_month</code>, and with the logarithm."` },
    { t: 'VIF and error', py: `k = smf.ols("np.log(year_spend) ~ basket + share_online + share_tools + items_per_order", h).fit(); assert near(V["basket"], variance_inflation_factor(k.model.exog, 1), 1e-3) and len(V) == 4 and near(err, np.exp(k.resid.std()), .01), "<code>np.exp(m.resid.std())</code>"` },
    { t: 'The mail', py: `assert len(mail) > 100, "Does the author predict something, or only repeat a definition?"` }
  ],
    hint: 'A factor of 1.5 means: usually between 1/1.5 and 1.5 times the prediction.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor
h = pd.read_csv("data/habits.csv")
# %%
r2_trick = smf.ols("year_spend ~ visits_a_month * basket", h).fit().rsquared
cols = ["basket", "share_online", "share_tools", "items_per_order"]
m = smf.ols("np.log(year_spend) ~ " + " + ".join(cols), h).fit()
r2_honest = m.rsquared
V = pd.Series([variance_inflation_factor(m.model.exog, i + 1) for i in range(4)], index=cols)
err = np.exp(m.resid.std())
r2_trick, r2_honest, V.round(1).to_dict(), err
# %%
mail = f"The 99% come about because yearly spend is nothing but visits times basket: the model repeats a definition. With what we know after the first order, we explain {r2_honest:.0%} of the differences (on the log scale), and are typically off by a factor of {err:.1f}. That is enough to put customers roughly in order, but not for a budget."`
  }
});
