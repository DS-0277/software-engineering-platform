window.LESSONS.push({
  id: 'roc-curves',
  title: 'ROC and precision-recall curves',
  summary: 'Reading them, and which one to trust.',
  sections: [
    {
      heading: 'All thresholds at once',
      html: `
<p>Precision and recall belong to one threshold. If you want to compare models without choosing one, draw a curve through <b>all</b> of them.</p>
<ul><li><b>ROC curve:</b> upwards the recall, to the right the share of the healthy ones who get a false alarm. The diagonal is guessing.</li><li><b>Precision-recall curve:</b> to the right the recall, upwards the precision. Guessing is a horizontal line at the share of the yes cases.</li></ul>
`
    },
    {
      heading: 'AUC in words',
      html: `
<p>The <b>area under the ROC curve</b> (AUC) has a simple meaning: take one yes case and one no case by lot. The AUC is the chance that the model gives the yes case the higher score. 0.5 is a coin, 1.0 perfect.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The AUC is a contest of pairs', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score
rng = np.random.default_rng(223)
y = (rng.random(5000) < 0.1).astype(int)
score = rng.normal(1.2 * y, 1)
yes, no = rng.choice(score[y == 1], 20000), rng.choice(score[y == 0], 20000)
print("yes case has the higher score:", (yes > no).mean().round(3))
print("AUC:                          ", round(float(roc_auc_score(y, score)), 3))`, out: [{"k":"text","v":"yes case has the higher score: 0.789\nAUC:                           0.781\n"}] }
      ]
    },
    {
      heading: 'Which curve can you trust?',
      html: `
<p>With rare events, the ROC curve looks rosy. "Only 5% false alarms" sounds good, but 5% of 100,000 healthy ones are 5,000 people. The precision-recall curve shows this at once.</p>
<div class="ds-slot" data-i="0"></div>
<p><b>Average precision</b> is the area under the precision-recall curve. Compare it with the share of the yes cases, not with 0.5.</p>
`,
      examples: [
        { caption: 'The same scores, a rarer event', kind: 'cell', lang: 'python', code: `for share in [0.5, 0.1, 0.01]:
    y = (rng.random(200_000) < share).astype(int)
    score = rng.normal(1.2 * y, 1)
    print(f"{share:>4.0%} yes cases: AUC {roc_auc_score(y, score):.2f}, average precision {average_precision_score(y, score):.2f}")`, out: [{"k":"text","v":" 50% yes cases: AUC 0.80, average precision 0.80\n 10% yes cases: AUC 0.80, average precision 0.36\n  1% yes cases: AUC 0.80, average precision 0.06\n"}] }
      ]
    },
    {
      heading: 'What a curve hides',
      html: `
<p>A model with the higher AUC may be worse exactly <b>where you use it</b>: at the top 50. And the AUC says nothing about whether the percentages are right. For this, see the next lesson.</p>
`,
      tip: 'Curves for choosing the model, a threshold for working with it. Nobody works with an AUC.'
    }
  ],
  exercises: [
    {
      id: 'roc-curves-1',
      title: 'Draw it yourself',
      instructions: `<p><code>y</code> (0/1) and <code>score</code> hold 1,000 cases.</p>
<ol><li><code>roc</code>: a DataFrame with <code>t</code>, <code>tpr</code> (recall) and <code>fpr</code> (false alarms / all no cases) for all thresholds from <code>np.linspace(1, 0, 101)</code> (rule: <code>score &gt;= t</code>).</li><li><code>area</code>: the area under your curve by the trapezoid rule (<code>np.trapezoid(tpr, fpr)</code>).</li><li><code>pairs</code>: the share of <b>all</b> pairs (yes, no) in which the yes case has the higher score. Ties count one half.</li><li>Draw the curve with the diagonal.</li><li><code>other</code>: the scores <code>score2</code> of a second model have a similar AUC. <code>top</code>: a dictionary with the precision among the top 30 for <code>score</code> and <code>score2</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
_r = _n.random.default_rng(2231); y = (_r.random(1000) < .15).astype(int); score = (1 / (1 + _n.exp(-_r.normal(1.3 * y - 1.2, 1)))).round(3); score2 = (1 / (1 + _n.exp(-(_n.where((y == 1) & (_r.random(1000) < .3), 3.2, .85 * y) - 1.2 + _r.normal(0, 1, 1000))))).round(3)`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.metrics import roc_auc_score
print(roc_auc_score(y, score).round(3), roc_auc_score(y, score2).round(3))`, ``],
      goals: [
      { t: 'A hundred points', py: `assert len(roc) == 101 and near(roc["tpr"].iloc[60], (score[y == 1] >= roc["t"].iloc[60]).mean(), .02) and near(roc["fpr"].iloc[60], (score[y == 0] >= roc["t"].iloc[60]).mean(), .02), "tpr: only the yes cases. fpr: only the no cases."` },
      { t: 'The area', py: `assert near(area, roc_auc_score(y, score), .01), "<code>np.trapezoid(roc[\\"tpr\\"], roc[\\"fpr\\"])</code>"` },
      { t: 'All pairs', py: `assert near(pairs, roc_auc_score(y, score), 1e-6), "<code>score[y == 1][:, None] &gt; score[y == 0]</code> gives a table of all pairs."` },
      { t: 'The picture', py: `assert any(len(q.lines) >= 2 for q in axes), "Curve and diagonal: <code>ax.plot([0, 1], [0, 1])</code>"` },
      { t: 'Where it counts', py: `p_ = lambda z: y[np.argsort(-z, kind="stable")[:30]].mean(); assert near(top["score"], p_(score), .07) and near(top["score2"], p_(score2), .07) and top["score2"] > top["score"], "The highest 30 scores: <code>np.argsort(-score)[:30]</code>"` }
    ],
      hint: '<code>wins = (yes[:, None] &gt; no).mean() + 0.5 * (yes[:, None] == no).mean()</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.metrics import roc_auc_score
# %%
yes, no = score[y == 1], score[y == 0]
roc = pd.DataFrame([(t, (yes >= t).mean(), (no >= t).mean()) for t in np.linspace(1, 0, 101)], columns=["t", "tpr", "fpr"])
area = np.trapezoid(roc["tpr"], roc["fpr"])
pairs = (yes[:, None] > no).mean() + 0.5 * (yes[:, None] == no).mean()
def precision_at(z, k=30):
    return y[np.argsort(-z, kind="stable")[:k]].mean()

top = {"score": precision_at(score), "score2": precision_at(score2)}
fig, ax = plt.subplots(figsize=(4.4, 4))
ax.plot(roc["fpr"], roc["tpr"]); ax.plot([0, 1], [0, 1], "--", color="gray")
ax.set_xlabel("false alarms (share of the no cases)"); ax.set_ylabel("recall")
area, pairs, top, roc_auc_score(y, score2)`
    },
    {
      id: 'roc-curves-2',
      title: 'AUC 0.95 for rare fraud',
      instructions: `<p>1 in 1,000 payments is fraud. The model has an AUC of 0.95. Is a reported payment probably fraud?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, never', why: 'At a very high threshold the precision may be good.' },
      { text: 'Yes, in 95% of the cases', why: 'The AUC compares pairs. It says nothing about the reported ones.' },
      { text: 'This can\'t be seen from the AUC. The precision may be only a few percent', why: 'Yes. With so few cases, even a few false alarms per hundred outnumber them. Ask for the precision.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does an AUC of 0.8 mean?', options: ['80% of the answers are right', 'In 80% of the pairs of one yes and one no case, the yes case has the higher score', '80% of the yes cases are found', 'The precision is 80%'], answer: 1, explain: 'It is only about the order.' },
    { q: 'Which curve shows the problem of rare events more clearly?', options: ['ROC', 'Precision-recall', 'Both equally', 'Neither'], answer: 1, explain: 'It compares the hits with all those reported.' },
    { q: 'What is the average precision of pure guessing if 3% are yes cases?', options: ['0.5', 'About 0.03', '0', '0.97'], answer: 1, explain: 'So 0.3 would already be ten times better than guessing.' }
  ],
  project:
  {
    id: 'roc-curves-p',
    title: 'Two models, one question',
    instructions: `<p>Two models for "which seedlings will get mildew?" with the scores <code>A</code> and <code>B</code> in the table <code>m</code> (3,000 plants, <code>mildew</code> 0/1). Juno can treat 60 plants a week. Is the model with the better AUC the better one for Juno?</p>
<ol><li><code>T</code>: a table: rows <code>A</code>, <code>B</code>; columns <code>auc</code>, <code>ap</code> (average precision), <code>p60</code> (precision in the top 60), <code>r60</code> (recall in the top 60).</li><li><code>boot</code>: 500 bootstrap samples (<code>m.sample(len(m), replace=True, random_state=i)</code>): the difference <code>p60</code> of B minus A. <code>ci</code>: its 95% range.</li><li>Draw both precision-recall curves in one axes (<code>precision_recall_curve</code>).</li><li><code>answer</code>: which model for Juno? Which one if she could treat 1,000 plants (look at the recall there: <code>r1000</code>, a dictionary)?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2232); _y = _r.random(3000) < .1; _h = _r.random(3000) < .4; m = _p.DataFrame({"mildew": _y.astype(int), "A": (_r.normal(1.35 * _y, 1)).round(3), "B": (_r.normal(_n.where(_y & _h, 2.9, 0), 1)).round(3)})`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.metrics import average_precision_score, precision_recall_curve, roc_auc_score
m.head(3)`, ``, `answer = ""`],
    goals: [
    { t: 'Four measures', py: `q = m.nlargest(60, "B").mildew; assert near(T.loc["A", "auc"], roc_auc_score(m.mildew, m.A)) and near(T.loc["B", "ap"], average_precision_score(m.mildew, m.B)) and near(T.loc["B", "p60"], q.mean(), .02) and near(T.loc["B", "r60"], q.sum() / m.mildew.sum(), .01), "<code>m.nlargest(60, name)[\\"mildew\\"]</code>"
assert T.loc["A", "auc"] > T.loc["B", "auc"] and T.loc["B", "p60"] > T.loc["A", "p60"], "The two measures disagree."` },
    { t: 'Is it more than chance?', py: `assert len(boot) == 500 and near(np.mean(boot), T.loc["B", "p60"] - T.loc["A", "p60"], .06) and ci[0] < ci[1] and near(ci[0], np.quantile(boot, .025), .02), "<code>np.quantile(boot, [0.025, 0.975])</code>"` },
    { t: 'The curves', py: `assert any(len(q.lines) >= 2 for q in axes), "<code>p, r, _ = precision_recall_curve(m[\\"mildew\\"], m[\\"A\\"])</code>"` },
    { t: 'The answer', py: `r_ = {k: m.nlargest(1000, k).mildew.sum() / m.mildew.sum() for k in "AB"}; assert near(r1000["A"], r_["A"], .02) and near(r1000["B"], r_["B"], .02) and len(answer) > 60, "Recall among the top 1,000"` }
  ],
    hint: 'Write <code>top(d, name, k)</code> first, then you can use it in the bootstrap.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from sklearn.metrics import average_precision_score, precision_recall_curve, roc_auc_score
