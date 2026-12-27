window.LESSONS.push({
  id: 'importance',
  title: 'What does it rely on?',
  summary: 'Permutation importance and its traps.',
  sections: [
    {
      heading: 'Shuffle one column',
      html: `
<p>How important is the column "late deliveries" to the model? Simple idea: <b>shuffle</b> this one column on the test data, so that each customer gets somebody else's value. Then predict again. If the score collapses, the model relied on it. If nothing happens, it didn't need the column.</p>
<p>This is <b>permutation importance</b>. It works for every model.</p>
<div class="ds-slot" data-i="0"></div>
<p>scikit-learn has it ready-made: <code>permutation_importance(m, b, yb, scoring="roc_auc", n_repeats=10)</code>.</p>
`,
      examples: [
        { caption: 'Six lines, no magic', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
m = LogisticRegression(max_iter=3000).fit(a, ya)
base = roc_auc_score(yb, m.predict_proba(b)[:, 1])
rng = np.random.default_rng(232)
drop = {}
for c in ["late_deliveries", "skipped_boxes", "months", "emails_opened", "support_calls", "gift", "price"]:
    d = [base - roc_auc_score(yb, m.predict_proba(b.assign(**{c: rng.permutation(b[c])}))[:, 1]) for _ in range(10)]
    drop[c] = np.mean(d)
print(f"AUC with everything: {base:.3f}")
print(pd.Series(drop).sort_values(ascending=False).round(3).to_string())`, out: [{"k":"text","v":"AUC with everything: 0.741\nlate_deliveries    0.055\nskipped_boxes      0.039\nemails_opened      0.038\nmonths             0.032\ngift               0.024\nsupport_calls      0.008\nprice             -0.004\n"}] }
      ]
    },
    {
      heading: 'Three traps',
      html: `
<ol><li><b>Twins.</b> Two columns say almost the same. If you shuffle one, the model takes the other: both look unimportant, although the information is decisive. Remedy: shuffle them <b>together</b>.</li><li><b>On the training data</b> you measure what the model has learned by heart. So use new data.</li><li><b>Impossible combinations.</b> Shuffling creates cases that don't exist (a 3-month customer with 40 boxes). The model has never learned anything about them.</li></ol>
`
    },
    {
      heading: 'What it doesn\'t mean',
      html: `
<p>"Important" means: <b>this model</b> uses the column for its predictions. It doesn't mean that the column is a cause (Lesson 23.4), and not that another model would need it too.</p>
<p>The importance that forests give you out of the box (<code>feature_importances_</code>) is measured on the training data and prefers columns with many different values. Even a random number can look important there.</p>
`,
      tip: 'Add a column with random numbers. Whatever isn\'t clearly more important than chance can go.'
    }
  ],
  exercises: [
    {
      id: 'importance-1',
      title: 'Shuffle one column',
      instructions: `<p><code>tr</code> and <code>te</code>: columns <code>sun</code>, <code>sun_minutes</code> (almost the same information), <code>feed</code>, <code>pot_id</code>, <code>noise</code>, target <code>kg</code>. The model is a random forest, already trained: <code>m</code>.</p>
<ol><li><code>base</code>: the R² on <code>te</code>.</li><li><code>drop(cols, n=10)</code>: shuffles all columns of the list <code>cols</code> <b>together</b> (the same new order of rows), n times (<code>rng.permutation(len(te))</code>), and returns the mean loss of R².</li><li><code>single</code>: a Series with <code>drop([c])</code> for all five columns.</li><li><code>together</code>: <code>drop(["sun", "sun_minutes"])</code>. Much more than the two single ones?</li><li><code>builtin</code>: a Series with <code>m.feature_importances_</code>. <code>fooled</code>: is <code>pot_id</code> or <code>noise</code> above 0.01 there?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
from sklearn.ensemble import RandomForestRegressor as _F
_r = _n.random.default_rng(2321)
def _mk(n):
    s, f = _r.uniform(2, 10, n), _r.uniform(0, 30, n); return _p.DataFrame({"sun": s.round(2), "sun_minutes": (60 * s + _r.normal(0, 8, n)).round(0), "feed": f.round(1), "pot_id": _r.permutation(n), "noise": _r.normal(size=n).round(3), "kg": (.5 * s + .06 * f + _r.normal(0, .8, n)).round(2)})
tr, te = _mk(500), _mk(500); m = _F(80, max_features=.5, random_state=0).fit(tr.drop(columns="kg"), tr.kg)`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(5)
cols = ["sun", "sun_minutes", "feed", "pot_id", "noise"]
te.head(3)`, ``],
      goals: [
      { t: 'The starting point', py: `assert near(base, m.score(te[cols], te.kg)), "<code>m.score(te[cols], te[\\"kg\\"])</code>"` },
      { t: 'One at a time', py: `q = te[cols].copy(); q["feed"] = np.random.default_rng(0).permutation(q["feed"].to_numpy()); assert set(single.index) == set(cols) and abs(single["feed"] - (base - m.score(q, te.kg))) < .06 and abs(single["noise"]) < .03, "Copy the table, shuffle one column, measure the loss of R²"` },
      { t: 'The twins together', py: `assert together > 1.35 * (single["sun"] + single["sun_minutes"]), "Take the same new order for both columns: <code>i = rng.permutation(len(te))</code>, <code>q[cols] = te[cols].to_numpy()[i]</code>"` },
      { t: 'The built-in one', py: `assert near(builtin["sun"], m.feature_importances_[0]) and fooled == bool(max(m.feature_importances_[3:]) > .01) and fooled, "<code>pd.Series(m.feature_importances_, cols)</code>. Pure noise isn't at zero there."` }
    ],
      hint: 'Set the shuffled columns with <code>.to_numpy()</code>, otherwise pandas sorts them back by the index.',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(5)
cols = ["sun", "sun_minutes", "feed", "pot_id", "noise"]
# %%
base = m.score(te[cols], te["kg"])
def drop(some, n=10):
    loss = []
    for _ in range(n):
        q = te[cols].copy()
        q[some] = te[some].to_numpy()[rng.permutation(len(te))]
        loss.append(base - m.score(q, te["kg"]))
    return np.mean(loss)

single = pd.Series({c: drop([c]) for c in cols})
together = drop(["sun", "sun_minutes"])
builtin = pd.Series(m.feature_importances_, cols)
fooled = bool(builtin[["pot_id", "noise"]].max() > 0.01)
print(round(base, 3), round(together, 3), fooled)
pd.DataFrame({"shuffled": single, "builtin": builtin}).round(3)`
    },
    {
      id: 'importance-2',
      title: '"Income has an importance of 0"',
      instructions: `<p>The model contains income, postcode and rent. Income has an importance of 0. "So we don't discriminate by income!" Is that right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, the other columns can stand in for it', why: 'Yes. Twins hide each other. The information is in the model all the same.' },
      { text: 'Only for linear models', why: 'This is true for all models.' },
      { text: 'Yes, the model ignores income', why: 'What do postcode and rent say about income?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How is permutation importance measured?', options: ['Leave out the column and train again', 'Shuffle the values of a column in new data and see how much worse the predictions get', 'Look at the coefficients', 'Ask an expert'], answer: 1, explain: 'The model itself isn\'t changed.' },
    { q: 'Two columns are almost identical. What does their single importance show?', options: ['Twice as much as it should', 'Too little, because each can stand in for the other', 'Exactly the right value', 'A negative value'], answer: 1, explain: 'Shuffle twins together.' },
    { q: 'Your column of random numbers is in fourth place out of ten. What do you conclude?', options: ['Random numbers are important', 'The columns behind it are probably not needed', 'The model is broken', 'Nothing'], answer: 1, explain: 'A useful measuring stick.' }
  ],
  project:
  {
    id: 'importance-p',
    title: 'What does the churn model need?',
    instructions: `<p>Ida asks: "Which data do we really have to maintain?" Work with <code>subscribers.csv</code>.</p>
<ol><li>Train a <code>LogisticRegression(max_iter=3000)</code> as in the lesson (same split). <code>imp</code>: a DataFrame with <code>mean</code> and <code>std</code> from <code>permutation_importance(m, b, yb, scoring="roc_auc", n_repeats=20, random_state=0)</code>, index = columns, sorted.</li><li><code>clear</code>: the columns whose mean is larger than twice their standard deviation.</li><li><code>groups</code>: the original columns instead of the dummies: a Series with the loss of AUC if you shuffle all columns of a group <b>together</b> (mean of 20 shuffles, seed <code>default_rng(0)</code>): <code>plan</code> (all <code>plan_...</code> and <code>price</code>), <code>channel</code>, <code>town</code>.</li><li><code>small</code>: the AUC of a new model that is trained only on the <code>clear</code> columns.</li><li><code>answer</code>: which columns should Ida maintain, and what did you lose by leaving out the rest?</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])`, ``, `answer = ""`],
    goals: [
    { t: 'The importances', py: `q_ = permutation_importance(LogisticRegression(max_iter=3000).fit(a, ya), b, yb, scoring="roc_auc", n_repeats=20, random_state=0); w_ = pd.Series(q_.importances_mean, X.columns); assert near(imp["mean"].reindex(w_.index).tolist(), w_.tolist(), .004) and imp["mean"].is_monotonic_decreasing, "<code>r.importances_mean</code> and <code>r.importances_std</code>"` },
    { t: 'Clearly above chance', py: `assert set(clear) == set(imp.index[imp["mean"] > 2 * imp["std"]]) and "late_deliveries" in list(clear), "<code>imp.index[imp[\\"mean\\"] &gt; 2 * imp[\\"std\\"]]</code>"` },
    { t: 'In groups', py: `assert {"plan", "channel", "town"} == set(groups.index) and abs(groups["town"]) < .01 and groups["channel"] > groups["town"], "All columns that begin with <code>channel_</code>, with the same new order"` },
    { t: 'The small model', py: `c_ = list(clear); assert near(small, roc_auc_score(yb, LogisticRegression(max_iter=3000).fit(a[c_], ya).predict_proba(b[c_])[:, 1]), .003) and len(answer) > 60, "Only the <code>clear</code> columns"` }
  ],
    hint: '<code>[c for c in X if c.startswith("town_")]</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
# %%
m = LogisticRegression(max_iter=3000).fit(a, ya)
def auc(m, d):
    return roc_auc_score(yb, m.predict_proba(d)[:, 1])

r = permutation_importance(m, b, yb, scoring="roc_auc", n_repeats=20, random_state=0)
imp = pd.DataFrame({"mean": r.importances_mean, "std": r.importances_std}, index=X.columns).sort_values("mean", ascending=False)
clear = imp.index[imp["mean"] > 2 * imp["std"]].tolist()
rng = np.random.default_rng(0)
def together(cols):
    loss = []
    for _ in range(20):
        q = b.copy()
        q[cols] = b[cols].to_numpy()[rng.permutation(len(b))]
        loss.append(auc(m, b) - auc(m, q))
    return np.mean(loss)

groups = pd.Series({"plan": together([c for c in X if c.startswith("plan_")] + ["price"]),
                    "channel": together([c for c in X if c.startswith("channel_")]),
                    "town": together([c for c in X if c.startswith("town_")])})
small = auc(LogisticRegression(max_iter=3000).fit(a[clear], ya), b[clear])
print(clear, groups.round(3).to_dict(), round(auc(m, b), 3), round(small, 3))
imp.head(8).round(3)
# %%
answer = f"Maintain {', '.join(clear)}. With these columns alone the AUC is {small:.3f} instead of {auc(m, b):.3f} with all of them, so towns and plans hardly help with this prediction."`
  }
});
