window.LESSONS.push({
  id: 'ship-it',
  title: 'Reading the result',
  summary: 'The difference, the interval and the decision.',
  sections: [
    {
      heading: 'Three numbers for each metric',
      html: `
<ol><li>The <b>difference</b>, absolute ("+1.6 points") and relative ("+16%").</li><li>The <b>interval</b> around it.</li><li>What it <b>means</b>: orders or money per month.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>"Points" and "percent" must be kept apart: from 10% to 12% is <b>+2 points</b> and <b>+20%</b>. If you confuse them, you are out by a factor of ten.</p>
`,
      examples: [
        { caption: 'The new checkout', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from statsmodels.stats.proportion import confint_proportions_2indep, proportions_ztest
v = pd.read_csv("data/ab_checkout.csv")
k = v.groupby("group")["bought"].agg(["sum", "size"]).loc[["new", "old"]]
p_new, p_old = k["sum"] / k["size"]
low, high = confint_proportions_2indep(*k.loc["new"], *k.loc["old"])
print(f"old {p_old:.2%}, new {p_new:.2%}")
print(f"difference {100 * (p_new - p_old):+.2f} points, 95%: {100 * low:+.2f} to {100 * high:+.2f}, p = {proportions_ztest(k['sum'], k['size'])[1]:.5f}")
print(f"relative   {p_new / p_old - 1:+.0%}, 95%: {low / p_old:+.0%} to {high / p_old:+.0%}")
print(f"for 50,000 visitors a month: {50_000 * low:.0f} to {50_000 * high:.0f} more orders")`, out: [{"k":"text","v":"old 9.90%, new 11.52%\ndifference +1.63 points, 95%: +0.84 to +2.41, p = 0.00005\nrelative   +16%, 95%: +9% to +24%\nfor 50,000 visitors a month: 422 to 1205 more orders\n"}] }
      ]
    },
    {
      heading: 'Five pictures, five decisions',
      html: `
<p>Compare the interval with two lines: zero, and the smallest effect worth having.</p>
`
    },
    {
      heading: '"Not significant" isn\'t the end',
      html: `
<p>A flat result can mean two quite different things. Look at the interval: is it <b>narrow</b> around zero (you know that nothing much happens), or <b>wide</b> (you still know nothing)?</p>
`
    },
    {
      heading: 'The winner\'s curse',
      html: `
<p>If you only introduce tests with p < 0.05, you will mostly report effects that are too large. The more tightly you calculated the sample, the stronger this is (Lesson 11.8). So plan carefully with the <b>lower half</b> of the interval, not with the point in the middle.</p>
`,
      tip: 'Write the decision as a sentence beside the number: "We introduce it. It probably brings between 420 and 1,200 more orders a month. We will check in September whether this is still so."'
    }
  ],
  exercises: [
    {
      id: 'ship-it-1',
      title: 'A report as a function',
      instructions: `<p>Write a function <code>report(k_old, n_old, k_new, n_new, worth)</code> that returns a dictionary:</p>
<ul><li><code>points</code>: the difference in <b>percentage points</b> (so times 100)</li><li><code>percent</code>: the relative change in percent</li><li><code>low</code>, <code>high</code>: the 95% interval of the difference in points (standard error √(p₁q₁/n₁ + p₂q₂/n₂), 1.96)</li><li><code>decision</code>: <code>"ship"</code> if <code>low &gt; 0</code>; <code>"harm"</code> if <code>high &lt; 0</code>; <code>"drop"</code> if <code>high &lt; worth</code>; otherwise <code>"unclear"</code> (<code>worth</code> in points)</li></ul>
<p>Then:</p>
<ol><li><code>r1</code>: the report for 500 of 10,000 (old) and 590 of 10,000 (new), worth 0.5.</li><li><code>r2</code>: 5,000 of 100,000 and 5,040 of 100,000, worth 0.5.</li><li><code>r3</code>: 50 of 1,000 and 58 of 1,000, worth 0.5.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np`, ``],
      goals: [
      { t: 'Points and percent', py: `x = report(1000, 10000, 1200, 10000, .5); assert near(x["points"], 2) and near(x["percent"], 20), "From 10% to 12%: +2 points, +20%."` },
      { t: 'The interval', py: `x = report(1000, 10000, 1200, 10000, .5); s_ = 196 * (.09 / 1e4 + .12 * .88 / 1e4) ** .5; assert near([x["low"], x["high"]], [2 - s_, 2 + s_], 1e-3), "points ± 1.96 · standard error · 100"` },
      { t: 'Three reports', py: `assert [r["decision"] for r in (r1, r2, r3)] == ["ship", "drop", "unclear"], "Look at the order of the conditions."` },
      { t: 'Harm', py: `assert report(1000, 10000, 800, 10000, .5)["decision"] == "harm", "The whole interval below 0"` }
    ],
      hint: 'r2 and r3 both cover zero. The difference lies in the width.',
      solution: `# %%
import numpy as np
def report(k_old, n_old, k_new, n_new, worth):
    a, b = k_old / n_old, k_new / n_new
    se = 100 * np.sqrt(a * (1 - a) / n_old + b * (1 - b) / n_new)
    points = 100 * (b - a)
    low, high = points - 1.96 * se, points + 1.96 * se
    decision = "ship" if low > 0 else "harm" if high < 0 else "drop" if high < worth else "unclear"
    return {"points": points, "percent": 100 * (b / a - 1), "low": low, "high": high, "decision": decision}

r1 = report(500, 10_000, 590, 10_000, 0.5)
r2 = report(5_000, 100_000, 5_040, 100_000, 0.5)
r3 = report(50, 1_000, 58, 1_000, 0.5)
r1, r2, r3`
    },
    {
      id: 'ship-it-2',
      title: 'Significant, but',
      instructions: `<p>A test with two million visitors shows: orders +0.03 points (95%: +0.01 to +0.05), p = 0.004. The change needs a programmer for a month. Worth it would be from +0.2 points on.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Don\'t introduce it: the interval lies entirely below what would be worth it.', why: 'Yes. You now know this very exactly. That is a good result, too.' },
      { text: 'Test longer.', why: 'The interval is already narrow. More visitors won\'t make the effect larger.' },
      { text: 'Introduce it, it is significant.', why: 'It is real, and too small to be worth the month.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The rate rises from 4% to 5%. Which statement is correct?', options: ['+1%', '+1 percentage point, or +25%', '+25 percentage points', '+5%'], answer: 1, explain: 'Points are the difference, percent is relative to the starting value.' },
    { q: 'The interval for the difference is −0.1 to +0.1 points. Worth having would be +0.5. What do you do?', options: ['Test longer', 'Drop the idea: a worthwhile effect is ruled out', 'Introduce it', 'Repeat the test'], answer: 1, explain: 'A narrow interval around zero is a clear answer.' },
    { q: 'Which number do you use to plan the money for next year?', options: ['The upper limit', 'The point in the middle, always', 'Rather the lower half of the interval, because winners look better than they are', 'The p-value'], answer: 2, explain: 'The winner\'s curse makes selected results too large.' }
  ],
  project:
  {
    id: 'ship-it-p',
    title: 'The page for Rosa',
    instructions: `<p>Evaluate <code>data/ab_checkout.csv</code> completely and write Rosa's page.</p>
<ol><li><code>p_split</code>: the split check (chi-square). <code>p_before</code>: a Welch test for <code>spend_before</code>.</li><li><code>res</code>: a table with the rows <code>buyers in %</code> and <code>spend in $</code> and the columns <code>old</code>, <code>new</code>, <code>diff</code>, <code>low</code>, <code>high</code> (95%; for both with the Welch standard error √(s²/n + s²/n) and 1.96).</li><li><code>month</code>: a pair: how much more spend (in $) the lower and the upper limit mean for 50,000 visitors a month.</li><li>A chart with both daily curves: the share of buyers per day and group.</li><li><code>page</code>: at least four sentences: the decision, the size with the range, what you checked, and what remains open.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
v = pd.read_csv("data/ab_checkout.csv", parse_dates=["date"])`, ``, `page = """
"""`],
    goals: [
    { t: 'Checked first', py: `a_, b_ = v[v.group == "new"], v[v.group == "old"]; assert near(p_split, stats.chisquare(v.group.value_counts()).pvalue) and near(p_before, stats.ttest_ind(a_.spend_before, b_.spend_before, equal_var=False).pvalue), "Chi-square on the counts, and a Welch test on <code>spend_before</code>."` },
    { t: 'The table', py: `a_, b_ = v[v.group == "new"].spend, v[v.group == "old"].spend; s_ = 1.96 * (a_.var() / len(a_) + b_.var() / len(b_)) ** .5; w_ = res.loc["spend in $"]; assert near([w_["old"], w_["new"], w_["low"], w_["high"]], [b_.mean(), a_.mean(), a_.mean() - b_.mean() - s_, a_.mean() - b_.mean() + s_], 1e-3) and near(res.loc["buyers in %", "diff"], 100 * (v[v.group == "new"].bought.mean() - v[v.group == "old"].bought.mean())), "Buyers times 100, spend in dollars."` },
    { t: 'Per month', py: `assert near(list(month), [50000 * res.loc["spend in $", "low"], 50000 * res.loc["spend in $", "high"]], 1), "Limits × 50,000"` },
    { t: 'The chart', py: `assert any(len([l for l in a.lines if len(l.get_ydata()) == 14]) >= 2 for a in axes), "<code>v.pivot_table(index=\\"date\\", columns=\\"group\\", values=\\"bought\\").plot()</code>"` },
    { t: 'The page', py: `assert page.count(".") >= 4 and len(page) > 250 and any(c.isdigit() for c in page), "Start with the decision."` }
  ],
    hint: 'A function <code>line(col, factor=1)</code> that returns old, new, diff, low, high saves you doing it twice.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
v = pd.read_csv("data/ab_checkout.csv", parse_dates=["date"])
# %%
new, old = v[v["group"] == "new"], v[v["group"] == "old"]
p_split = stats.chisquare(v["group"].value_counts()).pvalue
p_before = stats.ttest_ind(new["spend_before"], old["spend_before"], equal_var=False).pvalue
def line(col, factor=1):
    a, b = old[col] * factor, new[col] * factor
    half = 1.96 * np.sqrt(a.var() / len(a) + b.var() / len(b))
    d = b.mean() - a.mean()
    return {"old": a.mean(), "new": b.mean(), "diff": d, "low": d - half, "high": d + half}

res = pd.DataFrame({"buyers in %": line("bought", 100), "spend in $": line("spend")}).T
month = (50_000 * res.loc["spend in $", "low"], 50_000 * res.loc["spend in $", "high"])
v.pivot_table(index="date", columns="group", values="bought").plot(figsize=(6.5, 3), ylabel="share who buy")
print(p_split, p_before, month)
res.round(2)
# %%
b, s = res.loc["buyers in %"], res.loc["spend in $"]
page = f"""We introduce the new checkout. The share of buyers rose from {b['old']:.1f}% to {b['new']:.1f}%, that is {b['diff']:+.1f} points (95% range: {b['low']:+.1f} to {b['high']:+.1f}).
At 50,000 visitors a month, this means between \${month[0]:,.0f} and \${month[1]:,.0f} more spend.
The split of the visitors is in order, and before the test both groups had spent the same.
What we don't know yet: whether the effect lasts longer than the two weeks of the test. We will look again in September."""
print(page)`
  }
});