# %%
def top(d, name, k):
    return d.nlargest(k, name)["mildew"]

y = m["mildew"]
T = pd.DataFrame({n: {"auc": roc_auc_score(y, m[n]), "ap": average_precision_score(y, m[n]),
                      "p60": top(m, n, 60).mean(), "r60": top(m, n, 60).sum() / y.sum()} for n in ["A", "B"]}).T
boot = []
for i in range(500):
    d = m.sample(len(m), replace=True, random_state=i)
    boot.append(top(d, "B", 60).mean() - top(d, "A", 60).mean())
ci = np.quantile(boot, [0.025, 0.975])
r1000 = {n: top(m, n, 1000).sum() / y.sum() for n in ["A", "B"]}
fig, ax = plt.subplots(figsize=(5, 3.4))
for n in ["A", "B"]:
    p, r, _ = precision_recall_curve(y, m[n])
    ax.plot(r, p, label=n)
ax.set_xlabel("recall"); ax.set_ylabel("precision"); ax.legend()
print(ci.round(2), r1000)
T.round(2)
# %%
answer = f"For 60 treatments a week, B: {T.loc['B', 'p60']:.0%} of the treated plants are really at risk, with A only {T.loc['A', 'p60']:.0%}, although A has the better AUC. If Juno could treat 1,000 plants, A would find more of them ({r1000['A']:.0%} instead of {r1000['B']:.0%})."`
  }
});
