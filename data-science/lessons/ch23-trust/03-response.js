window.LESSONS.push({
  id: 'response',
  title: 'How does it respond?',
  summary: 'Partial dependence, and explaining one case with Shapley values.',
  sections: [
    {
      heading: 'Turn one dial, hold the rest',
      html: `
<p>Importance says <b>that</b> a column matters, not <b>how</b>. For this, take all customers, set "late deliveries" to 0 for everybody, predict and take the mean. Then the same with 1, 2, 3 ... The curve is called <b>partial dependence</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>The mean can hide something: perhaps the curve rises for one half and falls for the other. So also draw some single plants (<b>ICE curves</b>). And the first trap from the last lesson applies here too: don't ask for combinations that don't exist.</p>
`,
      examples: [
        { caption: 'Partial dependence by hand', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
t = pd.read_csv("data/tomatoes.csv")
X, y = t[["sun_hours", "feed_g", "water_l"]], t["yield_kg"]
m = RandomForestRegressor(200, min_samples_leaf=5, random_state=0).fit(X, y)
for sun in [4, 5, 6, 7, 8]:
    print(f"sun = {sun}: on average {m.predict(X.assign(sun_hours=sun)).mean():.2f} kg")`, out: [{"k":"text","v":"sun = 4: on average 2.80 kg\nsun = 5: on average 3.21 kg\nsun = 6: on average 4.05 kg\nsun = 7: on average 4.30 kg\nsun = 8: on average 5.13 kg\n"}] }
      ]
    },
    {
      heading: 'Why does **this** customer get 34%?',
      html: `
<p>For a single case you want to share out the prediction: "Average 10%. Late deliveries: +15. Skipped boxes: +12. Long-standing customer: −3."</p>
<p>But how do you share fairly if the columns work together? The order plays a role: whoever comes first gets the joint profit. The answer is from game theory (Lloyd Shapley, 1953): <b>try all the orders and take the mean</b>. These are the <b>Shapley values</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>The parts always add up to the difference from the average. With many columns there are too many orders. The package <b>shap</b> has fast methods, especially for trees. It isn't in this page, but it calculates the same thing.</p>
`,
      examples: [
        { caption: 'Shapley values for three columns', kind: 'cell', lang: 'python', code: `from itertools import permutations
from math import factorial
case = pd.Series({"sun_hours": 8.5, "feed_g": 25, "water_l": 2.2})
def value(known):                                         # what is known is set, the rest stays as in the data
    return m.predict(X.assign(**{c: case[c] for c in known})).mean()
share = dict.fromkeys(X, 0.0)
for order in permutations(X):
    known = []
    for c in order:
        share[c] += (value(known + [c]) - value(known)) / factorial(3)
        known.append(c)
print(f"average {value([]):.2f}, this plant {value(list(X)):.2f}")
print({c: round(float(v), 2) for c, v in share.items()}, " sum:", round(sum(share.values()), 2))`, out: [{"k":"text","v":"average 4.03, this plant 5.41\n{'sun_hours': 1.14, 'feed_g': 0.16, 'water_l': 0.08}  sum: 1.38\n"}] }
      ]
    },
    {
      heading: 'What such an explanation is, and what it isn\'t',
      html: `
<p>It explains <b>the model</b>, not the world. "Late deliveries: +15 points" means: the model has raised its number because of it. It doesn't mean that this customer will stay if you deliver on time.</p>
`,
      tip: 'In front of customers, one honest sentence is better than a bar chart: "The two late deliveries played the biggest part."'
    }
  ],
  exercises: [
    {
      id: 'response-1',
      title: 'Turn the dials',
      instructions: `<p>A trained model <code>m</code> predicts <code>rent</code> from <code>area</code>, <code>centre_km</code> and <code>balcony</code>. The table is <code>X</code>.</p>
<ol><li><code>pd_area</code>: a Series: the mean prediction if <code>area</code> is set to 30, 50, 70, 90, 110 for everybody.</li><li><code>ice</code>: a DataFrame: the same, but for the first 40 rows singly (rows = flats, columns = areas).</li><li>Draw <code>ice</code> in thin lines and the mean thick.</li><li><code>case</code>: row 0 of <code>X</code>. <code>shap</code>: a dictionary with the Shapley values of the three columns (all 6 orders, unknown columns stay as in the data).</li><li><code>check_sum</code>: the average prediction plus the sum of <code>shap</code>. It has to be the prediction for <code>case</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
from sklearn.ensemble import RandomForestRegressor as _F
_r = _n.random.default_rng(2331); X = _p.DataFrame({"area": _r.uniform(25, 120, 400).round(0), "centre_km": _r.uniform(0, 12, 400).round(1), "balcony": _r.integers(0, 2, 400)}); m = _F(60, min_samples_leaf=4, random_state=0).fit(X, 200 + 11 * X.area * (1 - .04 * X.centre_km) + 90 * X.balcony + _r.normal(0, 60, 400))`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from itertools import permutations
X.head(3)`, ``],
      goals: [
      { t: 'The mean curve', py: `assert len(pd_area) == 5 and near(pd_area.iloc[2], m.predict(X.assign(area=70)).mean(), 1e-3), "<code>m.predict(X.assign(area=v)).mean()</code>"` },
      { t: 'Forty single ones', py: `assert ice.shape == (40, 5) and near(ice.iloc[3, 1], m.predict(X.assign(area=50))[3], 1e-3), "One column per area, without the mean"` },
      { t: 'The picture', py: `assert any(len(q.lines) >= 41 for q in axes), "<code>ax.plot(ice.columns, ice.T, color=\\"tan\\", lw=0.7)</code> and the mean on top"` },
      { t: 'Shared out fairly', py: `v_ = lambda k: m.predict(X.assign(**{c: X.iloc[0][c] for c in k})).mean(); w_ = sum(v_([*o[:o.index("area")], "area"]) - v_(o[:o.index("area")]) for o in permutations(X.columns)) / 6; assert near(shap["area"], w_, .01) and near(check_sum, m.predict(X.iloc[[0]])[0], .01), "For each order: value with the column minus value without it. Then the mean."` }
    ],
      hint: '<code>ax.plot(ice.columns, ice.T.to_numpy(), ...)</code> draws one line per column of the array.',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from itertools import permutations
# %%
areas = [30, 50, 70, 90, 110]
pd_area = pd.Series({v: m.predict(X.assign(area=v)).mean() for v in areas})
ice = pd.DataFrame({v: m.predict(X.assign(area=v))[:40] for v in areas})
fig, ax = plt.subplots(figsize=(5.5, 3.2))
ax.plot(areas, ice.T.to_numpy(), color="tan", linewidth=0.7)
ax.plot(areas, pd_area, color="darkred", linewidth=3)
ax.set_xlabel("area in m²"); ax.set_ylabel("rent")
case = X.iloc[0]
def value(known):
    return m.predict(X.assign(**{c: case[c] for c in known})).mean()

shap = dict.fromkeys(X.columns, 0.0)
for order in permutations(X.columns):
    for i, c in enumerate(order):
        shap[c] += (value(order[:i + 1]) - value(order[:i])) / 6
check_sum = value([]) + sum(shap.values())
{c: round(v) for c, v in shap.items()}, round(check_sum), round(m.predict(X.iloc[[0]])[0])`
    },
    {
      id: 'response-2',
      title: 'A flat curve',
      instructions: `<p>The partial dependence of <code>discount</code> is completely flat. Does the discount have no influence in the model?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Not necessarily: it could go up for one half and down for the other', why: 'Yes. The ICE curves show it.' },
      { text: 'The model is broken', why: 'A flat curve is possible.' },
      { text: 'Right, it is ignored', why: 'Look at the single curves.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a partial dependence curve show?', options: ['How important a column is', 'How the mean prediction changes when one column is set to different values', 'The real effect of an intervention', 'The error'], answer: 1, explain: 'It shows how the model behaves, not the world.' },
    { q: 'What do the Shapley values of a case add up to?', options: ['1', 'The prediction minus the average prediction', '100%', 'The error of the model'], answer: 1, explain: 'So nothing gets lost.' },
    { q: 'Why does Shapley go through all the orders?', options: ['For speed', 'So that joint effects are shared fairly, no matter who comes first', 'To find the best order', 'Because of missing values'], answer: 1, explain: 'The first one would otherwise get everything.' }
  ],
  project:
  {
    id: 'response-p',
    title: 'One sentence per customer',
    instructions: `<p>Ida wants to know <b>why</b> when she phones. Build explanations for the churn model.</p>
<ol><li>Train a <code>LogisticRegression(max_iter=3000)</code> on the numeric columns <code>num</code> (given). <code>p</code>: the chances for all customers.</li><li>For a linear model there is a shortcut: share of a column = coefficient · (value − mean of the column), in log odds. <code>C</code>: a DataFrame with these shares for all customers.</li><li><code>check</code>: the largest absolute difference between <code>C.sum(axis=1)</code> and (log odds of p − log odds at the mean values). It should be almost 0.</li><li><code>top10</code>: the 10 customers with the highest <code>p</code>: a DataFrame with <code>customer</code>, <code>p</code>, <code>reason1</code>, <code>reason2</code> (the names of the two columns with the largest shares).</li><li><code>sentence(i)</code>: for row number i of <code>top10</code>: a sentence for Ida, in people's language (use <code>words</code>, a dictionary).</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
s = pd.read_csv("data/subscribers.csv")
num = ["months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
words = {"months": "has not been with us for long", "gift": "got the box as a gift", "skipped_boxes": "keeps skipping boxes",
         "late_deliveries": "had late deliveries", "support_calls": "had to call our support", "emails_opened": "hardly opens our emails"}`, ``],
    goals: [
    { t: 'The chances', py: `m_ = LogisticRegression(max_iter=3000).fit(s[num], s.left); assert near(pd.Series(p).mean(), m_.predict_proba(s[num])[:, 1].mean(), .002) and len(p) == 4000, "<code>m.predict_proba(s[num])[:, 1]</code>"` },
    { t: 'The shares', py: `m_ = LogisticRegression(max_iter=3000).fit(s[num], s.left); assert C.shape == (4000, 6) and near(C["gift"].iloc[:40].tolist(), (m_.coef_[0][1] * (s.gift - s.gift.mean())).iloc[:40].tolist(), .01) and check < 1e-6, "<code>(s[num] - s[num].mean()) * m.coef_[0]</code>"` },
    { t: 'The ten at the top', py: `i_ = np.argsort(-np.asarray(p))[:10]; assert set(top10["customer"]) == set(s.customer.iloc[i_]) and all(r["reason1"] == C.loc[s.index[s.customer == r["customer"]][0]].idxmax() for _, r in top10.iterrows()), "<code>C.loc[i].nlargest(2).index</code>"` },
    { t: 'A sentence', py: `z_ = sentence(0); assert isinstance(z_, str) and len(z_) > 40 and words[top10.iloc[0]["reason1"]] in z_, "Use <code>words[reason]</code>"` }
  ],
    hint: 'Log odds: <code>np.log(p / (1 - p))</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
s = pd.read_csv("data/subscribers.csv")
num = ["months", "gift", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
words = {"months": "has not been with us for long", "gift": "got the box as a gift", "skipped_boxes": "keeps skipping boxes",
         "late_deliveries": "had late deliveries", "support_calls": "had to call our support", "emails_opened": "hardly opens our emails"}
# %%
m = LogisticRegression(max_iter=3000).fit(s[num], s["left"])
p = m.predict_proba(s[num])[:, 1]
C = (s[num] - s[num].mean()) * m.coef_[0]
at_mean = m.intercept_[0] + (s[num].mean() * m.coef_[0]).sum()
check = (C.sum(axis=1) - (np.log(p / (1 - p)) - at_mean)).abs().max()
rows = []
for i in np.argsort(-p)[:10]:
    r1, r2 = C.loc[i].nlargest(2).index
    rows.append({"customer": s.loc[i, "customer"], "p": round(p[i], 2), "reason1": r1, "reason2": r2})
top10 = pd.DataFrame(rows)
def sentence(i):
    r = top10.iloc[i]
    return f"Customer {r['customer']} ({r['p']:.0%} risk of leaving) {words[r['reason1']]} and {words[r['reason2']]}."

print(sentence(0))
top10.head(5)`
  }
});
