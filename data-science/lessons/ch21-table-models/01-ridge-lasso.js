window.LESSONS.push({
  id: 'ridge-lasso',
  title: 'Lines with a leash',
  summary: 'Ridge and lasso.',
  sections: [
    {
      heading: 'When a line runs wild',
      html: `
<p>A linear model with many columns and few rows starts to chase noise: huge coefficients with opposite signs that cancel each other out in training. The remedy: put it on a <b>leash</b>. The model has to pay for large coefficients.</p>
<ul><li><b>Ridge</b> punishes the sum of the <b>squared</b> coefficients. All get smaller, none becomes exactly zero.</li><li><b>Lasso</b> punishes the sum of the <b>absolute</b> values. Many become exactly <b>zero</b>: it chooses columns.</li></ul>
<p><code>alpha</code> is the length of the leash: 0 = no leash (normal regression), very large = everything zero, only the mean is left.</p>
<div class="ds-slot" data-i="0"></div>
<p>The noise is 2.0. Nobody can get below that.</p>
`,
      examples: [
        { caption: 'Thirty columns, forty rows', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import Lasso, LinearRegression, Ridge
rng = np.random.default_rng(211)
beta = np.r_[3, -2, 1.5, np.zeros(27)]                    # only the first three count
X, X_new = rng.normal(size=(40, 30)), rng.normal(size=(2000, 30))
y, y_new = X @ beta + rng.normal(0, 2, 40), X_new @ beta + rng.normal(0, 2, 2000)
for name, m in [("no leash", LinearRegression()), ("ridge", Ridge(alpha=8)), ("lasso", Lasso(alpha=0.35))]:
    m.fit(X, y)
    rmse = np.sqrt(np.mean((m.predict(X_new) - y_new) ** 2))
    print(f"{name:<9} error on new data {rmse:.2f}, coefficients not zero: {(np.abs(m.coef_) > 1e-9).sum()}")`, out: [{"k":"text","v":"no leash  error on new data 4.42, coefficients not zero: 30\nridge     error on new data 2.66, coefficients not zero: 30\nlasso     error on new data 2.06, coefficients not zero: 8\n"}] }
      ]
    },
    {
      heading: 'Three rules for practice',
      html: `
<ol><li><b>Always scale first.</b> The penalty compares coefficients. In grams instead of kilograms, a coefficient is a thousand times smaller and would hardly be punished.</li><li><b>Find <code>alpha</code> by cross-validation:</b> <code>RidgeCV</code>, <code>LassoCV</code>.</li><li>Coefficients on a leash are <b>deliberately too small</b> (biased). For explaining an effect, use Chapter 16 instead.</li></ol>
`,
      tip: 'Of two columns that say almost the same, lasso takes one, more or less by chance. Ridge shares the weight between them. <code>ElasticNet</code> mixes both.'
    }
  ],
  exercises: [
    {
      id: 'ridge-lasso-1',
      title: 'Which columns stay?',
      instructions: `<p><code>d</code> holds 80 rows with 25 columns <code>f0</code> to <code>f24</code> and <code>y</code>. <code>new</code> holds 1,000 fresh rows.</p>
<ol><li><code>plain</code>: RMSE on <code>new</code> of a <code>LinearRegression</code>.</li><li><code>ridge</code>: a pipeline of <code>StandardScaler</code> and <code>RidgeCV(alphas=np.logspace(-2, 3, 30))</code>. <code>ridge_rmse</code>: its RMSE on <code>new</code>.</li><li><code>lasso</code>: the same with <code>LassoCV(cv=5, random_state=0)</code>. <code>lasso_rmse</code>.</li><li><code>kept</code>: the names of the columns that lasso doesn't set to zero.</li><li><code>path</code>: a DataFrame: index = alpha (0.01, 0.1, 0.3, 1, 3), columns = the 25 names, values = the lasso coefficients (with the scaled columns).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2111); _b = _n.zeros(25); _b[[2, 7, 11, 19]] = [2.5, -2, 1.6, 1.2]
def _mk(n):
    X = _r.normal(size=(n, 25)) * _n.linspace(.5, 5, 25); return _p.DataFrame(X.round(3), columns=[f"f{i}" for i in range(25)]).assign(y=(X / _n.linspace(.5, 5, 25) @ _b + _r.normal(0, 2, n)).round(3))
d, new = _mk(80), _mk(1000)`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import Lasso, LassoCV, LinearRegression, RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = d.drop(columns="y"), d["y"]
X_new, y_new = new.drop(columns="y"), new["y"]`, ``],
      goals: [
      { t: 'Without a leash', py: `r_ = lambda m: float(np.sqrt(((m.predict(X_new) - y_new) ** 2).mean())); assert near(plain, r_(LinearRegression().fit(X, y)), 1e-3), "Root of the mean squared error on <code>new</code>"` },
      { t: 'Ridge and lasso', py: `r_ = lambda m: float(np.sqrt(((m.predict(X_new) - y_new) ** 2).mean())); assert near(ridge_rmse, r_(make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-2, 3, 30))).fit(X, y)), 1e-3) and near(lasso_rmse, r_(make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y)), 1e-3), "<code>make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y)</code>"
assert lasso_rmse < plain, "With a leash, the error on new data is smaller."` },
      { t: 'What stays', py: `m_ = make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y); assert sorted(kept) == sorted(X.columns[m_[-1].coef_ != 0]) and {"f2", "f7", "f11"} <= set(kept), "<code>X.columns[lasso[-1].coef_ != 0]</code>"` },
      { t: 'The path', py: `Z_ = StandardScaler().fit_transform(X); assert path.shape == (5, 25) and near(path.loc[1].tolist(), Lasso(alpha=1).fit(Z_, y).coef_.tolist(), 1e-3) and (path.loc[3] != 0).sum() <= (path.loc[.1] != 0).sum(), "One <code>Lasso(alpha=a)</code> for each alpha, on scaled columns"` }
    ],
      hint: '<code>pd.DataFrame({a: Lasso(alpha=a).fit(Z, y).coef_ for a in [...]}, index=X.columns).T</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import Lasso, LassoCV, LinearRegression, RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = d.drop(columns="y"), d["y"]
X_new, y_new = new.drop(columns="y"), new["y"]
# %%
def rmse(m):
    return np.sqrt(((m.predict(X_new) - y_new) ** 2).mean())

plain = rmse(LinearRegression().fit(X, y))
ridge = make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-2, 3, 30))).fit(X, y)
lasso = make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y)
ridge_rmse, lasso_rmse = rmse(ridge), rmse(lasso)
kept = X.columns[lasso[-1].coef_ != 0].tolist()
Z = StandardScaler().fit_transform(X)
path = pd.DataFrame({a: Lasso(alpha=a).fit(Z, y).coef_ for a in [0.01, 0.1, 0.3, 1, 3]}, index=X.columns).T
print(round(plain, 2), round(ridge_rmse, 2), round(lasso_rmse, 2), kept)
(path != 0).sum(axis=1)`
    },
    {
      id: 'ridge-lasso-2',
      title: 'Lasso kept 9 of 25 columns',
      instructions: `<p>"So these nine columns are the causes of y, and the other sixteen have no effect." Is that right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, that is exactly what lasso finds', why: 'Lasso chooses what helps to predict.' },
      { text: 'No. Among similar columns it picks one by chance, and it knows nothing about causes', why: 'Yes. Repeat it with a bootstrap sample: some of the nine will change.' },
      { text: 'Only if alpha was found by cross-validation', why: 'This makes the prediction good, but not the interpretation.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does lasso do that ridge doesn\'t?', options: ['It makes coefficients smaller', 'It sets some coefficients to exactly zero', 'It needs scaled columns', 'It has an alpha'], answer: 1, explain: 'So it chooses columns at the same time.' },
    { q: 'alpha gets larger and larger. Where does the model end up?', options: ['At the normal regression', 'At the mean: all coefficients are zero', 'At infinity', 'At a tree'], answer: 1, explain: 'The shortest possible leash.' },
    { q: 'Why scale before ridge or lasso?', options: ['It is faster', 'The penalty depends on the unit of the columns', 'Otherwise you get an error', 'So that the mean is zero'], answer: 1, explain: 'Grams and kilograms must be treated equally.' }
  ],
  project:
  {
    id: 'ridge-lasso-p',
    title: 'More columns than rows',
    instructions: `<p>A lab measured 200 substances in 60 plants. Which of them go with the <code>growth</code>? Use <code>g</code> (columns <code>s0</code> to <code>s199</code> and <code>growth</code>).</p>
<ol><li><code>ols_r2</code>: the R² of a <code>LinearRegression</code> <b>in training</b> (60 rows, 200 columns). <code>ols_cv</code>: its mean R² in <code>KFold(5, shuffle=True, random_state=0)</code>.</li><li><code>lasso_cv</code>: the mean R² of <code>make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0))</code> in the same folds.</li><li><code>ridge_cv</code>: the same with <code>RidgeCV(alphas=np.logspace(0, 5, 30))</code>.</li><li><code>votes</code>: 30 bootstrap samples (<code>g.sample(60, replace=True, random_state=i)</code> for i = 0 to 29): how often does <code>make_pipeline(StandardScaler(), Lasso(alpha=0.35))</code> keep each substance? A Series, sorted from the most frequent.</li><li><code>stable</code>: the substances that were kept in at least 24 of 30 samples.</li><li><code>mail</code>: two sentences to the lab: which substances should they look at first, and what does your list not prove?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2113); _X = _r.normal(size=(60, 200)); g = _p.DataFrame(_X.round(3), columns=[f"s{i}" for i in range(200)]).assign(growth=(20 + 2.2 * _X[:, 17] - 1.9 * _X[:, 88] + 1.6 * _X[:, 140] + _r.normal(0, 1.2, 60)).round(2))`,
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import Lasso, LassoCV, LinearRegression, RidgeCV
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = g.drop(columns="growth"), g["growth"]
cv = KFold(5, shuffle=True, random_state=0)`, ``, `mail = ""`],
    goals: [
    { t: 'Perfect, and useless', py: `assert ols_r2 > .999 and near(ols_cv, cross_val_score(LinearRegression(), X, y, cv=cv, scoring="r2").mean(), .01), "<code>LinearRegression().fit(X, y).score(X, y)</code>"` },
    { t: 'On a leash', py: `assert near(lasso_cv, cross_val_score(make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)), X, y, cv=cv, scoring="r2").mean(), .01) and lasso_cv > ridge_cv, "Only a few substances matter: that is where lasso is better than ridge."` },
    { t: 'Thirty votes', py: `v_ = sum((make_pipeline(StandardScaler(), Lasso(alpha=.35)).fit((q := g.sample(60, replace=True, random_state=i)).drop(columns="growth"), q.growth)[-1].coef_ != 0).astype(int) for i in range(30)); assert votes.max() == v_.max() and votes.sum() == v_.sum(), "Count <code>coef_ != 0</code> over all 30 samples."
