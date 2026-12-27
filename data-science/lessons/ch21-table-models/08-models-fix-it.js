window.LESSONS.push({
  id: 'models-fix-it',
  title: 'Fix-it set: five models that look too good',
  summary: 'Five models with splendid scores. None of them would survive in use.',
  sections: [
    {
      heading: 'Before you believe a score',
      html: `
<ol><li>Is there a column from the <b>future</b>?</li><li>Did anything learn from <b>all</b> rows before the split?</li><li>Are there <b>twins</b> or groups on both sides?</li><li>Is it the best of many, reported <b>without</b> fresh data?</li><li>Is it better than the <b>simple guess</b>, on the right measure?</li></ol>
`,
      tip: 'In each ticket, the notebook shows a splendid number. Find the reason and repair the code.'
    }
  ],
  exercises: [
    {
      id: 'models-fix-it-1',
      title: 'Ticket 1: accuracy 0.96',
      instructions: `<p>"Our model for damaged parcels is right in 96% of cases!" Repair the report: calculate <code>found</code> (the share of the damaged parcels that the model finds on <code>te</code>) and <code>guess</code> (accuracy of "never damaged"), and <code>auc</code>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(21801); _w, _k = _r.gamma(2, 3, 4000), _r.uniform(5, 300, 4000); _y = (_r.random(4000) < 1 / (1 + _n.exp(4.6 - .12 * _w - .004 * _k))).astype(int); _d = _p.DataFrame({"weight": _w.round(1), "km": _k.round(0), "damaged": _y}); tr, te = _d.iloc[:2800], _d.iloc[2800:]`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
cols = ["weight", "km"]
m = LogisticRegression(max_iter=1000).fit(tr[cols], tr["damaged"])`, `accuracy = m.score(te[cols], te["damaged"])
accuracy`],
      goals: [
      { t: 'What does it find?', py: `assert near(found, m.predict(te[cols])[te.damaged == 1].mean()) and near(guess, 1 - te.damaged.mean()), "<code>m.predict(te[cols])</code>, only for the damaged ones"` },
      { t: 'A better measure', py: `assert near(auc, roc_auc_score(te.damaged, m.predict_proba(te[cols])[:, 1]), 1e-4), "<code>roc_auc_score</code> with <code>predict_proba(...)[:, 1]</code>"` }
    ],
      hint: 'With rare events, accuracy is almost worthless. More in Chapter 22.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
cols = ["weight", "km"]
m = LogisticRegression(max_iter=1000).fit(tr[cols], tr["damaged"])
# %%
accuracy = m.score(te[cols], te["damaged"])
found = m.predict(te[cols])[te["damaged"] == 1].mean()
guess = 1 - te["damaged"].mean()
auc = roc_auc_score(te["damaged"], m.predict_proba(te[cols])[:, 1])
accuracy, found, guess, auc`
    },
    {
      id: 'models-fix-it-2',
      title: 'Ticket 2: the forest with a memory',
      instructions: `<p>"R² = 0.96 with a random forest!" It was measured on the training data. Repair <code>r2</code>: 5 folds, <code>KFold(5, shuffle=True, random_state=0)</code>, mean. And <code>oob</code>: the out-of-bag score of the same forest.</p>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score
t = pd.read_csv("data/tomatoes.csv")
X, y = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float), t["yield_kg"]`, `m = RandomForestRegressor(100, random_state=0).fit(X, y)
r2 = m.score(X, y)
r2`],
      goals: [
      { t: 'On rows it doesn\'t know', py: `assert near(r2, cross_val_score(RandomForestRegressor(100, random_state=0), X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean(), .005), "<code>cross_val_score(..., scoring=\\"r2\\").mean()</code>"` },
      { t: 'Out of bag', py: `assert near(oob, RandomForestRegressor(100, random_state=0, oob_score=True).fit(X, y).oob_score_, .005), "<code>oob_score=True</code>, then <code>m.oob_score_</code>"` }
    ],
      hint: 'Both honest numbers should be similar.',
      solution: `# %%
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score
t = pd.read_csv("data/tomatoes.csv")
X, y = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float), t["yield_kg"]
# %%
m = RandomForestRegressor(100, random_state=0, oob_score=True)
r2 = cross_val_score(m, X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="r2").mean()
oob = m.fit(X, y).oob_score_
r2, oob`
    },
    {
      id: 'models-fix-it-3',
      title: 'Ticket 3: neighbours in dollars',
      instructions: `<p>"kNN doesn't work with our data." The columns are <code>spend</code> (0 to 4,000) and <code>visits</code> (0 to 12), and only the visits matter. Nobody scaled. Repair <code>mae</code> with a pipeline (same folds, same k).</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(21803); _v = _r.uniform(0, 12, 400); d = _p.DataFrame({"spend": _r.uniform(0, 4000, 400).round(0), "visits": _v.round(1), "tips": (3 + 4 * _n.sin(_v / 2) + _r.normal(0, .8, 400)).round(2)})`,
      cells: [`import pandas as pd
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
cv = KFold(5, shuffle=True, random_state=0)`, `m = KNeighborsRegressor(10)
mae = -cross_val_score(m, d[["spend", "visits"]], d["tips"], cv=cv, scoring="neg_mean_absolute_error").mean()
mae`],
      goals: [
      { t: 'Scaled', py: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
assert near(mae, -cross_val_score(make_pipeline(StandardScaler(), KNeighborsRegressor(10)), d[["spend", "visits"]], d.tips, cv=cv, scoring="neg_mean_absolute_error").mean(), 1e-4), "<code>make_pipeline(StandardScaler(), KNeighborsRegressor(10))</code>"` }
    ],
      hint: 'Never scale the whole table beforehand. Put it in the pipeline.',
      solution: `# %%
import pandas as pd
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
cv = KFold(5, shuffle=True, random_state=0)
# %%
m = make_pipeline(StandardScaler(), KNeighborsRegressor(10))
mae = -cross_val_score(m, d[["spend", "visits"]], d["tips"], cv=cv, scoring="neg_mean_absolute_error").mean()
mae`
    },
    {
      id: 'models-fix-it-4',
      title: 'Ticket 4: tomorrow is easy',
      instructions: `<p>"We predict the orders of a day with an error of only 18!" The data is daily, the split was made by lot, and <code>next_day</code> is one of the columns.</p>
<p>Repair it: <code>cols</code> without <code>next_day</code>, trained on everything before 2026, <code>mae</code> for 2026.</p>`,
      kind: 'nb',
      data: ['daily_orders'],
      cells: [`import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
o["weekday"], o["month"] = o["date"].dt.dayofweek, o["date"].dt.month
o["last_week"], o["next_day"] = o["orders"].shift(7), o["orders"].shift(-1)
o = o.dropna()`, `cols = ["weekday", "month", "offer", "holiday", "sunshine_h", "last_week", "next_day"]
train, test = train_test_split(o, test_size=0.15, random_state=0)
m = RandomForestRegressor(60, min_samples_leaf=3, random_state=0).fit(train[cols], train["orders"])
mae = mean_absolute_error(test["orders"], m.predict(test[cols]))
mae`],
      goals: [
      { t: 'Only what is known', py: `assert "next_day" not in cols and len(cols) == 6, "Tomorrow's orders of the day after tomorrow? Nobody knows them."` },
      { t: 'The past predicts the future', py: `assert train["date"].max() < pd.Timestamp("2026-01-01") <= test["date"].min(), "<code>o[o[\\"date\\"] < \\"2026-01-01\\"]</code>"
a_, b_ = o[o.date < "2026-01-01"], o[o.date >= "2026-01-01"]; c_ = ["weekday", "month", "offer", "holiday", "sunshine_h", "last_week"]; assert near(mae, mean_absolute_error(b_.orders, RandomForestRegressor(60, min_samples_leaf=3, random_state=0).fit(a_[c_], a_.orders).predict(b_[c_])), .8), "The same forest, with the new split"` }
    ],
      hint: 'Compare the new number with "same weekday last week" (27.9).',
      solution: `# %%
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
o["weekday"], o["month"] = o["date"].dt.dayofweek, o["date"].dt.month
o["last_week"], o["next_day"] = o["orders"].shift(7), o["orders"].shift(-1)
o = o.dropna()
# %%
cols = ["weekday", "month", "offer", "holiday", "sunshine_h", "last_week"]
train, test = o[o["date"] < "2026-01-01"], o[o["date"] >= "2026-01-01"]
m = RandomForestRegressor(60, min_samples_leaf=3, random_state=0).fit(train[cols], train["orders"])
mae = mean_absolute_error(test["orders"], m.predict(test[cols]))
mae`
    }
  ],
  quiz: [
    { q: 'Accuracy 0.95, and 95% of the cases are "no". What is missing?', options: ['More decimal places', 'How many of the yes cases the model finds', 'A larger model', 'Nothing'], answer: 1, explain: '"Always no" is just as accurate.' },
    { q: 'R² = 0.96 in training for a random forest. What does it tell you about new data?', options: ['About 0.96 there as well', 'Almost nothing', 'Exactly 0.96 minus the noise', 'That the forest is too small'], answer: 1, explain: 'Forests always fit the training data well. Use out-of-bag or cross-validation.' },
    { q: 'What do all five tickets have in common?', options: ['Too few data', 'The score wasn\'t measured under the conditions of real use', 'Wrong models', 'Rounding errors'], answer: 1, explain: 'New rows, known columns, one test.' }
  ],
  project:
  {
    id: 'models-fix-it-p',
    title: 'Ticket 5: the best of a hundred',
    instructions: `<p>"We tested 100 models. The best one has an accuracy of 0.65 on the test set. We go live tomorrow." The table <code>z</code> has 40 columns and the target <code>y</code>. The author chose 100 random sets of 5 columns and took the best result <b>on the test set</b>.</p>
<ol><li><code>scores</code>: repeat it: for i = 0 to 99, the columns <code>np.random.default_rng(i).choice(cols, 5, replace=False)</code>, a <code>LogisticRegression</code> trained on <code>tr</code>, the accuracy on <code>te</code>. A list.</li><li><code>claimed</code>: the best one. <code>best_i</code>: its number.</li><li><code>honest</code>: the accuracy of exactly this model (columns <code>best_i</code>, trained on <code>tr</code>) on the fresh rows <code>fresh</code>.</li><li><code>right_way</code>: choose the best of the 100 sets by the mean of a 5-fold cross-validation <b>on <code>tr</code></b>, and then measure this one on <code>te</code>, once.</li><li><code>base</code>: the share of the more frequent class in <code>fresh</code>.</li><li><code>memo</code>: stop the launch in three sentences.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(21805); _X = _r.normal(size=(2400, 40)); _z = _p.DataFrame(_X.round(3), columns=[f"v{i}" for i in range(40)]).assign(y=(_r.random(2400) < 1 / (1 + _n.exp(-.18 * _X[:, 5]))).astype(int)); tr, te, fresh = _z.iloc[:300], _z.iloc[300:400], _z.iloc[400:]`,
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
cols = [f"v{i}" for i in range(40)]`, ``, `memo = ""`],
    goals: [
    { t: 'A hundred models', py: `s_ = lambda i: list(np.random.default_rng(i).choice(cols, 5, replace=False)); assert len(scores) == 100 and near([scores[0], scores[41]], [LogisticRegression().fit(tr[s_(i)], tr.y).score(te[s_(i)], te.y) for i in (0, 41)]) and near(claimed, max(scores)) and near(scores[best_i], claimed), "<code>np.random.default_rng(i).choice(cols, 5, replace=False)</code>"` },
    { t: 'The awakening', py: `s_ = lambda i: list(np.random.default_rng(i).choice(cols, 5, replace=False)); assert near(honest, LogisticRegression().fit(tr[s_(best_i)], tr.y).score(fresh[s_(best_i)], fresh.y)) and honest < claimed and near(base, fresh.y.value_counts(normalize=True).max()), "The same columns, the same training, but fresh rows"` },
    { t: 'The right way', py: `s_ = lambda i: list(np.random.default_rng(i).choice(cols, 5, replace=False)); k_ = int(np.argmax([cross_val_score(LogisticRegression(), tr[s_(i)], tr.y, cv=5).mean() for i in range(100)])); assert near(right_way, LogisticRegression().fit(tr[s_(k_)], tr.y).score(te[s_(k_)], te.y)), "Choose with <code>cross_val_score</code> on <code>tr</code>, test once on <code>te</code>"` },
    { t: 'The memo', py: `assert len(memo) > 120 and any(c.isdigit() for c in memo), "The claim, the honest number, the suggestion"` }
  ],
    hint: 'Write <code>columns(i)</code> and <code>model(i)</code> as functions.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
cols = [f"v{i}" for i in range(40)]
# %%
def columns(i):
    return list(np.random.default_rng(i).choice(cols, 5, replace=False))
def score(i, d):
    c = columns(i)
    return LogisticRegression().fit(tr[c], tr["y"]).score(d[c], d["y"])

scores = [score(i, te) for i in range(100)]
claimed, best_i = max(scores), int(np.argmax(scores))
honest = score(best_i, fresh)
inside = [cross_val_score(LogisticRegression(), tr[columns(i)], tr["y"], cv=5).mean() for i in range(100)]
right_way = score(int(np.argmax(inside)), te)
base = fresh["y"].value_counts(normalize=True).max()
claimed, honest, right_way, base
# %%
memo = f"The accuracy of {claimed:.2f} is the luckiest of 100 results on the same 100 test rows. On 2,000 fresh rows the same model only reaches {honest:.2f}, and always giving the more frequent answer reaches {base:.2f}. We should not launch it, and next time choose by cross-validation and test only once."`
  }
});
