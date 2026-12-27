window.LESSONS.push({
  id: 'tuning',
  title: 'Tuning without cheating',
  summary: 'Search, nested validation, knowing when to stop.',
  sections: [
    {
      heading: 'Dials that nobody learns for you',
      html: `
<p>Coefficients are learned from the data. The depth of a tree, <code>alpha</code>, k: these <b>hyperparameters</b> are set beforehand. You find good values by trying them out in cross-validation:</p>
<ul><li><b>Grid search:</b> all combinations of a few values. Good for one or two dials.</li><li><b>Random search:</b> draw 20 to 60 combinations by lot. With three or more dials it is better: it tries more different values for each dial.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>The names consist of the step in the pipeline, two underscores and the setting.</p>
`,
      examples: [
        { caption: 'Random search in a pipeline', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from scipy.stats import loguniform, randint
from sklearn.model_selection import KFold, RandomizedSearchCV
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
t = pd.read_csv("data/tomatoes.csv")
X, y = pd.get_dummies(t[["sun_hours", "feed_g", "water_l", "variety"]], dtype=float), t["yield_kg"]
search = RandomizedSearchCV(make_pipeline(StandardScaler(), KNeighborsRegressor()),
    {"kneighborsregressor__n_neighbors": randint(2, 40), "kneighborsregressor__weights": ["uniform", "distance"]},
    n_iter=15, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error", random_state=0).fit(X, y)
print("best:", search.best_params_)
print("error in cross-validation:", round(-search.best_score_, 3))`, out: [{"k":"text","v":"best: {'kneighborsregressor__n_neighbors': 7, 'kneighborsregressor__weights': 'uniform'}\nerror in cross-validation: 0.547\n"}] }
      ]
    },
    {
      heading: 'The best score is too good',
      html: `
<p>You have tried 15 versions and report the best one. Part of its lead is luck. The more versions, the more luck. Two honest ways:</p>
<ul><li>a <b>test set</b> that nobody has touched, or</li><li><b>nested cross-validation:</b> the whole search runs inside each fold.</li></ul>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Nested', kind: 'cell', lang: 'python', code: `from sklearn.model_selection import cross_val_score
outer = KFold(5, shuffle=True, random_state=1)
s = -cross_val_score(search, X, y, cv=outer, scoring="neg_mean_absolute_error")
print("reported by the search:", round(-search.best_score_, 3), "  nested:", s.mean().round(3))`, out: [{"k":"text","v":"reported by the search: 0.547   nested: 0.54\n"}] }
      ]
    },
    {
      heading: 'When is it enough?',
      html: `
<ul><li>Look at the whole table of results, not only at the winner. If the ten best differ by less than the scatter between the folds, choose the <b>simplest</b> one.</li><li>If the best value is at the <b>edge</b> of your grid, extend the grid.</li><li>Better columns usually bring more than the hundredth setting.</li></ul>
`,
      tip: 'Set yourself a limit beforehand: "30 tries, then I decide." Otherwise you tune until chance is kind to you.'
    }
  ],
  exercises: [
    {
      id: 'tuning-1',
      title: 'A small search',
      instructions: `<p><code>X</code>, <code>y</code> hold 400 rows, <code>X_new</code>, <code>y_new</code> 2,000 fresh ones.</p>
<ol><li><code>grid</code>: a <code>GridSearchCV</code> of <code>DecisionTreeRegressor(random_state=0)</code> with <code>max_depth</code> 2, 3, 4, 6, 8, 12 and <code>min_samples_leaf</code> 1, 5, 10, 20, 40, <code>cv=KFold(5, shuffle=True, random_state=0)</code>, <code>scoring="neg_root_mean_squared_error"</code>.</li><li><code>R</code>: the results as a pivot table: rows <code>max_depth</code>, columns <code>min_samples_leaf</code>, values = RMSE (positive).</li><li><code>best</code>: the best settings (dictionary). <code>cv_rmse</code>: their RMSE in the search.</li><li><code>new_rmse</code>: the RMSE of <code>grid</code> (it is refitted on everything) on the new rows.</li><li><code>simple</code>: among all settings with an RMSE of at most 8% above the best: the one with the smallest <code>max_depth</code>, and among those the largest <code>min_samples_leaf</code> (tuple depth, leaf). <code>simple_new</code>: its RMSE on the new rows.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2161)
def _mk(n):
    X = _r.uniform(0, 1, (n, 4)); return _p.DataFrame(X.round(3), columns=list("abcd")), _p.Series((4 * (X[:, 0] > .4) + 3 * (X[:, 1] > .7) * (X[:, 0] > .4) + 2 * X[:, 2] + _r.normal(0, 1, n)).round(2))
(X, y), (X_new, y_new) = _mk(400), _mk(2000)`,
      cells: [`import numpy as np, pandas as pd
from sklearn.model_selection import GridSearchCV, KFold
from sklearn.tree import DecisionTreeRegressor
X.head(3)`, ``],
      goals: [
      { t: 'The grid', py: `assert len(grid.cv_results_["params"]) == 30 and grid.scoring == "neg_root_mean_squared_error", "6 × 5 combinations"` },
      { t: 'As a table', py: `q = pd.DataFrame(grid.cv_results_["params"]).assign(e=-grid.cv_results_["mean_test_score"]); assert R.shape == (6, 5) and near(R.loc[4, 10], q[(q.max_depth == 4) & (q.min_samples_leaf == 10)].e.iloc[0]), "<code>pivot(index=\\"max_depth\\", columns=\\"min_samples_leaf\\", values=...)</code>"` },
      { t: 'The winner', py: `assert best == grid.best_params_ and near(cv_rmse, -grid.best_score_) and near(new_rmse, np.sqrt(((grid.predict(X_new) - y_new) ** 2).mean()), 1e-4), "<code>grid.predict(X_new)</code> uses the best settings."` },
      { t: 'Simpler, and as good', py: `ok_ = [(d_, l_) for d_ in R.index for l_ in R.columns if R.loc[d_, l_] <= 1.08 * R.min().min()]; w_ = min(ok_, key=lambda z: (z[0], -z[1])); assert tuple(int(z) for z in simple) == w_ and near(simple_new, np.sqrt(((DecisionTreeRegressor(max_depth=int(w_[0]), min_samples_leaf=int(w_[1]), random_state=0).fit(X, y).predict(X_new) - y_new) ** 2).mean()), 1e-4), "Filter first, then smallest depth, then largest leaf"` }
    ],
      hint: '<code>R.stack()</code> gives a Series with (depth, leaf) as the index.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.model_selection import GridSearchCV, KFold
from sklearn.tree import DecisionTreeRegressor
# %%
grid = GridSearchCV(DecisionTreeRegressor(random_state=0), {"max_depth": [2, 3, 4, 6, 8, 12], "min_samples_leaf": [1, 5, 10, 20, 40]},
                    cv=KFold(5, shuffle=True, random_state=0), scoring="neg_root_mean_squared_error").fit(X, y)
R = (pd.DataFrame(grid.cv_results_["params"]).assign(rmse=-grid.cv_results_["mean_test_score"])
     .pivot(index="max_depth", columns="min_samples_leaf", values="rmse"))
best, cv_rmse = grid.best_params_, -grid.best_score_
def rmse(m):
    return np.sqrt(((m.predict(X_new) - y_new) ** 2).mean())

new_rmse = rmse(grid)
good = R.stack()
good = good[good <= 1.08 * good.min()].index
simple = min(good, key=lambda z: (z[0], -z[1]))
simple_new = rmse(DecisionTreeRegressor(max_depth=int(simple[0]), min_samples_leaf=int(simple[1]), random_state=0).fit(X, y))
print(best, round(cv_rmse, 3), round(new_rmse, 3), simple, round(simple_new, 3))
R.round(3)`
    },
    {
      id: 'tuning-2',
      title: 'At the edge',
      instructions: `<p>Your grid for k was 1, 3, 5, 10. The best is 10. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Extend the grid: 10, 20, 40, 80', why: 'Yes. The optimum may lie beyond the edge.' },
      { text: 'Take the mean of 5 and 10', why: 'The error falls in the direction of larger k.' },
      { text: 'Take 10', why: 'Perhaps 30 would be much better.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is a hyperparameter?', options: ['A very large coefficient', 'A setting that is chosen before training, for example the depth of a tree', 'The result of the training', 'A column'], answer: 1, explain: 'It is found by trying out in cross-validation.' },
    { q: 'Why is the best score of a search too optimistic?', options: ['Because of rounding', 'The maximum of many noisy results contains luck', 'Because the folds are too small', 'It isn\'t'], answer: 1, explain: 'Measure on fresh data.' },
    { q: 'Four dials, 30 tries. Grid or lot?', options: ['Grid', 'Lot: it tries 30 different values of each dial instead of two or three', 'It doesn\'t matter', 'Neither'], answer: 1, explain: 'Usually only one or two dials matter, and you don\'t know which.' }
  ],
  project:
  {
    id: 'tuning-p',
    title: 'Tuning on pure noise',
    instructions: `<p><code>y</code> was drawn by lot, no model can predict it. How good can tuning make it look?</p>
<ol><li><code>X</code>: 120 rows, 10 columns <code>rng.normal</code>. <code>y</code>: <code>rng.integers(0, 2, 120)</code>.</li><li><code>search(n)</code>: a <code>RandomizedSearchCV</code> with <code>n</code> tries of a <code>DecisionTreeClassifier(random_state=0)</code>: <code>max_depth</code> from <code>randint(1, 12)</code>, <code>min_samples_leaf</code> from <code>randint(1, 30)</code>, <code>max_features</code> from <code>randint(1, 11)</code>; <code>cv=5</code>, accuracy, <code>random_state=0</code>.</li><li><code>S</code>: a Series: <code>best_score_</code> for n = 1, 5, 20, 60.</li><li><code>nested</code>: the mean of <code>cross_val_score(search(20), X, y, cv=5)</code>.</li><li><code>fresh</code>: the accuracy of the winner of <code>search(60)</code> on 5,000 new rows from the same lottery.</li><li><code>rule</code>: your own rule for tuning, in one sentence.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
from scipy.stats import randint
from sklearn.model_selection import RandomizedSearchCV, cross_val_score
from sklearn.tree import DecisionTreeClassifier
rng = np.random.default_rng(2163)`, ``, `rule = ""`],
    goals: [
    { t: 'Noise', py: `assert np.shape(X) == (120, 10) and len(y) == 120 and set(np.unique(y)) == {0, 1}, "<code>rng.normal(size=(120, 10))</code>"` },
    { t: 'The more tries, the better it looks', py: `assert len(S) == 4 and S.is_monotonic_increasing and S.iloc[-1] > .53 and S.iloc[-1] > S.iloc[0], "<code>search(n).fit(X, y).best_score_</code>"` },
    { t: 'The honest numbers', py: `assert .35 < nested < .62 and abs(fresh - .5) < .03 and fresh < S.iloc[-1], "Fresh rows: a new X with 5,000 rows and a new y"` },
    { t: 'Your rule', py: `assert len(rule) > 40, "What do you report, and what do you never report?"` }
  ],
    hint: '<code>search(60).fit(X, y).score(X_fresh, y_fresh)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from scipy.stats import randint
from sklearn.model_selection import RandomizedSearchCV, cross_val_score
from sklearn.tree import DecisionTreeClassifier
rng = np.random.default_rng(2163)
# %%
X, y = rng.normal(size=(120, 10)), rng.integers(0, 2, 120)
def search(n):
    return RandomizedSearchCV(DecisionTreeClassifier(random_state=0),
        {"max_depth": randint(1, 12), "min_samples_leaf": randint(1, 30), "max_features": randint(1, 11)},
        n_iter=n, cv=5, random_state=0)

S = pd.Series({n: search(n).fit(X, y).best_score_ for n in [1, 5, 20, 60]})
nested = cross_val_score(search(20), X, y, cv=5).mean()
fresh = search(60).fit(X, y).score(rng.normal(size=(5000, 10)), rng.integers(0, 2, 5000))
print(round(nested, 3), round(fresh, 3))
S.round(3)
# %%
rule = "I never report the best score of a search as the expected accuracy, only the result on data that took no part in the search."`
  }
});
