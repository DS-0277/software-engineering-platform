window.LESSONS.push({
  id: 'fairness',
  title: 'Fair to whom?',
  summary: 'Group error rates, and definitions of fairness that conflict.',
  sections: [
    {
      heading: 'The same model, different mistakes',
      html: `
<p>Fern & Field offers purchase on invoice. A model decides who may use it. On average, it makes few mistakes. But for whom?</p>
<p>Take two groups (for example new and old parts of the town). You can compare:</p>
<ul><li><b>Share of approvals:</b> do both get a yes equally often?</li><li><b>Recall:</b> of those who would pay reliably, how many get a yes? (equal chance)</li><li><b>Precision:</b> of those with a yes, how many really pay? (the yes means the same)</li></ul>
<p>All three sound fair. The bad news: if the two groups pay with different frequency on average, you <b>can't</b> have all three at the same time, except with a perfect model. This isn't a weakness of the software, it is arithmetic.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Three yardsticks', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(235)
n = 20_000
group = rng.choice(["A", "B"], n)
pays = rng.random(n) < np.where(group == "A", 0.8, 0.6)
score = 1 / (1 + np.exp(-(np.where(group == "A", 1.4, 0.4) + np.where(pays, 0.7, -0.9) + rng.normal(0, 1, n))))
d = pd.DataFrame({"group": group, "pays": pays, "yes": score > 0.7})
print(pd.DataFrame({"approved": d.groupby("group")["yes"].mean(),
                    "recall": d[d["pays"]].groupby("group")["yes"].mean(),
                    "precision": d[d["yes"]].groupby("group")["pays"].mean()}).round(2))`, out: [{"k":"text","v":"       approved  recall  precision\ngroup                             \nA          0.79     0.9       0.91\nB          0.40     0.6       0.92\n"}] }
      ]
    },
    {
      heading: '"Then we just leave out the group"',
      html: `
<p>This hardly helps. The postcode, the first name, the device or the shopping times reveal the group (<b>proxies</b>). And without the column, you can't even <b>check</b> whether the model is unfair. So: usually don't use it for the decision, but for the check. (Whether you may store it is decided by the law. In the EU there are strict rules for sensitive data.)</p>
`
    },
    {
      heading: 'Where unfairness comes from',
      html: `
<ol><li><b>The label.</b> If B was checked more often in the past, more was found in B. The model learns the checking and not the behaviour.</li><li><b>The data.</b> If there are only 40 cases from B, the model works badly there.</li><li><b>The target.</b> "Costs" instead of "need for help" favours those who could already afford help before.</li><li><b>The use.</b> A tool for good decisions becomes an excuse: "The computer says no."</li></ol>
`
    },
    {
      heading: 'A decision for people',
      html: `
<p>Which yardstick is right depends on the case: with a help offer, equal chance counts, with a danger warning perhaps equal precision. Decide it <b>openly</b>, with those affected, before the numbers are on the table. And give everybody a way to have a decision checked by a person.</p>
`,
      tip: 'Write the sentence: "We have decided on ... because ..., and accept that ...". If you can\'t finish it, the model shouldn\'t be used yet.'
    }
  ],
  exercises: [
    {
      id: 'fairness-1',
      title: 'Measure by group',
      instructions: `<p><code>d</code> holds 6,000 applications: <code>group</code> (A, B), <code>score</code>, <code>pays</code> (0/1).</p>
<ol><li><code>rates(t)</code>: for the same threshold <code>t</code> for everybody: a DataFrame (index = group) with <code>approved</code>, <code>recall</code>, <code>precision</code>.</li><li><code>R</code>: <code>rates(0.6)</code>. <code>gap</code>: the difference in recall (A minus B).</li><li><code>t_b</code>: the threshold for B (in steps of 0.01 from 0.01 to 0.99) for which B's recall comes closest to A's (A stays at 0.6).</li><li><code>after</code>: a DataFrame as in 1, with 0.6 for A and <code>t_b</code> for B.</li><li><code>price</code>: how many <b>more</b> unpaid invoices in B does this mean (approved but <code>pays</code> = 0)?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2351); _g = _r.choice(["A", "B"], 6000, p=[.6, .4]); _y = _r.random(6000) < _n.where(_g == "A", .8, .62); d = _p.DataFrame({"group": _g, "score": (1 / (1 + _n.exp(-(_n.where(_g == "A", .9, -.1) + _n.where(_y, .6, -.9) + _r.normal(0, .9, 6000))))).round(3), "pays": _y.astype(int)})`,
      cells: [`import numpy as np, pandas as pd
d.head(3)`, ``],
      goals: [
      { t: 'Three rates per group', py: `q = d[d.group == "B"]; f_ = q.score >= .5; w_ = rates(.5); assert near(w_.loc["B", "approved"], f_.mean()) and near(w_.loc["B", "recall"], f_[q.pays == 1].mean()) and near(w_.loc["B", "precision"], q.pays[f_].mean()), "Recall: among those who pay. Precision: among those approved."` },
      { t: 'The same threshold isn\'t the same chance', py: `f_ = d.score >= .6; r_ = lambda g: f_[(d.group == g) & (d.pays == 1)].mean(); assert near(R.loc["A", "recall"], r_("A")) and near(gap, r_("A") - r_("B")) and gap > .1, "<code>R.loc[\\"A\\", \\"recall\\"] - R.loc[\\"B\\", \\"recall\\"]</code>"` },
      { t: 'A threshold for B', py: `z_ = d.score[(d.group == "B") & (d.pays == 1)]; k_ = min(np.arange(.01, 1, .01), key=lambda t: abs((z_ >= t).mean() - R.loc["A", "recall"])); assert abs(t_b - k_) < .011 and abs(after.loc["B", "recall"] - after.loc["A", "recall"]) < .02, "<code>min(np.arange(0.01, 1, 0.01), key=...)</code>"` },
      { t: 'The price', py: `q = d[(d.group == "B") & (d.pays == 0)]; assert abs(price - ((q.score >= t_b).sum() - (q.score >= .6).sum())) <= 1 and after.loc["B", "precision"] < R.loc["B", "precision"], "Count the approved ones who don't pay, before and after"` }
    ],
      hint: 'Write a helper <code>table(yes)</code> that takes a column of True and False.',
      solution: `# %%
import numpy as np, pandas as pd
# %%
def table(yes):
    pays = d["pays"] == 1
    return pd.DataFrame({"approved": yes.groupby(d["group"]).mean(), "recall": yes[pays].groupby(d["group"]).mean(),
                         "precision": pays[yes].groupby(d["group"]).mean()})
def rates(t):
    return table(d["score"] >= t)

R = rates(0.6)
gap = R.loc["A", "recall"] - R.loc["B", "recall"]
good_b = d.loc[(d["group"] == "B") & (d["pays"] == 1), "score"]
t_b = min(np.arange(0.01, 1, 0.01).round(2), key=lambda t: abs((good_b >= t).mean() - R.loc["A", "recall"]))
after = table(d["score"] >= np.where(d["group"] == "A", 0.6, t_b))
bad_b = d.loc[(d["group"] == "B") & (d["pays"] == 0), "score"]
price = int((bad_b >= t_b).sum() - (bad_b >= 0.6).sum())
print(round(gap, 2), t_b, price)
pd.concat({"before": R, "after": after}).round(2)`
    },
    {
      id: 'fairness-2',
      title: 'A fair hiring model?',
      instructions: `<p>"Our model learned from 10 years of hiring decisions. The gender isn't in it, so it is neutral." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, what isn\'t in it can\'t have an effect', why: 'Hobbies, gaps in the CV and first names are in it.' },
      { text: 'It has learned the old decisions, with all their preferences, and proxies reveal the gender', why: 'Yes. The target itself is the problem. Check the results by group before anybody uses it.' },
      { text: 'Take 20 years, then it evens out', why: 'Older decisions are hardly fairer.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Two groups repay with different frequency. What is impossible with an imperfect model?', options: ['Checking the recall per group', 'The same approval rate, recall and precision for both, all at once', 'One threshold for all', 'Better data'], answer: 1, explain: 'You have to choose.' },
    { q: 'Why isn\'t it enough to leave out the group column?', options: ['The software needs it', 'Other columns reveal the group, and without it you can\'t check anything', 'The model then gets too accurate', 'It is enough'], answer: 1, explain: 'Proxies are everywhere.' },
    { q: '"More was found where more was checked." What does a model learn from this?', options: ['Where the most damage is', 'Where the most checks were', 'Nothing', 'The truth, only more slowly'], answer: 1, explain: 'The label itself is distorted.' }
  ],
  project:
  {
    id: 'fairness-p',
    title: 'Checked more often',
    instructions: `<p>In the depot, parcels are opened to find damage. From district B, five times as many were opened as from A. The table <code>k</code> contains <code>district</code>, <code>size_l</code>, <code>opened</code> (0/1), <code>damage_found</code> (0/1, only possible if opened), <code>damaged</code> (the truth, which nobody knows in real life).</p>
<ol><li><code>seen</code>: the share with <code>damage_found</code> per district. <code>truth</code>: the share really <code>damaged</code>.</li><li><code>m</code>: a <code>LogisticRegression</code> on <code>size_l</code> and <code>is_b</code>, target <code>damage_found</code>. <code>ratio</code>: its mean chance in B divided by the one in A.</li><li>A loop: with this model, the 20% parcels with the highest chance would be opened next. <code>next_b</code>: the share of B parcels among them. <code>real_b</code>: the share of B among <b>all</b> parcels.</li><li><code>better</code>: train the same model only on the opened parcels. <code>ratio2</code>: B to A as in 2 (predict for all parcels). Close to 1?</li><li><code>lesson_learned</code>: two sentences: what did the first model learn, and what should the depot do from now on?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2352); _b = _r.random(12000) < .4; _s = _r.gamma(3, 6, 12000); _y = _r.random(12000) < 1 / (1 + _n.exp(2.6 - .03 * _s)); _o = _r.random(12000) < _n.where(_b, .5, .1); k = _p.DataFrame({"district": _n.where(_b, "B", "A"), "size_l": _s.round(1), "opened": _o.astype(int), "damage_found": (_o & _y).astype(int), "damaged": _y.astype(int)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
k["is_b"] = (k["district"] == "B").astype(int)
cols = ["size_l", "is_b"]`, ``, `lesson_learned = ""`],
    goals: [
    { t: 'Seen and true', py: `assert near(seen["B"], k.damage_found[k.is_b == 1].mean()) and near(truth["A"], k.damaged[k.is_b == 0].mean()) and seen["B"] > 3 * seen["A"] and abs(truth["B"] - truth["A"]) < .02, "<code>k.groupby(\\"district\\")[...].mean()</code>"` },
    { t: 'The model believes it', py: `assert ratio > 3.5, "Mean chance for B divided by the mean chance for A"` },
    { t: 'And the circle closes', py: `assert next_b > .9 and near(real_b, k.is_b.mean()), "<code>k.nlargest(2400, \\"p\\")[\\"is_b\\"].mean()</code>"` },
    { t: 'A fairer view', py: `assert .75 < ratio2 < 1.3 and len(lesson_learned) > 80, "<code>k[k[\\"opened\\"] == 1]</code> for training, all rows for the prediction"` }
  ],
    hint: '<code>p.groupby(k["district"]).mean()</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
k["is_b"] = (k["district"] == "B").astype(int)
cols = ["size_l", "is_b"]
# %%
seen = k.groupby("district")["damage_found"].mean()
truth = k.groupby("district")["damaged"].mean()
def b_to_a(train):
    m = LogisticRegression(max_iter=1000).fit(train[cols], train["damage_found"])
    k["p"] = m.predict_proba(k[cols])[:, 1]
    q = k.groupby("district")["p"].mean()
    return m, q["B"] / q["A"]

m, ratio = b_to_a(k)
next_b, real_b = k.nlargest(len(k) // 5, "p")["is_b"].mean(), k["is_b"].mean()
better, ratio2 = b_to_a(k[k["opened"] == 1])
print(seen.round(3).to_dict(), truth.round(3).to_dict(), round(ratio, 1), round(next_b, 2), round(real_b, 2), round(ratio2, 2))
# %%
lesson_learned = "The first model didn't learn where parcels are damaged, but where we have looked. From now on, the depot should open a small part of all parcels by lot, no matter where they come from, and only learn from opened parcels. Otherwise the model confirms itself."`
  }
});
