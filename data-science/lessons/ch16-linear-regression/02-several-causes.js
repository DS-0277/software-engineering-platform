window.LESSONS.push({
  id: 'several-causes',
  title: 'Several causes at once',
  summary: '"Holding the others still", and what that can\'t promise.',
  sections: [
    {
      heading: 'The wrong sign',
      html: `
<p>Omar compares deliveries: more expensive vans are <b>slower</b>? No: the expensive ones are sent on the long routes. If you only look at the price, you see the distance.</p>
<p>A regression with several columns compares vans with the <b>same distance</b>. This is what "adjusted for" or "<b>all else being equal</b>" means.</p>
<div class="ds-slot" data-i="0"></div>
<p>The coefficient of the new van changes from "much slower" to "about 10 minutes faster". Both numbers are calculated correctly. They answer different questions.</p>
`,
      examples: [
        { caption: 'One cause, then two', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(162)
km = rng.uniform(5, 60, 200)
van = np.where(rng.random(200) < km / 65, 1, 0)                   # the new van mostly gets the long routes
minutes = 15 + 1.4 * km - 9 * van + rng.normal(0, 8, 200)         # it saves 9 minutes
d = pd.DataFrame({"km": km, "new_van": van, "minutes": minutes})
print("alone:     ", smf.ols("minutes ~ new_van", d).fit().params["new_van"].round(1))
print("with km:   ", smf.ols("minutes ~ new_van + km", d).fit().params.round(1).to_dict())`, out: [{"k":"text","v":"alone:      13.8\nwith km:    {'Intercept': 16.1, 'new_van': -10.6, 'km': 1.4}\n"}] }
      ]
    },
    {
      heading: 'What does "holding still" mean?',
      html: `
<p>Nobody really holds anything still. The regression calculates it like this:</p>
<ol><li>Take out of <code>minutes</code> what <code>km</code> explains.</li><li>Take out of <code>new_van</code> what <code>km</code> explains.</li><li>Compare what is left.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The same number, step by step', kind: 'cell', lang: 'python', code: `left_y = smf.ols("minutes ~ km", d).fit().resid
left_x = smf.ols("new_van ~ km", d).fit().resid
print(round((left_x * left_y).sum() / (left_x ** 2).sum(), 1))`, out: [{"k":"text","v":"-10.6\n"}] }
      ]
    },
    {
      heading: 'What it can\'t promise',
      html: `
<ul><li><b>Only what is in the table</b> can be held still. If the new van always has the best driver and nobody wrote this down, his skill counts for the van.</li><li>If two columns say almost the same, hardly anything is left to compare (<b>collinearity</b>, Lesson 16.7).</li><li><b>More isn't always better.</b> Some columns must <b>not</b> go in, for example something that is itself a consequence (Lesson 18.3).</li></ul>
`,
      tip: 'Say the sentence out loud with real words: "Among deliveries of the same length, the new van was about 10 minutes faster." If the comparison sounds absurd ("among houses with the same number of rooms and the same area, ..."), the model is asking a strange question.'
    }
  ],
  exercises: [
    {
      id: 'several-causes-1',
      title: 'Holding the size still',
      instructions: `<p><code>f</code> holds 300 orders at the till: <code>items</code>, <code>cash</code> (1 = paid in cash), <code>seconds</code>.</p>
<ol><li><code>simple</code>: the coefficient of <code>cash</code> in <code>seconds ~ cash</code>.</li><li><code>fit</code>: the regression with <code>cash</code> and <code>items</code>. <code>adj</code>: the coefficient of <code>cash</code>.</li><li><code>per_item</code>: how many seconds does one more item cost?</li><li><code>by_hand</code>: <code>adj</code> in three steps with residuals.</li><li><code>mean_items</code>: a Series: the mean of <code>items</code> for cash 0 and 1. It explains the change.</li><li><code>sentence</code>: <code>adj</code> as a sentence with "the same number of items".</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1621); _i = 1 + _r.poisson(4, 300); f = _p.DataFrame({"items": _i, "cash": (_r.random(300) < 1 / (1 + _n.exp(-1.6 + .55 * _i - .4))).astype(int)}); f["seconds"] = (18 + 6 * f["items"] + 11 * f.cash + _r.normal(0, 7, 300)).round(0)`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
f.head(3)`, ``, `sentence = ""`],
      goals: [
      { t: 'Alone', py: `assert near(simple, f[f.cash == 1].seconds.mean() - f[f.cash == 0].seconds.mean()), "The coefficient is simply the difference of the two means."` },
      { t: 'With the items', py: `m = smf.ols("seconds ~ cash + items", f).fit(); assert near(adj, m.params["cash"]) and near(per_item, m.params["items"]), "<code>smf.ols(\\"seconds ~ cash + items\\", f).fit()</code>"` },
      { t: 'By hand', py: `assert near(by_hand, adj, 1e-6), "Residuals of <code>seconds ~ items</code> and of <code>cash ~ items</code>."` },
      { t: 'Why?', py: `assert near(list(mean_items), f.groupby("cash")["items"].mean().tolist()) and mean_items[1] < mean_items[0], "<code>f.groupby(\\"cash\\")[\\"items\\"].mean()</code>"` },
      { t: 'The sentence', py: `assert len(sentence) > 40 and "same" in sentence, "\\"Among customers with the same number of items, ...\\""` }
    ],
      hint: '<code>(rx * ry).sum() / (rx ** 2).sum()</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
simple = smf.ols("seconds ~ cash", f).fit().params["cash"]
fit = smf.ols("seconds ~ cash + items", f).fit()
adj, per_item = fit.params["cash"], fit.params["items"]
ry = smf.ols("seconds ~ items", f).fit().resid
rx = smf.ols("cash ~ items", f).fit().resid
by_hand = (rx * ry).sum() / (rx ** 2).sum()
mean_items = f.groupby("cash")["items"].mean()
simple, adj, per_item, by_hand, mean_items.to_dict()
# %%
sentence = f"Among customers with the same number of items, paying in cash takes about {adj:.0f} seconds longer."`
    },
    {
      id: 'several-causes-2',
      title: 'What is still missing?',
      instructions: `<p>Adjusted for age and income, garden owners live 1.5 years longer. "So gardening keeps you healthy." What is the best objection?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You need a logarithm.', why: 'That doesn\'t solve this problem.' },
      { text: 'The sample is too small.', why: 'Nothing is known about that.' },
      { text: 'Health, too, decides who can look after a garden. And it isn\'t in the table.', why: 'Yes. Only what was measured can be held still.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does the coefficient of x₁ mean in <code>y ~ x1 + x2</code>?', options: ['The effect of x₁, whatever x₂ is', 'The difference in y between cases that differ by 1 in x₁ and have the same x₂', 'The correlation of x₁ and y', 'The share of x₁ in R²'], answer: 1, explain: '"All else being equal" only refers to the columns in the model.' },
    { q: 'You add a column of pure random numbers. What happens to R²?', options: ['It falls', 'It rises a little, or stays the same', 'It becomes 0', 'It becomes 1'], answer: 1, explain: 'That is why there is the adjusted R², and why you test with new data (Chapter 19).' },
    { q: 'With distance, the sign of the new van turns round. Which number is right?', options: ['Only the first one', 'Neither', 'Both are calculated correctly, but only the second one compares routes of the same length', 'The mean of both'], answer: 2, explain: 'Always say what is being compared with what.' }
  ],
  project:
  {
    id: 'several-causes-p',
    title: 'What do you compare with what?',
    instructions: `<p>Use the tomatoes. The effect of the feed, in three steps.</p>
<ol><li><code>T</code>: a table with the rows <code>alone</code>, <code>+ sun</code>, <code>+ sun, water, variety</code> and the columns <code>feed</code> (coefficient of <code>feed_g</code>), <code>se</code> and <code>r2</code>.</li><li><code>pred</code>: the full model's prediction for: 8 hours of sun, 20 g feed, 2.2 l water, variety Roma.</li><li><code>gain</code>: how much does the full model expect from 30 g instead of 0 g feed?</li><li><code>noise</code>: a column of random numbers: how much does R² rise if you put it into the full model? Repeat with 40 random columns at once: <code>r2_40</code>.</li><li><code>adj40</code>: the <b>adjusted</b> R² with the 40 columns (<code>fit.rsquared_adj</code>).</li><li><code>why_more</code>: a sentence: why does the uncertainty (<code>se</code>) of the feed shrink, although sun and feed have almost nothing to do with each other?</li></ol>`,
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(40)
t = pd.read_csv("data/tomatoes.csv")`, ``, `why_more = ""`],
    goals: [
    { t: 'Three rows', py: `F_ = ["yield_kg ~ feed_g", "yield_kg ~ feed_g + sun_hours", "yield_kg ~ feed_g + sun_hours + water_l + variety"]; M_ = [smf.ols(k, t).fit() for k in F_]; assert near(T["feed"].tolist(), [m.params["feed_g"] for m in M_]) and near(T["se"].tolist(), [m.bse["feed_g"] for m in M_]) and near(T["r2"].tolist(), [m.rsquared for m in M_]), "Columns feed, se and r2, from <code>params</code>, <code>bse</code>, <code>rsquared</code>."` },
    { t: 'Prediction and gain', py: `m = smf.ols("yield_kg ~ feed_g + sun_hours + water_l + variety", t).fit(); assert near(float(np.asarray(pred).ravel()[0]), float(m.predict(pd.DataFrame({"feed_g": [20], "sun_hours": [8], "water_l": [2.2], "variety": ["Roma"]})).iloc[0])) and near(gain, 30 * m.params["feed_g"]), "<code>fit.predict(pd.DataFrame({...}))</code> and 30 × coefficient"` },
    { t: 'Rubbish raises R²', py: `assert r2_40 > T["r2"].iloc[2] + .02 and adj40 < r2_40, "Put 40 columns with <code>rng.normal</code> into the table and into the formula."` },
    { t: 'The reason', py: `assert len(why_more) > 40, "What happens to the residuals when the sun is taken out?"` }
  ],
    hint: '<code>u = t.join(pd.DataFrame(rng.normal(size=(180, 40)), columns=[f"n{i}" for i in range(40)]))</code>, and <code>" + ".join(...)</code> for the formula',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(40)
t = pd.read_csv("data/tomatoes.csv")
# %%
full = "yield_kg ~ feed_g + sun_hours + water_l + variety"
models = {"alone": "yield_kg ~ feed_g", "+ sun": "yield_kg ~ feed_g + sun_hours", "+ sun, water, variety": full}
fits = {k: smf.ols(f, t).fit() for k, f in models.items()}
T = pd.DataFrame({k: {"feed": m.params["feed_g"], "se": m.bse["feed_g"], "r2": m.rsquared} for k, m in fits.items()}).T
fit = fits["+ sun, water, variety"]
pred = fit.predict(pd.DataFrame({"feed_g": [20], "sun_hours": [8], "water_l": [2.2], "variety": ["Roma"]}))
gain = 30 * fit.params["feed_g"]
names = [f"n{i}" for i in range(40)]
u = t.join(pd.DataFrame(rng.normal(size=(180, 40)), columns=names))
noise = smf.ols(full + " + n0", u).fit().rsquared - fit.rsquared
m40 = smf.ols(full + " + " + " + ".join(names), u).fit()
r2_40, adj40 = m40.rsquared, m40.rsquared_adj
print(pred.iloc[0], gain, noise, r2_40, adj40)
T.round(4)
# %%
why_more = "The sun explains most of the scatter in the harvest. If it is taken out, less noise is left, and the effect of the feed can be seen more precisely."`
  }
});
