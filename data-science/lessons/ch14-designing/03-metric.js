window.LESSONS.push({
  id: 'metric',
  title: 'Choosing the metric',
  summary: 'One main metric, guardrails and early signals.',
  sections: [
    {
      heading: 'One number decides',
      html: `
<p>Before the test, you choose <b>one</b> main metric. With five of them, one will always look good by chance (Lesson 12.8). A good main metric is:</p>
<ul><li><b>close to the goal</b>: money, plants that survive, customers who stay</li><li><b>able to move</b> within the time of the test</li><li><b>hard to cheat</b>: more clicks are easy to get, with a misleading button</li><li><b>counted per assigned unit</b>: per visitor, if visitors were assigned</li></ul>
`
    },
    {
      heading: 'Guardrails',
      html: `
<p><b>Guardrails</b> are numbers that mustn't get worse: complaints, returns, loading time, margin. They don't have to improve. For them you ask: "can I rule out serious harm?" That is the non-inferiority test from Lesson 12.6.</p>
`
    },
    {
      heading: 'Sensitive or important?',
      html: `
<p>There is a tension here. What matters most (customers who stay for years) moves slowly and is noisy. What reacts fast (clicks) often says little about it.</p>
<div class="ds-slot" data-i="0"></div>
<p>Spend is the best metric for the money, and the most expensive one to measure. Large purchases by a few customers make a lot of noise.</p>
`,
      examples: [
        { caption: 'How many visitors does each metric need? (80% power)', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
old = v[v["group"] == "old"]
def needed(x, lift):                                 # per group, to find a relative change
    return int(16 * x.var() / (lift * x.mean()) ** 2)

for name, x in [("added to basket (simulated)", np.repeat([1, 0], [3000, 7000])), ("bought", old["bought"]), ("spend per visitor", old["spend"])]:
    print(f"{name:<28} +10%: {needed(pd.Series(x), 0.10):>7,} visitors per group")`, out: [{"k":"text","v":"added to basket (simulated)  +10%:   3,733 visitors per group\nbought                       +10%:  14,564 visitors per group\nspend per visitor            +10%:  22,640 visitors per group\n"}] }
      ]
    },
    {
      heading: 'Early signals',
      html: `
<p>A <b>surrogate</b> stands for something that takes too long: "second purchase within 30 days" for "stays for three years". That is allowed if you have checked in earlier data that it really leads to the goal, and that changes in one bring changes in the other. A high correlation alone isn't enough: ice cream sales are no surrogate for sunburn protection.</p>
`,
      tip: 'Write the metric as a sentence that a stranger could calculate: "Orders with status complete within 14 days after the first exposure, per assigned visitor."'
    }
  ],
  exercises: [
    {
      id: 'metric-1',
      title: 'Four numbers from one test',
      instructions: `<p>Calculate for <code>data/ab_checkout.csv</code>, always <b>per assigned visitor</b> in the group:</p>
<ol><li><code>r</code>: a table with the rows <code>new</code> and <code>old</code>, and the columns <code>rate</code> (share who bought), <code>spend</code> (mean spend, with zeros), <code>basket</code> (mean spend <b>of the buyers</b>) and <code>visits</code> (mean visits).</li><li><code>lift</code>: a Series with the relative change (new ÷ old − 1) of all four.</li><li><code>need</code>: a Series: for <code>rate</code>, <code>spend</code> and <code>visits</code>, the number of visitors per group for a relative change of 5%, by the rule <code>16 · variance / (0.05 · mean)²</code>, from the old group (rounded up).</li><li><code>trap</code>: the name of the column that must <b>not</b> be compared as if it were random, because it only contains people who bought.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np, pandas as pd
v = pd.read_csv("data/ab_checkout.csv")`, ``],
      goals: [
      { t: 'The table', py: `b = v[v.bought == 1].groupby("group").spend.mean(); g_ = v.groupby("group"); assert near(r.loc["new", "rate"], g_.bought.mean()["new"]) and near(r.loc["old", "spend"], g_.spend.mean()["old"]) and near(r.loc["new", "basket"], b["new"]) and near(r.loc["old", "visits"], g_.visits.mean()["old"]), "Only <code>basket</code> uses the buyers alone."` },
      { t: 'The lifts', py: `assert near(lift["rate"], r.loc["new", "rate"] / r.loc["old", "rate"] - 1) and near(lift["basket"], r.loc["new", "basket"] / r.loc["old", "basket"] - 1), "<code>r.loc[\\"new\\"] / r.loc[\\"old\\"] - 1</code>"` },
      { t: 'How many?', py: `o = v[v.group == "old"]; assert all(abs(need[a] - 16 * o[c].var() / (.05 * o[c].mean()) ** 2) < 1.5 for a, c in [("rate", "bought"), ("spend", "spend"), ("visits", "visits")]), "<code>np.ceil(16 * x.var() / (0.05 * x.mean())**2)</code>"` },
      { t: 'The trap', py: `assert trap == "basket", "Which one leaves out part of the assigned visitors?"` }
    ],
      hint: 'If the new page brings hesitant people to buy a small thing, the mean basket falls although everything got better.',
      solution: `# %%
import numpy as np, pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
# %%
r = v.groupby("group").agg(rate=("bought", "mean"), spend=("spend", "mean"), visits=("visits", "mean"))
r["basket"] = v[v["bought"] == 1].groupby("group")["spend"].mean()
lift = r.loc["new"] / r.loc["old"] - 1
old = v[v["group"] == "old"]
def n5(x):
    return np.ceil(16 * x.var() / (0.05 * x.mean()) ** 2)

need = pd.Series({"rate": n5(old["bought"]), "spend": n5(old["spend"]), "visits": n5(old["visits"])})
trap = "basket"
print(lift.round(3), need, sep="\\n")
r`
    },
    {
      id: 'metric-2',
      title: 'The newsletter',
      instructions: `<p>You are testing a new subject line for the newsletter. What do you choose as the main metric?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Orders within 7 days per recipient. Guardrail: unsubscriptions.', why: 'Yes. Close to the goal, quick enough, and it can\'t be won with an empty promise.' },
      { text: 'Customer value after five years.', why: 'Right goal, but you would wait five years for a subject line.' },
      { text: 'The share who open it.', why: '"You have won!" gets opened. And then?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How many main metrics does a test have?', options: ['One, chosen beforehand', 'As many as possible', 'The one that looks best afterwards', 'At least three'], answer: 0, explain: 'Further metrics are allowed, but as guardrails or as ideas for the next test.' },
    { q: 'Why is "mean basket of the buyers" a dangerous metric?', options: ['It is hard to calculate', 'The buyers in both groups are no longer comparable, because the version decides who buys', 'It is always smaller', 'It has no variance'], answer: 1, explain: 'Count per <b>assigned</b> visitor.' },
    { q: 'What must a guardrail do?', options: ['Improve', 'Not get seriously worse', 'Be significant', 'Replace the main metric'], answer: 1, explain: 'That is why a guardrail is judged by its confidence interval.' }
  ],
  project:
  {
    id: 'metric-p',
    title: 'Is the early signal any good?',
    instructions: `<p><code>past</code> holds 40 earlier tests: <code>clicks</code> (effect on clicks), <code>month</code> (effect on orders in the first month) and <code>year</code> (effect on orders over the whole year), all in percent.</p>
<ol><li><code>r_clicks</code>, <code>r_month</code>: the correlations with <code>year</code>.</li><li><code>same_clicks</code>, <code>same_month</code>: the share of the tests in which the early signal points in the same direction (sign) as <code>year</code>.</li><li><code>wins</code>: the tests with <code>clicks &gt; 2</code>. <code>regret</code>: the share of them that were harmful over the year (<code>year &lt; 0</code>).</li><li>Two scatter charts side by side, each with lines at 0.</li><li><code>choice</code>: <code>"clicks"</code> or <code>"month"</code>. <code>why</code>: a sentence with a number.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(148); _y = _r.normal(.3, 2, 40); past = _p.DataFrame({"clicks": (.25 * _y + _r.normal(1, 3.2, 40)).round(1), "month": (.8 * _y + _r.normal(0, .9, 40)).round(1), "year": _y.round(1)})`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
past.head(3)`, ``, `why = ""`],
    goals: [
    { t: 'Correlations', py: `assert near(r_clicks, past.clicks.corr(past.year)) and near(r_month, past.month.corr(past.year)), "<code>past[\\"clicks\\"].corr(past[\\"year\\"])</code>"` },
    { t: 'The same direction', py: `S = lambda c: (np.sign(past[c]) == np.sign(past.year)).mean(); assert near(same_clicks, S("clicks")) and near(same_month, S("month")), "<code>(np.sign(a) == np.sign(b)).mean()</code>"` },
    { t: 'Regret', py: `k = past[past.clicks > 2]; assert len(wins) == len(k) and near(regret, (k.year < 0).mean()), "The share of <code>year < 0</code> among the winners by clicks."` },
    { t: 'Two charts and a choice', py: `assert len(axes) >= 2 and all(a.collections and len(a.lines) >= 2 for a in axes[:2]) and choice == "month" and len(why) > 40, "<code>ax.axhline(0)</code> and <code>ax.axvline(0)</code>"` }
  ],
    hint: '<code>for a, c in zip(ax, ["clicks", "month"]): a.scatter(past[c], past["year"])</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
# %%
r_clicks, r_month = past["clicks"].corr(past["year"]), past["month"].corr(past["year"])
def agree(c):
    return (np.sign(past[c]) == np.sign(past["year"])).mean()

same_clicks, same_month = agree("clicks"), agree("month")
wins = past[past["clicks"] > 2]
regret = (wins["year"] < 0).mean()
fig, ax = plt.subplots(1, 2, figsize=(7, 3), sharey=True)
for a, c in zip(ax, ["clicks", "month"]):
    a.scatter(past[c], past["year"], alpha=0.7)
    a.axhline(0, linewidth=1); a.axvline(0, linewidth=1)
    a.set_xlabel(c)
ax[0].set_ylabel("effect over the year")
r_clicks, r_month, same_clicks, same_month, regret
# %%
choice = "month"
why = f"The first month pointed in the same direction as the year in {same_month:.0%} of the tests, clicks only in {same_clicks:.0%}, and {regret:.0%} of the click winners harmed us over the year."`
  }
});
