window.LESSONS.push({
  id: 'p-value',
  title: 'What a p-value is',
  summary: 'And the five things it is not.',
  sections: [
    {
      heading: 'One sentence',
      html: `
<p><b>The p-value is the probability of a result at least as extreme as this one, if nothing at all were going on (and all the other assumptions are right).</b></p>
<p>Read it twice. It is about the <b>data</b>, in an imagined world without an effect.</p>
`
    },
    {
      heading: 'Five things it is not',
      html: `
<ol><li><b>Not</b> the probability that H₀ is true. (That would be the other way round: P(H₀ | data). See Lesson 9.3.)</li><li><b>Not</b> the probability that the result is chance.</li><li><b>Not</b> the size of the effect. A tiny effect in a huge sample has a tiny p.</li><li><b>Not</b> the probability that a repetition would fail.</li><li>A large p <b>isn't</b> a proof that there is no effect. Perhaps you only looked at too little.</li></ol>
`
    },
    {
      heading: 'How p behaves',
      html: `
<p>If nothing is going on, every p-value is equally likely. p = 0.03 comes just as often as p = 0.83. So 5% of all useless things reach p < 0.05.</p>
<div class="ds-slot" data-i="0"></div>
<p>And look at the second line: with a real, medium-sized effect, 30 plants per group only find it in about half of the cases. <b>The same true effect</b> gives p = 0.001 one day and p = 0.4 the next.</p>
`,
      examples: [
        { caption: '10,000 tests, with and without an effect', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(2)
def pvalues(effect, n=30, k=10_000):
    return stats.ttest_ind(rng.normal(effect, 1, (k, n)), rng.normal(0, 1, (k, n)), axis=1).pvalue

for effect in [0, 0.5]:
    p = pvalues(effect)
    shares = [((p >= a) & (p < a + 0.2)).mean() for a in [0, 0.2, 0.4, 0.6, 0.8]]
    print(f"effect {effect}: p < 0.05 in {(p < 0.05).mean():.0%}. In fifths:", np.round(shares, 2))`, out: [{"k":"text","v":"effect 0: p < 0.05 in 5%. In fifths: [0.2  0.2  0.19 0.2  0.2 ]\neffect 0.5: p < 0.05 in 48%. In fifths: [0.74 0.12 0.06 0.04 0.03]\n"}] }
      ]
    },
    {
      heading: 'Is 0.05 a law of nature?',
      html: `
<p>No. It is a habit from the 1920s. p = 0.049 and p = 0.051 say practically the same. So always write the number itself, not "significant" or "n.s.", and next to it the <b>effect with its interval</b>.</p>
`
    },
    {
      heading: 'How much does p < 0.05 convince?',
      html: `
<p>That depends on how plausible the idea was before.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Of 1,000 ideas, 10% are good', kind: 'cell', lang: 'python', code: `good, bad = 100, 900
found = good * 0.5            # half of the good ones are found (power 50%)
false = bad * 0.05            # 5% of the useless ones slip through
print(f"{found + false:.0f} ideas with p < 0.05, of which {false / (found + false):.0%} are wrong")`, out: [{"k":"text","v":"95 ideas with p < 0.05, of which 47% are wrong\n"}] }
      ],
      tip: 'Whenever you read "p = 0.03", say to yourself: "If nothing were going on, I would see something like this in 3 of 100 studies." If that sentence sounds too weak for a decision, then the evidence is too weak.'
    }
  ],
  exercises: [
    {
      id: 'p-value-1',
      title: 'What does p do?',
      instructions: `<ol><li><code>flat</code>: 20,000 p-values of t-tests with 25 against 25 values from the <b>same</b> distribution.</li><li><code>below</code>: the share under 0.05, and <code>in_band</code>: the share between 0.40 and 0.45.</li><li><code>half_day</code>: for a real effect of 0.6 sd with n = 25 each, the 10% and the 90% quantile of the p-values (as a pair).</li><li><code>big</code>: the median p for a tiny effect of 0.02 sd, but n = 100,000 per group (200 repetitions are enough).</li><li><code>false_share</code>: of 1,000 ideas 20% are good, power is 80%, the limit is 0.05. What share of the "discoveries" is wrong?</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from scipy import stats
rng = np.random.default_rng(3)`, ``],
      goals: [
      { t: '20,000 times nothing', py: `assert len(flat) == 20000 and abs(np.mean(flat) - .5) < .02, "<code>stats.ttest_ind(rng.normal(0, 1, (20000, 25)), rng.normal(0, 1, (20000, 25)), axis=1).pvalue</code>"` },
      { t: 'Two bands, equally wide', py: `assert near(below, (np.asarray(flat) < .05).mean()) and .042 < in_band < .058, "Both shares are about 5%."` },
      { t: 'The same effect, very different p-values', py: `assert .0001 < half_day[0] < .004 and .2 < half_day[1] < .45, "<code>np.quantile(p, [0.1, 0.9])</code>"` },
      { t: 'Tiny effect, huge sample', py: `assert big < .001, "<code>rng.normal(0.02, 1, 100_000)</code> against <code>rng.normal(0, 1, 100_000)</code>"` },
      { t: 'False discoveries', py: `assert near(false_share, 40 / 200), "800 useless ideas × 0.05 = 40. 200 good ones × 0.8 = 160."` }
    ],
      hint: 'For 4, a loop with 200 rounds uses little memory.',
      solution: `# %%
import numpy as np
from scipy import stats
rng = np.random.default_rng(3)
# %%
def pv(effect, n, k):
    return stats.ttest_ind(rng.normal(effect, 1, (k, n)), rng.normal(0, 1, (k, n)), axis=1).pvalue

flat = pv(0, 25, 20_000)
below = (flat < 0.05).mean()
in_band = ((flat > 0.40) & (flat < 0.45)).mean()
half_day = np.quantile(pv(0.6, 25, 10_000), [0.1, 0.9])
big = np.median([pv(0.02, 100_000, 1)[0] for _ in range(200)])
false_share = 800 * 0.05 / (800 * 0.05 + 200 * 0.8)
below, in_band, half_day, big, false_share`
    },
    {
      id: 'p-value-2',
      title: 'The failed repetition',
      instructions: `<p>A study found p = 0.03. A repetition with the same number of plants gives p = 0.12, with an effect in the same direction and nearly the same size. "The effect could not be confirmed." What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, 0.12 is not significant.', why: 'Both studies say nearly the same thing about the effect. Only the limit lies in between.' },
      { text: 'Both fit well together. Put the data together and look at the common interval.', why: 'Yes. Compare effects, not sides of a line.' },
      { text: 'The first one was faked.', why: 'No sign of that. p jumps this much by itself.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'p = 0.04. What does it mean?', options: ['The null hypothesis is true with 4%', 'The effect is 4%', 'If nothing were going on, results at least this extreme would come in 4 of 100 studies', '96% of repetitions succeed'], answer: 2, explain: 'It is about the data in a world without an effect.' },
    { q: 'p = 0.35. What may you say?', options: ['There is no effect', 'The data is compatible with no effect, but perhaps also with a sizeable one. Look at the interval', 'The effect is 35%', 'The study was wrong'], answer: 1, explain: 'Absence of evidence isn\'t evidence of absence.' },
    { q: 'You test 200 things that have no effect whatsoever. How many come out under 0.05?', options: ['None', '1', 'About 10', '200'], answer: 2, explain: '5% of 200. That is exactly what the limit means.' }
  ],
  project:
  {
    id: 'p-value-p',
    title: 'Translate it for the meeting',
    instructions: `<p><code>r</code> holds the results of six studies with the effect in cm, its standard error and a sentence that somebody wrote about it.</p>
<ol><li>Add the columns <code>low</code> and <code>high</code> (95% interval: effect ± 1.96 × se) and <code>p</code> (<code>2 * stats.norm.sf(abs(effect / se))</code>).</li><li><code>clear</code>: a list of the numbers of the studies whose interval <b>doesn't</b> contain 0.</li><li><code>useless</code>: a list of the studies that are "significant", but whose whole interval lies under 0.5 cm, which nobody would notice.</li><li><code>open_</code>: a list of the studies with p > 0.05 whose interval still contains an effect of 3 cm or more. Here "no effect" would be wrong.</li><li>A chart with all six intervals (<code>ax.errorbar</code>), with a line at 0.</li><li><code>rewrite</code>: a better sentence for study 3.</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
r = _p.DataFrame({"study": [1, 2, 3, 4, 5, 6], "effect": [2.1, .2, 2.4, -.1, 1.9, 5.5], "se": [.7, .06, 1.5, .15, .9, 3.9], "sentence": ["The lamp works.", "Highly significant effect!", "The feed has no effect.", "No difference.", "Proved with 95%.", "Nothing found."]})`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
r`, ``, `rewrite = ""`],
    goals: [
    { t: 'Intervals and p-values', py: `assert near(r["low"], r.effect - 1.96 * r.se) and near(r["high"], r.effect + 1.96 * r.se) and near(r["p"], 2 * stats.norm.sf(abs(r.effect / r.se))), "Three new columns."` },
    { t: 'Clear, but useless?', py: `assert sorted(clear) == [1, 2, 5] and sorted(useless) == [2], "Look at both ends of the intervals."` },
    { t: 'Open questions', py: `assert sorted(open_) == [3, 6], "p above 0.05 and <code>high</code> at least 3."` },
    { t: 'The chart', py: `assert any(a.containers for a in axes) and any(set(np.ravel(l.get_xdata())) == {0} or set(np.ravel(l.get_ydata())) == {0} for a in axes for l in a.lines), "<code>ax.errorbar(r[\\"effect\\"], r[\\"study\\"], xerr=1.96 * r[\\"se\\"], fmt=\\"o\\")</code> and <code>ax.axvline(0)</code>"` },
    { t: 'A better sentence', py: `assert len(rewrite) > 50 and any(c.isdigit() for c in rewrite), "Say what the data allows: from … to …"` }
  ],
    hint: '<code>r.loc[condition, "study"].tolist()</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
# %%
r["low"], r["high"] = r["effect"] - 1.96 * r["se"], r["effect"] + 1.96 * r["se"]
r["p"] = 2 * stats.norm.sf(abs(r["effect"] / r["se"]))
sig = (r["low"] > 0) | (r["high"] < 0)
clear = r.loc[sig, "study"].tolist()
useless = r.loc[sig & (r["high"].abs() < 0.5) & (r["low"].abs() < 0.5), "study"].tolist()
open_ = r.loc[(r["p"] > 0.05) & (r["high"] >= 3), "study"].tolist()
fig, ax = plt.subplots(figsize=(6, 3))
ax.errorbar(r["effect"], r["study"], xerr=1.96 * r["se"], fmt="o", capsize=4)
ax.axvline(0, linewidth=1)
ax.set_xlabel("effect in cm, with 95% interval"); ax.set_ylabel("study")
r.round(3)
# %%
rewrite = "The plants with feed were 2.4 cm taller, but anything from 0.5 cm less to 5.3 cm more fits the data. The trial was too small to decide."`
  }
});
