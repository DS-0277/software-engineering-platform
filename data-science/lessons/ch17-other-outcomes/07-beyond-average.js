window.LESSONS.push({
  id: 'beyond-average',
  title: 'Beyond the average',
  summary: 'Quantile regression: the slowest deliveries.',
  sections: [
    {
      heading: 'The average helps nobody who is waiting',
      html: `
<p>"Your delivery will take 8 hours on average." Almost half take longer. Milo wants to promise a time that they keep <b>in 9 of 10 cases</b>. For this you don't need the line through the middle, but a line that has 90% of the points <b>below</b> it.</p>
<p><b>Quantile regression</b> fits exactly such lines, for every share you like.</p>
<div class="ds-slot" data-i="0"></div>
<p>Ten kilometres more cost the median delivery 0.7 hours, but the slowest tenth 1.3. Long trips aren't just slower, they are less <b>reliable</b>. The average doesn't tell you this.</p>
`,
      examples: [
        { caption: 'Four lines through one cloud', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
rows = {}
for q in [0.1, 0.5, 0.9, 0.95]:
    rows[q] = smf.quantreg("hours ~ distance_km", d).fit(q=q).params
T = pd.DataFrame(rows).T
T.loc["mean"] = smf.ols("hours ~ distance_km", d).fit().params
print((T * [1, 10]).set_axis(["start", "per 10 km"], axis=1).round(2))`, out: [{"k":"text","v":"      start  per 10 km\n0.1    5.16       0.57\n0.5    6.60       0.71\n0.9    8.13       1.27\n0.95   8.55       1.60\nmean   6.64       0.85\n"}] }
      ]
    },
    {
      heading: 'How it works',
      html: `
<p>Least squares punishes all errors in both directions equally. Quantile regression punishes <b>unequally</b> (<b>pinball loss</b>). For the 90% line: a delivery above the line costs 0.9 per hour, one below it only 0.1. The line therefore moves up until 90% lie below.</p>
`
    },
    {
      heading: 'When is it worth it?',
      html: `
<ul><li><b>Promises and limits:</b> delivery times, growth curves, stock ("enough on 19 of 20 days").</li><li><b>When the scatter changes:</b> the funnel from Lesson 16.7 becomes part of the answer.</li><li><b>Outliers:</b> the median line hardly cares about them.</li></ul>
`,
      tip: 'The outermost lines rest on few points. For the 99% line of 200 deliveries, there are two points above it. Look at the interval before you promise anything.'
    }
  ],
  exercises: [
    {
      id: 'beyond-average-1',
      title: 'A promise that holds',
      instructions: `<ol><li><code>simple</code>: the 90% quantile of <code>hours</code> for all deliveries. One promise for everyone.</li><li><code>fit</code>: a quantile regression for 0.9 with <code>distance_km</code> and <code>rain</code>.</li><li><code>d["promise"]</code>: its prediction for each delivery.</li><li><code>kept</code>: the share of deliveries that kept their promise.</li><li><code>T</code>: distance in four equal groups (<code>pd.qcut(..., 4, labels=["near", "2", "3", "far"])</code>), and per group the share that kept <code>simple</code> and <code>promise</code> (columns <code>simple</code>, <code>promise</code>).</li><li><code>say</code>: the promise for 40 km in the rain, in hours.</li></ol>`,
      kind: 'nb',
      data: ['deliveries'],
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")`, ``],
      goals: [
      { t: 'One for all', py: `assert near(simple, d.hours.quantile(.9)), "<code>d[\\"hours\\"].quantile(0.9)</code>"` },
      { t: 'The 90% line', py: `m = smf.quantreg("hours ~ distance_km + rain", d).fit(q=.9); assert near(d["promise"].tolist(), m.predict(d).tolist(), .005) and near(kept, (d.hours <= m.predict(d)).mean(), .01), "<code>smf.quantreg(...).fit(q=0.9)</code>. About 90% should lie below."` },
      { t: 'Who gets let down?', py: `m = smf.quantreg("hours ~ distance_km + rain", d).fit(q=.9).predict(d); k = pd.qcut(d.distance_km, 4, labels=False); assert near(T["simple"].tolist(), (d.hours <= d.hours.quantile(.9)).groupby(k).mean().tolist()) and near(T["promise"].tolist(), (d.hours <= m).groupby(k).mean().tolist(), .02), "Two columns with True/False, then <code>groupby(group)</code> and the mean"` },
      { t: 'Forty kilometres', py: `m = smf.quantreg("hours ~ distance_km + rain", d).fit(q=.9).params; assert near(float(np.asarray(say).ravel()[0]), m["Intercept"] + 40 * m["distance_km"] + m["rain"], .005), "Predict for distance 40 and rain 1."` }
    ],
      hint: '<code>d.assign(simple=d["hours"] &lt;= simple, promise=d["hours"] &lt;= d["promise"]).groupby(group, observed=True)[["simple", "promise"]].mean()</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
# %%
simple = d["hours"].quantile(0.9)
fit = smf.quantreg("hours ~ distance_km + rain", d).fit(q=0.9)
d["promise"] = fit.predict(d)
kept = (d["hours"] <= d["promise"]).mean()
group = pd.qcut(d["distance_km"], 4, labels=["near", "2", "3", "far"])
T = (d.assign(simple=d["hours"] <= simple, promise=d["hours"] <= d["promise"])
      .groupby(group, observed=True)[["simple", "promise"]].mean())
say = fit.predict(pd.DataFrame({"distance_km": [40], "rain": [1]})).iloc[0]
print(round(simple, 1), round(kept, 3), round(say, 1))
T.round(2)`
    }
  ],
  quiz: [
    { q: 'What does the 90% line of a quantile regression do?', options: ['It passes through 90% of the points', 'About 90% of the points lie below it', 'It is 90% certain', 'It is 90% higher than the mean'], answer: 1, explain: 'A line for promises.' },
    { q: 'The lines for 10%, 50% and 90% fan out. What does this tell you?', options: ['The model is wrong', 'The larger x, the more the results scatter', 'There are outliers', 'The slope is zero'], answer: 1, explain: 'The slow ones become slower more quickly.' },
    { q: 'A missing plant costs $3, one too many $1. Which quantile do you order?', options: ['50%', '66%', '75%', '90%'], answer: 2, explain: '3 / (3 + 1)' }
  ],
  project:
  {
    id: 'beyond-average-p',
    title: 'The pinball',
    instructions: `<p>Build quantile regression yourself.</p>
<ol><li><code>pinball(y, guess, q)</code>: the mean of <code>q · (y − guess)</code> where y is above the guess, and <code>(1 − q) · (guess − y)</code> where it is below.</li><li><code>best(q)</code>: tries the guesses 5.0, 5.1, ... 20.0 for the <code>hours</code> and returns the one with the smallest pinball loss.</li><li><code>T</code>: for q = 0.1, 0.5, 0.9: columns <code>best</code> and <code>quantile</code> (from pandas). They should agree to within 0.1.</li><li><code>loss_q</code> and <code>loss_mean</code>: the pinball loss at q = 0.9 of two lines: the quantile regression on <code>distance_km</code>, and the normal regression on <code>distance_km</code>.</li><li><code>stock</code>: Omar loses $9 for each fern that is missing and $1 for each one too many. Which quantile of demand should he order?</li></ol>`,
    kind: 'nb',
    data: ['deliveries'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")`, ``],
    goals: [
    { t: 'The loss', py: `assert near(pinball(np.array([10., 10.]), np.array([8., 12.]), .9), (.9 * 2 + .1 * 2) / 2) and near(pinball(np.array([1., 2., 3.]), 2, .5), 1 / 3), "<code>np.where(y > guess, q * (y - guess), (1 - q) * (guess - y)).mean()</code>"` },
    { t: 'The best guess', py: `assert abs(best(.9) - d.hours.quantile(.9)) < .11 and abs(best(.5) - d.hours.median()) < .11, "<code>min(guesses, key=lambda g: pinball(...))</code>"` },
    { t: 'It is the quantile', py: `assert len(T) == 3 and (T["best"] - T["quantile"]).abs().max() < .11, "Whoever minimises the pinball loss finds the quantile."` },
    { t: 'Two lines', py: `a_ = smf.quantreg("hours ~ distance_km", d).fit(q=.9).predict(d); b_ = smf.ols("hours ~ distance_km", d).fit().predict(d); e_ = lambda z: float(np.where(d.hours > z, .9 * (d.hours - z), .1 * (z - d.hours)).mean()); assert near(loss_q, e_(a_), .005) and near(loss_mean, e_(b_), .005), "<code>pinball(d[\\"hours\\"], fit.predict(d), 0.9)</code>"` },
    { t: 'The order', py: `assert near(stock, .9), "Missing costs 9, too many costs 1: 9 / (9 + 1)."` }
  ],
    hint: '<code>np.arange(5, 20.05, 0.1)</code>',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
# %%
y = d["hours"].to_numpy()
def pinball(y, guess, q):
    return np.where(y > guess, q * (y - guess), (1 - q) * (guess - y)).mean()
def best(q):
    return min(np.arange(5, 20.05, 0.1), key=lambda g: pinball(y, g, q))

T = pd.DataFrame({"best": {q: best(q) for q in [0.1, 0.5, 0.9]}, "quantile": {q: d["hours"].quantile(q) for q in [0.1, 0.5, 0.9]}})
f = "hours ~ distance_km"
loss_q = pinball(y, smf.quantreg(f, d).fit(q=0.9).predict(d), 0.9)
loss_mean = pinball(y, smf.ols(f, d).fit().predict(d), 0.9)
stock = 9 / (9 + 1)
print(loss_q, loss_mean, stock)
T.round(2)`
  }
});
