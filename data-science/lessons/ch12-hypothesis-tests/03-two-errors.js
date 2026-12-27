window.LESSONS.push({
  id: 'two-errors',
  title: 'Two ways to be wrong',
  summary: 'False alarms, misses and power.',
  sections: [
    {
      heading: 'The smoke detector',
      html: `
<p>A smoke detector can be wrong in two ways: it goes off when you make toast, or it stays silent when the house burns. Make it more sensitive, and you get more toast alarms. Make it calmer, and you miss fires.</p>
<div class="tbl"><table><tr><th></th><th>There is no effect</th><th>There is an effect</th></tr><tr><td><b>"Found something"</b></td><td>false alarm (type I), rate <b>α</b></td><td>right, rate = <b>power</b></td></tr><tr><td><b>"Found nothing"</b></td><td>right</td><td>miss (type II), rate <b>β</b></td></tr></table></div>
<p>You set α yourself, usually 5%. The <b>power</b>, 1 − β, is the chance of finding an effect that is really there.</p>
<div class="ds-slot" data-i="0"></div>
<p>Sample size, effect, α and power: know three, and the fourth follows. Remember the last line: <b>half the effect needs four times as many plants</b>. That is why small effects are so expensive.</p>
`,
      examples: [
        { caption: 'Four things hang together', kind: 'cell', lang: 'python', code: `from statsmodels.stats.power import TTestIndPower
P = TTestIndPower()
print("power with 24 each, effect 0.67 sd:", P.power(effect_size=0.67, nobs1=24, alpha=0.05).round(2))
print("needed for 80%:                    ", round(P.solve_power(effect_size=0.67, power=0.8, alpha=0.05)), "per group")
print("half the effect:                   ", round(P.solve_power(effect_size=0.335, power=0.8, alpha=0.05)), "per group")`, out: [{"k":"text","v":"power with 24 each, effect 0.67 sd: 0.62\nneeded for 80%:                     36 per group\nhalf the effect:                    141 per group\n"}] }
      ]
    },
    {
      heading: 'Weak studies are dangerous twice over',
      html: `
<p>A study with little power usually finds nothing. But if it does find something, the result is often <b>exaggerated</b>: only when chance adds a good portion does the small effect clear the hurdle.</p>
<div class="ds-slot" data-i="0"></div>
<p>With 20 plants, a published result would be more than three times too large here. This is the winner's curse from Lesson 11.5 again.</p>
`,
      examples: [
        { caption: 'Only the "significant" results, true effect: 0.2', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(6)
for n in [20, 100, 1000]:
    a, b = rng.normal(0.2, 1, (4000, n)), rng.normal(0, 1, (4000, n))
    t = stats.ttest_ind(a, b, axis=1)
    d = a.mean(axis=1) - b.mean(axis=1)
    sig = t.pvalue < 0.05
    print(f"n = {n:>4}: power {sig.mean():.0%}, mean of the significant effects {d[sig].mean():.2f}, wrong direction {(d[sig] < 0).mean():.0%}")`, out: [{"k":"text","v":"n =   20: power 9%, mean of the significant effects 0.69, wrong direction 4%\nn =  100: power 29%, mean of the significant effects 0.37, wrong direction 0%\nn = 1000: power 100%, mean of the significant effects 0.20, wrong direction 0%\n"}] }
      ],
      tip: 'Don\'t calculate "the power" <b>after</b> the test from the effect you found. It only repeats the p-value in other words. Look at the width of the interval instead.'
    }
  ],
  exercises: [
    {
      id: 'two-errors-1',
      title: 'Plan with simulation',
      instructions: `<p>A plant grows 20 cm on average with an sd of 5. You hope for 2 cm more from a new feed.</p>
<ol><li>A function <code>power(n, effect=2, sd=5, alpha=0.05)</code> that simulates 4,000 studies with n plants per group and returns the share with p < alpha.</li><li><code>p24</code>: the power with 24 per group.</li><li><code>need</code>: the smallest n out of 20, 40, 60, ... 200 with a power of at least 0.8.</li><li><code>false_alarm</code>: <code>power(50, effect=0)</code>.</li><li><code>strict</code>: <code>power(100, alpha=0.01)</code>. How does it compare with α = 0.05?</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from scipy import stats
rng = np.random.default_rng(80)`, ``],
      goals: [
      { t: 'The function', py: `assert abs(power(64, effect=5, sd=10) - .80) < .035, "<code>stats.ttest_ind(rng.normal(20 + effect, sd, (4000, n)), rng.normal(20, sd, (4000, n)), axis=1).pvalue</code>"` },
      { t: '24 per group', py: `assert .23 < p24 < .32, "<code>power(24)</code>"` },
      { t: 'Enough for 80%', py: `assert need in (100, 120), "<code>next(n for n in range(20, 201, 20) if power(n) >= 0.8)</code>"` },
      { t: 'Without an effect', py: `assert .035 < false_alarm < .065, "It must come out at about α."` },
      { t: 'A stricter limit', py: `assert .52 < strict < .68, "<code>power(100, alpha=0.01)</code>"` }
    ],
      done: 'With 24 plants you would have worked for weeks, and found the effect with a probability of only about 1 in 4.',
      hint: 'Everything in one array: 4,000 rows, n columns, <code>axis=1</code>.',
      solution: `# %%
import numpy as np
from scipy import stats
rng = np.random.default_rng(80)
# %%
def power(n, effect=2, sd=5, alpha=0.05):
    a = rng.normal(20 + effect, sd, (4000, n))
    b = rng.normal(20, sd, (4000, n))
    return (stats.ttest_ind(a, b, axis=1).pvalue < alpha).mean()

p24 = power(24)
need = next(n for n in range(20, 201, 20) if power(n) >= 0.8)
false_alarm = power(50, effect=0)
strict = power(100, alpha=0.01)
p24, need, false_alarm, strict`
    },
    {
      id: 'two-errors-2',
      title: 'Which error is worse here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['False alarm', 'Miss'],
      items: [
      { text: 'A weed killer is allowed that does nothing but costs millions', bucket: 'False alarm', why: 'Finding something that isn\'t there is expensive here.' },
      { text: 'An innocent customer is reported for fraud', bucket: 'False alarm', why: 'Demand strong evidence.' },
      { text: 'A test for a deadly plant disease that spreads quickly', bucket: 'Miss', why: 'Better to look once too often.' },
      { text: 'First rough search among 200 varieties, all hits are tested again', bucket: 'Miss', why: 'The second round catches the false alarms.' },
      { text: 'The whole shop is rebuilt because of one small test', bucket: 'False alarm', why: 'Hard to undo.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the power of a test?', options: ['1 − p', 'The probability of finding an effect of a given size that is really there', 'The size of the effect', 'The number of plants'], answer: 1, explain: 'It depends on the sample size, the effect and α.' },
    { q: 'You want to detect an effect half as large. How many more plants do you need?', options: ['Twice as many', 'Four times as many', 'Half as many', 'The same number'], answer: 1, explain: 'It is the square root law once more.' },
    { q: 'A tiny study found a spectacular effect with p = 0.04. What do you expect from a large repetition?', options: ['An even larger effect', 'Exactly the same effect', 'A considerably smaller effect, or none', 'p = 0.04'], answer: 2, explain: 'In weak studies, only exaggerated results get over the line.' }
  ],
  project:
  {
    id: 'two-errors-p',
    title: 'How often is the famous study right?',
    instructions: `<p>A newspaper only prints studies with p < 0.05. Of all the ideas tested, 15% are really good, with an effect of 0.4 sd. All others do nothing.</p>
<ol><li>A function <code>newspaper(n, ideas=20000)</code>: simulate the studies with n per group, and return a dictionary with <code>printed</code> (share of all studies), <code>wrong</code> (share of the printed ones without a real effect) and <code>exaggerated</code> (mean printed effect of the good ideas ÷ 0.4).</li><li><code>small = newspaper(20)</code>, <code>large = newspaper(150)</code>.</li><li>A chart: <code>wrong</code> against n for n = 10, 20, 40, 80, 150.</li><li><code>rule</code>: a sentence. What would you ask the newspaper to do?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(15)`, ``, `rule = ""`],
    goals: [
    { t: 'The function', py: `x = newspaper(60, 6000); assert set(x) >= {"printed", "wrong", "exaggerated"} and .08 < x["printed"] < .17 and .2 < x["wrong"] < .45, "First decide by lot which ideas are good, then simulate both groups for each."` },
    { t: 'Small and large studies', py: `assert .42 < small["wrong"] < .68 and 1.6 < small["exaggerated"] < 2.6 and large["wrong"] < .32 and large["exaggerated"] < 1.12, "<code>newspaper(20)</code> and <code>newspaper(150)</code>"` },
    { t: 'The chart', py: `assert any(len(l.get_ydata()) == 5 for a in axes for l in a.lines), "Five points: <code>[newspaper(n)[\\"wrong\\"] for n in N]</code>"` },
    { t: 'A rule', py: `assert len(rule) > 40, "What helps against false and exaggerated reports?"` }
  ],
    hint: '<code>good = rng.random(ideas) &lt; 0.15</code> and <code>rng.normal(0.4 * good[:, None], 1, (ideas, n))</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(15)
# %%
def newspaper(n, ideas=20_000):
    good = rng.random(ideas) < 0.15
    a = rng.normal(0.4 * good[:, None], 1, (ideas, n))
    b = rng.normal(0, 1, (ideas, n))
    d = a.mean(axis=1) - b.mean(axis=1)
    out = stats.ttest_ind(a, b, axis=1).pvalue < 0.05
    return {"printed": out.mean(), "wrong": (~good[out]).mean(), "exaggerated": d[out & good].mean() / 0.4}

small, large = newspaper(20), newspaper(150)
N = [10, 20, 40, 80, 150]
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(N, [newspaper(n)["wrong"] * 100 for n in N], marker="o")
ax.set_ylim(0); ax.set_xlabel("plants per group"); ax.set_ylabel("% of printed studies that are wrong")
small, large
# %%
rule = "Print studies because of a good question and a large enough sample, not because of p below 0.05, and print the ones that found nothing as well."`
  }
});
