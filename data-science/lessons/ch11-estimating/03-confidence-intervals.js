window.LESSONS.push({
  id: 'confidence-intervals',
  title: 'Confidence intervals in depth',
  summary: 'Building them, testing how often they are right.',
  sections: [
    {
      heading: 'What the 95% are about',
      html: `
<p>A 95% confidence interval is a <b>procedure</b>. If you repeat the study many times, each with a new sample and a new interval, then about 95 of 100 intervals contain the truth. Your own interval is one of them. Whether it is one of the good ones you don't know.</p>
`
    },
    {
      heading: 'Three ways to build one',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>With small samples, the sd itself is only a guess. The <b>t distribution</b> takes this into account and makes the interval wider: with n = 5 by the factor 2.78 instead of 1.96, from about n = 50 there is hardly any difference. So for means always use t.</p>
`,
      examples: [
        { caption: 'The same 20 values, three intervals', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(8)
x = rng.gamma(6, 4, 20)
m, se = x.mean(), stats.sem(x)

print("normal:   ", (m + np.array([-1.96, 1.96]) * se).round(1))
print("t:        ", np.round(stats.t.interval(0.95, len(x) - 1, m, se), 1))
b = [rng.choice(x, 20).mean() for _ in range(5000)]
print("bootstrap:", np.quantile(b, [0.025, 0.975]).round(1))`, out: [{"k":"text","v":"normal:    [16.2 24.9]\nt:         [15.9 25.2]\nbootstrap: [16.5 25. ]\n"}] }
      ]
    },
    {
      heading: 'For shares',
      html: `
<p>The simple formula p ± 1.96·SE fails for small numbers. If 0 of 30 plants are ill, it gives "0% to 0%". The <b>Wilson</b> interval does better:</p>
<div class="ds-slot" data-i="0"></div>
<p>So up to 11% may well be ill. (Rule of three: if nothing happened in n tries, up to 3/n is plausible.)</p>
`,
      examples: [
        { caption: '0 of 30 plants are ill', kind: 'cell', lang: 'python', code: `from statsmodels.stats.proportion import proportion_confint
print("simple:", proportion_confint(0, 30, method="normal"))
print("Wilson:", np.round(proportion_confint(0, 30, method="wilson"), 3))`, out: [{"k":"text","v":"simple: (0.0, 0.0)\nWilson: [0.    0.114]\n"}] }
      ]
    },
    {
      heading: 'What it is not',
      html: `
<ul><li>Not: "With a probability of 95% the truth lies in this interval." In this way of thinking, the truth is fixed and the interval jumps about. (With Bayes, in Chapter 13, you may say it.)</li><li>Not: "95% of the plants lie in it."</li><li>Not: "The next study will land in it with 95%." It is about 83%, because the next one has scatter too.</li></ul>
`,
      tip: 'Report the interval, not only the estimate. "+8% (−1% to +17%)" is a completely different message from "+8% (+7% to +9%)".'
    }
  ],
  exercises: [
    {
      id: 'confidence-intervals-1',
      title: 'How honest is your interval?',
      instructions: `<p>You are to test how often the "simple" interval for shares really contains the truth.</p>
<ol><li>A function <code>simple(k, n)</code> that returns the pair (p − 1.96·SE, p + 1.96·SE) for k hits out of n.</li><li><code>hits_simple</code>: the share of 10,000 samples with n = 40 and a true share of 0.05, in which the simple interval contains the truth.</li><li><code>hits_wilson</code>: the same with the Wilson interval (<code>proportion_confint(k, n, method="wilson")</code> works with arrays).</li><li><code>hits_big</code>: <code>simple</code> again, but with n = 2,000.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from statsmodels.stats.proportion import proportion_confint
rng = np.random.default_rng(40)`, ``],
      goals: [
      { t: 'The function', py: `assert near(simple(20, 100), [.2 - 1.96 * .04, .2 + 1.96 * .04], 1e-4), "SE = √(p(1−p)/n)"` },
      { t: 'The simple interval with n = 40', py: `assert .84 < hits_simple < .90, "<code>k = rng.binomial(40, 0.05, 10_000)</code>, then <code>low <= 0.05</code> and <code>0.05 <= high</code>."` },
      { t: 'Wilson', py: `assert .93 < hits_wilson < .97, "The same k, only another interval."` },
      { t: 'With 2,000', py: `assert .935 < hits_big < .96, "<code>rng.binomial(2000, 0.05, 10_000)</code>"` }
    ],
      done: 'The interval with "95%" on its label is right in only about 87% of cases here. You can check any method like this: invent a truth, and count.',
      hint: '<code>((lo &lt;= 0.05) &amp; (0.05 &lt;= hi)).mean()</code>',
      solution: `# %%
import numpy as np
from statsmodels.stats.proportion import proportion_confint
rng = np.random.default_rng(40)
# %%
def simple(k, n):
    p = k / n
    half = 1.96 * np.sqrt(p * (1 - p) / n)
    return p - half, p + half

def hit(interval, truth=0.05):
    lo, hi = interval
    return ((lo <= truth) & (truth <= hi)).mean()

k = rng.binomial(40, 0.05, 10_000)
hits_simple = hit(simple(k, 40))
hits_wilson = hit(proportion_confint(k, 40, method="wilson"))
hits_big = hit(simple(rng.binomial(2000, 0.05, 10_000), 2000))
hits_simple, hits_wilson, hits_big`
    },
    {
      id: 'confidence-intervals-2',
      title: 'Two studies',
      instructions: `<p>Study A: +5% (−2% to +12%). Study B: +4% (+3% to +5%). A manager says: "A is better, 5 is more than 4." And you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, take A.', why: 'The 5 could just as well be 0 or 10.' },
      { text: 'Both fit together, and B is far more precise. If I need a number, I take B\'s.', why: 'Yes. The interval of A contains that of B completely.' },
      { text: 'A shows there is no effect.', why: 'It doesn\'t show that either. It simply doesn\'t know.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does "95%" mean for a confidence interval?', options: ['95% of the data lie in it', 'The truth lies in this one with a probability of 95%', 'The procedure hits the truth in about 95 of 100 repetitions', 'It is 95% correct'], answer: 2, explain: 'It says something about the method, not about this single interval.' },
    { q: 'Why use t instead of 1.96 for small samples?', options: ['It is easier to calculate', 'The sd itself is only estimated, and the interval has to be wider', 't gives smaller intervals', '1.96 is only for shares'], answer: 1, explain: 'With n = 5 the factor is 2.78.' },
    { q: '0 of 50 packets were faulty. What is an honest statement?', options: ['0% are faulty', 'Up to about 6% could be faulty', '50% are faulty', 'Nothing at all can be said'], answer: 1, explain: 'Rule of three: 3/50 = 6%.' }
  ],
  project:
  {
    id: 'confidence-intervals-p',
    title: 'The report with intervals',
    instructions: `<p>Ida wants a table for the website: what share buys, for each device, and how certain is that?</p>
<ol><li><code>t</code>: a table with one row per device (index) and the columns <code>n</code>, <code>bought</code>, <code>share</code>, <code>low</code>, <code>high</code> (Wilson, 95%), from the visitors of the <b>old</b> version only.</li><li><code>phone_first</code>: the same for the first 200 phone visitors: a tuple <code>(share, low, high)</code>.</li><li>A chart: one point per device with its interval as an error bar, and as a third point the first 200 phone visitors.</li><li><code>message</code>: two sentences for Ida. Why does the third interval look so different?</li></ol>`,
    kind: 'nb',
    data: ['ab_checkout'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from statsmodels.stats.proportion import proportion_confint
v = pd.read_csv("data/ab_checkout.csv")`, ``, `message = ""`],
    goals: [
    { t: 'The table', py: `old = v[v.group == "old"]; g = old.groupby("device").bought.agg(["size", "sum"]); w = proportion_confint(g["sum"], g["size"], method="wilson")
T = t.loc[g.index]; assert near(T["n"], g["size"]) and near(T["share"], g["sum"] / g["size"]) and near(T["low"], w[0], 1e-4) and near(T["high"], w[1], 1e-4), "Filter by <code>group == \\"old\\"</code>, then n and the sum per device, then Wilson."` },
    { t: 'Only 200', py: `f = v[(v.group == "old") & (v.device == "phone")].head(200).bought; w = proportion_confint(f.sum(), 200, method="wilson"); assert near(phone_first, [f.mean(), *w], 1e-4), "Old version, phone, <code>.head(200)</code>"` },
    { t: 'Three points with intervals', py: `assert any(sum(len(c.get_children()) > 0 for c in a.containers) >= 1 for a in axes), "<code>ax.errorbar(x, share, yerr=[share - low, high - share], fmt=\\"o\\")</code>"` },
    { t: 'The message', py: `assert len(message) > 60, "What changes with the number of visitors?"` }
  ],
    hint: 'Wilson isn\'t symmetrical, so <code>yerr</code> needs two rows: downwards and upwards.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from statsmodels.stats.proportion import proportion_confint
v = pd.read_csv("data/ab_checkout.csv")
# %%
old = v[v["group"] == "old"]
t = old.groupby("device")["bought"].agg(n="size", bought="sum")
t["share"] = t["bought"] / t["n"]
t["low"], t["high"] = proportion_confint(t["bought"], t["n"], method="wilson")
f = old.loc[old["device"] == "phone", "bought"].head(200)
phone_first = (f.mean(), *proportion_confint(f.sum(), 200, method="wilson"))
s = np.append(t["share"], phone_first[0]); lo = np.append(t["low"], phone_first[1]); hi = np.append(t["high"], phone_first[2])
fig, ax = plt.subplots(figsize=(6, 3))
ax.errorbar(list(t.index) + ["phone, first 200"], s * 100, yerr=np.array([s - lo, hi - s]) * 100, fmt="o", capsize=5)
ax.set_ylabel("% who buy, with 95% interval")
t.round(3)
# %%
message = "On a computer about twice as many visitors buy as on a phone, and with thousands of visitors we know this to within a point. With only 200 visitors the interval is several points wide, so please don't compare single days."`
  }
});
