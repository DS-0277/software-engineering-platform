window.LESSONS.push({
  id: 'rare-events',
  title: 'Rare events',
  summary: 'Imbalance, weights, and what resampling breaks.',
  sections: [
    {
      heading: 'Rare isn\'t a problem in itself',
      html: `
<p>1 in 200 parcels gets lost. Many textbooks say: "The classes are <b>imbalanced</b>, so balance them!" By dropping no cases (undersampling), copying yes cases (oversampling), inventing new ones (SMOTE) or with weights.</p>
<p>For models that give probabilities, this is usually unnecessary, and it breaks something: the <b>percentages</b>. The real problem is rarely the imbalance. It is the <b>small number of yes cases</b> and the threshold 0.5.</p>
<div class="ds-slot" data-i="0"></div>
<p>The order (AUC) is the same. But "balanced" claims that every third parcel gets lost.</p>
`,
      examples: [
        { caption: 'What balancing does', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(226)
def world(n):
    X = rng.normal(size=(n, 4))
    p = 1 / (1 + np.exp(-(-6.2 + 1.1 * X[:, 0] + 0.8 * X[:, 1])))
    return X, (rng.random(n) < p).astype(int)
X, y = world(20_000); X_new, y_new = world(100_000)
print(f"yes cases: {y.mean():.2%}")
for name, w in [("as it is", None), ("balanced", "balanced")]:
    p = LogisticRegression(class_weight=w).fit(X, y).predict_proba(X_new)[:, 1]
    print(f"{name:<9} AUC {roc_auc_score(y_new, p):.3f}, mean of the percentages {p.mean():.1%}, reported at 0.5: {(p >= 0.5).sum():>6,}")
print("really happened:", f"{y_new.mean():.2%}")`, out: [{"k":"text","v":"yes cases: 0.46%\nas it is  AUC 0.830, mean of the percentages 0.5%, reported at 0.5:      0\nbalanced  AUC 0.831, mean of the percentages 34.2%, reported at 0.5: 25,833\nreally happened: 0.53%\n"}] }
      ]
    },
    {
      heading: 'What really helps',
      html: `
<ol><li><b>More yes cases:</b> go further back in time, collect them specifically. 30 cases can't carry 40 columns. A rule of thumb: at least 10 to 20 yes cases per column.</li><li><b>Set the threshold by costs</b> instead of 0.5.</li><li><b>Judge with precision and recall</b>, not with accuracy.</li><li><b><code>StratifiedKFold</code></b>, so that every fold has yes cases.</li><li>If you leave out no cases to save computing time (perfectly fine), <b>correct the percentages</b> afterwards.</li></ol>
`
    },
    {
      heading: 'If you do resample: only inside',
      html: `
<p>Whoever copies yes cases <b>before</b> the split has the same case in training and in test. Then the test is worth nothing. Resampling belongs in the training part of each fold.</p>
`,
      tip: 'Is it really rare, or was it rarely noticed? "0.1% fraud" often means "0.1% discovered fraud".'
    }
  ],
  exercises: [
    {
      id: 'rare-events-1',
      title: 'One in two hundred',
      instructions: `<p><code>X</code>, <code>y</code> (30,000 cases) and <code>X_new</code>, <code>y_new</code> (30,000 fresh ones): about 0.5% yes.</p>
<ol><li><code>n_yes</code>: the number of yes cases in <code>y</code>. <code>naive_acc</code>: the accuracy of "always no" on <code>y_new</code>.</li><li><code>p</code>: the chances on <code>X_new</code> from a normal <code>LogisticRegression()</code>. <code>ap</code>: the average precision.</li><li>A small training set: all yes cases and 10 times as many no cases by lot (<code>rng.choice(..., replace=False)</code>). <code>p_small</code>: the chances on <code>X_new</code> from a model trained on it. <code>ap_small</code>.</li><li><code>keep</code>: the share of the no cases that you kept. <code>fixed</code>: the corrected chances. Odds: <code>o = p_small / (1 - p_small) * keep</code>, then <code>o / (1 + o)</code>.</li><li><code>means</code>: a dictionary with the means of <code>p</code>, <code>p_small</code>, <code>fixed</code> and <code>y_new</code> (key <code>truth</code>).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(2261)
def _w(n):
    X = _r.normal(size=(n, 3)); return X, (_r.random(n) < 1 / (1 + _n.exp(6.1 - 1.2 * X[:, 0] - .7 * X[:, 1]))).astype(int)
(X, y), (X_new, y_new) = _w(30000), _w(30000)`,
      cells: [`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
rng = np.random.default_rng(1)`, ``],
      goals: [
      { t: 'How rare?', py: `assert n_yes == y.sum() and near(naive_acc, 1 - y_new.mean()), "<code>y.sum()</code>"` },
      { t: 'As it is', py: `p_ = LogisticRegression().fit(X, y).predict_proba(X_new)[:, 1]; assert near(p.mean(), p_.mean(), 1e-4) and near(ap, average_precision_score(y_new, p_), 1e-3), "<code>average_precision_score(y_new, p)</code>"` },
      { t: 'A tenth of the data', py: `assert len(p_small) == 30000 and abs(ap_small - ap) < .03 and p_small.mean() > 3 * p.mean(), "All rows with y = 1, and <code>10 * n_yes</code> rows with y = 0"` },
      { t: 'Corrected', py: `assert near(keep, 10 * y.sum() / (y == 0).sum(), 1e-3) and near(means["fixed"], y_new.mean(), .0015) and near(means["truth"], y_new.mean()) and means["p_small"] > .05, "First odds, then times <code>keep</code>, then back"` }
    ],
      hint: '<code>i = np.r_[np.flatnonzero(y == 1), rng.choice(np.flatnonzero(y == 0), 10 * n_yes, replace=False)]</code>',
      solution: `# %%
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
rng = np.random.default_rng(1)
# %%
n_yes = int(y.sum())
naive_acc = 1 - y_new.mean()
p = LogisticRegression().fit(X, y).predict_proba(X_new)[:, 1]
ap = average_precision_score(y_new, p)
yes, no = np.flatnonzero(y == 1), np.flatnonzero(y == 0)
i = np.r_[yes, rng.choice(no, 10 * n_yes, replace=False)]
p_small = LogisticRegression().fit(X[i], y[i]).predict_proba(X_new)[:, 1]
ap_small = average_precision_score(y_new, p_small)
keep = 10 * n_yes / len(no)
odds = p_small / (1 - p_small) * keep
fixed = odds / (1 + odds)
means = {"p": p.mean(), "p_small": p_small.mean(), "fixed": fixed.mean(), "truth": y_new.mean()}
print(n_yes, naive_acc, round(ap, 3), round(ap_small, 3))
means`
    },
    {
      id: 'rare-events-2',
      title: 'Copied before the split',
      instructions: `<p>"We copied the 60 yes cases 100 times, then split into training and test. Recall 99%!" What happened?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Oversampling works really well', why: 'Look at who is in the test set.' },
      { text: 'The same 60 cases are in training and in test', why: 'Yes. The model recognises them. Split first, then copy only in training.' },
      { text: '100 times is too often, 10 times would be fine', why: 'Then most of them are still on both sides.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does <code>class_weight="balanced"</code> do to the percentages?', options: ['Makes them more accurate', 'Makes them far too high for a rare event', 'Nothing', 'Halves them'], answer: 1, explain: 'The order remains, the calibration is lost.' },
    { q: 'You have 40 yes cases and 60 columns. What is the most important problem?', options: ['The imbalance', 'Too few yes cases for so many columns', 'Too many no cases', 'The threshold'], answer: 1, explain: 'More cases or fewer columns.' },
    { q: 'When may you copy yes cases (oversampling)?', options: ['Before splitting', 'Only in the training part, after splitting', 'Only in the test part', 'Whenever you like'], answer: 1, explain: 'Otherwise the same case is on both sides.' }
  ],
  project:
  {
    id: 'rare-events-p',
    title: 'Lost parcels',
    instructions: `<p><code>t</code> holds 40,000 parcels: <code>distance_km</code>, <code>night</code> (0/1), <code>transfers</code>, <code>value</code>, <code>lost</code> (0/1, about 1 in 250). A search costs $3, and if it starts in time, it saves 60% of the lost parcels (their <code>value</code>).</p>
<ol><li><code>train</code>, <code>test</code>: the first 25,000 and the last 15,000 rows. <code>n_lost</code>: the number of lost ones in <code>train</code>.</li><li><code>m</code>: a <code>LogisticRegression</code> with <code>StandardScaler</code> on the first three columns. <code>test["p"]</code>.</li><li><code>T</code>: a table for the thresholds 0.5, 0.05, 0.02, 0.01, 0.005 (index): <code>searches</code>, <code>precision</code>, <code>recall</code>.</li><li><code>by_value</code>: the rule "search if p · 0.6 · value > 3": a dictionary with <code>searches</code>, <code>profit</code> (saved value, 60% of the lost ones found, minus the costs).</li><li><code>best_flat</code>: the largest profit of the five thresholds, calculated in the same way.</li><li><code>report</code>: for Milo, with natural frequencies ("of 100 searches ...").</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2284); _k = 40000; _d, _h, _f, _v = _r.uniform(5, 400, _k), _r.integers(0, 2, _k), _r.poisson(1, _k), _r.gamma(1.6, 45, _k); t = _p.DataFrame({"distance_km": _d.round(0), "night": _h, "transfers": _f, "value": _v.round(2), "lost": (_r.random(_k) < 1 / (1 + _n.exp(8.6 - .006 * _d - 1.0 * _h - .75 * _f))).astype(int)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
cols = ["distance_km", "night", "transfers"]
t.head(3)`, ``, `report = ""`],
    goals: [
    { t: 'Split and model', py: `assert len(train) == 25000 and len(test) == 15000 and n_lost == t.lost[:25000].sum() and near(test["p"].mean(), make_pipeline(StandardScaler(), LogisticRegression()).fit(t[cols][:25000], t.lost[:25000]).predict_proba(t[cols][25000:])[:, 1].mean(), 1e-4), "<code>test = t.iloc[25_000:].copy()</code>"` },
    { t: 'Five thresholds', py: `f_ = test.p >= .01; assert T.index.tolist() == [.5, .05, .02, .01, .005] and T.loc[.01, "searches"] == f_.sum() and near(T.loc[.01, "precision"], test.lost[f_].mean(), 1e-4) and near(T.loc[.01, "recall"], test.lost[f_].sum() / test.lost.sum(), 1e-4), "At 0.5 perhaps nobody is reported. Then the precision is <code>nan</code>."` },
    { t: 'The value counts too', py: `f_ = test.p * .6 * test.value > 3; g_ = lambda f: .6 * test.value[f & (test.lost == 1)].sum() - 3 * f.sum(); assert by_value["searches"] == f_.sum() and near(by_value["profit"], g_(f_), .1) and near(best_flat, max(g_(test.p >= z) for z in T.index), .1), "Saved: 0.6 · value of the lost ones in the search list"` },
    { t: 'The report', py: `assert len(report) > 80 and any(c.isdigit() for c in report), "\\"Of 100 searches, ... find a parcel that is really lost.\\""` }
  ],
    hint: 'Write <code>profit(f)</code> for a list of True and False.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
cols = ["distance_km", "night", "transfers"]
# %%
train, test = t.iloc[:25_000], t.iloc[25_000:].copy()
n_lost = int(train["lost"].sum())
m = make_pipeline(StandardScaler(), LogisticRegression()).fit(train[cols], train["lost"])
test["p"] = m.predict_proba(test[cols])[:, 1]
def row(f):
    return {"searches": f.sum(), "precision": test.loc[f, "lost"].mean(), "recall": test.loc[f, "lost"].sum() / test["lost"].sum()}
def profit(f):
    return 0.6 * test.loc[f & (test["lost"] == 1), "value"].sum() - 3 * f.sum()

limits = [0.5, 0.05, 0.02, 0.01, 0.005]
T = pd.DataFrame({k: row(test["p"] >= k) for k in limits}).T
f = test["p"] * 0.6 * test["value"] > 3
by_value = {"searches": int(f.sum()), "profit": profit(f)}
best_flat = max(profit(test["p"] >= k) for k in limits)
print(n_lost, by_value, round(best_flat))
T.round(3)
# %%
report = f"We search for a parcel if its chance of being lost times its value makes it worthwhile. That is {by_value['searches']} searches for 15,000 parcels. Of 100 searches, only about {100 * test.loc[f, 'lost'].mean():.0f} find a parcel that is really lost, but together they bring \${by_value['profit']:,.0f}."`
  }
});
