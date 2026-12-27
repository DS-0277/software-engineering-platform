window.LESSONS.push({
  id: 'fit-balance',
  title: 'Too simple, too clever',
  summary: 'Underfitting and overfitting.',
  sections: [
    {
      heading: 'Two ways to be wrong',
      html: `
<p>A model can be <b>too simple</b>: it misses a pattern that is there (<b>underfitting</b>). Or <b>too clever</b>: it learns chance details of this one sample and takes them for rules (<b>overfitting</b>).</p>
<p>Most models have a dial for this: the number of neighbours, the depth of a tree, the degree of a curve. In training, the error <b>always</b> falls when you turn it up. In the test it falls first, and then it rises again.</p>
<div class="ds-slot" data-i="0"></div>
<p>0.7 is the noise that no model can predict. The best test errors are close to it. A training error far <b>below</b> 0.7 is a warning: the curve has learned noise.</p>
`,
      examples: [
        { caption: 'Two curves of errors', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(194)
f = lambda x: 3 + 2 * np.sin(x)
x, X = rng.uniform(0, 6, 25), rng.uniform(0, 6, 1000)
y, Y = f(x) + rng.normal(0, 0.7, 25), f(X) + rng.normal(0, 0.7, 1000)
print("degree  training  test")
for k in [0, 1, 3, 5, 9, 14]:
    p = np.polynomial.Polynomial.fit(x, y, k, domain=[0, 6])
    a, b = np.sqrt(np.mean((p(x) - y) ** 2)), np.sqrt(np.mean((p(X) - Y) ** 2))
    print(f"{k:>6}  {a:8.2f}  {b:.2f}" if b < 50 else f"{k:>6}  {a:8.2f}  over 50")`, out: [{"k":"text","v":"degree  training  test\n     0      1.81  1.60\n     1      1.07  1.16\n     3      0.67  0.78\n     5      0.60  0.84\n     9      0.54  1.34\n    14      0.42  over 50\n"}] }
      ]
    },
    {
      heading: 'What the error consists of',
      html: `
<p><b>Error = bias² + variance + noise.</b></p>
<ul><li><b>Bias:</b> wrong on average, because the model is too stiff.</li><li><b>Variance:</b> another sample would give a very different curve.</li><li><b>Noise:</b> what nobody can know.</li></ul>
<p>A more flexible model has less bias and more variance.</p>
`
    },
    {
      heading: 'What helps?',
      html: `
<div class="tbl"><table><tr><th>Both errors high (too simple)</th><th>Training error low, test error high (too clever)</th></tr><tr><td>more columns, better features</td><td><b>more data</b></td></tr><tr><td>a more flexible model</td><td>fewer columns, a stiffer model</td></tr><tr><td>less regularisation</td><td>more regularisation (Lesson 21.1), averaging many models (21.4)</td></tr></table></div>
`,
      tip: 'With more data, the same dial setting becomes less dangerous. What overfits with 25 plants may be exactly right with 25,000.'
    }
  ],
  exercises: [
    {
      id: 'fit-balance-1',
      title: 'Find the sweet spot',
      instructions: `<p><code>a</code> (training, 60 rows) and <code>b</code> (validation, 400 rows) with the columns <code>x</code> and <code>y</code>.</p>
<ol><li><code>E</code>: a table: index = degree 0 to 12, columns <code>train</code>, <code>val</code> = RMSE. Use <code>np.polynomial.Polynomial.fit(x, y, k)</code>.</li><li><code>best</code>: the degree with the smallest validation error.</li><li><code>honest</code>: the smallest degree whose validation error is at most 2% above the best one. The simpler model, almost as good.</li><li>A chart of both columns.</li><li><code>few</code>: the best degree if you only train with the <b>first 15</b> rows (degrees 0 to 8).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1941)
def _mk(n):
    x = _r.uniform(0, 10, n); return _p.DataFrame({"x": x.round(3), "y": (5 + 1.4 * _n.sin(x * .9) * 2 + .25 * x + _r.normal(0, .9, n)).round(3)})
a, b = _mk(60), _mk(400)`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from numpy.polynomial import Polynomial
a.head(3)`, ``],
      goals: [
      { t: 'Thirteen curves', py: `r_ = lambda p, d: float(np.sqrt(((p(d.x) - d.y) ** 2).mean())); v_ = [Polynomial.fit(a.x, a.y, k) for k in range(13)]; assert near(E["train"].tolist(), [r_(p, a) for p in v_], 1e-3) and near(E["val"].tolist(), [r_(p, b) for p in v_], 1e-3), "Fit on <code>a</code>, then calculate the error on both"` },
      { t: 'The sweet spot', py: `assert best == E["val"].idxmin() and honest == E.index[E["val"] <= 1.02 * E["val"].min()][0], "<code>E.index[E[\\"val\\"] <= 1.02 * E[\\"val\\"].min()][0]</code>"` },
      { t: 'Two curves', py: `assert any(len(q.lines) >= 2 for q in axes), "<code>ax.plot(E.index, E[\\"train\\"])</code>, and the same for <code>val</code>"` },
      { t: 'With little data', py: `r_ = lambda p, d: float(np.sqrt(((p(d.x) - d.y) ** 2).mean())); c_ = a.iloc[:15]; assert few == int(np.argmin([r_(Polynomial.fit(c_.x, c_.y, k), b) for k in range(9)])), "The same with <code>a.iloc[:15]</code>"` }
    ],
      hint: 'Write a function <code>table(d, degrees)</code> and use it twice.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from numpy.polynomial import Polynomial
# %%
def rmse(p, d):
    return np.sqrt(((p(d["x"]) - d["y"]) ** 2).mean())
def table(d, degrees):
    P = {k: Polynomial.fit(d["x"], d["y"], k) for k in degrees}
    return pd.DataFrame({"train": {k: rmse(p, d) for k, p in P.items()}, "val": {k: rmse(p, b) for k, p in P.items()}})

E = table(a, range(13))
best = E["val"].idxmin()
honest = E.index[E["val"] <= 1.02 * E["val"].min()][0]
few = table(a.iloc[:15], range(9))["val"].idxmin()
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(E.index, E["train"], "o-", label="training"); ax.plot(E.index, E["val"], "o-", label="validation")
ax.set_xlabel("degree"); ax.set_ylabel("RMSE"); ax.legend()
best, honest, few`
    },
    {
      id: 'fit-balance-2',
      title: 'Too simple or too clever?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Too simple', 'Too clever', 'Just right'],
      items: [
      { text: 'Training error 4.1, test error 4.2, and the simple guess has 4.3', bucket: 'Too simple', why: 'Both are high. It has learned hardly anything.' },
      { text: 'The residuals show a clear arch', bucket: 'Too simple', why: 'A pattern is left over.' },
      { text: 'Training error 0.2, test error 3.9', bucket: 'Too clever', why: 'It has learned the training data by heart.' },
      { text: 'With another sample, the model looks completely different', bucket: 'Too clever', why: 'High variance.' },
      { text: 'Training error 1.9, test error 2.0, and the noise is about 1.9', bucket: 'Just right', why: 'You can\'t get below the noise.' }
    ]
    }
  ],
  quiz: [
    { q: 'You make a model more flexible. What always happens?', options: ['The test error falls', 'The training error falls (or stays the same)', 'The bias rises', 'Both errors rise'], answer: 1, explain: 'What happens in the test depends on whether it learns patterns or noise.' },
    { q: 'Training error 0.1, test error 5. What helps most?', options: ['A more flexible model', 'More data, or a stiffer model', 'More decimal places', 'Another split'], answer: 1, explain: 'High variance.' },
    { q: 'The noise in the data has an RMSE of 2. Your test error is 2.05. What now?', options: ['Continue until it reaches 0', 'You are almost at the limit. Better columns could still help, but not a cleverer model', 'The model is bad', 'Double the depth'], answer: 1, explain: 'Without new information, nobody gets below the noise.' }
  ],
  project:
  {
    id: 'fit-balance-p',
    title: 'Would more data help?',
    instructions: `<p>A <b>learning curve</b> answers this before you spend money on data. Use the deliveries.</p>
<ol><li><code>train</code> (1,100 rows) and <code>val</code> (400): <code>train_test_split</code> with <code>test_size=400</code>, <code>random_state=3</code>.</li><li>The columns are <code>distance_km</code>, <code>rain</code>, <code>weight_kg</code>. The two models: <code>LinearRegression()</code> and <code>DecisionTreeRegressor(random_state=0)</code> (unlimited depth).</li><li><code>C</code>: a table: index = 30, 100, 300, 1100 (the first n rows of <code>train</code>), columns <code>line</code> and <code>tree</code>: the MAE on <code>val</code>.</li><li><code>gain_line</code>, <code>gain_tree</code>: how much smaller does the error get from 300 to 1,100 rows?</li><li><code>T</code>: the training error of the tree with 1,100 rows (MAE).</li><li><code>advice</code>: for which of the two would more data help? What would you do with the tree instead?</li></ol>`,
    kind: 'nb',
    data: ['deliveries'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
d = pd.read_csv("data/deliveries.csv")
cols = ["distance_km", "rain", "weight_kg"]`, ``, `advice = ""`],
    goals: [
    { t: 'The split', py: `A_, B_ = train_test_split(d, test_size=400, random_state=3); assert list(train.index) == list(A_.index) and len(val) == 400, "<code>train_test_split(d, test_size=400, random_state=3)</code>"` },
    { t: 'The learning curve', py: `A_, B_ = train_test_split(d, test_size=400, random_state=3); g_ = lambda m, n: mean_absolute_error(B_.hours, m.fit(A_[cols].iloc[:n], A_.hours.iloc[:n]).predict(B_[cols])); assert near(C["line"].tolist(), [g_(LinearRegression(), n) for n in (30, 100, 300, 1100)], 1e-3) and near(C["tree"].tolist(), [g_(DecisionTreeRegressor(random_state=0), n) for n in (30, 100, 300, 1100)], 1e-3), "Fit on the first n rows, always test on all of <code>val</code>"` },
    { t: 'Gains', py: `assert near(gain_line, C["line"][300] - C["line"][1100]) and near(gain_tree, C["tree"][300] - C["tree"][1100]) and T < .05, "The tree has almost no error in training."` },
    { t: 'The advice', py: `assert len(advice) > 60, "Is the curve still falling? And how large is the gap between training and validation?"` }
  ],
    hint: '<code>train.iloc[:n]</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
d = pd.read_csv("data/deliveries.csv")
cols = ["distance_km", "rain", "weight_kg"]
# %%
train, val = train_test_split(d, test_size=400, random_state=3)
def error(model, n):
    t = train.iloc[:n]
    return mean_absolute_error(val["hours"], model.fit(t[cols], t["hours"]).predict(val[cols]))

sizes = [30, 100, 300, 1100]
C = pd.DataFrame({"line": [error(LinearRegression(), n) for n in sizes],
                  "tree": [error(DecisionTreeRegressor(random_state=0), n) for n in sizes]}, index=sizes)
gain_line, gain_tree = C["line"][300] - C["line"][1100], C["tree"][300] - C["tree"][1100]
tree = DecisionTreeRegressor(random_state=0).fit(train[cols], train["hours"])
T = mean_absolute_error(train["hours"], tree.predict(train[cols]))
print(round(gain_line, 3), round(gain_tree, 3), round(T, 3))
C.round(2)
# %%
advice = "The line hardly improves any more, so more rows won't help it, only better columns could. The tree has no error in training and a large one in validation, so I would first limit its depth instead of buying data."`
  }
});
