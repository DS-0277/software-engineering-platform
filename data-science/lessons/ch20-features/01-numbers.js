window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers',
  summary: 'Scaling, logs, bands, combinations.',
  sections: [
    {
      heading: 'What a model sees',
      html: `
<p>A <b>feature</b> is a column in the form in which the model gets it. A linear model can only add: so much per kilometre, so much per kilogram. If the truth is "from 6 hours of sun on, feed helps", it can't discover this, unless you <b>give</b> it a column that says so.</p>
<p>Trees find thresholds by themselves (Chapter 21). But even they don't know that price divided by weight is what matters.</p>
`
    },
    {
      heading: 'Four tools for numbers',
      html: `
<div class="tbl"><table><tr><th>tool</th><th>when</th><th>example</th></tr><tr><td><b>Scaling</b></td><td>models with distances or penalties: neighbours, ridge, k-means</td><td>(x − mean) / standard deviation</td></tr><tr><td><b>Logarithm</b></td><td>long tail to the right, percent effects</td><td><code>np.log1p(spend)</code></td></tr><tr><td><b>Bands</b></td><td>a real step, or for explaining</td><td>under 30, 30 to 60, over 60</td></tr><tr><td><b>Combinations</b></td><td>what counts is a ratio or a product</td><td>price per litre, sun × feed</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>Yearly spend is visits × basket × 12. A linear model of the two raw columns only gets close. Give it the product, and it is almost perfect (the numbers in the table are rounded). Of course, this case is constructed. But "what does the outcome really consist of?" is always the best first question.</p>
`,
      examples: [
        { caption: 'The same model, three versions of the data', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
h = pd.read_csv("data/habits.csv")
cv = KFold(5, shuffle=True, random_state=0)
def r2(X, y): return cross_val_score(LinearRegression(), X, y, cv=cv, scoring="r2").mean()
raw = h[["visits_a_month", "basket"]]
logs = np.log(raw)
print("raw columns:                  ", round(r2(raw, h["year_spend"]), 2))
print("with the product:             ", round(r2(raw.assign(both=raw["visits_a_month"] * raw["basket"]), h["year_spend"]), 2))
print("logs on both sides (log unit):", round(r2(logs, np.log(h["year_spend"])), 2))`, out: [{"k":"text","v":"raw columns:                   0.87\nwith the product:              0.97\nlogs on both sides (log unit): 0.99\n"}] }
      ]
    },
    {
      heading: 'What bands cost',
      html: `
<p>Bands throw information away: 29 and 31 end up in different boxes, 31 and 59 in the same one. Usually a smooth curve (a square, a spline) is better. Take bands if there is a real threshold, for example free delivery from $50.</p>
`,
      tip: 'Predicting with a logarithm on the left? <code>np.exp</code> takes you back, but to a typical (median) value, not to the mean. For sums and budgets, the result is then too low.'
    }
  ],
  exercises: [
    {
      id: 'numbers-1',
      title: 'Build better columns',
      instructions: `<p><code>d</code> holds 500 parcels: <code>length</code>, <code>width</code>, <code>height</code> (cm), <code>weight</code> (kg), <code>urgent</code> (0/1) and <code>cost</code>.</p>
<ol><li><code>base</code>: R² (5 folds, <code>KFold(5, shuffle=True, random_state=0)</code>, mean) of a linear regression with the five raw columns.</li><li><code>d["volume"]</code>: in litres (cm³ / 1000). <code>d["billed"]</code>: the larger one of <code>weight</code> and <code>volume / 5</code> (this is how carriers calculate).</li><li><code>better</code>: R² with <code>billed</code> and <code>urgent</code> only.</li><li><code>d["urgent_billed"]</code>: the product. <code>best</code>: R² with <code>billed</code>, <code>urgent</code>, <code>urgent_billed</code>.</li><li><code>bands</code>: R² with <code>urgent</code> and <code>billed</code> in four equal bands (<code>pd.qcut(..., 4)</code> as dummies).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2011); _l, _w, _h = _r.uniform(15, 90, 500), _r.uniform(10, 60, 500), _r.uniform(5, 50, 500); _g = _r.gamma(2, 4, 500); _u = _r.integers(0, 2, 500); _b = _n.maximum(_g, _l * _w * _h / 5000); d = _p.DataFrame({"length": _l.round(0), "width": _w.round(0), "height": _h.round(0), "weight": _g.round(1), "urgent": _u, "cost": (3 + .9 * _b + 2 * _u + .5 * _u * _b + _r.normal(0, 1.2, 500)).round(2)})`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
d.head(3)`, ``],
      goals: [
      { t: 'The raw columns', py: `f_ = lambda X: cross_val_score(LinearRegression(), X, d.cost, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(); assert near(base, f_(d[["length", "width", "height", "weight", "urgent"]]), 1e-4), "<code>cross_val_score(..., scoring=\\"r2\\").mean()</code>"` },
      { t: 'What is billed', py: `assert near(d["volume"].tolist(), (d.length * d.width * d.height / 1000).tolist()) and near(d["billed"].tolist(), np.maximum(d.weight, d.length * d.width * d.height / 5000).tolist()), "<code>np.maximum(d[\\"weight\\"], d[\\"volume\\"] / 5)</code>"` },
      { t: 'Two columns beat five', py: `f_ = lambda X: cross_val_score(LinearRegression(), X, d.cost, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(); assert near(better, f_(d[["billed", "urgent"]]), 1e-4) and better > base, "Knowledge about the matter beats more columns."` },
      { t: 'And the product', py: `f_ = lambda X: cross_val_score(LinearRegression(), X, d.cost, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(); assert near(best, f_(d[["billed", "urgent"]].assign(p=d.billed * d.urgent)), 1e-4), "<code>d[\\"billed\\"] * d[\\"urgent\\"]</code>"` },
      { t: 'Bands', py: `f_ = lambda X: cross_val_score(LinearRegression(), X, d.cost, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(); assert near(bands, f_(pd.get_dummies(pd.qcut(d.billed, 4, labels=False), prefix="b", dtype=float).assign(u=d.urgent)), 1e-3) and bands < better, "<code>pd.get_dummies(pd.qcut(d[\\"billed\\"], 4), dtype=float)</code>"` }
    ],
      hint: 'In scikit-learn all column names must be text: <code>pd.qcut(..., 4, labels=["b1", "b2", "b3", "b4"])</code>.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
# %%
def r2(X):
    return cross_val_score(LinearRegression(), X, d["cost"], cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean()

base = r2(d[["length", "width", "height", "weight", "urgent"]])
d["volume"] = d["length"] * d["width"] * d["height"] / 1000
d["billed"] = np.maximum(d["weight"], d["volume"] / 5)
better = r2(d[["billed", "urgent"]])
d["urgent_billed"] = d["urgent"] * d["billed"]
best = r2(d[["billed", "urgent", "urgent_billed"]])
B = pd.get_dummies(pd.qcut(d["billed"], 4, labels=["b1", "b2", "b3", "b4"]), dtype=float)
bands = r2(B.join(d["urgent"]))
base, better, best, bands`
    },
    {
      id: 'numbers-2',
      title: 'Which model needs scaling?',
      instructions: `<p>You have <code>distance_km</code> (0 to 60) and <code>yearly_spend</code> (0 to 4,000). For which model does it matter most that you scale both?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A linear regression without a penalty', why: 'The coefficients change, the predictions stay the same.' },
      { text: 'A decision tree', why: 'It only asks "larger or smaller than?". The unit doesn\'t matter.' },
      { text: 'Nearest neighbours', why: 'Yes. Without scaling, only the spend counts for the distance, because its numbers are larger.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is a feature?', options: ['Any raw column', 'A column in the form in which the model gets it', 'The result of the model', 'A mistake in the model'], answer: 1, explain: 'Often calculated from several raw columns.' },
    { q: 'Which is usually better than cutting age into bands?', options: ['Leaving it out', 'Keeping the number, if necessary with a curve', 'Rounding to 10 years', 'Sorting'], answer: 1, explain: 'Bands throw information away.' },
    { q: 'You predict log(cost) and convert back with <code>exp</code>. What do you have to watch out for with sums?', options: ['Nothing', 'The result is rather a median and therefore too low as a mean', 'The result is negative', 'The units are wrong'], answer: 1, explain: 'Important for budgets.' }
  ],
  project:
  {
    id: 'numbers-p',
    title: 'Your workshop',
    instructions: `<p>Predict <code>hours</code> of the deliveries with a linear regression. The raw version: <code>distance_km</code>, <code>rain</code>, <code>weight_kg</code>.</p>
<ol><li><code>mae(X)</code>: a function: mean MAE with <code>KFold(5, shuffle=True, random_state=0)</code>. <code>raw</code>: its value for the raw columns.</li><li>Try at least four new columns, for example the square of the distance, <code>rain * distance_km</code>, "is Monday", the logarithm of the weight, distance bands. <code>T</code>: a table (index = name of the version, column <code>mae</code>) with <code>raw</code> and at least four further versions.</li><li><code>helped</code>: a list with the versions that are at least 0.02 better than <code>raw</code>.</li><li><code>final</code>: your column table (DataFrame) for the best version. It must reach an MAE under 1.16.</li><li><code>sentence</code>: which column helped the most, and why is this plausible?</li></ol>`,
    kind: 'nb',
    data: ['deliveries'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
d = pd.read_csv("data/deliveries.csv")`, ``, `sentence = ""`],
    goals: [
    { t: 'The benchmark', py: `f_ = lambda X: -cross_val_score(LinearRegression(), X, d.hours, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert near(raw, f_(d[["distance_km", "rain", "weight_kg"]]), 1e-4), "Three raw columns"` },
    { t: 'At least five versions', py: `assert len(T) >= 5 and "raw" in T.index and near(T.loc["raw", "mae"], raw) and sorted(helped) == sorted(T.index[T["mae"] <= raw - .02]), "<code>T.index[T[\\"mae\\"] &lt;= raw - 0.02]</code>"` },
    { t: 'A good final version', py: `f_ = lambda X: -cross_val_score(LinearRegression(), X, d.hours, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert f_(final) < 1.16 and "hours" not in final.columns, "Which weekday is special? Look at <code>d.groupby(\\"weekday\\")[\\"hours\\"].mean()</code>."` },
    { t: 'Why?', py: `assert len(sentence) > 40, "Think about what happens on that day."` }
  ],
    hint: '<code>(d["weekday"] == "Mon").astype(int)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
d = pd.read_csv("data/deliveries.csv")
# %%
def mae(X):
    return -cross_val_score(LinearRegression(), X, d["hours"], cv=KFold(5, shuffle=True, random_state=0),
                            scoring="neg_mean_absolute_error").mean()

base = d[["distance_km", "rain", "weight_kg"]]
monday = (d["weekday"] == "Mon").astype(int)
versions = {
    "raw": base,
    "square": base.assign(km2=d["distance_km"] ** 2),
    "rain x km": base.assign(rk=d["rain"] * d["distance_km"]),
    "log weight": base.assign(lw=np.log(d["weight_kg"] + 0.1)),
    "monday": base.assign(monday=monday),
    "monday, no weight": d[["distance_km", "rain"]].assign(monday=monday),
}
T = pd.DataFrame({"mae": {k: mae(X) for k, X in versions.items()}})
raw = T.loc["raw", "mae"]
helped = T.index[T["mae"] <= raw - 0.02].tolist()
final = versions["monday, no weight"]
print(helped)
T.round(3)
# %%
sentence = "Monday helped the most: the orders of the whole weekend have to be delivered then, so every tour starts later."`
  }
});
