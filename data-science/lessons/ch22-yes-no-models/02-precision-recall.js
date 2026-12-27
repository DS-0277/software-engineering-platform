window.LESSONS.push({
  id: 'precision-recall',
  title: 'Precision and recall',
  summary: 'Catching more, or crying wolf less.',
  sections: [
    {
      heading: 'Two questions',
      html: `
<ul><li><b>Recall:</b> of all the sick ones, how many do we find? TP / (TP + FN)</li><li><b>Precision:</b> of all those we report, how many are really sick? TP / (TP + FP)</li></ul>
<p>Both sides have further names: recall is also called sensitivity. <b>Specificity</b> is the share of healthy ones who are rightly left alone.</p>
`
    },
    {
      heading: 'The threshold connects them',
      html: `
<p>Most models don't say yes or no, but give a number between 0 and 1. You make the decision with a threshold. The usual 0.5 is only a habit.</p>
<p>Lower the threshold: more is found, with more false alarms. Raise it: fewer alarms, but more are missed. You can't have both for free.</p>
<div class="ds-slot" data-i="0"></div>
<p>With 0.5, this model hardly reports anybody. This isn't a fault: only few customers have a chance of leaving of more than one half.</p>
`,
      examples: [
        { caption: 'The same model, three thresholds', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
p = LogisticRegression(max_iter=2000).fit(a, ya).predict_proba(b)[:, 1]
for t in [0.5, 0.2, 0.1]:
    f = p >= t
    print(f"threshold {t}: {f.sum():>3} reported, precision {precision_score(yb, f):.0%}, recall {recall_score(yb, f):.0%}")`, out: [{"k":"text","v":"threshold 0.5:  11 reported, precision 45%, recall 3%\nthreshold 0.2: 179 reported, precision 26%, recall 29%\nthreshold 0.1: 524 reported, precision 19%, recall 65%\n"}] }
      ]
    },
    {
      heading: 'One number for both?',
      html: `
<p><b>F1</b> is a mean of precision and recall that is only high if both are high: 2 · P · R / (P + R). It is handy for a quick comparison, but it assumes that both count equally. Whenever you know the costs, use them instead (Lesson 22.5).</p>
<p>Often there is a <b>limited number of places</b>: Ida can phone 50 people. Then the right measure is <b>precision at 50</b>: how many of the 50 with the highest score really want to leave?</p>
`,
      tip: 'Always report precision and recall together. Each one alone can be driven to 100% with a trick: report everybody, or only the surest one.'
    }
  ],
  exercises: [
    {
      id: 'precision-recall-1',
      title: 'By hand and by threshold',
      instructions: `<p><code>d</code> holds 2,000 customers: <code>score</code> (from a model, 0 to 1) and <code>left</code> (0/1).</p>
<ol><li><code>pr(t)</code>: returns (precision, recall) for the rule <code>score &gt;= t</code>. If nobody is reported, the precision should be <code>nan</code>.</li><li><code>C</code>: a DataFrame with the columns <code>t</code>, <code>precision</code>, <code>recall</code> for t = 0.05, 0.10, ..., 0.90.</li><li><code>t80</code>: the <b>largest</b> threshold in <code>C</code> with a recall of at least 80%. <code>p80</code>: its precision.</li><li><code>best_f1</code>: the threshold in <code>C</code> with the largest F1.</li><li><code>p_at_50</code>: the precision among the 50 highest scores.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2221); _z = _r.normal(-2.4, 1.3, 2000); d = _p.DataFrame({"score": (1 / (1 + _n.exp(-_z))).round(4), "left": (_r.random(2000) < 1 / (1 + _n.exp(-_z))).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
d.describe().round(3)`, ``],
      goals: [
      { t: 'Precision and recall', py: `from sklearn.metrics import precision_score, recall_score
assert near(list(pr(.3)), [precision_score(d.left, d.score >= .3), recall_score(d.left, d.score >= .3)]) and np.isnan(pr(1.01)[0]), "TP / reported, TP / all who left"` },
      { t: 'For many thresholds', py: `assert len(C) == 18 and near(C["recall"].iloc[0], pr(.05)[1]) and (C["recall"].diff().dropna() <= 0).all(), "<code>np.arange(0.05, 0.91, 0.05)</code>"` },
      { t: 'Four out of five', py: `q = C[C["recall"] >= .8].iloc[-1]; assert near(t80, q["t"]) and near(p80, q["precision"]), "The recall falls with the threshold: take the last row that is still above 80%."` },
      { t: 'F1', py: `f_ = 2 * C["precision"] * C["recall"] / (C["precision"] + C["recall"]); assert near(best_f1, C.loc[f_.idxmax(), "t"]), "2 · P · R / (P + R)"` },
      { t: 'The top fifty', py: `assert near(p_at_50, d.nlargest(50, "score").left.mean(), .021), "<code>d.nlargest(50, \\"score\\")[\\"left\\"].mean()</code>"` }
    ],
      hint: '<code>f = d["score"] &gt;= t</code>, <code>tp = (f &amp; (d["left"] == 1)).sum()</code>',
      solution: `# %%
import numpy as np, pandas as pd
# %%
y = d["left"] == 1
def pr(t):
    f = d["score"] >= t
    tp = (f & y).sum()
    return (tp / f.sum() if f.any() else np.nan), tp / y.sum()

C = pd.DataFrame([(t, *pr(t)) for t in np.arange(0.05, 0.91, 0.05).round(2)], columns=["t", "precision", "recall"])
q = C[C["recall"] >= 0.8].iloc[-1]
t80, p80 = q["t"], q["precision"]
f1 = 2 * C["precision"] * C["recall"] / (C["precision"] + C["recall"])
best_f1 = C.loc[f1.idxmax(), "t"]
p_at_50 = d.nlargest(50, "score")["left"].mean()
print(t80, round(p80, 2), best_f1, p_at_50)
C.iloc[::3].round(2)`
    },
    {
      id: 'precision-recall-2',
      title: 'Which one matters more?',
      instructions: `<p>A test for a dangerous plant disease. Whoever is reported goes to a second, exact test for $3. A missed one infects a whole greenhouse. What do you aim for?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Equal precision and recall', why: 'The costs are far from equal.' },
      { text: 'High precision: no false alarms, please', why: 'A false alarm only costs $3.' },
      { text: 'High recall: better to test a few too many', why: 'Yes. The second test sorts out the false alarms.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Of 40 reported customers, 10 really leave. In total, 25 leave. What are precision and recall?', options: ['40% and 25%', '25% and 40%', '10% and 40%', '25% and 62%'], answer: 1, explain: '10 of 40 reported, 10 of 25 leavers.' },
    { q: 'You lower the threshold. What happens to recall?', options: ['It rises or stays the same', 'It falls', 'It is always 100%', 'Nothing'], answer: 0, explain: 'More are reported, so more are found.' },
    { q: 'Ida has 50 calls. Which measure fits?', options: ['Accuracy', 'Precision at 50', 'F1 at threshold 0.5', 'R²'], answer: 1, explain: 'Places are limited, so what counts is who gets them.' }
  ],
  project:
  {
    id: 'precision-recall-p',
    title: 'Fifty calls a week',
    instructions: `<p>Ida phones 50 subscribers a week. Without a model she would pick by lot, or by the rule "at least 2 late deliveries".</p>
<ol><li>Split as in the lesson (<code>test_size=0.4, random_state=0, stratify</code>), train a <code>LogisticRegression(max_iter=2000)</code> on the same columns. <code>b</code> gets the column <code>score</code>, <code>left</code> too.</li><li><code>P50</code>: a Series with the precision at 50 for <code>lot</code> (the overall share of leavers in <code>b</code>), <code>rule</code> (the 50 with the most <code>late_deliveries</code>; with ties, more <code>skipped_boxes</code> first) and <code>model</code>.</li><li><code>lift</code>: how many times better is the model than the lot?</li><li><code>K</code>: a DataFrame, index 25, 50, 100, 200, 400: <code>precision</code> and <code>recall</code> for so many calls with the model.</li><li><code>need</code>: how many calls (in steps of 10, up to 1,600) are needed to reach half of those who leave?</li><li><code>mail</code>: tell Ida in two sentences what to expect from 50 calls.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)`, ``, `mail = ""`],
    goals: [
    { t: 'Scores for the test part', py: `a_, b_, u_, v_ = train_test_split(X, s.left, test_size=.4, random_state=0, stratify=s.left); p_ = LogisticRegression(max_iter=2000).fit(a_, u_).predict_proba(b_)[:, 1]; assert len(b) == 1600 and near(b["score"].mean(), p_.mean(), .002) and near(b["left"].mean(), v_.mean()), "<code>b = b.assign(score=..., left=yb)</code>"` },
    { t: 'Three ways to choose fifty', py: `assert near(P50["lot"], b.left.mean()) and near(P50["rule"], b.sort_values(["late_deliveries", "skipped_boxes"], ascending=False).head(50).left.mean(), .05) and near(P50["model"], b.nlargest(50, "score").left.mean(), .021) and near(lift, P50["model"] / P50["lot"]), "<code>b.nlargest(50, \\"score\\")[\\"left\\"].mean()</code>"` },
    { t: 'More calls', py: `q = b.nlargest(200, "score").left; assert K.index.tolist() == [25, 50, 100, 200, 400] and near(K.loc[200, "precision"], q.mean(), .006) and near(K.loc[200, "recall"], q.sum() / b.left.sum(), .02), "Precision: hits / calls. Recall: hits / all who leave."` },
    { t: 'Half of them', py: `z_ = b.sort_values("score", ascending=False).left.cumsum().to_numpy(); assert abs(need - next(k for k in range(10, 1601, 10) if z_[k - 1] >= b.left.sum() / 2)) <= 10, "<code>cumsum()</code> of the sorted leavers"` },
    { t: 'The mail', py: `assert len(mail) > 80 and any(c.isdigit() for c in mail), "In people: \\"about 20 of your 50 calls ...\\""` }
  ],
    hint: 'Sort by score once, then everything is <code>cumsum</code>.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
# %%
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
m = LogisticRegression(max_iter=2000).fit(a, ya)
b = b.assign(score=m.predict_proba(b)[:, 1], left=yb).sort_values("score", ascending=False)
P50 = pd.Series({"lot": b["left"].mean(),
                 "rule": b.sort_values(["late_deliveries", "skipped_boxes"], ascending=False).head(50)["left"].mean(),
                 "model": b.head(50)["left"].mean()})
lift = P50["model"] / P50["lot"]
hits = b["left"].cumsum().to_numpy()
K = pd.DataFrame({"precision": [hits[k - 1] / k for k in [25, 50, 100, 200, 400]],
                  "recall": [hits[k - 1] / hits[-1] for k in [25, 50, 100, 200, 400]]}, index=[25, 50, 100, 200, 400])
need = next(k for k in range(10, 1601, 10) if hits[k - 1] >= hits[-1] / 2)
print(P50.round(2).to_dict(), round(lift, 1), need)
K.round(2)
# %%
mail = f"Of 50 calls, about {50 * P50['model']:.0f} will reach somebody who really wants to leave; by lot it would be {50 * P50['lot']:.0f}. The other {50 - 50 * P50['model']:.0f} would have stayed anyway, so make it a friendly call and not an emergency."`
  }
});
