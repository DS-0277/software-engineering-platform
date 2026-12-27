window.LESSONS.push({
  id: 'matching',
  title: 'Matching and weighting',
  summary: 'Finding fair comparisons, propensity scores.',
  sections: [
    {
      heading: 'Find a twin',
      html: `
<p>For every card holder, look for a customer <b>without</b> a card who is as similar as possible: the same spend before, the same distance, the same age. Then compare the pairs. This is <b>matching</b>.</p>
<p>What is good about it: you <b>see</b> whether the comparison is fair, before you look at the result.</p>
`
    },
    {
      heading: 'One number instead of many',
      html: `
<p>With many columns there is no exact twin. The <b>propensity score</b> helps: the chance of getting the treatment, given the columns (a logistic regression). Two customers with the same score are comparable on average, even if they differ in the details.</p>
<p>You can use it in two ways:</p>
<ul><li><b>Matching:</b> for each treated one, the untreated one with the closest score.</li><li><b>Weighting:</b> those who were <b>unlikely</b> to be where they are get more weight: 1/p for the treated, 1/(1 − p) for the others.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>A <b>standardised difference</b> of more than 0.1 counts as unbalanced. Before, the card holders spent 1.1 standard deviations more. After weighting, almost nothing is left of it. The truth in this made-up table: the card brings $6.</p>
`,
      examples: [
        { caption: 'The score, and the balance before and after', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/card_customers.csv")
cols = ["spend_before", "distance_km", "age"]
d["p"] = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d)
def smd(x, w):                                         # standardised difference of the two groups
    a, b = d["card"] == 1, d["card"] == 0
    m = np.average(x[a], weights=w[a]) - np.average(x[b], weights=w[b])
    return m / np.sqrt((x[a].var() + x[b].var()) / 2)
ones = pd.Series(1.0, d.index)
att = pd.Series(np.where(d["card"] == 1, 1, d["p"] / (1 - d["p"])), d.index)   # makes the others look like card holders
print(pd.DataFrame({"before": [smd(d[c], ones) for c in cols], "weighted": [smd(d[c], att) for c in cols]}, cols).round(2))
g = lambda w: np.average(d["spend_after"], weights=w * d["card"]) - np.average(d["spend_after"], weights=w * (1 - d["card"]))
print(f"effect: simple {g(ones):.1f}, weighted {g(att):.1f}")`, out: [{"k":"text","v":"              before  weighted\nspend_before    1.12      0.04\ndistance_km    -0.49     -0.00\nage             0.20      0.00\neffect: simple 18.8, weighted 5.8\n"}] }
      ]
    },
    {
      heading: 'What you need',
      html: `
<ul><li><b>Overlap:</b> for each treated one there must be comparable untreated ones. Whoever has a score of 0.98 hardly has any twins. Such cases get huge weights and make the result shaky. Cut them off, and say so.</li><li><b>All common causes measured.</b> Matching doesn't make anything out of columns that don't exist. In this respect it is no better than regression.</li></ul>
`,
      tip: 'Choose the pairs without looking at the outcome. If you try five ways of matching and report the nicest, you have p-hacked (Lesson 12.9).'
    }
  ],
  exercises: [
    {
      id: 'matching-1',
      title: 'Twins for card holders',
      instructions: `<ol><li><code>d["score"]</code>: the propensity score (logistic regression as above). <code>d["logit"]</code>: log(score / (1 − score)).</li><li><code>T</code>, <code>U</code>: the rows with and without a card.</li><li><code>twin</code>: for each row in <code>T</code>, the row of <code>U</code> with the closest <code>logit</code> (may be used several times), in the same order as <code>T</code> (<code>NearestNeighbors</code>).</li><li><code>gap_before</code>, <code>gap_after</code>: the difference in the mean <code>spend_before</code> between <code>T</code> and <code>U</code>, and between <code>T</code> and <code>twin</code>.</li><li><code>effect</code>: the mean of <code>spend_after</code> in <code>T</code> minus that in <code>twin</code>.</li><li><code>far</code>: how many pairs are more than 0.1 apart on the logit scale?</li></ol>`,
      kind: 'nb',
      data: ['card_customers'],
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from sklearn.neighbors import NearestNeighbors
d = pd.read_csv("data/card_customers.csv")`, ``],
      goals: [
      { t: 'The score', py: `k = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d); assert near(d["score"].tolist(), k.tolist(), 1e-3) and near(d["logit"].tolist(), np.log(k / (1 - k)).tolist(), 1e-2), "<code>smf.logit(...).fit(disp=0).predict(d)</code>"` },
      { t: 'A twin for everyone', py: `assert len(T) == 1060 and len(twin) == len(T) and (twin["card"] == 0).all(), "<code>NearestNeighbors(n_neighbors=1).fit(U[[\\"logit\\"]])</code>, then <code>kneighbors(T[[\\"logit\\"]])</code>"
assert (twin["logit"].to_numpy() - T["logit"].to_numpy()).__abs__().mean() < .02, "Same order as T, and the closest logit"` },
      { t: 'Balance first', py: `assert near(gap_before, T.spend_before.mean() - U.spend_before.mean()) and near(gap_after, T.spend_before.mean() - twin.spend_before.mean()) and abs(gap_after) < 1, "The gap of $15 should shrink to less than $1."` },
      { t: 'Then the effect', py: `assert near(effect, T.spend_after.mean() - twin.spend_after.mean()) and far == (np.abs(twin["logit"].to_numpy() - T["logit"].to_numpy()) > .1).sum(), "Difference of the means, and a count of the distances over 0.1"` }
    ],
      hint: '<code>dist, idx = nn.kneighbors(T[["logit"]])</code>, <code>twin = U.iloc[idx[:, 0]]</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from sklearn.neighbors import NearestNeighbors
d = pd.read_csv("data/card_customers.csv")
# %%
d["score"] = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d)
d["logit"] = np.log(d["score"] / (1 - d["score"]))
T, U = d[d["card"] == 1], d[d["card"] == 0]
nn = NearestNeighbors(n_neighbors=1).fit(U[["logit"]])
dist, idx = nn.kneighbors(T[["logit"]])
twin = U.iloc[idx[:, 0]]
gap_before = T["spend_before"].mean() - U["spend_before"].mean()
gap_after = T["spend_before"].mean() - twin["spend_before"].mean()
effect = T["spend_after"].mean() - twin["spend_after"].mean()
far = int((dist[:, 0] > 0.1).sum())
gap_before, gap_after, effect, far`
    },
    {
      id: 'matching-2',
      title: 'Nobody to compare with',
      instructions: `<p>All customers over 70 have the card, because it was given to them as a present. What does matching do for them?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It gives them more weight.', why: 'Then the result would rest on a few poor comparisons.' },
      { text: 'It finds the most similar younger ones, that is good enough.', why: 'The model then guesses beyond its data.' },
      { text: 'Nothing honest. There are no comparable people without a card. Leave them out, and say so.', why: 'Yes. The result then holds for customers up to 70.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the propensity score?', options: ['The effect of the treatment', 'The chance of getting the treatment, given the columns', 'The similarity of two customers', 'A p-value'], answer: 1, explain: 'Estimated with a logistic regression, for example.' },
    { q: 'What do you check first after matching?', options: ['The p-value', 'The effect', 'Whether the groups are now alike in the columns', 'The number of pairs'], answer: 2, explain: 'Balance comes before the result.' },
    { q: 'What can matching not do?', options: ['Work with many columns', 'Balance differences that nobody measured', 'Give pairs', 'Leave out cases without a twin'], answer: 1, explain: 'For this, only lots help, or one of the next lessons.' }
  ],
  project:
  {
    id: 'matching-p',
    title: 'Four ways, one effect',
    instructions: `<p>Card customers again. Compare four methods and look at the overlap.</p>
<ol><li><code>p</code>: the propensity score.</li><li><code>R</code>: a Series with four effects: <code>"simple"</code>, <code>"regression"</code> (with the three columns), <code>"weights"</code> (ATE: 1/p and 1/(1 − p), all customers) and <code>"weights, trimmed"</code> (the same, only customers with p from 0.05 to 0.95).</li><li><code>biggest</code>: the largest single weight in the untrimmed version.</li><li><code>left_out</code>: the share of customers that the trimming removes.</li><li>A chart: two histograms of <code>p</code>, with and without a card.</li><li><code>note</code>: why are the untrimmed weights so far off the truth (6)?</li></ol>`,
    kind: 'nb',
    data: ['card_customers'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
d = pd.read_csv("data/card_customers.csv")`, ``, `note = ""`],
    goals: [
    { t: 'The four effects', py: `k = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d); f_ = lambda e, q: np.average(e.spend_after, weights=e.card / q) - np.average(e.spend_after, weights=(1 - e.card) / (1 - q)); b_ = k.between(.05, .95)
assert near(R["simple"], d[d.card == 1].spend_after.mean() - d[d.card == 0].spend_after.mean()) and near(R["regression"], smf.ols("spend_after ~ card + spend_before + distance_km + age", d).fit().params["card"], 1e-4), "simple: difference of the means. regression: the coefficient of card."
assert near(R["weights"], f_(d, k), .02), "Weighted means: <code>np.average(y, weights=card / p)</code> minus <code>np.average(y, weights=(1 - card) / (1 - p))</code>"
assert near(R["weights, trimmed"], f_(d[b_], k[b_]), .02), "First filter with <code>p.between(0.05, 0.95)</code>, then the same calculation"` },
    { t: 'Weights and trimming', py: `k = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d); assert near(biggest, np.where(d.card == 1, 1 / k, 1 / (1 - k)).max(), .02) and near(left_out, 1 - k.between(.05, .95).mean(), .01), "The maximum of 1/p (card) and 1/(1 − p) (no card)"` },
    { t: 'The overlap', py: `assert any(len(a.patches) >= 20 for a in axes), "Two calls of <code>ax.hist(..., alpha=0.5)</code>"` },
    { t: 'The note', py: `assert len(note) > 50, "What happens to a customer with a card and a score of 0.01?"` }
  ],
    hint: 'Write a function <code>ipw(e, p)</code> and use it twice.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
d = pd.read_csv("data/card_customers.csv")
# %%
p = smf.logit("card ~ spend_before + distance_km + age", d).fit(disp=0).predict(d)
def ipw(e, p):
    return (np.average(e["spend_after"], weights=e["card"] / p)
            - np.average(e["spend_after"], weights=(1 - e["card"]) / (1 - p)))

ok = p.between(0.05, 0.95)
R = pd.Series({
    "simple": d.groupby("card")["spend_after"].mean().diff().iloc[1],
    "regression": smf.ols("spend_after ~ card + spend_before + distance_km + age", d).fit().params["card"],
    "weights": ipw(d, p),
    "weights, trimmed": ipw(d[ok], p[ok]),
})
biggest = np.where(d["card"] == 1, 1 / p, 1 / (1 - p)).max()
left_out = 1 - ok.mean()
fig, ax = plt.subplots(figsize=(6, 3))
for c, name in [(0, "no card"), (1, "card")]:
    ax.hist(p[d["card"] == c], bins=20, alpha=0.5, label=name)
ax.set_xlabel("propensity score"); ax.legend()
print(round(biggest), round(left_out, 3))
R.round(1)
# %%
note = "A few customers have a card although their score is close to zero. Each of them then counts as much as dozens of others, and their chance values move the whole result."`
  }
});
