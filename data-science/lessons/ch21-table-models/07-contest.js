window.LESSONS.push({
  id: 'contest',
  title: 'A fair contest',
  summary: 'Comparing models by error, spread, speed and clarity.',
  sections: [
    {
      heading: 'The same conditions for all',
      html: `
<p>A comparison is fair if all models get the <b>same folds</b>, the same columns and about the same effort in tuning. A common trick (often unintended): tune your own model for three days and take the opponent with its default settings.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Four models on the same folds', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
cv = StratifiedKFold(10, shuffle=True, random_state=0)
models = {"guess": DummyClassifier(), "logistic": make_pipeline(StandardScaler(), LogisticRegression()),
          "tree, depth 4": DecisionTreeClassifier(max_depth=4, random_state=0),
          "forest": RandomForestClassifier(60, min_samples_leaf=10, random_state=0)}
A = pd.DataFrame({k: cross_val_score(m, X, s["left"], cv=cv, scoring="roc_auc") for k, m in models.items()})
print(A.agg(["mean", "std"]).T.round(3))`, out: [{"k":"text","v":"                mean    std\nguess          0.500  0.000\nlogistic       0.740  0.044\ntree, depth 4  0.667  0.045\nforest         0.724  0.054\n"}] }
      ]
    },
    {
      heading: 'Is the winner really better?',
      html: `
<p>Compare <b>fold by fold</b>, not only the means. Folds are differently hard for everybody, and this cancels out in the difference.</p>
<div class="ds-slot" data-i="0"></div>
<p>The folds share training data, so an ordinary t-test on these ten numbers is too sure of itself. As a rule of thumb: if the mean difference is smaller than its standard deviation, call it a draw.</p>
`,
      examples: [
        { caption: 'Pairs of folds', kind: 'cell', lang: 'python', code: `diff = A["logistic"] - A["forest"]
print("differences:", diff.round(3).tolist())
print(f"mean {diff.mean():+.3f}, logistic is better in {(diff > 0).sum()} of 10 folds")`, out: [{"k":"text","v":"differences: [-0.004, 0.012, 0.01, 0.033, 0.023, 0.043, 0.021, 0.01, 0.007, 0.012]\nmean +0.017, logistic is better in 9 of 10 folds\n"}] }
      ]
    },
    {
      heading: 'More than the error',
      html: `
<div class="tbl"><table><tr><th>question</th><th>why it matters</th></tr><tr><td>How good is it <b>where it counts</b>?</td><td>among the top 50 calls, for the expensive products</td></tr><tr><td>How stable?</td><td>the scatter between folds and months</td></tr><tr><td>How long do training and prediction take?</td><td>every night, or in 20 ms at the checkout</td></tr><tr><td>Can we explain it?</td><td>to customers, to the staff, to a court</td></tr><tr><td>Who looks after it?</td><td>when a column is missing or renamed</td></tr></table></div>
<p>A slightly worse model that everybody understands is often the better choice.</p>
`,
      tip: 'Write down the criteria and their weight <b>before</b> you see the results.'
    }
  ],
  exercises: [
    {
      id: 'contest-1',
      title: 'Five models, one test',
      instructions: `<p>Predict <code>sold</code> in <code>h</code> (600 rows). Five models, <code>KFold(8, shuffle=True, random_state=1)</code>, MAE.</p>
<ol><li><code>E</code>: a DataFrame: one row per fold, columns <code>guess</code> (<code>DummyRegressor(strategy="median")</code>), <code>line</code> (<code>LinearRegression</code>), <code>knn</code> (scaled, 15 neighbours), <code>tree</code> (<code>max_depth=4, random_state=0</code>), <code>forest</code> (60 trees, <code>min_samples_leaf=3, random_state=0</code>). Values: MAE.</li><li><code>rank</code>: the names, from the best to the worst mean.</li><li><code>lead</code>: per fold: second-best minus best (Series). <code>clear</code>: <code>True</code> if its mean is larger than its standard deviation.</li><li><code>t</code>: a Series with the training time in seconds per model on all rows (<code>time.perf_counter</code>).</li><li><code>choice</code>: the model you would use, and <code>reason</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2171); _l, _q, _e, _f = _r.uniform(0, 10, 600), _r.uniform(2, 60, 600), _r.integers(0, 2, 600), _r.uniform(0, 30, 600)
h = _p.DataFrame({"light": _l.round(1), "price": _q.round(1), "eye_level": _e, "metres_from_door": _f.round(1), "sold": _n.maximum(0, 6 + 11 * ((_l > 4) & (_e == 1)) + 6 * (_q < 15) - .15 * _f + _r.normal(0, 3, 600)).round(0)})`,
      cells: [`import time
import numpy as np, pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeRegressor
X, y = h.drop(columns="sold"), h["sold"]`, ``, `choice, reason = "", ""`],
      goals: [
      { t: 'Same folds for all', py: `f_ = lambda m: -cross_val_score(m, X, y, cv=KFold(8, shuffle=True, random_state=1), scoring="neg_mean_absolute_error"); assert E.shape == (8, 5) and near(E["line"].tolist(), f_(LinearRegression()).tolist(), 1e-4) and near(E["tree"].tolist(), f_(DecisionTreeRegressor(max_depth=4, random_state=0)).tolist(), 1e-4) and near(E["knn"].tolist(), f_(make_pipeline(StandardScaler(), KNeighborsRegressor(15))).tolist(), 1e-4), "One <code>cross_val_score</code> per model, always with the same <code>cv</code>"` },
      { t: 'The ranking', py: `assert list(rank) == E.mean().sort_values().index.tolist() and rank[-1] == "guess", "<code>E.mean().sort_values().index</code>"` },
      { t: 'A clear lead?', py: `d_ = E[rank[1]] - E[rank[0]]; assert near(list(lead), d_.tolist()) and clear == bool(d_.mean() > d_.std()), "Second minus first, fold by fold"` },
      { t: 'Time', py: `assert len(t) == 5 and (t > 0).all() and t["forest"] > t["line"], "<code>time.perf_counter()</code> before and after <code>fit</code>"` },
      { t: 'Your decision', py: `assert choice in E.columns and len(reason) > 50, "Error, stability, time, clarity: what counts here?"` }
    ],
      hint: 'Put the models in a dictionary, then everything is a loop.',
      solution: `# %%
import time
import numpy as np, pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeRegressor
X, y = h.drop(columns="sold"), h["sold"]
# %%
models = {"guess": DummyRegressor(strategy="median"), "line": LinearRegression(),
          "knn": make_pipeline(StandardScaler(), KNeighborsRegressor(15)),
          "tree": DecisionTreeRegressor(max_depth=4, random_state=0),
          "forest": RandomForestRegressor(60, min_samples_leaf=3, random_state=0)}
cv = KFold(8, shuffle=True, random_state=1)
E = pd.DataFrame({k: -cross_val_score(m, X, y, cv=cv, scoring="neg_mean_absolute_error") for k, m in models.items()})
rank = E.mean().sort_values().index.tolist()
lead = E[rank[1]] - E[rank[0]]
clear = bool(lead.mean() > lead.std())
def seconds(m):
    start = time.perf_counter()
    m.fit(X, y)
    return time.perf_counter() - start

t = pd.Series({k: seconds(m) for k, m in models.items()})
print(rank, clear, t.round(3).to_dict())
E.agg(["mean", "std"]).T.round(2)
# %%
choice = "tree"
reason = "The tree is about as good as the forest, many times faster, and fits on a sheet of paper that the staff in the shop can read."`
    },
    {
      id: 'contest-2',
      title: '0.7412 against 0.7389',
      instructions: `<p>Model A has an AUC of 0.7412, model B 0.7389. The scatter between the folds is 0.03. A needs a graphics card, B runs in a spreadsheet. What do you recommend?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A, it is better', why: 'By 0.002, with a scatter of 0.03.' },
      { text: 'B. The difference is noise, the effort isn\'t', why: 'Yes. Say so openly: "Equally good within what we can measure."' },
      { text: 'Both, and take the mean', why: 'Then you have the effort of A and hardly any benefit.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What makes a comparison fair?', options: ['The same number of columns in all models', 'The same folds and a similar effort for all', 'The same computing time', 'The newest version of each'], answer: 1, explain: 'Otherwise you compare conditions, not models.' },
    { q: 'The mean lead is 0.004, the scatter of the difference 0.02. What do you call it?', options: ['A clear victory', 'A draw', 'An error', 'Overfitting'], answer: 1, explain: 'Then other criteria decide.' },
    { q: 'When are the criteria fixed?', options: ['After the results', 'Before anybody has seen the results', 'When the boss asks', 'Never'], answer: 1, explain: 'Otherwise you choose the criteria that suit your favourite.' }
  ],
  project:
  {
    id: 'contest-p',
    title: 'A contest on one page',
    instructions: `<p>You present the comparison of two models for "which delivery will be late?" to Milo and Rosa. Milo needs the answer at 6:30 in the morning, on his phone. Write the page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question and the action', placeholder: 'At 6:30, Milo ...', rows: 4 }, { label: 'The criteria with their weights, fixed beforehand', placeholder: 'Catches late deliveries: 50%, ...', rows: 4 }, { label: 'How the comparison was made', placeholder: 'the same ...', rows: 4 }, { label: 'The result in people\'s terms', placeholder: 'Of 10 late deliveries, A finds ...', rows: 4 }, { label: 'The recommendation, and what would change it', placeholder: 'We take ..., unless ...', rows: 4 }],
    checklist: ['The simple rule ("over 30 km and rain") is part of the comparison.', 'It says how much the results vary.'],
    model: `<p><b>Question:</b> At 6:30, Milo moves up to five deliveries to the second van. Which five?</p>
<p><b>Criteria:</b> finds late deliveries among the first five (50%), works even if the weather service fails (20%), can be explained in one sentence (20%), running costs (10%).</p>
<p><b>Comparison:</b> both models and the simple rule on the same 26 weeks, each time trained only on the weeks before.</p>
<p><b>Result:</b> of 10 late deliveries, the rule finds 4 among the first five, the logistic model 6, the forest 6 to 7. From week to week this varies by about 2, so there is no clear difference between the two models.</p>
<p><b>Recommendation:</b> the logistic model. It is clearly better than the rule, as good as the forest, and we can say for each delivery why it is on the list. If we get data on road works, we repeat the contest.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
