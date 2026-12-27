window.LESSONS.push({
  id: 'capstone-delivery',
  title: 'The free-delivery test',
  summary: 'Design, checks, analysis and a decision for an A/B test.',
  sections: [
    {
      heading: 'The brief',
      html: `
<p>Ida: "For three weeks we offered free delivery to half of our visitors. The number of orders went up! Can we switch it on for everybody?" Tess frowns: the delivery costs $4.20 per order.</p>
<p>The file <code>delivery_test.csv</code> has one row per visitor: <code>visitor</code>, <code>group</code> (<code>fee</code> or <code>free</code>), <code>day</code> (1 to 21), <code>customer</code> (<code>new</code> or <code>returning</code>), <code>spend_before</code>, <code>bought</code> (0/1), <code>order_value</code>, <code>margin</code> (after delivery costs, 0 without an order).</p>
`
    },
    {
      heading: 'Your route',
      html: `
<ol><li><b>Before looking at the result:</b> was the test large enough? Is the file clean? Are the groups as they should be? (Chapters 14 and 15)</li><li><b>The result:</b> orders <b>and</b> margin, each with an interval.</li><li><b>For whom?</b> The planned segments: new and returning customers.</li><li><b>The decision</b>, on one page.</li></ol>
`
    },
    {
      heading: 'What a good solution shows',
      html: `
<ul><li>The checks come before the result, and have consequences.</li><li>The decision rests on the margin, not on the measure that happens to look good.</li><li>Uncertainty is translated into dollars.</li><li>A better variant is suggested than just yes or no.</li></ul>
`,
      tip: 'In your report, first write the sentence for Ida, then the numbers. If you can\'t write the sentence, the analysis isn\'t finished.'
    }
  ],
  exercises: [
    {
      id: 'capstone-delivery-1',
      title: 'Part 1: before you look',
      instructions: `<ol><li><code>n_need</code>: how many visitors <b>per group</b> are needed to find an increase from 8% to 9% with 80% power (two-sided, 5%)? Formula: (1.96 + 0.8416)² · (p₁(1 − p₁) + p₂(1 − p₂)) / (p₂ − p₁)², rounded up.</li><li><code>d</code>: load the file. <code>doubles</code>: how many rows are repeats of a visitor? Remove them.</li><li>There are also test accounts of the staff: visitor numbers below 1,000. <code>staff</code>: how many? Remove them. Name the clean table <code>x</code>.</li><li><code>p_split</code>: is the split 50 to 50? The p-value of a chi-square test of the group sizes (<code>scipy.stats.chisquare</code>).</li><li><code>balance</code>: the difference (free − fee) of the means of <code>spend_before</code>, divided by the standard deviation of the whole column.</li><li><code>damage</code>: by how many dollars per visitor would the difference in <code>margin</code> have been wrong without the cleaning? (dirty difference − clean difference)</li></ol>`,
      kind: 'nb',
      data: ['delivery_test'],
      cells: [`import numpy as np, pandas as pd
from scipy import stats
d = pd.read_csv("data/delivery_test.csv")
d.head(3)`, ``],
      goals: [
      { t: 'Large enough?', py: `assert n_need == int(np.ceil((1.96 + .8416) ** 2 * (.08 * .92 + .09 * .91) / .01 ** 2)), "<code>int(np.ceil(...))</code>"` },
      { t: 'Clean', py: `assert doubles == 212 and staff == 6 and len(x) == 30000 and x.visitor.is_unique, "<code>d.duplicated(\\"visitor\\")</code>, then <code>visitor &gt;= 1000</code>"` },
      { t: 'Split and balance', py: `c_ = x.group.value_counts(); assert near(p_split, stats.chisquare(c_).pvalue) and near(balance, (x[x.group == "free"].spend_before.mean() - x[x.group == "fee"].spend_before.mean()) / x.spend_before.std(), 1e-3) and abs(balance) < .05, "Both groups should have had the same history"` },
      { t: 'What six accounts can do', py: `z_ = pd.read_csv("data/delivery_test.csv"); g_ = lambda t: t[t.group == "free"].margin.mean() - t[t.group == "fee"].margin.mean(); assert near(damage, g_(z_) - g_(x), 1e-3) and damage > .1, "Compare the raw file with <code>x</code>"` }
    ],
      hint: 'Keep the raw table under another name, for example <code>raw</code>.',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
d = pd.read_csv("data/delivery_test.csv")
# %%
p1, p2 = 0.08, 0.09
n_need = int(np.ceil((1.96 + 0.8416) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2))
doubles = int(d.duplicated("visitor").sum())
x = d.drop_duplicates("visitor")
staff = int((x["visitor"] < 1000).sum())
x = x[x["visitor"] >= 1000]
p_split = stats.chisquare(x["group"].value_counts()).pvalue
def diff(t, col):
    m = t.groupby("group")[col].mean()
    return m["free"] - m["fee"]
balance = diff(x, "spend_before") / x["spend_before"].std()
damage = diff(d, "margin") - diff(x, "margin")
print(n_need, doubles, staff, len(x), round(p_split, 2), round(balance, 3), round(damage, 3))`
    },
    {
      id: 'capstone-delivery-2',
      title: 'Part 2: result and segments',
      instructions: `<p><code>x</code> is the clean table.</p>
<ol><li><code>effect(t, col)</code>: a tuple (difference free − fee, lower, upper) with 1.96 standard errors.</li><li><code>R</code>: a DataFrame with rows <code>bought</code>, <code>margin</code> and columns <code>diff</code>, <code>low</code>, <code>high</code>: for all visitors, <b>per 1,000 visitors</b> (all numbers times 1,000).</li><li><code>S</code>: the same for <code>margin</code>, but rows <code>new</code> and <code>returning</code>.</li><li><code>gap</code>: the difference of the effects on <code>bought</code> between new and returning (new − returning) with its interval: a tuple (gap, low, high). (Standard error: √(se₁² + se₂²).)</li><li><code>extra</code>: how many additional orders of <b>new</b> customers per 1,000 new visitors? <code>price</code>: the lost margin of these 1,000 divided by <code>extra</code>: how much must each additional new customer bring later, so that free delivery pays off for new customers?</li><li><code>decision</code>: <code>"all"</code>, <code>"new only, and check later purchases"</code> or <code>"nobody"</code>.</li></ol>`,
      kind: 'nb',
      data: ['delivery_test'],
      setup: `import pandas as _p
x = _p.read_csv("data/delivery_test.csv").drop_duplicates("visitor"); x = x[x.visitor >= 1000].reset_index(drop=True)`,
      cells: [`import numpy as np, pandas as pd
x.groupby(["customer", "group"])[["bought", "margin"]].mean().round(3)`, ``],
      goals: [
      { t: 'A function for the effect', py: `a_, b_ = x[x.group == "fee"].margin, x[x.group == "free"].margin; s_ = np.sqrt(a_.var() / len(a_) + b_.var() / len(b_)); assert near(list(effect(x, "margin")), [b_.mean() - a_.mean(), b_.mean() - a_.mean() - 1.96 * s_, b_.mean() - a_.mean() + 1.96 * s_], 1e-4), "√(var/n + var/n)"` },
      { t: 'All visitors', py: `assert near(R.loc["bought", "diff"], 1000 * effect(x, "bought")[0], .01) and R.loc["margin", "high"] < 0 < R.loc["bought", "low"], "More orders, less margin"` },
      { t: 'New and returning', py: `assert near(S.loc["returning"].tolist(), (1000 * np.array(effect(x[x.customer == "returning"], "margin"))).tolist(), .01) and gap[1] < gap[0] < gap[2] and near(gap[0], effect(x[x.customer == "new"], "bought")[0] - effect(x[x.customer == "returning"], "bought")[0]), "<code>x[x[\\"customer\\"] == \\"new\\"]</code>"` },
      { t: 'What would it have to bring?', py: `w_ = x[x.customer == "new"]; assert near(extra, 1000 * effect(w_, "bought")[0], .01) and near(price, -1000 * effect(w_, "margin")[0] / extra, .01) and "new" in decision, "Lost margin / additional orders"` }
    ],
      hint: 'se from the interval: (high − low) / (2 · 1.96)',
      solution: `# %%
import numpy as np, pandas as pd
x.groupby(["customer", "group"])[["bought", "margin"]].mean().round(3)
# %%
def effect(t, col):
    a, b = t.loc[t["group"] == "fee", col], t.loc[t["group"] == "free", col]
    e, se = b.mean() - a.mean(), np.sqrt(a.var() / len(a) + b.var() / len(b))
    return e, e - 1.96 * se, e + 1.96 * se
def rows(parts):
    return pd.DataFrame({k: np.array(effect(t, c)) * 1000 for k, (t, c) in parts.items()}, index=["diff", "low", "high"]).T

new, old = x[x["customer"] == "new"], x[x["customer"] == "returning"]
R = rows({"bought": (x, "bought"), "margin": (x, "margin")})
S = rows({"new": (new, "margin"), "returning": (old, "margin")})
e1, e2 = effect(new, "bought"), effect(old, "bought")
se = np.hypot(e1[2] - e1[1], e2[2] - e2[1]) / (2 * 1.96)
gap = (e1[0] - e2[0], e1[0] - e2[0] - 1.96 * se, e1[0] - e2[0] + 1.96 * se)
extra = 1000 * e1[0]
price = -1000 * effect(new, "margin")[0] / extra
decision = "new only, and check later purchases"
print(R.round(1), S.round(1), np.round(gap, 4), round(extra, 1), round(price, 2), sep="\\n")`
    }
  ],
  quiz: [
    { q: 'Orders +0.7 points (interval 0.1 to 1.3), margin per visitor −$0.27 (interval −0.36 to −0.19). What do you decide?', options: ['Switch it on, more orders are good', 'Not for everybody: the additional orders don\'t pay for the delivery costs', 'Test again until both are positive', 'Nothing can be said'], answer: 1, explain: 'The goal of the shop is margin, not the number of orders.' },
    { q: 'Six staff accounts are among 30,000 visitors. Why are they worth mentioning?', options: ['They aren\'t', 'Their extremely large orders move the mean of the margin considerably', 'They lower the power', 'They are in both groups equally'], answer: 1, explain: 'With money, single rows can dominate a mean.' },
    { q: 'Why was the segment "new or returning" decided on before the test?', options: ['For the computer', 'Whoever looks for a segment afterwards always finds one by chance', 'Because it is alphabetical', 'To make the groups equal'], answer: 1, explain: 'Planned segments count more (Lesson 15.7).' }
  ],
  project:
  {
    id: 'capstone-delivery-p',
    title: 'Part 3: the page for Ida and Tess',
    instructions: `<p>Write the decision on one page. Take your numbers from part 2.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The answer in one sentence |', placeholder: '', rows: 4 }, { label: 'What we have found, per 1,000 visitors', placeholder: 'Orders and margin, both with ranges', rows: 4 }, { label: 'For whom is it different?', placeholder: 'New and returning, with the caution it deserves', rows: 4 }, { label: 'What was cleaned, and what we don\'t know', placeholder: 'Duplicates, staff accounts, later purchases', rows: 4 }, { label: 'The suggestion with a date and a limit', placeholder: 'When do we stop?', rows: 4 }],
    checklist: ['The first sentence contains the decision', 'The decision rests on the margin', 'The cleaning is mentioned, with its effect', 'There is a next step with a limit at which it is stopped'],
    model: `<p><b>No free delivery for everybody. For the first order of new customers we continue the trial.</b></p>
<p><b>Found:</b> per 1,000 visitors, free delivery brings about 7 more orders (1 to 13). But it costs us about $270 in margin ($190 to $360), since we pay the delivery ourselves for those who would have ordered anyway.</p>
<p><b>For whom?</b> With returning customers we see no additional orders, only the cost: about $530 less per 1,000. With new customers there are about 18 more orders, and the loss is small: about $60 per 1,000, perhaps even zero. This difference between the groups was planned before the test, and it is clear.</p>
<p><b>Cleaned:</b> 212 visitors were in the file twice, and 6 staff accounts with large test orders. Without this, the loss would have looked less than half as large. <b>Unknown:</b> whether the new customers come back. Three weeks are too short for this.</p>
<p><b>Suggestion:</b> from 6 July on, free delivery for the first order, again by lot for half of the new visitors, for 8 weeks. Each additional customer costs us about $3.50. If they haven't brought in at least $3.50 of margin with later purchases by the end of September, we stop.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
