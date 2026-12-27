window.LESSONS.push({
  id: 'cost-threshold',
  title: 'Choosing by cost',
  summary: 'Thresholds from money and capacity.',
  sections: [
    {
      heading: 'The threshold is a business question',
      html: `
<p>Ida's call costs $4 of working time. It keeps about 30% of those who wanted to leave, and a subscriber who stays brings another $90. When is a call worth it?</p>
<ul><li>Benefit if this person wanted to leave: 30% of $90 = $27</li><li>The chance that they want to leave: p</li><li>Call if p · 27 > 4, so if <b>p > 4 / 27 ≈ 15%</b></li></ul>
<p>In general: threshold = cost of the action / benefit in the case of a hit. With <b>calibrated</b> percentages you don't have to try anything out.</p>
<div class="ds-slot" data-i="0"></div>
<p>Calling everybody loses money, and so does hardly calling anybody (you miss the profit). The best region is where the theory says.</p>
`,
      examples: [
        { caption: 'Theory and practice', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
p = LogisticRegression(max_iter=2000).fit(a, ya).predict_proba(b)[:, 1]
for t in [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5]:
    call = p >= t
    print(f"from {t:>4.0%}: {call.sum():>5} calls, profit \${27 * yb[call].sum() - 4 * call.sum():>6,.0f}")`, out: [{"k":"text","v":"from   0%:  1600 calls, profit $-2,188\nfrom   5%:  1003 calls, profit $  -178\nfrom  10%:   524 calls, profit $   631\nfrom  15%:   298 calls, profit $   617\nfrom  20%:   179 calls, profit $   526\nfrom  30%:    71 calls, profit $   337\nfrom  50%:    11 calls, profit $    91\n"}] }
      ]
    },
    {
      heading: 'Three complications from real life',
      html: `
<ol><li><b>Capacity.</b> If 300 calls are worth it but Ida only manages 50: take the 50 with the highest <b>expected profit</b>, not the highest chance. A large subscription with a 20% chance may be worth more than a small one with 30%.</li><li><b>Different values.</b> Calculate p · benefit − cost for each customer. Then there is no single threshold any more.</li><li><b>Does the action work?</b> The 30% come from an experiment, or they are a wish. And it may be that those with the highest chance of leaving can't be convinced any more. What counts is who <b>changes</b> because of the call (<b>uplift</b>, Lesson 19.1).</li></ol>
`
    },
    {
      heading: 'And if nobody knows the costs?',
      html: `
<p>Then turn the question round: "At 15% you accept six calls in vain for one leaver. Is that all right?" Almost everybody can answer this, even if they can't name a price.</p>
`,
      tip: 'Show the profit curve for all thresholds. If it is flat at the top, the exact threshold doesn\'t matter, and you can choose the more convenient one.'
    }
  ],
  exercises: [
    {
      id: 'cost-threshold-1',
      title: 'From costs to a threshold',
      instructions: `<p>Milo can pack fragile parcels in extra padding for $1.20. A broken parcel costs $18, and the padding prevents 80% of the breakages. <code>d</code> holds 3,000 parcels: <code>p</code> (calibrated chance of breaking without padding) and <code>broke</code> (0/1).</p>
<ol><li><code>t_star</code>: the threshold from the formula.</li><li><code>profit(t)</code>: the profit of the rule <code>p &gt;= t</code> compared with never padding: 80% of $18 for each prevented breakage, minus the padding.</li><li><code>curve</code>: a Series with the profit for t = 0.00, 0.01, ..., 0.50. <code>best_t</code>: the best threshold in it.</li><li><code>regret</code>: the profit of the best threshold minus the profit of <code>t_star</code>. Small?</li><li><code>t_half</code>: the threshold if the padding only prevented 40%.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2251); _q = _r.beta(.9, 9, 3000); d = _p.DataFrame({"p": _q.round(4), "broke": (_r.random(3000) < _q).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
d.head(3)`, ``],
      goals: [
      { t: 'The formula', py: `assert near(t_star, 1.2 / (.8 * 18), 1e-3), "Cost of the action / benefit of a hit: 1.20 / (0.8 · 18)"` },
      { t: 'The profit of a rule', py: `assert near(profit(.1), .8 * 18 * d.broke[d.p >= .1].sum() - 1.2 * (d.p >= .1).sum(), .01), "<code>f = d[\\"p\\"] &gt;= t</code>, then hits times 14.40 minus paddings times 1.20"` },
      { t: 'The best one', py: `assert len(curve) == 51 and near(best_t, curve.idxmax()) and near(regret, curve.max() - profit(t_star), .01) and regret < 120, "<code>curve.idxmax()</code>"` },
      { t: 'A weaker padding', py: `assert near(t_half, 1.2 / (.4 * 18), 1e-3), "Half the benefit, twice the threshold"` }
    ],
      hint: '<code>pd.Series({t: profit(t) for t in np.linspace(0, 0.5, 51).round(2)})</code>',
      solution: `# %%
import numpy as np, pandas as pd
# %%
t_star = 1.2 / (0.8 * 18)
def profit(t):
    f = d["p"] >= t
    return 0.8 * 18 * d.loc[f, "broke"].sum() - 1.2 * f.sum()

curve = pd.Series({t: profit(t) for t in np.linspace(0, 0.5, 51).round(2)})
best_t = curve.idxmax()
regret = curve.max() - profit(t_star)
t_half = 1.2 / (0.4 * 18)
print(round(t_star, 3), best_t, round(curve.max()), round(regret, 1), round(t_half, 3))
curve.iloc[::8].round(0)`
    },
    {
      id: 'cost-threshold-2',
      title: 'The surest ones first?',
      instructions: `<p>Ida has 50 calls. Those with the highest chance of leaving (over 60%) hardly ever change their mind, according to an experiment. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Call by lot', why: 'You know more than that.' },
      { text: 'Call them anyway, they are at the top', why: 'The chance of leaving isn\'t the same as the benefit of a call.' },
      { text: 'Call those for whom the call changes the most, even if they aren\'t at the very top', why: 'Yes. This is what the experiment is for.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'An action costs $2 and brings $40 in the case of a hit. From which chance is it worth it?', options: ['2%', '5%', '20%', '50%'], answer: 1, explain: '2 / 40.' },
    { q: 'What must the percentages be so that the formula is valid?', options: ['Above 50%', 'Calibrated', 'Rounded', 'From a forest'], answer: 1, explain: 'Otherwise the 5% aren\'t real 5%.' },
    { q: 'Ida can only make 50 calls, although 300 would be worth it. Whom does she call?', options: ['The first 50 on the list', 'The 50 with the highest price', 'The 50 with the highest expected gain', 'All 300, but faster'], answer: 2, explain: 'Chance times value, minus the cost.' }
  ],
  project:
  {
    id: 'cost-threshold-p',
    title: 'Who gets the call?',
    instructions: `<p>Ida has 80 calls. The customers differ in value: <code>price</code> is what a subscriber pays per box. A saved one brings 6 more boxes with a margin of 40%. A call saves 30% of the leavers and costs $4.</p>
<ol><li>Split and model as in the lesson. <code>b</code> gets <code>p</code> and <code>left</code>.</li><li><code>b["gain"]</code>: the expected profit of a call: p · 0.3 · (6 · 0.4 · price) − 4.</li><li><code>worth</code>: for how many customers in <code>b</code> is a call worth it?</li><li><code>R</code>: a Series with the <b>real</b> profit of 80 calls (with <code>left</code> instead of p) for: <code>chance</code> (highest p), <code>gain</code> (highest gain), <code>price</code> (highest price), <code>lot</code> (mean over 200 random draws, <code>b.sample(80, random_state=i)</code>).</li><li><code>sens</code>: a Series: <code>worth</code>, if the call saves 10%, 20%, 30%, 40%, 50% (index 0.1 to 0.5).</li><li><code>memo</code>: three sentences for Ida: whom to call, what to expect, and what has to be checked first.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)`, ``, `memo = ""`],
    goals: [
    { t: 'The expected gain', py: `assert len(b) == 1600 and near(b["gain"].tolist()[:50], (b.p * .3 * 6 * .4 * b.price - 4).tolist()[:50], 1e-3), "<code>b[\\"p\\"] * 0.3 * 6 * 0.4 * b[\\"price\\"] - 4</code>"` },
    { t: 'Worth a call', py: `assert abs(worth - (b.gain > 0).sum()) <= 1, "<code>(b[\\"gain\\"] &gt; 0).sum()</code>"` },
    { t: 'Four lists', py: `v_ = lambda q: float((q.left * .3 * 2.4 * q.price - 4).sum()); assert near(R["gain"], v_(b.nlargest(80, "gain")), 12) and near(R["chance"], v_(b.nlargest(80, "p")), 12) and near(R["lot"], np.mean([v_(b.sample(80, random_state=i)) for i in range(200)]), 25) and R["lot"] < 0, "Real profit: <code>left · 0.3 · 2.4 · price − 4</code>, added up over the 80"` },
    { t: 'How sure is the 30%?', py: `assert len(sens) == 5 and near(sens.iloc[2], worth, 1) and sens.is_monotonic_increasing and near(sens.iloc[0], (b.p * .1 * 2.4 * b.price > 4).sum(), 1), "Replace 0.3 by 0.1 to 0.5"` },
    { t: 'The memo', py: `assert len(memo) > 120, "Whom, how much, and which number is still a guess?"` }
  ],
    hint: 'Write a function <code>real(q)</code> that adds up the real profit of a list <code>q</code>.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
s = pd.read_csv("data/subscribers.csv")
X = pd.get_dummies(s.drop(columns=["customer", "goodbye_email", "left"]), dtype=float)
# %%
a, b, ya, yb = train_test_split(X, s["left"], test_size=0.4, random_state=0, stratify=s["left"])
b = b.assign(p=LogisticRegression(max_iter=2000).fit(a, ya).predict_proba(b)[:, 1], left=yb)
value = 6 * 0.4 * b["price"]
b["gain"] = b["p"] * 0.3 * value - 4
worth = int((b["gain"] > 0).sum())
def real(q):
    return (q["left"] * 0.3 * 6 * 0.4 * q["price"] - 4).sum()

R = pd.Series({"chance": real(b.nlargest(80, "p")), "gain": real(b.nlargest(80, "gain")), "price": real(b.nlargest(80, "price")),
               "lot": np.mean([real(b.sample(80, random_state=i)) for i in range(200)])})
sens = pd.Series({k: int((b["p"] * k * value > 4).sum()) for k in [0.1, 0.2, 0.3, 0.4, 0.5]})
print(worth, sens.to_dict())
R.round(0)
# %%
memo = f"Call the 80 customers with the highest expected gain: high chance of leaving times a large box. In the test this would have brought \${R['gain']:.0f}, while calling by lot loses \${-R['lot']:.0f}. Everything depends on the 30% who are supposed to stay because of the call: let us test this first with a small experiment, because at 10% only {sens[0.1]} customers would be worth a call."`
  }
});
