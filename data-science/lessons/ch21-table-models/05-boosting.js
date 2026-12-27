window.LESSONS.push({
  id: 'boosting',
  title: 'Boosting, a first look',
  summary: 'Small trees that correct each other.',
  sections: [
    {
      heading: 'One after the other instead of side by side',
      html: `
<p>In a forest, all trees grow independently, and then they vote. In <b>boosting</b>, they grow one after the other, and each looks only at what is still <b>wrong</b>:</p>
<ol><li>Start with the mean.</li><li>Calculate the residuals. Fit a <b>small</b> tree to them.</li><li>Add a small part of its prediction (for example 10%, the <b>learning rate</b>).</li><li>New residuals, next tree. Hundreds of times.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>Other than with a forest, <b>too many trees do harm</b> here: at some point they learn the noise.</p>
`,
      examples: [
        { caption: 'Boosting in ten lines', kind: 'cell', lang: 'python', code: `import numpy as np
from sklearn.tree import DecisionTreeRegressor
rng = np.random.default_rng(215)
x, x_new = np.sort(rng.uniform(0, 10, 150)), rng.uniform(0, 10, 2000)
f = lambda x: 5 + 2 * np.sin(x) + 0.3 * x
y, y_new = f(x) + rng.normal(0, 0.8, 150), f(x_new) + rng.normal(0, 0.8, 2000)
p, q = np.full(150, y.mean()), np.full(2000, y.mean())
for i in range(1, 1001):
    tree = DecisionTreeRegressor(max_depth=2).fit(x[:, None], y - p)       # learns what is still wrong
    p, q = p + 0.1 * tree.predict(x[:, None]), q + 0.1 * tree.predict(x_new[:, None])
    if i in (1, 10, 50, 200, 1000):
        print(f"{i:>4} trees: training {np.sqrt(np.mean((y - p) ** 2)):.2f}, new data {np.sqrt(np.mean((y_new - q) ** 2)):.2f}")`, out: [{"k":"text","v":"   1 trees: training 1.63, new data 1.63\n  10 trees: training 1.08, new data 1.11\n  50 trees: training 0.70, new data 0.84\n 200 trees: training 0.48, new data 0.93\n1000 trees: training 0.09, new data 1.10\n"}] }
      ]
    },
    {
      heading: 'Stop in time',
      html: `
<p>Put a part of the training data aside, and stop as soon as the error there no longer falls (<b>early stopping</b>). In scikit-learn, <code>HistGradientBoostingRegressor</code> and <code>...Classifier</code> can do this by themselves. They are fast, cope with gaps, and are often the best choice for medium and large tables.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Early stopping', kind: 'cell', lang: 'python', code: `import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
m = HistGradientBoostingRegressor(learning_rate=0.1, max_depth=2, max_iter=1000, early_stopping=True, validation_fraction=0.2, random_state=0)
m.fit(x[:, None], y)
print("stopped after", m.n_iter_, "trees, error on new data", round(float(np.sqrt(np.mean((y_new - m.predict(x_new[:, None])) ** 2))), 2))`, out: [{"k":"text","v":"stopped after 125 trees, error on new data 0.96\n"}] }
      ]
    },
    {
      heading: 'Three dials',
      html: `
<p><b>Learning rate</b> (small and with more trees is usually better), <b>number of trees</b> (by early stopping), <b>size of the trees</b> (depth 2 to 6). XGBoost, LightGBM and CatBoost follow the same idea. They are covered in detail on the Machine Learning shelf.</p>
`,
      tip: 'On small tables (a few hundred to a few thousand rows), a clean linear model is often just as good. Always compare.'
    }
  ],
  exercises: [
    {
      id: 'boosting-1',
      title: 'Correct the mistakes',
      instructions: `<p><code>a</code> (training), <code>v</code> (validation), <code>b</code> (test): columns <code>x1</code>, <code>x2</code>, <code>x3</code>, <code>y</code>.</p>
<ol><li><code>boost(rate, depth, n)</code>: a function that boosts on <code>a</code> as in the lesson and returns two lists with n values each: the RMSE on <code>a</code> and on <code>v</code> after each tree.</li><li><code>tr</code>, <code>va</code>: the result for rate 0.1, depth 2, 300 trees.</li><li><code>best_n</code>: the number of trees with the smallest validation error (counting from 1).</li><li><code>slow_n</code>: the same with rate 0.05 and 300 trees (it needs more trees).</li><li><code>stump</code>: the smallest validation error with depth 1 (rate 0.1, 300 trees). <code>deep</code>: with depth 6.</li><li>A chart of <code>tr</code> and <code>va</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2151)
def _mk(n):
    X = _r.uniform(0, 1, (n, 3)); return _p.DataFrame(X.round(3), columns=["x1", "x2", "x3"]).assign(y=(6 * (X[:, 0] > .5) * X[:, 1] + 3 * _n.sin(6 * X[:, 2]) + _r.normal(0, .9, n)).round(2))
a, v, b = _mk(250), _mk(400), _mk(1000)`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeRegressor
cols = ["x1", "x2", "x3"]
a.head(3)`, ``],
      goals: [
      { t: 'The function', py: `t_, w_ = boost(.5, 1, 3); p_, q_ = np.full(250, a.y.mean()), np.full(400, a.y.mean()); o_ = []
for i in range(3):
    m_ = DecisionTreeRegressor(max_depth=1).fit(a[cols], a.y - p_); p_, q_ = p_ + .5 * m_.predict(a[cols]), q_ + .5 * m_.predict(v[cols]); o_.append((float(np.sqrt(((a.y - p_) ** 2).mean())), float(np.sqrt(((v.y - q_) ** 2).mean()))))
assert near(list(t_), [x[0] for x in o_], 1e-3) and near(list(w_), [x[1] for x in o_], 1e-3), "Start with the mean of <code>a[\\"y\\"]</code>, each tree learns <code>a[\\"y\\"] - p</code>"` },
      { t: 'Three hundred trees', py: `assert len(tr) == len(va) == 300 and tr[-1] < tr[0] and best_n == int(np.argmin(va)) + 1, "<code>np.argmin(va) + 1</code>"` },
      { t: 'Small steps', py: `assert slow_n == int(np.argmin(boost(.05, 2, 300)[1])) + 1 and slow_n > best_n, "Smaller steps need more trees."` },
      { t: 'The size of the trees', py: `assert near(stump, min(boost(.1, 1, 300)[1]), .02) and near(deep, min(boost(.1, 6, 300)[1]), .05), "<code>min(boost(0.1, 1, 300)[1])</code>. Stumps can't learn that x2 only counts if x1 is large."` },
      { t: 'Two curves', py: `assert any(len(q.lines) >= 2 for q in axes), "<code>ax.plot(tr)</code>, <code>ax.plot(va)</code>"` }
    ],
      hint: 'Keep two running predictions: <code>p</code> for <code>a</code> and <code>q</code> for <code>v</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeRegressor
cols = ["x1", "x2", "x3"]
# %%
def boost(rate, depth, n):
    A, V = a[cols].to_numpy(), v[cols].to_numpy()
    y, yv = a["y"].to_numpy(), v["y"].to_numpy()
    p, q = np.full(len(y), y.mean()), np.full(len(yv), y.mean())
    train, val = [], []
    for _ in range(n):
        tree = DecisionTreeRegressor(max_depth=depth).fit(A, y - p)
        p, q = p + rate * tree.predict(A), q + rate * tree.predict(V)
        train.append(np.sqrt(np.mean((y - p) ** 2)))
        val.append(np.sqrt(np.mean((yv - q) ** 2)))
    return train, val

tr, va = boost(0.1, 2, 300)
best_n = int(np.argmin(va)) + 1
slow_n = int(np.argmin(boost(0.05, 2, 300)[1])) + 1
stump, deep = min(boost(0.1, 1, 300)[1]), min(boost(0.1, 6, 300)[1])
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(tr, label="training"); ax.plot(va, label="validation"); ax.axvline(best_n - 1, linestyle="--", color="gray")
ax.set_xlabel("trees"); ax.set_ylabel("RMSE"); ax.legend()
best_n, slow_n, round(min(va), 3), stump, deep`
    },
    {
      id: 'boosting-2',
      title: 'Forest or boosting?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Random forest', 'Boosting'],
      items: [
      { text: 'The trees grow independently of each other', bucket: 'Random forest', why: 'Side by side, then the mean.' },
      { text: 'More trees never do harm', bucket: 'Random forest', why: 'Only time.' },
      { text: 'Each tree learns the mistakes of the previous ones', bucket: 'Boosting', why: 'One after the other.' },
      { text: 'Too many trees overfit', bucket: 'Boosting', why: 'So stop in time.' },
      { text: 'The learning rate is an important dial', bucket: 'Boosting', why: 'A forest has none.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does each new tree in boosting learn?', options: ['The original target', 'What the trees before it still get wrong', 'A random part of the columns', 'The test data'], answer: 1, explain: 'The residuals.' },
    { q: 'A small learning rate means ...', options: ['fewer trees are needed', 'more trees are needed, and the result is often better', 'faster training', 'deeper trees'], answer: 1, explain: 'Small steps, more of them.' },
    { q: 'How do you know when to stop?', options: ['After 100 trees', 'When the error on data that was put aside no longer falls', 'When the training error is 0', 'Never'], answer: 1, explain: 'Early stopping.' }
  ],
  project:
  {
    id: 'boosting-p',
    title: 'Which orders will be returned?',
    instructions: `<p>Compare on a table with gaps and categories. <code>r</code> holds 6,000 order lines: <code>price</code>, <code>discount</code>, <code>category</code>, <code>first_order</code>, <code>size_known</code> (with gaps), <code>returned</code>.</p>
<ol><li><code>train</code>, <code>test</code>: <code>train_test_split(r, test_size=0.3, random_state=0, stratify=r["returned"])</code>.</li><li><code>X</code>: <code>category</code> as dummies, the rest as it is (with gaps).</li><li><code>line</code>: AUC on <code>test</code> of a pipeline of <code>SimpleImputer(strategy="median")</code>, <code>StandardScaler()</code>, <code>LogisticRegression()</code>.</li><li><code>boost</code>: a <code>HistGradientBoostingClassifier(learning_rate=0.05, max_iter=500, early_stopping=True, random_state=0)</code>, with the gaps. <code>boost_auc</code>: AUC on <code>test</code>. <code>n_trees</code>: <code>boost.n_iter_</code>.</li><li><code>no_stop</code>: the AUC with <code>max_iter=500, early_stopping=False</code>.</li><li><code>verdict</code>: is boosting worth it here? One sentence with numbers.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2153); _k = 6000; _q = _r.gamma(3, 12, _k); _d = _r.choice([0, .1, .2, .4], _k, p=[.6, .2, .12, .08]); _c = _r.choice(["pot", "plant", "tool", "clothes"], _k, p=[.3, .4, .2, .1]); _f = _r.integers(0, 2, _k); _s = _n.where(_r.random(_k) < .25, _n.nan, _r.integers(0, 2, _k)); _z = -2.6 + 2.2 * ((_c == "clothes") & (_s != 1)) + 1.6 * ((_d >= .2) & (_f == 1)) + 1.1 * (_q > 60) - .8 * ((_q < 15) & (_f == 0)); r = _p.DataFrame({"price": _q.round(2), "discount": _d, "category": _c, "first_order": _f, "size_known": _s, "returned": (_r.random(_k) < 1 / (1 + _n.exp(-_z))).astype(int)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
r.head(3)`, ``, `verdict = ""`],
    goals: [
    { t: 'The split and the columns', py: `assert list(test.index) == list(train_test_split(r, test_size=.3, random_state=0, stratify=r.returned)[1].index) and X["size_known"].isna().sum() == r.size_known.isna().sum() and "returned" not in X.columns, "<code>pd.get_dummies(r.drop(columns=\\"returned\\"), columns=[\\"category\\"], dtype=float)</code>"` },
    { t: 'The line', py: `m_ = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression()).fit(X.loc[train.index], train.returned); assert near(line, roc_auc_score(test.returned, m_.predict_proba(X.loc[test.index])[:, 1]), .003), "Fit on the training rows, AUC on the test rows"` },
    { t: 'Boosting', py: `assert near(boost_auc, roc_auc_score(test.returned, boost.predict_proba(X.loc[test.index])[:, 1]), 1e-3) and n_trees == boost.n_iter_ and n_trees < 500 and boost_auc > line, "It stops by itself."` },
    { t: 'Without stopping', py: `assert no_stop < boost_auc and len(verdict) > 40, "<code>early_stopping=False</code>: 500 trees are too many here."` }
  ],
    hint: 'Write a function <code>auc(model)</code>.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
# %%
train, test = train_test_split(r, test_size=0.3, random_state=0, stratify=r["returned"])
X = pd.get_dummies(r.drop(columns="returned"), columns=["category"], dtype=float)
def auc(m):
    m.fit(X.loc[train.index], train["returned"])
    return roc_auc_score(test["returned"], m.predict_proba(X.loc[test.index])[:, 1])

line = auc(make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression()))
boost = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=500, early_stopping=True, random_state=0)
boost_auc = auc(boost)
n_trees = boost.n_iter_
no_stop = auc(HistGradientBoostingClassifier(learning_rate=0.05, max_iter=500, early_stopping=False, random_state=0))
line, boost_auc, n_trees, no_stop
# %%
verdict = f"Yes: the AUC rises from {line:.2f} to {boost_auc:.2f}, because returns depend on combinations such as clothes without a known size, which a linear model cannot see."`
  }
});