assert sorted(stable) == sorted(X.columns[v_ >= 24]), "At least 24 of 30"` },
    { t: 'The mail', py: `assert len(mail) > 90, "Name the substances, and say what is still missing for a cause."` }
  ],
    hint: '<code>votes = pd.Series(0, X.columns)</code>, then add up in a loop',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import Lasso, LassoCV, LinearRegression, RidgeCV
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = g.drop(columns="growth"), g["growth"]
cv = KFold(5, shuffle=True, random_state=0)
# %%
def score(m):
    return cross_val_score(m, X, y, cv=cv, scoring="r2").mean()

ols_r2, ols_cv = LinearRegression().fit(X, y).score(X, y), score(LinearRegression())
lasso_cv = score(make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)))
ridge_cv = score(make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(0, 5, 30))))
votes = pd.Series(0, X.columns)
for i in range(30):
    b = g.sample(60, replace=True, random_state=i)
    m = make_pipeline(StandardScaler(), Lasso(alpha=0.35)).fit(b.drop(columns="growth"), b["growth"])
    votes += (m[-1].coef_ != 0).astype(int)
votes = votes.sort_values(ascending=False)
stable = votes.index[votes >= 24].tolist()
print(round(ols_r2, 2), round(ols_cv, 2), round(lasso_cv, 2), round(ridge_cv, 2), stable)
votes.head(8)
# %%
mail = f"Look at {', '.join(stable)} first: they were chosen in nearly every repetition. The list shows what goes with growth in these 60 plants, it does not prove that the substances cause it. For that you need a trial."`
  }
});
