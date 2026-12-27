window.LESSONS.push({
  id: 'big-enough',
  title: 'Big enough to matter',
  summary: 'Effect sizes, showing two things are equal.',
  sections: [
    {
      heading: 'Significant isn\'t important',
      html: `
<p>With enough data, everything becomes "significant". The question for Rosa is a different one: <b>is it large enough to do something about it?</b></p>
`
    },
    {
      heading: 'Effect sizes',
      html: `
<p><b>In the real unit</b> is the best: "$0.40 more per customer", "2 days earlier". Everybody can judge that.</p>
<p><b>Standardised</b> helps if nobody knows the unit. <b>Cohen's d</b> is the difference divided by the sd of the single values.</p>
<div class="ds-slot" data-i="0"></div>
<p>The old rule of thumb "0.2 small, 0.5 medium, 0.8 large" is only a makeshift. An improvement of 0.05 sd in delivery times can be worth a fortune with a million parcels, and d = 1 can be irrelevant.</p>
`,
      examples: [
        { caption: 'Cohen\'s d for the lamp', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from scipy import stats
t = pd.read_csv("data/light_trial.csv")
a, b = t.loc[t["light"] == "red-blue", "height_cm"], t.loc[t["light"] == "white", "height_cm"]
sd = np.sqrt((a.var() + b.var()) / 2)
d = (a.mean() - b.mean()) / sd
print(f"d = {d:.2f}")
print(f"a random plant under red-blue is taller than one under white in {stats.norm.cdf(d / np.sqrt(2)):.0%} of cases")`, out: [{"k":"text","v":"d = 0.79\na random plant under red-blue is taller than one under white in 71% of cases\n"}] }
      ]
    },
    {
      heading: 'Showing that two things are equal',
      html: `
<p>"p = 0.6, so both soils are equally good." You already know this is wrong. But how <b>do</b> you show equality? Turn the question around. Decide beforehand which difference would be <b>too small to matter</b>, for example ±20 g. Then show that the whole interval lies within these borders. This is called an <b>equivalence test</b> (TOST), and uses the 90% interval.</p>
<div class="ds-slot" data-i="0"></div>
<p>The same thinking with only one border is called <b>non-inferiority</b>: "the cheap one is at most 10 g worse".</p>
`,
      examples: [
        { caption: 'Is the cheaper label as good?', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(9)
old, cheap = rng.normal(400, 40, 120), rng.normal(398, 40, 120)
r = stats.ttest_ind(cheap, old, equal_var=False)
lo, hi = r.confidence_interval(0.90)
print(f"difference {cheap.mean() - old.mean():.1f} g, 90% interval {lo:.1f} to {hi:.1f}")
print("equal within ±20 g:", lo > -20 and hi < 20)`, out: [{"k":"text","v":"difference -3.4 g, 90% interval -11.9 to 5.0\nequal within ±20 g: True\n"}] }
      ]
    },
    {
      heading: 'Four cases, four sentences',
      html: `
<div class="tbl"><table><tr><th>The interval …</th><th>You say</th></tr><tr><td>lies completely above what matters</td><td>there is a useful effect</td></tr><tr><td>lies above 0, but within "doesn't matter"</td><td>there is an effect, but it is too small</td></tr><tr><td>lies within "doesn't matter" on both sides of 0</td><td>practically equal</td></tr><tr><td>reaches from "harmful" to "useful"</td><td>we don't know. More data!</td></tr></table></div>
`,
      tip: 'Write down the smallest effect that is worth it <b>before</b> the test. Afterwards, everybody finds exactly that effect important which came out.'
    }
  ],
  exercises: [
    {
      id: 'big-enough-1',
      title: 'Sort the results',
      instructions: `<p><code>r</code> contains 6 tests with <code>effect</code> and <code>se</code> in $. An effect matters from $1 on (in both directions).</p>
<ol><li>Add <code>low</code> and <code>high</code> (95%, ±1.96 × se).</li><li>Add <code>verdict</code> with one of these words: <code>"useful"</code> (whole interval above 1), <code>"harmful"</code> (whole interval below −1), <code>"too small"</code> (whole interval between −1 and 1), otherwise <code>"unclear"</code>.</li><li><code>sig</code>: the number of tests whose interval doesn't contain 0.</li><li><code>sig_small</code>: the names of the tests that are significant <b>and</b> too small.</li><li><code>d</code>: Cohen's d for test "A", if the single values have an sd of 12.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
r = _p.DataFrame({"effect": [2.4, .3, .1, 1.3, -.2, -3.1], "se": [.5, .1, .3, .9, 1.4, .8]}, index=list("ABCDEF"))`,
      cells: [`import numpy as np, pandas as pd
r`, ``],
      goals: [
      { t: 'Intervals', py: `assert near(r["low"], r.effect - 1.96 * r.se) and near(r["high"], r.effect + 1.96 * r.se), "effect ± 1.96 × se"` },
      { t: 'Four words', py: `assert r["verdict"].tolist() == ["useful", "too small", "too small", "unclear", "unclear", "harmful"], "<code>np.select([low > 1, high < -1, (low > -1) & (high < 1)], [...], \\"unclear\\")</code>"` },
      { t: 'Significant?', py: `assert sig == 3 and list(sig_small) == ["B"], "low > 0 or high < 0"` },
      { t: 'Cohen\'s d', py: `assert near(d, .2), "2.4 / 12"` }
    ],
      done: 'B is "highly significant" and useless. D is "not significant" and could be the best idea of all. If you only look at p, you mix up both.',
      hint: '<code>np.select</code> takes a list of conditions and a list of words.',
      solution: `# %%
import numpy as np, pandas as pd
r["low"], r["high"] = r["effect"] - 1.96 * r["se"], r["effect"] + 1.96 * r["se"]
r["verdict"] = np.select([r["low"] > 1, r["high"] < -1, (r["low"] > -1) & (r["high"] < 1)], ["useful", "harmful", "too small"], "unclear")
s = (r["low"] > 0) | (r["high"] < 0)
sig = int(s.sum())
sig_small = r.index[s & (r["verdict"] == "too small")].tolist()
d = 2.4 / 12
r.round(2)`
    },
    {
      id: 'big-enough-2',
      title: 'The cheaper soil',
      instructions: `<p>Omar wants to change to a cheaper soil. "In the test there was no significant difference (p = 0.4), so it is just as good." The interval of the difference runs from −80 g to +35 g, with a yield of 400 g. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'We don\'t know yet. First decide what loss would be all right, then test with enough pots.', why: 'Yes. "Not significant" and "equal" are two different things.' },
      { text: 'The cheap one is worse.', why: 'That isn\'t shown either.' },
      { text: 'Good, change it.', why: 'It could cost 20% of the harvest.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does Cohen\'s d measure?', options: ['The p-value', 'The difference in units of the standard deviation of the single values', 'The number of participants', 'The direction'], answer: 1, explain: 'It is independent of n, unlike t and p.' },
    { q: 'How do you show that two things are practically equal?', options: ['With p > 0.05', 'By showing that the whole interval lies within borders fixed beforehand', 'With a very small sample', 'It is impossible'], answer: 1, explain: 'A small sample would always give p > 0.05, and prove nothing.' },
    { q: 'An interval goes from −$3 to +$8 per customer. What is the right conclusion?', options: ['There is no effect', 'The effect is $2.50', 'We don\'t know enough. It could be a loss or a large gain', 'It is significant'], answer: 2, explain: 'More data, or accept the risk with open eyes.' }
  ],
  project:
  {
    id: 'big-enough-p',
    title: 'As good as the expensive one?',
    instructions: `<p>Tess would like to use the cheaper box (<b>new</b>), if it doesn't cost customers more than <b>$1 of monthly spending</b> each.</p>
<ol><li><code>margin = -1</code> is the border. <code>diff</code>: the difference of the mean <code>spend</code>, new − old.</li><li><code>low90</code>, <code>high90</code>: the 90% interval (Welch).</li><li><code>not_worse</code>: is the lower end above the border? (<code>True</code>/<code>False</code>)</li><li><code>p_diff</code>: the p-value of the usual test for a difference.</li><li><code>d</code>: Cohen's d.</li><li>A chart: the difference with its interval, a line at 0 and one at the border.</li><li><code>memo</code>: two sentences for Tess, without the word "significant".</li></ol>`,
    kind: 'nb',
    data: ['box_test'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
b = pd.read_csv("data/box_test.csv")
margin = -1`, ``, `memo = ""`],
    goals: [
    { t: 'The difference with a 90% interval', py: `n, o = b[b.group == "new"].spend, b[b.group == "old"].spend; k = stats.ttest_ind(n, o, equal_var=False).confidence_interval(.9); assert near(diff, n.mean() - o.mean()) and near([low90, high90], [k.low, k.high], .001), "<code>.confidence_interval(0.90)</code>"` },
    { t: 'Not worse?', py: `assert not_worse == (low90 > -1), "Compare the lower end with the border."` },
    { t: 'The usual test, and d', py: `n, o = b[b.group == "new"].spend, b[b.group == "old"].spend; assert near(p_diff, stats.ttest_ind(n, o, equal_var=False).pvalue, 1e-4) and near(d, (n.mean() - o.mean()) / ((n.var() + o.var()) / 2) ** .5, .001), "p for H₀: no difference. d: the difference ÷ sd."` },
    { t: 'The chart', py: `assert any(len(a.lines) >= 3 for a in axes), "The interval, 0 and the border."` },
    { t: 'The memo', py: `assert len(memo) > 60 and "significant" not in memo.lower(), "What may Tess do, and how certain is it?"` }
  ],
    hint: 'Not finding a difference (<code>p_diff</code>) and showing "not worse" are separate questions. Here you can answer the second one.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
b = pd.read_csv("data/box_test.csv")
margin = -1
# %%
new, old = b.loc[b["group"] == "new", "spend"], b.loc[b["group"] == "old", "spend"]
r = stats.ttest_ind(new, old, equal_var=False)
diff = new.mean() - old.mean()
low90, high90 = r.confidence_interval(0.90)
not_worse = bool(low90 > margin)
p_diff = r.pvalue
d = diff / np.sqrt((new.var() + old.var()) / 2)
fig, ax = plt.subplots(figsize=(6, 1.8))
ax.plot([low90, high90], [0, 0], linewidth=5)
ax.plot(diff, 0, "o", color="C1")
ax.axvline(0, linewidth=1); ax.axvline(margin, linestyle="--", color="C3")
ax.set_yticks([]); ax.set_xlabel("new minus old, $ per month (90% interval)")
diff, low90, high90, p_diff, d
# %%
memo = f"The cheaper box doesn't cost us customers' money: a loss of more than 1 dollar a month is practically ruled out (range {low90:.2f} to {high90:.2f}). It even looks a little better, but that isn't certain."
memo`
  }
});
