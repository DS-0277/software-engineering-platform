window.LESSONS.push({
  id: 'leakage',
  title: 'Leakage',
  summary: 'How the answer sneaks into the data.',
  sections: [
    {
      heading: 'Too good to be true',
      html: `
<p>A model for customers who leave reaches an almost perfect score. Everybody is happy, until it is used. Then it is no better than a coin. What happened? The data contained something that would <b>not have been known</b> at the moment of prediction. This is <b>leakage</b>.</p>
<p>If a result surprises you by how good it is, first look for a leak. In most cases you will find one.</p>
`
    },
    {
      heading: 'Four places where it leaks',
      html: `
<div class="tbl"><table><tr><th>place</th><th>example</th></tr><tr><td><b>A column from the future</b></td><td><code>goodbye_email</code> when predicting who leaves</td></tr><tr><td><b>The target in disguise</b></td><td><code>refund_amount</code> when predicting returns</td></tr><tr><td><b>Preparation before the split</b></td><td>mean and scale calculated from all rows, features chosen with all rows</td></tr><tr><td><b>The same case on both sides</b></td><td>duplicates, several rows per customer, neighbouring days</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>(0.5 is guessing, 1 is perfect: Lesson 22.3.) Cross-validation doesn't notice this leak, because it is in <b>all</b> the parts.</p>
`,
      examples: [
        { caption: 'One column too many', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
s = pd.read_csv("data/subscribers.csv")
clean = ["months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
for name, cols in [("clean", clean), ("with goodbye_email", clean + ["goodbye_email"])]:
    auc = cross_val_score(LogisticRegression(max_iter=2000), s[cols], s["left"], cv=5, scoring="roc_auc").mean()
    print(f"{name:<20} {auc:.2f}")`, out: [{"k":"text","v":"clean                0.74\nwith goodbye_email   0.97\n"}] }
      ]
    },
    {
      heading: 'The sneakiest one: choosing before splitting',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><b>Everything that learns from the data belongs inside the folds:</b> filling gaps, scaling, choosing columns, encoding categories. The next lesson shows how this happens almost by itself.</p>
`,
      examples: [
        { caption: 'A good score from nothing at all', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(196)
X, y = rng.normal(size=(80, 3000)), rng.integers(0, 2, 80)          # pure chance
corr = np.abs([np.corrcoef(X[:, j], y)[0, 1] for j in range(3000)])
best = np.argsort(corr)[-20:]                                       # the 20 "best" columns, chosen with ALL rows
print("chosen first, then cross-validated:", cross_val_score(LogisticRegression(), X[:, best], y, cv=5).mean().round(2))
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.pipeline import make_pipeline
honest = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
print("chosen anew in each fold:          ", cross_val_score(honest, X, y, cv=5).mean().round(2))`, out: [{"k":"text","v":"chosen first, then cross-validated: 0.91\nchosen anew in each fold:           0.55\n"}] }
      ],
      tip: 'Hunt for leaks: look at the strongest column. Ask who writes it down, and <b>when</b>. A single column with a nearly perfect score is almost always a leak.'
    }
  ],
  exercises: [
    {
      id: 'leakage-1',
      title: 'Which column knows too much?',
      instructions: `<p><code>r</code> holds 2,000 orders. Target: <code>returned</code>. The prediction is made <b>when the order is packed</b>.</p>
<ol><li><code>score</code>: for each column except <code>returned</code>, the AUC of a <code>LogisticRegression</code> with this column alone (5-fold cross-validation, mean). A Series.</li><li><code>suspects</code>: a list of the columns with an AUC above 0.9.</li><li>The table <code>when</code> says when each column is filled in. <code>late</code>: a list of all columns that are filled in after packing.</li><li><code>clean</code>: the list of the columns you may use.</li><li><code>auc_all</code>, <code>auc_clean</code>: the AUC with all columns and with the clean ones.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1961); _k = 2000; _pr = _r.gamma(3, 12, _k); _fi = (_r.random(_k) < .4).astype(int); _wt = _r.gamma(2, 2, _k); _y = (_r.random(_k) < 1 / (1 + _n.exp(3.1 - .02 * _pr - .7 * _fi))).astype(int)
r = _p.DataFrame({"price": _pr.round(2), "first_order": _fi, "weight": _wt.round(1), "refund": (_y * _pr).round(2), "support_mail": ((_r.random(_k) < .06 + .5 * _y)).astype(int), "stock_change": (-1 + _y * (_r.random(_k) < .97)).astype(int), "returned": _y})
when = _p.Series({"price": "order", "first_order": "order", "weight": "packing", "refund": "after the return", "support_mail": "after delivery", "stock_change": "end of the month"})`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
print(when.to_string())
r.head(3)`, ``],
      goals: [
      { t: 'Column by column', py: `f_ = lambda c: cross_val_score(LogisticRegression(max_iter=2000), r[c], r.returned, cv=5, scoring="roc_auc").mean(); assert len(score) == 6 and near(score["price"], f_(["price"]), .005) and near(score["refund"], f_(["refund"]), .005), "<code>cross_val_score(model, r[[c]], r[\\"returned\\"], cv=5, scoring=\\"roc_auc\\").mean()</code>"` },
      { t: 'Suspicious', py: `assert sorted(suspects) == sorted(score.index[score > .9]), "AUC over 0.9"` },
      { t: 'When was it filled in?', py: `assert sorted(late) == ["refund", "stock_change", "support_mail"] and sorted(clean) == ["first_order", "price", "weight"], "<code>support_mail</code> isn't suspicious by its score, but it comes too late as well."` },
      { t: 'The honest result', py: `f_ = lambda c: cross_val_score(LogisticRegression(max_iter=2000), r[c], r.returned, cv=5, scoring="roc_auc").mean(); assert near(auc_clean, f_(clean), .01) and auc_all > .97, "Two calls, once with all six columns and once with <code>clean</code>"` }
    ],
      hint: '<code>late = [c for c in when.index if when[c] not in ("order", "packing")]</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
# %%
def auc(cols):
    return cross_val_score(LogisticRegression(max_iter=2000), r[cols], r["returned"], cv=5, scoring="roc_auc").mean()

score = pd.Series({c: auc([c]) for c in when.index})
suspects = score.index[score > 0.9].tolist()
late = [c for c in when.index if when[c] not in ("order", "packing")]
clean = [c for c in when.index if c not in late]
auc_all, auc_clean = auc(list(when.index)), auc(clean)
print(score.round(2).to_dict(), suspects)
auc_all, auc_clean`
    },
    {
      id: 'leakage-2',
      title: 'The scaler',
      instructions: `<p>You subtract the mean of the <b>whole</b> table from each column, then you split into training and test. Is that a leak?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, a small one. Calculate the mean from the training part only.', why: 'Yes. With many rows it hardly matters, with few rows and with column selection it matters a lot. So always do it properly.' },
      { text: 'Only with time series.', why: 'There it is worst, but it is wrong everywhere.' },
      { text: 'No, the mean isn\'t the target.', why: 'The mean knows a little about the test rows, though.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Cross-validation gives a splendid score. Can there still be a leak?', options: ['No, that is what cross-validation is for', 'Yes, for example a column that is only filled in afterwards', 'Only with small data', 'Only with trees'], answer: 1, explain: 'The leak is then in all the folds.' },
    { q: 'You fill gaps with the mean. From which rows do you calculate it?', options: ['All', 'Only the training rows', 'Only the test rows', 'It doesn\'t matter'], answer: 1, explain: 'Everything that learns belongs in the training part.' },
    { q: 'Your score suddenly jumps from 0.74 to 0.98. What do you do first?', options: ['Celebrate', 'Look at the strongest new column and ask when it is filled in', 'Try a larger model', 'Round it'], answer: 1, explain: 'Too good is a symptom.' }
  ],
  project:
  {
    id: 'leakage-p',
    title: 'Duplicates in the test',
    instructions: `<p><code>q</code> holds 3,000 rows from two exports that were simply put one below the other. Some orders are in it twice.</p>
<ol><li><code>n_dup</code>: how many rows are exact copies of an earlier one?</li><li><code>leaky</code>: the accuracy of a <code>KNeighborsClassifier(1)</code> with <code>train_test_split(..., test_size=0.3, random_state=0)</code> on the columns <code>a</code> to <code>e</code>, target <code>y</code>.</li><li><code>clean</code>: the same after <code>drop_duplicates()</code>.</li><li><code>share</code>: which share of the test rows in the leaky split also occurs in the training part?</li><li><code>guess</code>: the accuracy of "always the more frequent class" in the clean table.</li><li><code>note</code>: one sentence for the project log.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1963); _X = _r.normal(size=(1900, 5)).round(3); _y = (_X[:, 0] * .5 + _r.normal(0, 1.4, 1900) > 0).astype(int); _b = _p.DataFrame(_X, columns=list("abcde")).assign(y=_y); q = _p.concat([_b, _b.sample(1100, random_state=1)]).sample(frac=1, random_state=2).reset_index(drop=True)`,
    cells: [`import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
cols = list("abcde")
q.head(3)`, ``, `note = ""`],
    goals: [
    { t: 'Copies', py: `assert n_dup == 1100, "<code>q.duplicated().sum()</code>"` },
    { t: 'Two accuracies', py: `def f_(d):
    A_, B_ = train_test_split(d, test_size=.3, random_state=0); return KNeighborsClassifier(1).fit(A_[cols], A_.y).score(B_[cols], B_.y)
assert near(leaky, f_(q)) and near(clean, f_(q.drop_duplicates())), "<code>model.score(test[cols], test[\\"y\\"])</code>"` },
    { t: 'Old acquaintances', py: `A_, B_ = train_test_split(q, test_size=.3, random_state=0); assert near(share, B_[cols].apply(tuple, axis=1).isin(A_[cols].apply(tuple, axis=1)).mean()), "Turn rows into tuples: <code>test[cols].apply(tuple, axis=1).isin(...)</code>"` },
    { t: 'The simple guess', py: `assert near(guess, q.drop_duplicates().y.value_counts(normalize=True).max()) and len(note) > 40, "<code>value_counts(normalize=True).max()</code>"` }
  ],
    hint: 'First write a function that splits, fits and returns the accuracy.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
cols = list("abcde")
# %%
def accuracy(d):
    train, test = train_test_split(d, test_size=0.3, random_state=0)
    return KNeighborsClassifier(1).fit(train[cols], train["y"]).score(test[cols], test["y"])

n_dup = int(q.duplicated().sum())
leaky, clean = accuracy(q), accuracy(q.drop_duplicates())
train, test = train_test_split(q, test_size=0.3, random_state=0)
share = test[cols].apply(tuple, axis=1).isin(train[cols].apply(tuple, axis=1)).mean()
guess = q.drop_duplicates()["y"].value_counts(normalize=True).max()
n_dup, leaky, clean, share, guess
# %%
note = "Two exports overlapped, so more than half of the test rows were already in the training data. Always remove duplicates before splitting."`
  }
});
