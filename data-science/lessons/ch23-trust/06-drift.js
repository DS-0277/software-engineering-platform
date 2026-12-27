window.LESSONS.push({
  id: 'drift',
  title: 'Data that changes',
  summary: 'Drift, checking after launch, a model card.',
  sections: [
    {
      heading: 'A model is a photo',
      html: `
<p>It shows the world on the day it was trained. The world moves on. Three kinds of change:</p>
<div class="tbl"><table><tr><th>kind</th><th>example</th><th>what you see</th></tr><tr><td>the <b>inputs</b> change</td><td>more late deliveries than before</td><td>other values in the columns</td></tr><tr><td>the <b>share</b> changes</td><td>altogether more people leave</td><td>the mean of the target</td></tr><tr><td>the <b>relationship</b> changes</td><td>the large plan has become too dear, people leave <b>because of it</b></td><td>the same inputs, other results</td></tr></table></div>
<p>The first kind is often harmless if the model has learned the relationship properly. The third one is dangerous, and you only see it when the true answers come in.</p>
<div class="ds-slot" data-i="0"></div>
<p>The model has coped with the additional late deliveries. But look at the large plan: it promises 12%, and almost 15% leave. This may still be chance (you will calculate it in the project), but it deserves a second look.</p>
`,
      examples: [
        { caption: 'Summer model, autumn data', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
s, q = pd.read_csv("data/subscribers.csv"), pd.read_csv("data/subscribers_autumn.csv")
def table(d): return pd.get_dummies(d.drop(columns=["customer", "goodbye_email", "left"], errors="ignore"), dtype=float)
m = LogisticRegression(max_iter=3000).fit(table(s), s["left"])
q["p"] = m.predict_proba(table(q)[table(s).columns])[:, 1]
print(f"late deliveries per customer: {s['late_deliveries'].mean():.2f} then, {q['late_deliveries'].mean():.2f} now")
print(f"leaving: {s['left'].mean():.1%} then, {q['left'].mean():.1%} now, the model says {q['p'].mean():.1%}")
print(f"AUC on the new data: {roc_auc_score(q['left'], q['p']):.2f}")
print(q.groupby("plan")[["p", "left"]].mean().round(3).to_string())`, out: [{"k":"text","v":"late deliveries per customer: 0.56 then, 1.07 now\nleaving: 9.8% then, 12.5% now, the model says 13.0%\nAUC on the new data: 0.76\n            p   left\nplan                \nlarge   0.121  0.146\nmedium  0.143  0.127\nsmall   0.123  0.115\n"}] }
      ]
    },
    {
      heading: 'What to check after the launch',
      html: `
<ol><li><b>Every day:</b> do the data arrive? Gaps, new categories, units?</li><li><b>Every week:</b> have the inputs shifted? A usual measure is the <b>PSI</b> (population stability index): compare the shares in ten bands. A rule of thumb: below 0.1 calm, above 0.25 have a look.</li><li><b>As soon as the truth is known:</b> error and calibration, overall and per group.</li><li><b>Always along with it:</b> the simple rule as a benchmark. If the model is no longer better, switch it off.</li></ol>
<p>Not every alarm means "train again". First understand <b>what</b> has changed.</p>
`
    },
    {
      heading: 'The model card',
      html: `
<p>One page that travels with every model:</p>
<ul><li>What is it for, and what is it <b>not</b> for?</li><li>Which data, from when to when?</li><li>How good, on which test, and for which groups worse?</li><li>What was decided regarding fairness, and why?</li><li>Who looks after it, when is it checked, how is it switched off?</li></ul>
`,
      tip: 'Decide on the day of the launch when the model will be checked, and under which condition it will be switched off. Later nobody dares.'
    }
  ],
  exercises: [
    {
      id: 'drift-1',
      title: 'The model gets old',
      instructions: `<p>A model for <code>demand</code> was trained in January (<code>jan</code>). <code>months</code> is a list of six tables (February to July) with <code>temp</code>, <code>price</code>, <code>demand</code>.</p>
<ol><li><code>m</code>: a <code>LinearRegression</code> on <code>temp</code> and <code>price</code>, trained on <code>jan</code>.</li><li><code>mae</code>: a list of the MAE per month. <code>bias</code>: a list of the mean errors (truth minus prediction).</li><li><code>psi(a, b)</code>: ten bands from the deciles of <code>a</code> (outer edges −∞ and +∞), the shares p (in a) and q (in b), at least 0.001 each: Σ (q − p) · ln(q / p).</li><li><code>P</code>: a DataFrame: one row per month, columns <code>temp</code> and <code>price</code>, values = PSI compared with <code>jan</code>.</li><li><code>broken</code>: the index (0 to 5) of the first month in which the MAE is more than 50% above the MAE of month 0. Did the inputs change then (<code>inputs_calm</code>: is the PSI of both columns below 0.25 there)?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2361)
def _mk(k):
    t = _r.normal(8 + 1.0 * k, 5, 500); p = _r.normal(20, 3, 500); return _p.DataFrame({"temp": t.round(1), "price": p.round(2), "demand": (120 + 2.5 * t - (2.0 if k < 5 else 4.2) * p + _r.normal(0, 8, 500)).round(0)})
jan = _mk(0); months = [_mk(k) for k in (1, 1.2, 1.4, 1.6, 5, 5.0)]; months[4] = _mk(5).assign(temp=lambda d: (d.temp - 3.5).round(1), demand=lambda d: (d.demand - 2.5 * 3.5).round(0))`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
cols = ["temp", "price"]`, ``],
      goals: [
      { t: 'Month by month', py: `m_ = LinearRegression().fit(jan[cols], jan.demand); e_ = [q.demand - m_.predict(q[cols]) for q in months]; assert near(list(mae), [e.abs().mean() for e in e_]) and near(list(bias), [e.mean() for e in e_], .01), "Trained once in January, then only predicted"` },
      { t: 'The PSI', py: `x_, y_ = pd.Series(np.arange(1000.)), pd.Series(np.arange(1000.) + 300); assert abs(psi(x_, x_)) < 1e-6 and 1 < psi(x_, y_) < 3.5, "<code>np.r_[-np.inf, a.quantile(np.arange(0.1, 0.95, 0.1)), np.inf]</code> as edges, then <code>pd.cut</code>"
assert P.shape == (6, 2) and near(P["price"].iloc[1], psi(jan.price, months[1].price), 1e-6), "Compare each month with January"` },
      { t: 'What broke?', py: `assert broken == next(i for i in range(6) if mae[i] > 1.5 * mae[0]) and inputs_calm == bool((P.iloc[broken] < .25).all()), "The inputs may look calm although the relationship has changed."` }
    ],
      hint: '<code>pd.cut(b, edges).value_counts(normalize=True, sort=False).clip(lower=0.001)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
cols = ["temp", "price"]
# %%
m = LinearRegression().fit(jan[cols], jan["demand"])
errors = [q["demand"] - m.predict(q[cols]) for q in months]
mae, bias = [e.abs().mean() for e in errors], [e.mean() for e in errors]
def psi(a, b):
    edges = np.r_[-np.inf, a.quantile(np.arange(0.1, 0.95, 0.1)), np.inf]
    p, q = [pd.cut(v, edges).value_counts(normalize=True, sort=False).clip(lower=0.001).to_numpy() for v in (a, b)]
    return ((q - p) * np.log(q / p)).sum()

P = pd.DataFrame({c: [psi(jan[c], q[c]) for q in months] for c in cols})
broken = next(i for i in range(6) if mae[i] > 1.5 * mae[0])
inputs_calm = bool((P.iloc[broken] < 0.25).all())
print(np.round(mae, 1), np.round(bias, 1), broken, inputs_calm)
P.round(2)`
    },
    {
      id: 'drift-2',
      title: 'PSI 0.4',
      instructions: `<p>The PSI of the column "age of the customers" jumps to 0.4. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, as long as nobody complains', why: 'Those affected often don\'t complain.' },
      { text: 'Train the model again at once', why: 'With which data? Perhaps there is a mistake in it.' },
      { text: 'Look at the column: has something changed in reality, or in the data feed?', why: 'Yes. Often it is a new form, another unit or a filter.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The inputs look exactly as before, but the error rises. What has probably happened?', options: ['Nothing', 'The relationship between inputs and target has changed', 'The model has forgotten something', 'The PSI is wrong'], answer: 1, explain: 'You only see it once the true answers are there.' },
    { q: 'What does a model card say, among other things?', options: ['The source code', 'What the model is <b>not</b> intended for', 'The salaries of the team', 'All coefficients'], answer: 1, explain: 'And how it is switched off.' },
    { q: 'An alarm goes off: a column has shifted. First step?', options: ['Retrain', 'Find out what has changed, in reality or in the data feed', 'Delete the column', 'Raise the limit'], answer: 1, explain: 'Otherwise you teach the model a data error.' }
  ],
  project:
  {
    id: 'drift-p',
    title: 'Autumn check',
    instructions: `<p>Ida's churn model from the summer has been running since then. Check it with the autumn data.</p>
<ol><li><code>m</code>: the model from the lesson (trained on <code>subscribers.csv</code>). <code>q["p"]</code>.</li><li><code>drift</code>: a Series with the PSI of the numeric columns <code>num</code> (summer against autumn). For columns with few different values, use the shares of the values 0, 1, 2, "3 or more" instead of the bands: use the given function <code>psi_values</code>.</li><li><code>health</code>: a Series with <code>auc</code>, <code>said</code> (mean of p), <code>came</code>.</li><li><code>G</code>: per <code>plan</code>: <code>n</code>, <code>said</code>, <code>came</code>, <code>z</code> = (came − said) / √(said · (1 − said) / n). <code>suspicious</code>: the plan with the largest <code>z</code>.</li><li><code>new_auc</code>: train a second model on the first 1,500 autumn rows, plus the summer data. AUC on the last 1,000 autumn rows. <code>old_auc</code>: the old model on the same rows.</li><li><code>card</code>: a dictionary with the keys <code>purpose</code>, <code>not_for</code>, <code>data</code>, <code>quality</code>, <code>weak_spots</code>, <code>owner_and_check</code>, <code>switch_off_if</code> (one sentence each).</li></ol>`,
    kind: 'nb',
    data: ['subscribers', 'subscribers_autumn'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
s, q = pd.read_csv("data/subscribers.csv"), pd.read_csv("data/subscribers_autumn.csv")
num = ["skipped_boxes", "late_deliveries", "support_calls"]
def table(d):
    return pd.get_dummies(d.drop(columns=["customer", "goodbye_email", "left", "p"], errors="ignore"), dtype=float)
def psi_values(a, b):
    share = lambda v: v.clip(upper=3).value_counts(normalize=True).reindex(range(4)).fillna(0.001).to_numpy()
    p, r = share(a), share(b)
    return ((r - p) * np.log(r / p)).sum()`, ``, `card = {}`],
    goals: [
    { t: 'The old model', py: `m_ = LogisticRegression(max_iter=3000).fit(table(s), s.left); assert near(q["p"].mean(), m_.predict_proba(table(q)[table(s).columns])[:, 1].mean(), .002), "The same order of columns: <code>table(q)[table(s).columns]</code>"` },
    { t: 'What has shifted?', py: `assert drift.idxmax() == "late_deliveries" and near(drift["skipped_boxes"], psi_values(s.skipped_boxes, q.skipped_boxes)), "<code>pd.Series({c: psi_values(s[c], q[c]) for c in num})</code>"` },
    { t: 'Health', py: `assert near(health["auc"], roc_auc_score(q.left, q.p), .003) and near(health["came"], q.left.mean()), "<code>roc_auc_score(q[\\"left\\"], q[\\"p\\"])</code>"` },
    { t: 'Which plan?', py: `g_ = q.groupby("plan"); a_, b_, n_ = g_.p.mean(), g_.left.mean(), g_.size(); z_ = (b_ - a_) / np.sqrt(a_ * (1 - a_) / n_); assert near(G["z"].reindex(z_.index).tolist(), z_.tolist(), .05) and suspicious == z_.idxmax(), "Came minus said, divided by the standard error"` },
    { t: 'Train again?', py: `assert .6 < old_auc < .9 and .6 < new_auc < .9 and near(old_auc, roc_auc_score(q.left[1500:], q.p[1500:]), .003), "Train on summer + first 1,500 rows, test on the last 1,000"` },
    { t: 'The model card', py: `assert {"purpose", "not_for", "data", "quality", "weak_spots", "owner_and_check", "switch_off_if"} <= set(card) and all(len(str(v)) > 15 for v in card.values()), "One sentence for each key"` }
  ],
    hint: '<code>pd.concat([s, q.iloc[:1500]])</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
s, q = pd.read_csv("data/subscribers.csv"), pd.read_csv("data/subscribers_autumn.csv")
num = ["skipped_boxes", "late_deliveries", "support_calls"]
def table(d):
    return pd.get_dummies(d.drop(columns=["customer", "goodbye_email", "left", "p"], errors="ignore"), dtype=float)
def psi_values(a, b):
    share = lambda v: v.clip(upper=3).value_counts(normalize=True).reindex(range(4)).fillna(0.001).to_numpy()
    p, r = share(a), share(b)
    return ((r - p) * np.log(r / p)).sum()
# %%
cols = table(s).columns
m = LogisticRegression(max_iter=3000).fit(table(s), s["left"])
q["p"] = m.predict_proba(table(q)[cols])[:, 1]
drift = pd.Series({c: psi_values(s[c], q[c]) for c in num})
health = pd.Series({"auc": roc_auc_score(q["left"], q["p"]), "said": q["p"].mean(), "came": q["left"].mean()})
G = q.groupby("plan").agg(n=("p", "size"), said=("p", "mean"), came=("left", "mean"))
G["z"] = (G["came"] - G["said"]) / np.sqrt(G["said"] * (1 - G["said"]) / G["n"])
suspicious = G["z"].idxmax()
both, rest = pd.concat([s, q.iloc[:1500]]), q.iloc[1500:]
new = LogisticRegression(max_iter=3000).fit(table(both)[cols], both["left"])
new_auc = roc_auc_score(rest["left"], new.predict_proba(table(rest)[cols])[:, 1])
old_auc = roc_auc_score(rest["left"], rest["p"])
print(drift.round(2).to_dict(), health.round(3).to_dict(), suspicious, round(old_auc, 3), round(new_auc, 3))
G.round(3)
# %%
card = {"purpose": "Suggests which 50 subscribers Ida should phone each week.",
        "not_for": "Prices, punishments, or statements about why somebody leaves.",
        "data": "4,000 subscribers from the summer, 10 columns, without the goodbye email.",
        "quality": f"AUC {health['auc']:.2f} on 2,500 new autumn customers; percentages right on average ({health['said']:.0%} said, {health['came']:.0%} came).",
        "weak_spots": f"Seems to underestimate the {suspicious} plan (z = {G['z'].max():.1f}), look at it again in a month.",
        "owner_and_check": "Ida's team; checked on the first Monday of each month, with the same notebook.",
        "switch_off_if": "It finds fewer leavers among the 50 than the rule 'two late deliveries'."}`
  }
});
