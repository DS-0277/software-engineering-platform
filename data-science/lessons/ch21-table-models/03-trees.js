window.LESSONS.push({
  id: 'trees',
  title: 'Decision trees',
  summary: 'How a tree splits, and when to stop.',
  sections: [
    {
      heading: 'Yes-or-no questions',
      html: `
<p>A <b>decision tree</b> predicts like a gardener who asks questions: "More than 6 hours of sun? Yes. More than 15 g of feed? No. Then about 4.3 kg."</p>
<p>It learns the questions like this: for each column and each possible threshold, it calculates how <b>uniform</b> the two groups would be. It takes the best question. Then it does the same in each of the two groups, and so on.</p>
<div class="ds-slot" data-i="0"></div>
<p>scikit-learn puts the threshold in the middle between two values. For yes-or-no targets it doesn't measure the squared error but the <b>impurity</b> (Gini): 2 · p · (1 − p) is zero if a group is pure.</p>
`,
      examples: [
        { caption: 'The first question, found by hand', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
t = pd.read_csv("data/tomatoes.csv")
def sse(y): return ((y - y.mean()) ** 2).sum()
best = min(((sse(t.loc[t[c] <= v, "yield_kg"]) + sse(t.loc[t[c] > v, "yield_kg"]), c, float(v))
            for c in ["sun_hours", "feed_g", "water_l"] for v in t[c].unique()[:-1] if v < t[c].max()))
print(f"best first question: {best[1]} <= {best[2]}, squared error {sse(t['yield_kg']):.0f} to {best[0]:.0f}")
from sklearn.tree import DecisionTreeRegressor, export_text
X = t[["sun_hours", "feed_g", "water_l"]]
tree = DecisionTreeRegressor(max_depth=2, random_state=0).fit(X, t["yield_kg"])
print(export_text(tree, feature_names=list(X)))`, out: [{"k":"text","v":"best first question: sun_hours <= 5.8, squared error 278 to 112\n|--- sun_hours <= 5.85\n|   |--- sun_hours <= 4.65\n|   |   |--- value: [2.64]\n|   |--- sun_hours >  4.65\n|   |   |--- value: [3.38]\n|--- sun_hours >  5.85\n|   |--- sun_hours <= 7.55\n|   |   |--- value: [4.31]\n|   |--- sun_hours >  7.55\n|   |   |--- value: [5.24]\n\n"}] }
      ]
    },
    {
      heading: 'When to stop',
      html: `
<p>A tree without a limit asks until every leaf contains a single case: training error zero. Three brakes:</p>
<div class="tbl"><table><tr><th>setting</th><th>meaning</th></tr><tr><td><code>max_depth</code></td><td>at most so many questions one after the other</td></tr><tr><td><code>min_samples_leaf</code></td><td>at least so many cases per leaf</td></tr><tr><td><code>ccp_alpha</code></td><td>cut off branches afterwards that bring too little</td></tr></table></div>
`
    },
    {
      heading: 'Strengths and weaknesses',
      html: `
<ul><li><b>+</b> Finds thresholds and interactions by itself. No scaling, no logarithms. A small tree can be drawn on paper.</li><li><b>−</b> Steps instead of slopes: for a straight relation it needs many questions. And it is <b>unstable</b>: a few other rows, and the first question is a different one. The next lesson makes a virtue of it.</li></ul>
`,
      tip: 'A tree of depth 3 is a good first look at new data, even if you use another model in the end.'
    }
  ],
  exercises: [
    {
      id: 'trees-1',
      title: 'The best question',
      instructions: `<p><code>d</code> holds 200 customers: <code>visits</code>, <code>basket</code>, <code>online</code> (0/1) and <code>came_back</code> (0/1).</p>
<ol><li><code>gini(y)</code>: 2 · p · (1 − p), where p is the share of ones.</li><li><code>after(col, v)</code>: the <b>weighted</b> mean of the Gini values of the two groups <code>&lt;= v</code> and <code>&gt; v</code>.</li><li><code>best</code>: a tuple (column, threshold) with the smallest <code>after</code>, over all columns and all their values except the largest.</li><li><code>gain</code>: the Gini before the split minus after the best one.</li><li><code>tree</code>: a <code>DecisionTreeClassifier(max_depth=1, random_state=0)</code>. Its first question must agree: <code>sk_col</code>, <code>sk_v</code> (<code>tree.tree_.feature[0]</code>, <code>tree.tree_.threshold[0]</code>).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2131); _v = _r.poisson(3, 200); _b = _r.gamma(3, 12, 200).round(1); _o = _r.integers(0, 2, 200); d = _p.DataFrame({"visits": _v, "basket": _b, "online": _o, "came_back": (_r.random(200) < _n.where(_v >= 4, .75, .22) + .08 * _o).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
from sklearn.tree import DecisionTreeClassifier
cols = ["visits", "basket", "online"]
d.head(3)`, ``],
      goals: [
      { t: 'Impurity', py: `assert near(gini(pd.Series([1, 1, 0, 0])), .5) and near(gini(pd.Series([1, 1, 1])), 0), "2 · p · (1 − p)"` },
      { t: 'After the question', py: `u = d.basket <= 40; g_ = lambda y: 2 * y.mean() * (1 - y.mean()); assert near(after("basket", 40), (u.sum() * g_(d.came_back[u]) + (~u).sum() * g_(d.came_back[~u])) / 200), "Weight with the number of customers in each group"` },
      { t: 'The best one', py: `g_ = lambda y: 2 * y.mean() * (1 - y.mean()); a_ = lambda c, v: ((u := d[c] <= v).sum() * g_(d.came_back[u]) + (~u).sum() * g_(d.came_back[~u])) / 200; w_ = min(((a_(c, v), c, float(v)) for c in cols for v in sorted(d[c].unique())[:-1])); assert best[0] == w_[1] and near(best[1], w_[2]) and near(gain, g_(d.came_back) - w_[0]), "Loop over the columns and all values, take the smallest"` },
      { t: 'scikit-learn agrees', py: `assert sk_col == best[0] and 0 <= sk_v - best[1] < 1.01, "<code>cols[tree.tree_.feature[0]]</code>. Its threshold lies in the middle between two values."` }
    ],
      hint: '<code>min(((after(c, v), c, v) for c in cols for v in sorted(d[c].unique())[:-1]))</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.tree import DecisionTreeClassifier
cols = ["visits", "basket", "online"]
# %%
y = d["came_back"]
def gini(y):
    p = y.mean()
    return 2 * p * (1 - p)
def after(col, v):
    low = d[col] <= v
    return (low.sum() * gini(y[low]) + (~low).sum() * gini(y[~low])) / len(d)

value, col, v = min(((after(c, v), c, v) for c in cols for v in sorted(d[c].unique())[:-1]))
best = (col, v)
gain = gini(y) - value
tree = DecisionTreeClassifier(max_depth=1, random_state=0).fit(d[cols], y)
sk_col, sk_v = cols[tree.tree_.feature[0]], tree.tree_.threshold[0]
best, gain, sk_col, sk_v`
    },
    {
      id: 'trees-2',
      title: 'Two trees, one garden',
      instructions: `<p>You train a tree on the data up to May, and again with June. The first question changes from "sun" to "water". What does this mean?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Trees are unstable. Look at how much better the winning question was', why: 'Yes. If two questions are almost equally good, a few rows decide.' },
      { text: 'There is a mistake in the code', why: 'This is normal for trees.' },
      { text: 'In June, water suddenly became the cause of everything', why: 'Perhaps the two questions were almost equally good all along.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How does a tree choose its questions?', options: ['By lot', 'It tries all columns and thresholds and takes the one that makes the groups most uniform', 'By alphabet', 'It asks the user'], answer: 1, explain: 'And then again in each group.' },
    { q: 'What happens without a limit on the depth?', options: ['The tree gets faster', 'It learns the training data by heart', 'It stays small', 'It makes no predictions'], answer: 1, explain: 'Every leaf then holds a single case.' },
    { q: 'For which model do you <b>not</b> need to scale the columns?', options: ['kNN', 'Lasso', 'Decision tree', 'k-means'], answer: 2, explain: 'It only asks "larger or smaller?".' }
  ],
  project:
  {
    id: 'trees-p',
    title: 'A tree for the wall',
    instructions: `<p>Ida wants a small tree on paper: which subscribers are at risk?</p>
<ol><li><code>X</code>: <code>months</code>, <code>gift</code>, <code>skipped_boxes</code>, <code>late_deliveries</code>, <code>support_calls</code>, <code>emails_opened</code>. <code>y</code>: <code>left</code>.</li><li><code>D</code>: a Series: the mean AUC (5 folds, <code>cross_val_score</code>) for <code>max_depth</code> 1 to 10, always with <code>random_state=0</code>.</li><li><code>free</code>: the AUC of a tree without a limit.</li><li><code>tree</code>: a tree with <code>max_depth=3, min_samples_leaf=100, random_state=0</code> on all rows. <code>rules</code>: its text (<code>export_text</code>).</li><li><code>L</code>: a table with one row per leaf (<code>tree.apply(X)</code>): <code>n</code> and <code>share</code> who left, sorted from the highest share.</li><li><code>for_ida</code>: the riskiest group in words, with its number and share.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier, export_text
s = pd.read_csv("data/subscribers.csv")`, ``, `for_ida = ""`],
    goals: [
    { t: 'Ten depths', py: `f_ = lambda **k: cross_val_score(DecisionTreeClassifier(random_state=0, **k), X, y, cv=5, scoring="roc_auc").mean(); assert len(D) == 10 and near(D[3], f_(max_depth=3), .002) and near(D[10], f_(max_depth=10), .002) and near(free, f_(), .002), "<code>scoring=\\"roc_auc\\"</code>, 5 folds"` },
    { t: 'The small tree', py: `assert tree.get_depth() <= 3 and tree.get_n_leaves() == len(L) and "late_deliveries" in rules, "<code>export_text(tree, feature_names=list(X))</code>"` },
    { t: 'The leaves', py: `g_ = y.groupby(tree.apply(X)).agg(["size", "mean"]).sort_values("mean", ascending=False); assert L["n"].tolist() == g_["size"].tolist() and near(L["share"].tolist(), g_["mean"].tolist()), "<code>y.groupby(tree.apply(X)).agg(n=\\"size\\", share=\\"mean\\")</code>"` },
    { t: 'For Ida', py: `assert len(for_ida) > 60 and any(c.isdigit() for c in for_ida), "Follow the path to the riskiest leaf in the text."` }
  ],
    hint: 'Read the rules from top to bottom: each <code>|---</code> is a question.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier, export_text
s = pd.read_csv("data/subscribers.csv")
# %%
X = s[["months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]]
y = s["left"]
def auc(**k):
    return cross_val_score(DecisionTreeClassifier(random_state=0, **k), X, y, cv=5, scoring="roc_auc").mean()

D = pd.Series({k: auc(max_depth=k) for k in range(1, 11)})
free = auc()
tree = DecisionTreeClassifier(max_depth=3, min_samples_leaf=100, random_state=0).fit(X, y)
rules = export_text(tree, feature_names=list(X))
L = y.groupby(tree.apply(X)).agg(n="size", share="mean").sort_values("share", ascending=False)
print(D.round(3).to_dict(), round(free, 3))
print(rules)
L.round(2)
# %%
top = L.iloc[0]
for_ida = f"Look first at the group with several late deliveries (follow the tree to the first leaf in the table): {int(top['n'])} customers, of whom {top['share']:.0%} leave. Overall it is about 10%."`
  }
});
