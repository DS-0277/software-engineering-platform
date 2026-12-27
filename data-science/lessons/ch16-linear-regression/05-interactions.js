window.LESSONS.push({
  id: 'interactions',
  title: 'Interactions',
  summary: 'When one effect depends on another.',
  sections: [
    {
      heading: 'Feed only works in the sun',
      html: `
<p>Juno suspects: "In the shade I can save myself the feed." This is an <b>interaction</b>: the effect of the feed depends on the sun. A model with only <code>feed + sun</code> can't express that. It gives the feed <b>one</b> number for everywhere.</p>
`
    },
    {
      heading: 'Reading the product',
      html: `
<p>With <code>sun * feed</code>, the effect of 1 g of feed is: <b>b_feed + b_product · sun</b>. The coefficient of <code>feed_g</code> alone therefore only holds for sun = 0. Nobody has a garden without sun.</p>
<div class="ds-slot" data-i="0"></div>
<p>The product stays exactly the same. But <code>feed_g</code> now means "the effect at 6.5 hours of sun", which is a normal place. Its p-value was never "wrong", it only answered a question nobody had asked.</p>
`,
      examples: [
        { caption: 'Centre, and the numbers become readable', kind: 'cell', lang: 'python', code: `import pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
t["sun_c"] = t["sun_hours"] - 6.5
for f in ["yield_kg ~ sun_hours * feed_g", "yield_kg ~ sun_c * feed_g"]:
    p = smf.ols(f, t).fit()
    print(f"{f:<32} feed_g = {p.params['feed_g']:+.4f} (p = {p.pvalues['feed_g']:.3f}), product = {p.params.iloc[-1]:.4f}")`, out: [{"k":"text","v":"yield_kg ~ sun_hours * feed_g    feed_g = -0.0091 (p = 0.499), product = 0.0044\nyield_kg ~ sun_c * feed_g        feed_g = +0.0197 (p = 0.000), product = 0.0044\n"}] }
      ]
    },
    {
      heading: 'Interactions with categories',
      html: `
<p><code>value ~ C(shop) * discount</code> gives each shop its own slope. This is almost like a separate regression for each shop, with the advantage that you can <b>test</b> whether the slopes differ.</p>
`,
      tip: 'Always leave the individual parts in the model as well (<code>a * b</code>, not only <code>a:b</code>). And don\'t report an interaction as a table of coefficients: draw it, or give the effect for two or three typical values.'
    }
  ],
  exercises: [
    {
      id: 'interactions-1',
      title: 'Does rain slow down everybody?',
      instructions: `<p><code>data/deliveries.csv</code>: does the rain cost the same time on short and long routes?</p>
<ol><li><code>m</code>: <code>hours ~ distance_km * rain</code>.</li><li><code>at5</code>, <code>at40</code>: the extra time through rain at 5 km and at 40 km.</li><li><code>c</code>: the same model with <code>km_c = distance_km − 20</code>. <code>mid</code>, <code>lo</code>, <code>hi</code>: the effect of the rain at 20 km with a 95% interval (directly from the coefficients).</li><li><code>p_inter</code>: the p-value of the interaction.</li><li><code>simple</code>: is a model without an interaction enough at the 5% level? (<code>True</code>/<code>False</code>)</li></ol>`,
      kind: 'nb',
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")`, ``],
      goals: [
      { t: 'The model', py: `assert near(m.params["distance_km:rain"], smf.ols("hours ~ distance_km * rain", d).fit().params["distance_km:rain"]), "<code>distance_km * rain</code> already contains both single parts."` },
      { t: 'At 5 and at 40 km', py: `q = m.params; assert near([at5, at40], [q["rain"] + 5 * q["distance_km:rain"], q["rain"] + 40 * q["distance_km:rain"]]), "b_rain + b_product · km"` },
      { t: 'Centred', py: `k = smf.ols("hours ~ km_c * rain", d.assign(km_c=d.distance_km - 20)).fit(); assert near([mid, lo, hi], [k.params["rain"], *k.conf_int().loc["rain"]]), "After centring, <code>rain</code> stands for 20 km."` },
      { t: 'Is it needed?', py: `assert near(p_inter, m.pvalues["distance_km:rain"]) and simple == bool(m.pvalues["distance_km:rain"] > .05), "Compare p with 0.05."` }
    ],
      hint: '<code>c.conf_int().loc["rain"]</code>',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
# %%
m = smf.ols("hours ~ distance_km * rain", d).fit()
def rain_at(km):
    return m.params["rain"] + km * m.params["distance_km:rain"]

at5, at40 = rain_at(5), rain_at(40)
d["km_c"] = d["distance_km"] - 20
c = smf.ols("hours ~ km_c * rain", d).fit()
mid = c.params["rain"]
lo, hi = c.conf_int().loc["rain"]
p_inter = m.pvalues["distance_km:rain"]
simple = bool(p_inter > 0.05)
at5, at40, mid, lo, hi, p_inter, simple`
    },
    {
      id: 'interactions-2',
      title: 'What does Juno get to hear?',
      instructions: `<p>At 4 hours of sun, 30 g of feed bring +0.1 kg, at 9 hours +1.0 kg. How do you say it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The interaction is 0.006, p = 0.002."', why: 'Correct, and useless to a gardener.' },
      { text: '"Feed brings 0.55 kg."', why: 'The mean of both. True for nobody.' },
      { text: '"Feed pays off in sunny places from about 6 hours on. In the shade you can save it."', why: 'Yes. An interaction is a "it depends", so say on what.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'In <code>y ~ a * b</code>, what does the coefficient of <code>a</code> alone mean?', options: ['The average effect of a', 'The effect of a where b = 0', 'The effect of b', 'The sum of both effects'], answer: 1, explain: 'That is why you centre b on a value that occurs.' },
    { q: 'Do the p-values of <code>a</code> change if you centre b?', options: ['No, never', 'Yes, because <code>a</code> then answers another question. The product stays the same', 'Only with categories', 'Only with large samples'], answer: 1, explain: 'The model and its predictions are the same.' },
    { q: 'How do you best report an interaction?', options: ['As a coefficient with four decimal places', 'As a picture, or as the effect at two or three typical values', 'By leaving it out', 'As R²'], answer: 1, explain: '"It depends" needs an "on what".' }
  ],
  project:
  {
    id: 'interactions-p',
    title: 'Who benefits from the offer?',
    instructions: `<p>Do offer days bring more on sunny days? Use <code>data/daily_orders.csv</code> without holidays.</p>
<ol><li><code>m</code>: <code>np.log(orders) ~ offer * sun_c + C(month) + C(day)</code> with <code>sun_c</code> = sunshine − 5, <code>day</code> = weekday (0–6).</li><li><code>E</code>: a Series with the offer effect in <b>percent</b> at 0, 5 and 10 hours of sunshine (index 0, 5, 10).</li><li><code>p_inter</code>. <code>n_offer</code>: how many offer days are there?</li><li><code>boot</code>: 300 times: draw days with replacement, fit the model, keep the product. <code>share_pos</code>: the share of the values above 0.</li><li><code>plan</code>: a sentence to Ida: should she put the offers on sunny days? What speaks against drawing a conclusion?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(65)
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])`, ``, `plan = ""`],
    goals: [
    { t: 'The model', py: `u = d[d.holiday == 0]; u = u.assign(sun_c=u.sunshine_h - 5, month=u.date.dt.month, day=u.date.dt.dayofweek); k = smf.ols("np.log(orders) ~ offer * sun_c + C(month) + C(day)", u).fit(); assert near(m.params["offer:sun_c"], k.params["offer:sun_c"], 1e-6), "Holidays out, month and weekday as categories."` },
    { t: 'Percent effects', py: `assert all(near(E[h_], 100 * (np.exp(m.params["offer"] + (h_ - 5) * m.params["offer:sun_c"]) - 1)) for h_ in (0, 5, 10)), "exp(b_offer + b_product · (hours − 5)) − 1"` },
    { t: 'How many?', py: `assert near(p_inter, m.pvalues["offer:sun_c"]) and n_offer == int(d[d.holiday == 0].offer.sum()), "The offer days without holidays"` },
    { t: 'The bootstrap', py: `assert len(boot) == 300 and near(share_pos, (np.asarray(boot) > 0).mean()), "<code>u.sample(frac=1, replace=True, random_state=rng)</code>"` },
    { t: 'The plan', py: `assert len(plan) > 60, "Is the interval of the interaction wide or narrow?"` }
  ],
    hint: 'To make it faster: build the matrix once with <code>patsy.dmatrices</code>, and use <code>np.linalg.lstsq</code> on the drawn rows.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(65)
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
# %%
u = d[d["holiday"] == 0].copy()
u["sun_c"], u["month"], u["day"] = u["sunshine_h"] - 5, u["date"].dt.month, u["date"].dt.dayofweek
m = smf.ols("np.log(orders) ~ offer * sun_c + C(month) + C(day)", u).fit()
E = pd.Series({h: 100 * (np.exp(m.params["offer"] + (h - 5) * m.params["offer:sun_c"]) - 1) for h in (0, 5, 10)})
p_inter = m.pvalues["offer:sun_c"]
n_offer = int(u["offer"].sum())
X, y, j = m.model.exog, m.model.endog, m.model.exog_names.index("offer:sun_c")
boot = []
for _ in range(300):
    i = rng.integers(0, len(y), len(y))
    boot.append(np.linalg.lstsq(X[i], y[i], rcond=None)[0][j])
share_pos = (np.array(boot) > 0).mean()
E.round(1).to_dict(), p_inter, n_offer, share_pos
# %%
plan = f"There are only {n_offer} offer days, so the interaction is very uncertain (p = {p_inter:.2f}). I wouldn't plan by the sunshine. If you want to know, draw lots for the offer days next spring."`
  }
});
