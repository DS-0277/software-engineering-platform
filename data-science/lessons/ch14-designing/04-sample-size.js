window.LESSONS.push({
  id: 'sample-size',
  title: 'How many do we need?',
  summary: 'Power, the smallest effect worth finding, and the duration.',
  sections: [
    {
      heading: 'Four numbers, one equation',
      html: `
<p>From Lesson 12.5 you know power. For planning you turn the question round. Four numbers belong together, and three of them give you the fourth:</p>
<ol><li>the <b>smallest effect worth finding</b> (also called MDE, minimum detectable effect)</li><li>the <b>scatter</b> of the metric</li><li>the <b>false alarms</b> you allow (α, usually 5%)</li><li>the <b>power</b> (usually 80%)</li></ol>
<p>And out comes n. The rule of thumb for two equal groups: <b>n per group ≈ 16 · variance / effect²</b>.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Formula and library', kind: 'cell', lang: 'python', code: `import numpy as np
from statsmodels.stats.power import TTestIndPower, NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

print("feed, sd 5 cm, effect 2 cm:", round(16 * 5 ** 2 / 2 ** 2), "by the rule,", round(TTestIndPower().solve_power(2 / 5, power=0.8, alpha=0.05)), "by the library")
p0, p1 = 0.10, 0.11
rule = 16 * p0 * (1 - p0) / (p1 - p0) ** 2
exact = NormalIndPower().solve_power(proportion_effectsize(p1, p0), power=0.8, alpha=0.05)
print(f"checkout 10% to 11%: {rule:,.0f} by the rule, {exact:,.0f} by the library")`, out: [{"k":"text","v":"feed, sd 5 cm, effect 2 cm: 100 by the rule, 99 by the library\ncheckout 10% to 11%: 14,400 by the rule, 14,744 by the library\n"}] }
      ]
    },
    {
      heading: 'The effect counts double',
      html: `
<p>Look at the formula: the effect is <b>squared</b>. Half the effect needs four times as many visitors. That is why the question about the smallest effect is the most important one. And it isn't a question for statistics, but for Rosa: "From what improvement on would you make the change?"</p>
<ul><li>Not: "What effect do we expect?" (Hope makes the numbers too small.)</li><li>But: "Below what size would we not care?"</li></ul>
`
    },
    {
      heading: 'From n to weeks',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Always plan <b>whole weeks</b>: customers on Sunday are different from those on Tuesday. And at least two weeks, so that a single strange week doesn't decide. If it would take more than about eight weeks, think again: a bolder change, a more sensitive metric, or no test at all.</p>
`,
      examples: [
        { caption: 'How long does it take?', kind: 'cell', lang: 'python', code: `visitors_per_week, share_in_test = 9_000, 1.0
n = 14_740                                      # per group, two groups
weeks = 2 * n / (visitors_per_week * share_in_test)
print(f"{weeks:.1f} weeks, so plan {int(np.ceil(weeks))} full weeks")`, out: [{"k":"text","v":"3.3 weeks, so plan 4 full weeks\n"}] }
      ]
    },
    {
      heading: 'When there is no formula',
      html: `
<p>For strange metrics or complicated tests, <b>simulate</b>: create data as you expect it, with the effect built in, evaluate it exactly as planned, and count how often you find the effect.</p>
`,
      tip: 'Never calculate the power <b>afterwards</b> from the measured effect. It only repeats the p-value in other words. Look at the confidence interval instead.'
    }
  ],
  exercises: [
    {
      id: 'sample-size-1',
      title: 'Plan three tests',
      instructions: `<ol><li>A function <code>n_rate(p0, p1)</code>: visitors per group by the library (α = 5%, power 80%), rounded up.</li><li><code>a</code>: the n for a change from 4% to 5%. <code>b</code>: from 4% to 4.4%.</li><li><code>weeks</code>: the full weeks for <code>b</code> with 30,000 visitors a week, all in the test, two groups.</li><li>A function <code>mde(sd, n)</code>: the smallest effect with n per group by the rule of thumb (solve 16 · sd² / e² = n for e).</li><li><code>small</code>: the smallest effect on spend that can be found with 10,000 visitors per group and sd = 12.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize`, ``],
      goals: [
      { t: 'The function', py: `k = lambda p, q: int(np.ceil(NormalIndPower().solve_power(proportion_effectsize(q, p), power=.8, alpha=.05))); assert n_rate(.1, .12) == k(.1, .12), "<code>np.ceil(NormalIndPower().solve_power(proportion_effectsize(p1, p0), power=0.8, alpha=0.05))</code>"` },
      { t: 'Two sizes', py: `k = lambda p, q: int(np.ceil(NormalIndPower().solve_power(proportion_effectsize(q, p), power=.8, alpha=.05))); assert a == k(.04, .05) and b == k(.04, .044), "4% to 5%, and 4% to 4.4%"` },
      { t: 'Weeks', py: `assert weeks == int(np.ceil(2 * b / 30000)), "Two groups, rounded up."` },
      { t: 'The smallest effect', py: `assert near(mde(5, 100), 2) and near(small, 4 * 12 / 100), "e = 4 · sd / √n"` }
    ],
      hint: '√(16 · sd² / n) = 4 · sd / √n',
      solution: `# %%
import numpy as np
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize
def n_rate(p0, p1):
    return int(np.ceil(NormalIndPower().solve_power(proportion_effectsize(p1, p0), power=0.8, alpha=0.05)))

a, b = n_rate(0.04, 0.05), n_rate(0.04, 0.044)
weeks = int(np.ceil(2 * b / 30_000))
def mde(sd, n):
    return 4 * sd / np.sqrt(n)

small = mde(12, 10_000)
a, b, weeks, small`
    },
    {
      id: 'sample-size-2',
      title: 'Too small a shop',
      instructions: `<p>Ida's landing page has 800 visitors a month, 5% of them buy. They would like to test a new headline and hope for 5.5%. By the rule you need about 30,000 per group.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Don\'t test the headline. Decide by judgement, talk to customers, and save tests for bold changes.', why: 'Yes. Not every question needs an experiment.' },
      { text: 'Start, and stop as soon as it is significant.', why: 'This gives false alarms (Lesson 15.4).' },
      { text: 'Start, and evaluate after a month whatever comes out.', why: 'The power would be under 10%. You would learn nothing and perhaps believe something wrong.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'You want to find an effect half as large. How many more visitors?', options: ['Twice as many', 'Four times as many', 'Half as many', 'The same number'], answer: 1, explain: 'The effect stands squared in the denominator.' },
    { q: 'Who decides on the smallest effect worth finding?', options: ['The formula', 'The person who has to act on the result', 'The library', 'The first look at the data'], answer: 1, explain: 'It is a question of cost and benefit.' },
    { q: 'The calculation says 9 days. How long does the test run?', options: ['9 days', '10 days', '14 days', '7 days'], answer: 2, explain: 'Whole weeks, and at least two of them.' }
  ],
  project:
  {
    id: 'sample-size-p',
    title: 'Power by simulation',
    instructions: `<p>The planned metric: spend per visitor. Most spend nothing, a few spend a lot. For such a shape there is no simple formula. <code>sample</code> holds the spend of 6,000 earlier visitors.</p>
<p>The planned effect: 10% <b>more buyers</b> (relative), with the same baskets.</p>
<ol><li>A function <code>draw(n, factor)</code>: n spends: each visitor buys with the probability <code>rate · factor</code>, and buyers draw their basket from the earlier buyers (with replacement).</li><li>A function <code>power(n, sims=300)</code>: the share of the simulated tests (factor 1 against 1.10, Welch test on spend) with p < 0.05.</li><li><code>P</code>: {n: power(n)} for n = 5,000, 15,000 and 40,000.</li><li><code>P_rate</code>: the same three n, but evaluated by the share of buyers (spend > 0), with the same Welch test.</li><li>A chart with both curves and a line at 80%. <code>advice</code>: a sentence: which metric do you take?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
_r = _n.random.default_rng(147); sample = _n.where(_r.random(6000) < .1, _r.lognormal(3.3, .75, 6000), 0).round(2)`,
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(12)`, ``, `advice = ""`],
    goals: [
    { t: 'A drawer', py: `x = np.asarray(draw(40000, 1.0)); y = np.asarray(draw(40000, 2.0)); R_ = (sample > 0).mean(); assert abs((x > 0).mean() - R_) < .012 and abs((y > 0).mean() - 2 * R_) < .015 and set(np.unique(x)) <= set(sample), "<code>np.where(rng.random(n) < rate * factor, rng.choice(baskets, n), 0)</code>"` },
    { t: 'Three sizes', py: `assert set(P) == {5000, 15000, 40000} and P[5000] < .45 and P[5000] < P[15000] < P[40000] and P[40000] > .85, "300 tests for every n."` },
    { t: 'The other metric', py: `assert set(P_rate) == {5000, 15000, 40000} and P_rate[15000] > P[15000] and P_rate[40000] > .9, "<code>(x > 0)</code> as the measured value."` },
    { t: 'A chart and advice', py: `assert any(len(a.lines) >= 3 for a in axes) and len(advice) > 50, "Two curves and <code>ax.axhline(0.8)</code>"` }
  ],
    hint: 'Evaluate both metrics in the same function, with an extra argument: <code>power(n, f=lambda x: x)</code>.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(12)
# %%
baskets, rate = sample[sample > 0], (sample > 0).mean()
def draw(n, factor):
    return np.where(rng.random(n) < rate * factor, rng.choice(baskets, n), 0)

def power(n, sims=300, f=lambda x: x):
    hits = 0
    for _ in range(sims):
        a, b = f(draw(n, 1.0)), f(draw(n, 1.1))
        hits += stats.ttest_ind(a, b, equal_var=False).pvalue < 0.05
    return hits / sims

N = [5000, 15000, 40000]
P = {n: power(n) for n in N}
P_rate = {n: power(n, f=lambda x: (x > 0).astype(float)) for n in N}
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(N, list(P.values()), marker="o", label="spend")
ax.plot(N, list(P_rate.values()), marker="o", label="share of buyers")
ax.axhline(0.8, linestyle="--", linewidth=1)
ax.set_ylim(0, 1); ax.legend(); ax.set_xlabel("visitors per group"); ax.set_ylabel("power")
P, P_rate
# %%
advice = f"With 15,000 visitors we find the effect in {P_rate[15000]:.0%} of the cases by buyers, but only in {P[15000]:.0%} by spend. I take the share of buyers as the main metric and watch spend as a guardrail."`
  }
});
