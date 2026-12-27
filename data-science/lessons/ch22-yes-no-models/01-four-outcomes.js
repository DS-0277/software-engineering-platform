window.LESSONS.push({
  id: 'four-outcomes',
  title: 'Four outcomes',
  summary: 'The confusion matrix, and why accuracy misleads.',
  sections: [
    {
      heading: 'Two ways to be right, two ways to be wrong',
      html: `
<p>Juno's camera looks at seedlings and says "sick" or "healthy". For each plant there are four possibilities:</p>
<div class="tbl"><table><tr><th></th><th>the model says sick</th><th>the model says healthy</th></tr><tr><td>really sick</td><td><b>found</b> (true positive, TP)</td><td><b>missed</b> (false negative, FN)</td></tr><tr><td>really healthy</td><td><b>false alarm</b> (false positive, FP)</td><td><b>rightly left alone</b> (true negative, TN)</td></tr></table></div>
<p>This table is called the <b>confusion matrix</b>. All measures of this chapter come from these four numbers.</p>
<div class="ds-slot" data-i="0"></div>
<p>Watch the order: scikit-learn sorts by 0 and 1, so the first number is TN.</p>
`,
      examples: [
        { caption: 'The matrix in Python', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.metrics import confusion_matrix
sick = np.array([1] * 5 + [0] * 15)
says = np.array([1, 1, 1, 1, 0] + [1, 1] + [0] * 13)
print(pd.crosstab(pd.Series(sick, name="really"), pd.Series(says, name="model")))
tn, fp, fn, tp = confusion_matrix(sick, says).ravel()
print(f"found {tp}, missed {fn}, false alarms {fp}, left alone {tn}")
print("accuracy:", (tp + tn) / 20)`, out: [{"k":"text","v":"model    0  1\nreally       \n0       13  2\n1        1  4\nfound 4, missed 1, false alarms 2, left alone 13\naccuracy: 0.85\n"}] }
      ]
    },
    {
      heading: 'Why accuracy misleads',
      html: `
<p><b>Accuracy</b> is the share of all correct answers. If only 1% of the plants are sick, "always healthy" reaches 99% and finds nobody. Accuracy counts both mistakes equally and is dominated by the frequent class.</p>
<p>So always say next to it: how good is the <b>simplest guess</b>? And look at the four numbers themselves.</p>
`
    },
    {
      heading: 'The two mistakes don\'t cost the same',
      html: `
<p>A missed sick plant infects the whole tray. A false alarm costs a minute of looking. In other cases it is the other way round: a customer wrongly locked out for fraud will be furious. Which mistake is worse isn't a question for the model. It is a question for those who live with the result.</p>
`,
      tip: 'Speak of plants, customers, parcels: "Out of 100 sick ones we find 80, and we look at 40 healthy ones in vain." Nobody remembers the words "false negative".'
    }
  ],
  exercises: [
    {
      id: 'four-outcomes-1',
      title: 'Count the four',
      instructions: `<p><code>d</code> holds 1,000 parcels: <code>damaged</code> (0/1, the truth) and <code>flag</code> (0/1, the model).</p>
<ol><li><code>tp</code>, <code>fp</code>, <code>fn</code>, <code>tn</code>: count them yourself, without scikit-learn.</li><li><code>accuracy</code> and <code>lazy</code>: the accuracy of "never damaged".</li><li><code>M</code>: the matrix as a DataFrame with <code>pd.crosstab</code> (rows <code>damaged</code>, columns <code>flag</code>).</li><li><code>by_size</code>: the share of the damaged parcels that were found, per <code>size</code> (Series).</li><li><code>cost</code>: a missed parcel costs $25, a false alarm $1.50. The total costs with the model. <code>cost_lazy</code>: without it.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2211); _z = _r.choice(["small", "medium", "large"], 1000, p=[.5, .3, .2]); _y = _r.random(1000) < _n.select([_z == "small", _z == "medium"], [.03, .06], .14); d = _p.DataFrame({"size": _z, "damaged": _y.astype(int), "flag": (_r.random(1000) < _n.where(_y, _n.select([_z == "small", _z == "medium"], [.45, .65], .85), .08)).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
d.head(3)`, ``],
      goals: [
      { t: 'The four numbers', py: `from sklearn.metrics import confusion_matrix
assert [tn, fp, fn, tp] == confusion_matrix(d.damaged, d.flag).ravel().tolist(), "<code>((d[\\"damaged\\"] == 1) &amp; (d[\\"flag\\"] == 1)).sum()</code>"` },
      { t: 'Accuracy, and the lazy way', py: `assert near(accuracy, (d.damaged == d.flag).mean()) and near(lazy, 1 - d.damaged.mean()) and lazy > accuracy, "Surprise: the lazy way is more often right."` },
      { t: 'As a table', py: `assert M.shape == (2, 2) and M.loc[1, 1] == tp and M.loc[1, 0] == fn, "<code>pd.crosstab(d[\\"damaged\\"], d[\\"flag\\"])</code>"` },
      { t: 'Who is found?', py: `assert near(by_size["large"], d[(d.damaged == 1) & (d["size"] == "large")].flag.mean()) and len(by_size) == 3, "Only the damaged ones, then <code>groupby(\\"size\\")[\\"flag\\"].mean()</code>"` },
      { t: 'In dollars', py: `assert near(cost, 25 * fn + 1.5 * fp) and near(cost_lazy, 25 * d.damaged.sum()) and cost < cost_lazy, "Without a model, all damaged ones are missed."` }
    ],
      hint: 'In the notebook, <code>&amp;</code> needs brackets around each condition.',
      solution: `# %%
import numpy as np, pandas as pd
# %%
y, f = d["damaged"] == 1, d["flag"] == 1
tp, fp = int((y & f).sum()), int((~y & f).sum())
fn, tn = int((y & ~f).sum()), int((~y & ~f).sum())
accuracy, lazy = (tp + tn) / len(d), 1 - y.mean()
M = pd.crosstab(d["damaged"], d["flag"])
by_size = d[y].groupby("size")["flag"].mean()
cost, cost_lazy = 25 * fn + 1.5 * fp, 25 * y.sum()
print(tp, fp, fn, tn, round(accuracy, 3), round(lazy, 3), cost, cost_lazy)
by_size.round(2)`
    },
    {
      id: 'four-outcomes-2',
      title: '99.2% correct',
      instructions: `<p>A model for fraud is right in 99.2% of the payments. 0.8% of the payments are fraud. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Never fraud" is also right in 99.2% of the cases. How much fraud does it find?', why: 'Yes. Without the four numbers, the statement is worthless.' },
      { text: 'It can\'t be, nobody reaches 99%', why: 'It is easy with rare events.' },
      { text: 'Excellent, almost no mistakes', why: 'Calculate what "never fraud" achieves.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is a false negative?', options: ['A healthy plant reported as sick', 'A sick plant reported as healthy', 'A healthy plant reported as healthy', 'A calculation error'], answer: 1, explain: 'It was missed.' },
    { q: '2% of parcels are damaged. How accurate is "never damaged"?', options: ['2%', '50%', '98%', 'It can\'t be known'], answer: 2, explain: 'And it finds nothing.' },
    { q: 'Who decides which mistake is worse?', options: ['The model', 'scikit-learn', 'The people who live with the consequences', 'The larger class'], answer: 2, explain: 'It is a question of values and costs, not of statistics.' }
  ],
  project:
  {
    id: 'four-outcomes-p',
    title: 'The camera in the greenhouse',
    instructions: `<p><code>g</code> holds 600 seedlings: <code>sick</code> (the truth, found out in the lab), <code>camera</code> (0/1) and <code>juno</code> (0/1, Juno's eye).</p>
<ol><li><code>counts(col)</code>: a dictionary with <code>found</code>, <code>missed</code>, <code>alarms</code>, <code>alone</code> for one of the two columns.</li><li><code>T</code>: a table with one row per judge (<code>camera</code>, <code>juno</code>) and the four columns, plus <code>accuracy</code>.</li><li><code>both</code>: a new judge: "sick" if <b>at least one</b> says so. <code>strict</code>: only if <b>both</b> say so. Add both to <code>g</code> and to <code>T</code>.</li><li>A missed plant costs $12 (the tray becomes infected), an alarm $0.80. Add <code>cost</code>. <code>cheapest</code>: the name of the cheapest judge.</li><li><code>advice</code>: for Rosa: which judge do you recommend, and what does it cost in extra work?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2212); _y = _r.random(600) < .12; g = _p.DataFrame({"plant": range(1, 601), "sick": _y.astype(int), "camera": (_r.random(600) < _n.where(_y, .78, .10)).astype(int), "juno": (_r.random(600) < _n.where(_y, .70, .03)).astype(int)})`,
    cells: [`import numpy as np, pandas as pd
g.head(3)`, ``, `advice = ""`],
    goals: [
    { t: 'The counting function', py: `y_ = g.sick == 1; c_ = counts("camera"); assert c_["found"] == (y_ & (g.camera == 1)).sum() and c_["missed"] == (y_ & (g.camera == 0)).sum() and c_["alarms"] == (~y_ & (g.camera == 1)).sum() and c_["alone"] == (~y_ & (g.camera == 0)).sum(), "Compare <code>g[col]</code> with <code>g[\\"sick\\"]</code>"` },
    { t: 'Four judges', py: `assert set(T.index) == {"camera", "juno", "both", "strict"} and T.loc["both", "found"] >= T.loc[["camera", "juno"], "found"].max() and T.loc["strict", "alarms"] <= T.loc[["camera", "juno"], "alarms"].min(), "<code>both</code>: at least one says sick. <code>strict</code>: both do."
assert near(T.loc["juno", "accuracy"], (g.juno == g.sick).mean()), "(found + alone) / 600"` },
    { t: 'The costs', py: `assert near(T["cost"].tolist(), (12 * T["missed"] + .8 * T["alarms"]).tolist()) and cheapest == T["cost"].idxmin(), "<code>T[\\"cost\\"].idxmin()</code>"` },
    { t: 'The advice', py: `assert len(advice) > 80 and any(c.isdigit() for c in advice), "Plants found, false alarms, dollars"` }
  ],
    hint: '<code>g["both"] = ((g["camera"] == 1) | (g["juno"] == 1)).astype(int)</code>',
    solution: `# %%
import numpy as np, pandas as pd
# %%
def counts(col):
    y, f = g["sick"] == 1, g[col] == 1
    return {"found": int((y & f).sum()), "missed": int((y & ~f).sum()), "alarms": int((~y & f).sum()), "alone": int((~y & ~f).sum())}

g["both"] = ((g["camera"] == 1) | (g["juno"] == 1)).astype(int)
g["strict"] = ((g["camera"] == 1) & (g["juno"] == 1)).astype(int)
T = pd.DataFrame({c: counts(c) for c in ["camera", "juno", "both", "strict"]}).T
T["accuracy"] = (T["found"] + T["alone"]) / len(g)
T["cost"] = 12 * T["missed"] + 0.8 * T["alarms"]
cheapest = T["cost"].idxmin()
T.round(3)
# %%
b = T.loc["both"]
advice = f"Let the camera and Juno look, and check every plant that at least one of them suspects. This finds {b['found']:.0f} of {b['found'] + b['missed']:.0f} sick plants. The price is {b['alarms']:.0f} healthy plants checked in vain, but at \${b['cost']:.0f} it is the cheapest way. It isn't the one with the highest accuracy."`
  }
});
