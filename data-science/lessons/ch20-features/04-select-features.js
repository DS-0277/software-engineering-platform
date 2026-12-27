window.LESSONS.push({
  id: 'select-features',
  title: 'Fewer and better',
  summary: 'Choosing features without fooling yourself.',
  sections: [
    {
      heading: 'Why not simply all of them?',
      html: `
<p>Each column costs something: somebody has to deliver it every day, it can fail, it makes the model harder to explain. And useless columns add noise, above all with few rows.</p>
`
    },
    {
      heading: 'Three ways to choose',
      html: `
<div class="tbl"><table><tr><th>way</th><th>how</th><th>beware</th></tr><tr><td><b>With knowledge</b></td><td>What can be known at the moment of prediction? What makes sense?</td><td>Always the first step</td></tr><tr><td><b>Drop one</b></td><td>Leave out each column once: does the error in cross-validation rise?</td><td>Twins hide each other: each one seems superfluous</td></tr><tr><td><b>Built in</b></td><td>Lasso sets coefficients to zero (Lesson 21.1), trees ignore useless columns</td><td>Of two twins, it takes one by chance</td></tr></table></div>
<p>Looking at the correlation with the target one column at a time is quick, but misses columns that only work <b>together</b>.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Alone useless, together perfect', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(204)
a = rng.normal(size=1000)
noise = rng.normal(size=1000)
d = pd.DataFrame({"measured": a + 3 * noise, "error_of_the_sensor": noise})
print("alone:   ", [round(LinearRegression().fit(d[[c]], a).score(d[[c]], a), 2) for c in d])
print("together:", round(LinearRegression().fit(d, a).score(d, a), 2))`, out: [{"k":"text","v":"alone:    [0.11, 0.0]\ntogether: 1.0\n"}] }
      ]
    },
    {
      heading: 'When is a difference real?',
      html: `
<p>0.742 against 0.744: that is nothing. Compare the difference <b>per fold</b>, and look at whether it always points in the same direction. A rule that has proved itself: take the <b>smallest</b> model that is not clearly worse than the best one (within one standard error).</p>
`,
      tip: 'The choice of columns is part of training. It belongs inside cross-validation (Lesson 19.6). Otherwise the score is too good.'
    }
  ],
  exercises: [
    {
      id: 'select-features-1',
      title: 'Leave one out',
      instructions: `<p><code>d</code> holds 260 rows with ten columns <code>x0</code> to <code>x9</code> and <code>y</code>. <code>x1</code> is almost a copy of <code>x0</code>.</p>
<ol><li><code>mae(cols)</code>: the mean MAE of a <code>LinearRegression</code> with <code>KFold(10, shuffle=True, random_state=0)</code>.</li><li><code>full</code>: with all ten.</li><li><code>drop</code>: a Series: the error without this one column, minus <code>full</code> (index = column name).</li><li><code>useless</code>: the columns whose <code>drop</code> is below 0.02.</li><li><code>without_all</code>: the error if you leave out <b>all</b> the useless ones at once. Look at how large it gets!</li><li><code>keep</code>: a list with as few columns as possible whose error is at most <code>full + 0.02</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2041); _X = _r.normal(size=(260, 10)); _X[:, 1] = _X[:, 0] + _r.normal(0, .08, 260); d = _p.DataFrame(_X.round(3), columns=[f"x{i}" for i in range(10)]); d["y"] = (2 * _X[:, 0] + 1.2 * _X[:, 3] - .8 * _X[:, 6] + _r.normal(0, 1, 260)).round(3)`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
cols = [f"x{i}" for i in range(10)]
d.head(3)`, ``],
      goals: [
      { t: 'With all ten', py: `f_ = lambda c: -cross_val_score(LinearRegression(), d[c], d.y, cv=KFold(10, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert near(full, f_(cols), 1e-6), "Ten folds, MAE, mean"` },
      { t: 'One less', py: `f_ = lambda c: -cross_val_score(LinearRegression(), d[c], d.y, cv=KFold(10, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert near([drop[c] for c in cols], [f_([k for k in cols if k != c]) - f_(cols) for c in cols], 1e-6), "<code>mae([k for k in cols if k != c]) - full</code>"` },
      { t: 'The trap with the twins', py: `f_ = lambda c: -cross_val_score(LinearRegression(), d[c], d.y, cv=KFold(10, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert sorted(useless) == sorted(c for c in cols if drop[c] < .02) and near(without_all, f_([c for c in cols if c not in useless]), 1e-6), "Both twins seem useless. Together they aren't."` },
      { t: 'Few, and good', py: `f_ = lambda c: -cross_val_score(LinearRegression(), d[c], d.y, cv=KFold(10, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert len(keep) <= 3 and f_(list(keep)) <= full + .02, "One of the twins, and the two others that count"` }
    ],
      hint: 'Remove one after the other: each time the one whose removal does the least harm.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
cols = [f"x{i}" for i in range(10)]
# %%
def mae(c):
    return -cross_val_score(LinearRegression(), d[c], d["y"], cv=KFold(10, shuffle=True, random_state=0),
                            scoring="neg_mean_absolute_error").mean()

full = mae(cols)
drop = pd.Series({c: mae([k for k in cols if k != c]) - full for c in cols})
useless = drop.index[drop < 0.02].tolist()
without_all = mae([c for c in cols if c not in useless])
keep = list(cols)
while len(keep) > 1:
    errors = {c: mae([k for k in keep if k != c]) for c in keep}
    c = min(errors, key=errors.get)
    if errors[c] > full + 0.02:
        break
    keep.remove(c)
print(drop.round(3).to_dict())
full, useless, without_all, keep`
    },
    {
      id: 'select-features-2',
      title: 'Two twins',
      instructions: `<p><code>price_with_tax</code> and <code>price_without_tax</code> are both in the model. "Drop one" says that both are superfluous. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Keep both to be on the safe side', why: 'It does little harm to the prediction, but nobody can interpret the coefficients any more.' },
      { text: 'Throw out both', why: 'Then the price is missing completely.' },
      { text: 'Keep one of them', why: 'Yes. Together they carry the information, each alone does so as well.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Two columns are almost identical. What does "drop one" show?', options: ['Both as very important', 'Both as superfluous', 'One as important, one as superfluous', 'An error'], answer: 1, explain: 'The other one always steps in.' },
    { q: 'Which model do you choose if five are nearly equally good?', options: ['The one with the best third decimal place', 'The smallest one', 'The largest one', 'By lot'], answer: 1, explain: 'Fewer columns, fewer things that can break.' },
    { q: 'Where does the selection of columns belong?', options: ['Before the split', 'Inside each fold, for example in a pipeline', 'After the test', 'It doesn\'t matter'], answer: 1, explain: 'It learns from the data, like the model itself.' }
  ],
  project:
  {
    id: 'select-features-p',
    title: 'Chosen inside or outside',
    instructions: `<p>140 rows, 400 columns, only the first three count. How large is the self-deception?</p>
<ol><li><code>outside</code>: choose the 10 columns with the highest absolute correlation with <code>y</code> from <b>all</b> rows, then the mean R² of a <code>LinearRegression</code> in <code>KFold(5, shuffle=True, random_state=0)</code>.</li><li><code>inside</code>: a pipeline of <code>SelectKBest(f_regression, k=10)</code> and <code>LinearRegression</code>, the same folds.</li><li><code>real</code>: train the pipeline on all 140 rows, and measure R² on <code>new</code> (2,000 fresh rows). This is the truth.</li><li><code>K</code>: a Series with the <code>inside</code> R² for k = 1, 2, 3, 5, 10, 30, 80. <code>best_k</code>: the best one.</li><li><code>found</code>: which columns does <code>SelectKBest</code> choose with k = 3 on all rows? (a list)</li><li><code>note</code>: one sentence: which of the two estimates was honest?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2043)
def _mk(n):
    X = _r.normal(size=(n, 400)); return _p.DataFrame(X.round(3), columns=[f"c{i}" for i in range(400)]).assign(y=(1.1 * X[:, 0] - 1.0 * X[:, 1] + .9 * X[:, 2] + _r.normal(0, 1.6, n)).round(3))
d, new = _mk(140), _mk(2000)`,
    cells: [`import numpy as np, pandas as pd
from sklearn.feature_selection import SelectKBest, f_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
X, y = d.drop(columns="y"), d["y"]
cv = KFold(5, shuffle=True, random_state=0)`, ``, `note = ""`],
    goals: [
    { t: 'Outside: too good', py: `t_ = X.corrwith(y).abs().nlargest(10).index; assert near(outside, cross_val_score(LinearRegression(), X[t_], y, cv=cv, scoring="r2").mean(), 1e-4), "<code>X.corrwith(y).abs().nlargest(10).index</code>"` },
    { t: 'Inside', py: `f_ = lambda k: cross_val_score(make_pipeline(SelectKBest(f_regression, k=k), LinearRegression()), X, y, cv=cv, scoring="r2").mean(); assert near(inside, f_(10), 1e-4) and near(K[3], f_(3), 1e-4) and best_k == K.idxmax(), "<code>make_pipeline(SelectKBest(f_regression, k=10), LinearRegression())</code>"` },
    { t: 'The truth', py: `m_ = make_pipeline(SelectKBest(f_regression, k=10), LinearRegression()).fit(X, y); assert near(real, m_.score(new.drop(columns="y"), new.y), 1e-4) and outside > real, "<code>model.score(new_X, new_y)</code> gives R²."` },
    { t: 'Found?', py: `assert sorted(found) == sorted(X.columns[SelectKBest(f_regression, k=3).fit(X, y).get_support()]) and len(note) > 40, "<code>X.columns[selector.get_support()]</code>"` }
  ],
    hint: '<code>pd.Series({k: score(k) for k in [1, 2, 3, 5, 10, 30, 80]})</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.feature_selection import SelectKBest, f_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
X, y = d.drop(columns="y"), d["y"]
cv = KFold(5, shuffle=True, random_state=0)
# %%
top = X.corrwith(y).abs().nlargest(10).index
outside = cross_val_score(LinearRegression(), X[top], y, cv=cv, scoring="r2").mean()
def pipe(k):
    return make_pipeline(SelectKBest(f_regression, k=k), LinearRegression())

K = pd.Series({k: cross_val_score(pipe(k), X, y, cv=cv, scoring="r2").mean() for k in [1, 2, 3, 5, 10, 30, 80]})
inside, best_k = K[10], K.idxmax()
real = pipe(10).fit(X, y).score(new.drop(columns="y"), new["y"])
found = X.columns[SelectKBest(f_regression, k=3).fit(X, y).get_support()].tolist()
print(round(outside, 2), round(inside, 2), round(real, 2), best_k, found)
K.round(2)
# %%
note = "Choosing inside the folds was honest. Choosing from all rows beforehand promised far more than the model achieves on new data."`
  }
});
