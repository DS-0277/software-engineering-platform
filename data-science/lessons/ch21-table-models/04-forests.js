window.LESSONS.push({
  id: 'forests',
  title: 'Random forests',
  summary: 'Many different trees, one vote.',
  sections: [
    {
      heading: 'The wisdom of many trees',
      html: `
<p>A deep tree has little bias, but a high variance: each new sample gives a different one. Chapter 11 showed what helps against scatter: <b>averaging</b>. So let many trees grow and take the mean.</p>
<p>But if they all see the same data, they are all the same. A <b>random forest</b> makes them different in two ways:</p>
<ol><li>Each tree gets its own <b>bootstrap sample</b> of the rows.</li><li>At each question it may only choose among a <b>random part of the columns</b>.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>More trees never do harm, they only take longer. From a hundred or so, hardly anything changes.</p>
`,
      examples: [
        { caption: 'One tree against two hundred', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor
rng = np.random.default_rng(214)
def world(n):
    X = pd.DataFrame(rng.uniform(0, 10, (n, 6)), columns=["sun", "feed", "water", "wind", "age", "pot"])
    y = np.where(X["sun"] > 6, 2 + 0.5 * X["feed"], 2) - 0.12 * (X["water"] - 5) ** 2 + rng.normal(0, 0.6, n)
    return X, y
X, y = world(400); X_new, y_new = world(3000)
def rmse(m): return np.sqrt(np.mean((m.predict(X_new) - y_new) ** 2))
print("one deep tree:", round(rmse(DecisionTreeRegressor(random_state=0).fit(X, y)), 2))
for n in [5, 20, 100, 200]:
    print(f"{n:>3} trees:    ", round(rmse(RandomForestRegressor(n, max_features=0.5, random_state=0, min_samples_leaf=2).fit(X, y)), 2))`, out: [{"k":"text","v":"one deep tree: 0.95\n  5 trees:     0.86\n 20 trees:     0.79\n100 trees:     0.75\n200 trees:     0.75\n"}] }
      ]
    },
    {
      heading: 'Testing for free',
      html: `
<p>Each tree has <b>not</b> seen about a third of the rows. For each row you can ask exactly those trees that don't know it. This is the <b>out-of-bag</b> error: a kind of cross-validation at no extra cost.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Out of bag', kind: 'cell', lang: 'python', code: `rf = RandomForestRegressor(200, max_features=0.5, oob_score=True, random_state=0, min_samples_leaf=2).fit(X, y)
print("R² in training:", round(rf.score(X, y), 2), "  out of bag:", round(rf.oob_score_, 2), "  on new data:", round(rf.score(X_new, y_new), 2))`, out: [{"k":"text","v":"R² in training: 0.97   out of bag: 0.86   on new data: 0.84\n"}] }
      ]
    },
    {
      heading: 'Which dials matter?',
      html: `
<p><code>min_samples_leaf</code> (1 to 20) and <code>max_features</code> (share of the columns per question). The rest can usually stay as it is. That is what makes forests so pleasant: they are good without much tuning.</p>
`,
      tip: 'Like single trees, a forest never predicts beyond what it has seen. For a growing trend it stays at the highest known level.'
    }
  ],
  exercises: [
    {
      id: 'forests-1',
      title: 'Plant your own forest',
      instructions: `<p><code>a</code> (training, 300 rows) and <code>b</code> (test, 1,000 rows): <code>x1</code> to <code>x5</code> and <code>y</code>.</p>
<ol><li><code>trees</code>: a list of 60 <code>DecisionTreeRegressor(max_features=2, random_state=i)</code>, tree i trained on <code>a.sample(300, replace=True, random_state=i)</code>.</li><li><code>P</code>: a DataFrame: one row per row in <code>b</code>, one column per tree.</li><li><code>single</code>: the mean RMSE of the single trees. <code>forest</code>: the RMSE of the <b>mean</b> of all trees.</li><li><code>curve</code>: a list: the RMSE of the mean of the first n trees, for n = 1, 2, 5, 10, 20, 40, 60.</li><li><code>sk</code>: the RMSE of a <code>RandomForestRegressor(60, max_features=2, random_state=0)</code>. Similar to <code>forest</code>?</li><li><code>spread</code>: the standard deviation of the 60 opinions for the first row of <code>b</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2141)
def _mk(n):
    X = _r.uniform(0, 1, (n, 5)); return _p.DataFrame(X.round(3), columns=[f"x{i}" for i in range(1, 6)]).assign(y=(10 * _n.sin(3.14 * X[:, 0] * X[:, 1]) + 20 * (X[:, 2] - .5) ** 2 + 5 * X[:, 3] + _r.normal(0, 1, n)).round(2))
a, b = _mk(300), _mk(1000)`,
      cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor
cols = [f"x{i}" for i in range(1, 6)]
a.head(3)`, ``],
      goals: [
      { t: 'Sixty trees', py: `assert len(trees) == 60 and P.shape == (1000, 60), "<code>P = pd.DataFrame({i: t.predict(b[cols]) for i, t in enumerate(trees)})</code>"
q = a.sample(300, replace=True, random_state=3); assert near(P.iloc[:, 3].tolist()[:20], DecisionTreeRegressor(max_features=2, random_state=3).fit(q[cols], q.y).predict(b[cols]).tolist()[:20], 1e-6), "Tree i gets the sample and the <code>random_state</code> i."` },
      { t: 'Together stronger', py: `r_ = lambda p: float(np.sqrt(((p - b.y.to_numpy()) ** 2).mean())); M_ = P.to_numpy(); assert near(single, np.mean([r_(M_[:, i]) for i in range(60)]), 1e-3) and near(forest, r_(M_.mean(axis=1)), 1e-3) and forest < single * .75, "First take the mean of the predictions, then the error"` },
      { t: 'The curve', py: `r_ = lambda p: float(np.sqrt(((p - b.y.to_numpy()) ** 2).mean())); M_ = P.to_numpy(); assert near(list(curve), [r_(M_[:, :n].mean(axis=1)) for n in (1, 2, 5, 10, 20, 40, 60)], 1e-3), "<code>P.iloc[:, :n].mean(axis=1)</code>"` },
      { t: 'Like the original', py: `assert abs(sk - forest) < .15 and near(spread, P.iloc[0].std(), .02), "<code>P.iloc[0].std()</code>"` }
    ],
      hint: 'Write <code>rmse(p)</code> first.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor
cols = [f"x{i}" for i in range(1, 6)]
# %%
trees = []
for i in range(60):
    s = a.sample(300, replace=True, random_state=i)
    trees.append(DecisionTreeRegressor(max_features=2, random_state=i).fit(s[cols], s["y"]))
P = pd.DataFrame({i: t.predict(b[cols]) for i, t in enumerate(trees)})
def rmse(p):
    return np.sqrt(((p - b["y"]) ** 2).mean())

single = np.mean([rmse(P[i]) for i in P])
forest = rmse(P.mean(axis=1))
curve = [rmse(P.iloc[:, :n].mean(axis=1)) for n in [1, 2, 5, 10, 20, 40, 60]]
sk = rmse(RandomForestRegressor(60, max_features=2, random_state=0).fit(a[cols], a["y"]).predict(b[cols]))
spread = P.iloc[0].std()
single, forest, np.round(curve, 2), sk, spread`
    },
    {
      id: 'forests-2',
      title: '10,000 trees',
      instructions: `<p>Your forest with 200 trees has an error of 1.52. Will 10,000 trees overfit?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, more is always more dangerous', why: 'With forests, the number of trees isn\'t the dangerous dial.' },
      { text: 'No, but they will hardly improve anything and take 50 times as long', why: 'Yes. The mean of many opinions becomes stable, that is all.' },
      { text: 'No, the error goes towards 0', why: 'Noise and what all the trees have in common remain.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why do the trees in a forest get different rows and columns?', options: ['To save memory', 'So that they make different mistakes, which cancel out in the mean', 'So that they become smaller', 'Because of missing values'], answer: 1, explain: 'Averaging only helps if the opinions differ.' },
    { q: 'What is the out-of-bag error?', options: ['The training error', 'The error for each row, asked only of trees that haven\'t seen it', 'The error of the worst tree', 'The error on the test set'], answer: 1, explain: 'A free estimate for new data.' },
    { q: 'What does a forest do for x values far beyond the training data?', options: ['It continues the trend', 'It stays at about the level of the outermost known cases', 'It gives an error', 'It says zero'], answer: 1, explain: 'No tree model can extrapolate.' }
  ],
  project:
  {
    id: 'forests-p',
    title: 'Forest or line?',
    instructions: `<p>Two tasks, two winners. Use <code>KFold(5, shuffle=True, random_state=0)</code> and the MAE everywhere.</p>
<ol><li><code>T</code>: a table: rows <code>deliveries</code>, <code>shelf</code>; columns <code>guess</code> (always the median of the training part: <code>DummyRegressor(strategy="median")</code>), <code>line</code> (<code>LinearRegression</code>), <code>forest</code> (<code>RandomForestRegressor(80, min_samples_leaf=5, random_state=0)</code>). For <code>deliveries</code>: <code>distance_km</code>, <code>rain</code>, <code>weight_kg</code>, weekday dummies. For <code>shelf</code> (table <code>h</code>, already loaded): all columns except <code>sold</code>.</li><li><code>winner</code>: a dictionary: task to the better model (<code>"line"</code> or <code>"forest"</code>).</li><li><code>trend</code>: train both on <code>h</code> with <code>light</code> below 7, and predict for <code>light</code> = 9 with all other columns at their median. A dictionary with <code>line</code> and <code>forest</code>.</li><li><code>why</code>: why does the line win at one task and the forest at the other?</li></ol>`,
    kind: 'nb',
    data: ['deliveries'],
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2143); _l, _q, _e, _f = _r.uniform(0, 10, 700), _r.uniform(2, 60, 700), _r.integers(0, 2, 700), _r.uniform(0, 30, 700)
h = _p.DataFrame({"light": _l.round(1), "price": _q.round(1), "eye_level": _e, "metres_from_door": _f.round(1), "sold": _n.maximum(0, 6 + 14 * ((_l > 4) & (_e == 1)) + 8 * (_q < 15) - 6 * ((_f > 12) & (_f < 22)) + _r.normal(0, 2.5, 700)).round(0)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
d = pd.read_csv("data/deliveries.csv")
h.head(3)`, ``, `why = ""`],
    goals: [
    { t: 'The contest', py: `f_ = lambda m, X, y: -cross_val_score(m, X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); D_ = d[["distance_km", "rain", "weight_kg"]].join(pd.get_dummies(d.weekday, dtype=float)); H_ = h.drop(columns="sold"); assert near(T.loc["deliveries", "line"], f_(LinearRegression(), D_, d.hours), .005) and near(T.loc["shelf", "line"], f_(LinearRegression(), H_, h.sold), .005) and near(T.loc["shelf", "guess"], f_(DummyRegressor(strategy="median"), H_, h.sold), .005), "The same folds for all of them"
assert T.loc["deliveries", "line"] < T.loc["deliveries", "forest"] and T.loc["shelf", "forest"] < T.loc["shelf", "line"] and winner == {"deliveries": "line", "shelf": "forest"}, "Two tasks, two winners"` },
    { t: 'Beyond the edge', py: `u = h[h.light < 7]; q = h.drop(columns="sold").median().to_frame().T.assign(light=9); assert near(float(np.ravel(trend["line"])[0]), float(LinearRegression().fit(u.drop(columns="sold"), u.sold).predict(q)[0]), .01) and "forest" in trend, "One row with the medians, and <code>light = 9</code>"` },
    { t: 'The reason', py: `assert len(why) > 80, "Slopes on one side, thresholds and combinations on the other"` }
  ],
    hint: '<code>q = X.median().to_frame().T.assign(light=9)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
d = pd.read_csv("data/deliveries.csv")
# %%
def forest():
    return RandomForestRegressor(80, min_samples_leaf=5, random_state=0)
def mae(m, X, y):
    return -cross_val_score(m, X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean()

tasks = {"deliveries": (d[["distance_km", "rain", "weight_kg"]].join(pd.get_dummies(d["weekday"], dtype=float)), d["hours"]),
         "shelf": (h.drop(columns="sold"), h["sold"])}
T = pd.DataFrame({name: {"guess": mae(DummyRegressor(strategy="median"), X, y), "line": mae(LinearRegression(), X, y),
                         "forest": mae(forest(), X, y)} for name, (X, y) in tasks.items()}).T
winner = T[["line", "forest"]].idxmin(axis=1).to_dict()
low = h[h["light"] < 7]
X, y = low.drop(columns="sold"), low["sold"]
q = h.drop(columns="sold").median().to_frame().T.assign(light=9)
trend = {"line": LinearRegression().fit(X, y).predict(q)[0], "forest": forest().fit(X, y).predict(q)[0]}
print(winner, trend)
T.round(2)
# %%
why = "The delivery time grows evenly with the distance, and rain and Monday simply add up: that is what a line is made for. On the shelf there are thresholds, and light only helps at eye level: a forest finds such combinations by itself."`
  }
});
