window.LESSONS.push({
  id: 'cross-validation',
  title: 'Cross-validation',
  summary: 'Several splits, groups, and time order.',
  sections: [
    {
      heading: 'One split is a matter of luck',
      html: `
<p>With 200 rows, 50 test rows decide everything. Another split, another winner. <b>Cross-validation</b> lets every row be tested once:</p>
<ol><li>Divide the training data into 5 parts (<b>folds</b>).</li><li>Train on 4, test on the 5th. Then the next one is the test. Five times.</li><li>Take the mean of the five results, and look at how much they differ.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>scikit-learn always wants "larger = better", so errors come with a minus sign (<code>neg_mean_absolute_error</code>).</p>
`,
      examples: [
        { caption: 'Five results instead of one', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
t = pd.read_csv("data/tomatoes.csv")
X, y = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float), t["yield_kg"]
cv = KFold(n_splits=5, shuffle=True, random_state=0)
s = -cross_val_score(LinearRegression(), X, y, cv=cv, scoring="neg_mean_absolute_error")
print("errors:", s.round(2), " mean:", s.mean().round(2), " spread:", s.std(ddof=1).round(2))`, out: [{"k":"text","v":"errors: [0.46 0.47 0.49 0.52 0.5 ]  mean: 0.49  spread: 0.02\n"}] }
      ]
    },
    {
      heading: 'Rows that belong together',
      html: `
<p>If a customer has ten rows and five of them are in training, the model recognises <b>them</b> instead of learning rules. The result looks splendid and collapses with new customers. <code>GroupKFold</code> keeps every group together: either completely in training, or completely in the test.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>shade</code> was invented at random. By lot it seems to help, because it works as a <b>name tag</b> for the garden. For a new garden it is worth nothing.</p>
`,
      examples: [
        { caption: 'By lot, or by garden?', kind: 'cell', lang: 'python', code: `from sklearn.model_selection import GroupKFold
from sklearn.neighbors import KNeighborsRegressor
g = pd.read_csv("data/school_gardens.csv")
rng = np.random.default_rng(195)
shade = g["garden"].map(dict(zip(g["garden"].unique(), rng.uniform(0, 100, 12))))    # one value per garden
Xg = pd.DataFrame({"shade": shade + rng.normal(0, 0.1, len(g))})
m = KNeighborsRegressor(5)
for name, cv in [("by lot", KFold(6, shuffle=True, random_state=0)), ("by garden", GroupKFold(6).split(Xg, groups=g["garden"]))]:
    e = -cross_val_score(m, Xg, g["height_cm"], cv=cv, scoring="neg_mean_absolute_error")
    print(f"{name:>9}: {e.mean():.2f} cm")
print(f"simple guess: {(g['height_cm'] - g['height_cm'].mean()).abs().mean():.2f} cm")`, out: [{"k":"text","v":"   by lot: 1.98 cm\nby garden: 3.54 cm\nsimple guess: 2.58 cm\n"}] }
      ]
    },
    {
      heading: 'Time only runs forwards',
      html: `
<p>For time series, <code>TimeSeriesSplit</code> always trains on the past and tests on what comes next: train 1, test 2; train 1 and 2, test 3; and so on.</p>
`,
      tip: 'Ask: "What will be new when the model is used?" New customers: split by customer. New days: split by time. New shops: split by shop.'
    }
  ],
  exercises: [
    {
      id: 'cross-validation-1',
      title: 'Build it yourself',
      instructions: `<ol><li><code>folds</code>: an array with a fold number 0 to 4 for each of the 180 tomatoes: <code>rng.permutation(180) % 5</code>.</li><li><code>errors</code>: a list with 5 MAE values: for each fold, fit a <code>LinearRegression</code> on the other four and test on this one.</li><li><code>pred</code>: a prediction for <b>each</b> plant, made by the model that did not know it (an array with 180 values).</li><li><code>sk</code>: the five errors from <code>cross_val_score</code> with a <code>PredefinedSplit(folds)</code>. They must equal <code>errors</code>.</li><li><code>few</code>, <code>many</code>: the mean MAE with 2 folds and with 20 folds (<code>KFold(k, shuffle=True, random_state=0)</code>). With more folds, each model gets more training data.</li></ol>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, PredefinedSplit, cross_val_score
rng = np.random.default_rng(5)
t = pd.read_csv("data/tomatoes.csv")
X = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float)
y = t["yield_kg"]`, ``],
      goals: [
      { t: 'Five equal parts', py: `assert sorted(np.bincount(folds).tolist()) == [36] * 5, "<code>rng.permutation(180) % 5</code>"` },
      { t: 'Five errors', py: `v_ = [float((y[folds == k] - LinearRegression().fit(X[folds != k], y[folds != k]).predict(X[folds == k])).abs().mean()) for k in range(5)]; assert near(list(errors), v_, 1e-6), "Train where <code>folds != k</code>, test where <code>folds == k</code>"` },
      { t: 'Everyone predicted once', py: `v_ = np.zeros(180)
for k in range(5): v_[folds == k] = LinearRegression().fit(X[folds != k], y[folds != k]).predict(X[folds == k])
assert near(list(pred), v_.tolist(), 1e-6), "<code>pred[folds == k] = ...</code>"` },
      { t: 'The same as scikit-learn', py: `assert near(sorted(np.abs(sk)), sorted(errors), 1e-6), "<code>cross_val_score(..., cv=PredefinedSplit(folds), scoring=\\"neg_mean_absolute_error\\")</code>"` },
      { t: 'Two or twenty', py: `f_ = lambda k: -cross_val_score(LinearRegression(), X, y, cv=KFold(k, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert near([few, many], [f_(2), f_(20)], 1e-6), "<code>KFold(2, shuffle=True, random_state=0)</code>"` }
    ],
      hint: '<code>pred = np.zeros(180)</code> before the loop',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, PredefinedSplit, cross_val_score
rng = np.random.default_rng(5)
t = pd.read_csv("data/tomatoes.csv")
X = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float)
y = t["yield_kg"]
# %%
folds = rng.permutation(180) % 5
pred, errors = np.zeros(180), []
for k in range(5):
    out = folds == k
    m = LinearRegression().fit(X[~out], y[~out])
    pred[out] = m.predict(X[out])
    errors.append((y[out] - pred[out]).abs().mean())

def cv_mae(cv):
    return -cross_val_score(LinearRegression(), X, y, cv=cv, scoring="neg_mean_absolute_error")

sk = cv_mae(PredefinedSplit(folds))
few, many = [cv_mae(KFold(k, shuffle=True, random_state=0)).mean() for k in (2, 20)]
np.round(errors, 3), sk.round(3), few, many`
    },
    {
      id: 'cross-validation-2',
      title: 'Which split?',
      instructions: `<p>How do you test the model?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['KFold by lot', 'GroupKFold', 'TimeSeriesSplit'],
      items: [
      { text: 'Predict the yield of single plants, each measured once', bucket: 'KFold by lot', why: 'The rows are independent.' },
      { text: 'Predict whether **new** patients will come back, with several visits each', bucket: 'GroupKFold', why: 'No patient may be on both sides.' },
      { text: 'A model for shops that will open next year, from data of 40 shops', bucket: 'GroupKFold', why: 'The shop has to be new.' },
      { text: 'Tomorrow\'s orders', bucket: 'TimeSeriesSplit', why: 'Never train on the future.' },
      { text: 'Next month\'s prices for plants', bucket: 'TimeSeriesSplit', why: 'Time order.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is good about 5 folds compared with a single split?', options: ['It is five times as fast', 'Each row is tested once, and you see how much the results differ', 'You don\'t need a test set any more', 'The model gets better'], answer: 1, explain: 'And you still need the test set for the end.' },
    { q: 'Several rows per customer, and the model is for new customers. Which split?', options: ['KFold', 'GroupKFold by customer', 'None', 'TimeSeriesSplit'], answer: 1, explain: 'Otherwise the model recognises people.' },
    { q: 'What is wrong with KFold for daily sales?', options: ['There are too many days', 'The model trains on days that come after the test days', 'It is too slow', 'Nothing'], answer: 1, explain: 'In real use it doesn\'t know the future.' }
  ],
  project:
  {
    id: 'cross-validation-p',
    title: 'The model that knew everybody',
    instructions: `<p><code>v</code> holds 1,200 visits by 60 customers: <code>customer</code>, <code>month_spend</code>, <code>shoe</code> (their shoe size), <code>basket</code> and the target <code>tip</code> (what they give for the garden club). Each customer has their own generosity.</p>
<ol><li><code>X</code>: the columns <code>month_spend</code>, <code>shoe</code>, <code>basket</code>. The model: <code>KNeighborsRegressor(5)</code>.</li><li><code>by_lot</code>: the mean MAE with <code>KFold(5, shuffle=True, random_state=0)</code>.</li><li><code>by_customer</code>: with <code>GroupKFold(5)</code> and <code>groups=v["customer"]</code>.</li><li><code>guess</code>: the MAE of the simple guess (the mean of all).</li><li><code>without</code>: like <code>by_lot</code>, but without the two columns that stay the same for each customer (<code>month_spend</code>, <code>shoe</code>).</li><li><code>report</code>: what do you write if the model is meant for <b>new</b> customers?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1953); _g = _r.normal(0, 1, 60); _ms = _r.uniform(100, 400, 60).round(0); _sh = _r.integers(36, 47, 60); _c = _n.repeat(range(60), 20); _b = _r.normal(40, 12, 1200); v = _p.DataFrame({"customer": _c, "month_spend": _ms[_c], "shoe": _sh[_c], "basket": _b.round(1), "tip": (4 + 1.6 * _g[_c] + .03 * (_b - 40) + _r.normal(0, .5, 1200)).round(2)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.model_selection import GroupKFold, KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
v.head(3)`, ``, `report = ""`],
    goals: [
    { t: 'Two ways to split', py: `f_ = lambda c, cv: -cross_val_score(KNeighborsRegressor(5), v[c], v.tip, cv=cv, groups=v.customer, scoring="neg_mean_absolute_error").mean(); A_ = ["month_spend", "shoe", "basket"]; assert near(by_lot, f_(A_, KFold(5, shuffle=True, random_state=0)), 1e-3) and near(by_customer, f_(A_, GroupKFold(5)), 1e-3), "<code>cross_val_score(..., cv=GroupKFold(5), groups=v[\\"customer\\"])</code>"` },
    { t: 'The simple guess', py: `assert near(guess, (v.tip - v.tip.mean()).abs().mean(), 1e-3) and by_customer > by_lot * 1.3, "Mean absolute distance from the mean"` },
    { t: 'Without the name tag', py: `assert near(without, -cross_val_score(KNeighborsRegressor(5), v[["basket"]], v.tip, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(), 1e-3), "Only <code>basket</code> is left."` },
    { t: 'The report', py: `assert len(report) > 60, "Compare the honest error with the simple guess."` }
  ],
    hint: 'A function <code>cv(cols, split)</code> saves typing.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.model_selection import GroupKFold, KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
# %%
def cv(cols, split):
    return -cross_val_score(KNeighborsRegressor(5), v[cols], v["tip"], cv=split,
                            groups=v["customer"] if isinstance(split, GroupKFold) else None, scoring="neg_mean_absolute_error").mean()

lot = KFold(5, shuffle=True, random_state=0)
cols = ["month_spend", "shoe", "basket"]
by_lot, by_customer = cv(cols, lot), cv(cols, GroupKFold(5))
guess = (v["tip"] - v["tip"].mean()).abs().mean()
without = cv(["basket"], lot)
by_lot, by_customer, guess, without
# %%
report = "For customers we already know, the model works well. For new customers it is no better than the simple guess, because it only recognises people by their spend and shoe size."`
  }
});
