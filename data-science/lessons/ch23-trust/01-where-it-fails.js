window.LESSONS.push({
  id: 'where-it-fails',
  title: 'Where does it fail?',
  summary: 'Error analysis by group and case.',
  sections: [
    {
      heading: 'One number hides everything',
      html: `
<p>"The mean error is 1.2 hours." For whom? Perhaps it is 0.8 hours in the town and 4 hours for the farms in the hills. Then the model isn't "quite good": it is good for some and useless for others.</p>
<p><b>Error analysis</b> is the most productive hour in a modelling project. Two questions per group:</p>
<ul><li>Is the error <b>larger</b> here? (mean absolute error)</li><li>Is it <b>one-sided</b>? (mean error with its sign: always too low, always too high)</li></ul>
<p>One-sided errors are good news. The model is missing something that you can add.</p>
<div class="ds-slot" data-i="0"></div>
<p>In rain, the deliveries take more than an hour longer than predicted, and on Mondays too. Two new columns, and the model gets better. No algorithm would have done as much.</p>
`,
      examples: [
        { caption: 'Looking for the weak spot', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_predict
d = pd.read_csv("data/deliveries.csv")
X = d[["distance_km", "weight_kg"]]
d["error"] = d["hours"] - cross_val_predict(LinearRegression(), X, d["hours"], cv=KFold(5, shuffle=True, random_state=0))
print(f"overall: mean error {d['error'].mean():+.2f} h, mean size {d['error'].abs().mean():.2f} h")
for col in ["rain", "weekday"]:
    print(d.groupby(col)["error"].agg(n="size", one_sided="mean", size=lambda e: e.abs().mean()).round(2).to_string())`, out: [{"k":"text","v":"overall: mean error +0.00 h, mean size 1.41 h\n         n  one_sided  size\nrain                       \n0     1041      -0.53  1.41\n1      459       1.21  1.41\n           n  one_sided  size\nweekday                      \nFri      302      -0.15  1.37\nMon      305       1.07  1.49\nThu      326      -0.26  1.38\nTue      295      -0.24  1.34\nWed      272      -0.46  1.47\n"}] }
      ]
    },
    {
      heading: 'Read twenty cases',
      html: `
<p>Tables only find what you group by. So additionally: sort by the size of the error, and <b>read the twenty worst cases one by one</b>, with all their columns. You will find typing errors, wrong labels, special cases that nobody told you about ("Tour 14 was the strike").</p>
`,
      tip: 'Always compute predictions for the error analysis with <code>cross_val_predict</code>. On training rows, the errors look smaller than they are.'
    }
  ],
  exercises: [
    {
      id: 'where-it-fails-1',
      title: 'The worst corner',
      instructions: `<p><code>d</code> holds 1,200 orders with <code>days</code> (delivery time) and the prediction <code>pred</code>, plus <code>country</code>, <code>heavy</code> (0/1), <code>express</code> (0/1).</p>
<ol><li><code>d["error"]</code>: <code>days</code> minus <code>pred</code>. <code>mae</code>.</li><li><code>by</code>: a dictionary: for each of the three columns, the Series of the mean <b>absolute</b> errors per group.</li><li><code>P</code>: a pivot table: <code>country</code> × <code>heavy</code>, mean absolute error.</li><li><code>worst</code>: a tuple (country, heavy) with the largest error. <code>share</code>: its share of the orders in percent, <code>part</code>: its share of the <b>total</b> absolute error in percent.</li><li><code>bias</code>: the mean error (with its sign) in this corner. <code>fixed_mae</code>: the overall error if you add <code>bias</code> to the predictions there.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2311); _c = _r.choice(["DE", "AT", "CH", "FR"], 1200, p=[.5, .2, .12, .18]); _h, _e = _r.random(1200) < .3, _r.random(1200) < .2; _q = 3 + 1.2 * (_c != "DE") + .8 * _h - 1.5 * _e; d = _p.DataFrame({"country": _c, "heavy": _h.astype(int), "express": _e.astype(int), "pred": _q.round(1), "days": _n.maximum(.5, _q + _r.normal(0, .7, 1200) + 4.5 * ((_c == "CH") & _h)).round(1)})`,
      cells: [`import numpy as np, pandas as pd
d.head(3)`, ``],
      goals: [
      { t: 'The error', py: `assert near(d["error"].mean(), (d.days - d.pred).mean()) and near(mae, (d.days - d.pred).abs().mean()), "Truth minus prediction"` },
      { t: 'By each column', py: `assert set(by) == {"country", "heavy", "express"} and near(by["country"]["CH"], (d.days - d.pred).abs()[d.country == "CH"].mean()), "<code>d[\\"error\\"].abs().groupby(d[c]).mean()</code>"` },
      { t: 'Two columns together', py: `a_ = (d.days - d.pred).abs(); u_ = (d.country == "CH") & (d.heavy == 1); assert P.shape == (4, 2) and tuple(worst) == ("CH", 1) and near(share, 100 * u_.mean(), .02) and near(part, 100 * a_[u_].sum() / a_.sum(), .02), "<code>P.stack().idxmax()</code>"` },
      { t: 'Repaired', py: `u_ = (d.country == "CH") & (d.heavy == 1); e_ = d.days - d.pred; assert near(bias, e_[u_].mean()) and near(fixed_mae, (e_ - u_ * e_[u_].mean()).abs().mean()) and fixed_mae < mae * .95, "Subtract the bias from the errors in this corner"` }
    ],
      hint: '<code>d.assign(a=d["error"].abs()).pivot_table(index="country", columns="heavy", values="a")</code>',
      solution: `# %%
import numpy as np, pandas as pd
# %%
d["error"] = d["days"] - d["pred"]
size = d["error"].abs()
mae = size.mean()
by = {c: size.groupby(d[c]).mean() for c in ["country", "heavy", "express"]}
P = d.assign(a=size).pivot_table(index="country", columns="heavy", values="a")
worst = P.stack().idxmax()
corner = (d["country"] == worst[0]) & (d["heavy"] == worst[1])
share, part = 100 * corner.mean(), 100 * size[corner].sum() / size.sum()
bias = d.loc[corner, "error"].mean()
fixed_mae = (d["error"] - corner * bias).abs().mean()
print(worst, round(share, 1), round(part, 1), round(bias, 2), round(mae, 2), round(fixed_mae, 2))
P.round(2)`
    },
    {
      id: 'where-it-fails-2',
      title: 'A group with a big error, but no sign',
      instructions: `<p>In the hills, the mean absolute error is 3 hours, the mean error with its sign is 0.1. What does this tell you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everything is fine, 0.1 is small', why: 'The errors cancel out in the mean, but not for the single customer.' },
      { text: 'The model is always too low there', why: 'Then the mean error would be clearly positive.' },
      { text: 'The deliveries there vary a lot, in both directions. Give a wide range instead of one number', why: 'Yes. Perhaps a column is missing (road works? ferry?), perhaps it is chance.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The mean error in a group is +1.5 hours (truth minus prediction). What does it mean?', options: ['The model is always 1.5 hours too high', 'On average, the model is 1.5 hours too low there', 'The model is accurate to 1.5 hours', '1.5% of the cases are wrong'], answer: 1, explain: 'The truth lies above the prediction.' },
    { q: 'Which errors are the easiest to repair?', options: ['Random ones', 'One-sided errors in a group that you can describe', 'The smallest ones', 'None'], answer: 1, explain: 'They point to a missing column.' },
    { q: 'Why read single cases as well?', options: ['To save time', 'You find causes that aren\'t in any column', 'For the report', 'To delete outliers'], answer: 1, explain: 'For example wrong labels or the strike.' }
  ],
  project:
  {
    id: 'where-it-fails-p',
    title: 'From mistakes to a better model',
    instructions: `<p>Improve the delivery model step by step, only by looking at mistakes. Everything with <code>cross_val_predict</code> and <code>KFold(5, shuffle=True, random_state=0)</code>.</p>
<ol><li><code>err(X)</code>: returns the Series of the errors (<code>hours</code> minus prediction of a <code>LinearRegression</code>) for a feature table.</li><li><code>X1</code>: <code>distance_km</code> and <code>weight_kg</code>. <code>X2</code>: plus <code>rain</code>. <code>X3</code>: plus <code>monday</code> (0/1). <code>S</code>: a Series with the MAE of the three (index 1, 2, 3).</li><li><code>left_over</code>: with <code>X3</code>: a table per quarter of the distance (<code>pd.qcut(d["distance_km"], 4)</code>): <code>n</code>, <code>bias</code>, <code>size</code> (mean absolute error).</li><li><code>worst20</code>: the 20 rows with the largest absolute error of <code>X3</code>. <code>over</code>: how many of them took <b>longer</b> than predicted?</li><li><code>note</code>: what remains is mostly not repairable with columns. What would you tell Milo instead of one number?</li></ol>`,
    kind: 'nb',
    data: ['deliveries'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_predict
d = pd.read_csv("data/deliveries.csv")`, ``, `note = ""`],
    goals: [
    { t: 'The error function', py: `q_ = d[["distance_km"]]; assert near(err(q_).abs().mean(), (d.hours - cross_val_predict(LinearRegression(), q_, d.hours, cv=KFold(5, shuffle=True, random_state=0))).abs().mean(), 1e-4), "<code>d[\\"hours\\"] - cross_val_predict(...)</code>"` },
    { t: 'Step by step', py: `assert len(S) == 3 and S.is_monotonic_decreasing and X3.shape[1] == 4 and near(S.iloc[2], err(X3).abs().mean(), 1e-4), "Each new column comes from a mistake that you have seen."` },
    { t: 'What remains', py: `assert left_over.shape[0] == 4 and left_over["size"].iloc[3] > left_over["size"].iloc[0] and near(left_over["bias"].iloc[0], err(X3).groupby(pd.qcut(d.distance_km, 4), observed=True).mean().iloc[0], .01), "The longer the tour, the wider the errors"` },
    { t: 'The twenty worst', py: `e_ = err(X3); i_ = e_.abs().nlargest(20).index; assert set(worst20.index) == set(i_) and over == (e_[i_] > 0).sum(), "<code>err(X3).abs().nlargest(20).index</code>"` },
    { t: 'Your note', py: `assert len(note) > 60, "A range, and a wider one for long tours"` }
  ],
    hint: '<code>X3 = X2.assign(monday=(d["weekday"] == "Mon").astype(int))</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_predict
d = pd.read_csv("data/deliveries.csv")
# %%
def err(X):
    return d["hours"] - cross_val_predict(LinearRegression(), X, d["hours"], cv=KFold(5, shuffle=True, random_state=0))

X1 = d[["distance_km", "weight_kg"]]
X2 = X1.assign(rain=d["rain"])
X3 = X2.assign(monday=(d["weekday"] == "Mon").astype(int))
S = pd.Series({i: err(X).abs().mean() for i, X in enumerate([X1, X2, X3], start=1)})
e = err(X3)
left_over = e.groupby(pd.qcut(d["distance_km"], 4), observed=True).agg(n="size", bias="mean", size=lambda v: v.abs().mean())
worst20 = d.loc[e.abs().nlargest(20).index]
over = int((e[worst20.index] > 0).sum())
print(S.round(3).to_dict(), over)
left_over.round(2)
# %%
note = f"All {over} of the 20 worst errors are deliveries that took longer than expected: delays have no upper limit. Tell Milo a range, for example 'usually 8 hours, in one case out of ten more than 11', and a wider one for long tours."`
  }
});
