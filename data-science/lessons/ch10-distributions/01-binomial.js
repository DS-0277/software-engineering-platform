window.LESSONS.push({
  id: 'binomial',
  title: 'Yes or no, many times',
  summary: 'Bernoulli and binomial: how many seeds sprout?',
  sections: [
    {
      heading: 'One seed, one hundred seeds',
      html: `
<p>A single seed comes up or it doesn't. This is a <b>Bernoulli</b> experiment with one number: the probability p. Sow n of them and count the successes, and you have a <b>binomial distribution</b>. It tells you how likely each count is.</p>
<div class="ds-slot" data-i="0"></div>
<p>Even the most likely count, 70, happens in only 9 of 100 trays. Anything between 61 and 79 is ordinary. Learn these five words, as they are the same for every distribution in SciPy:</p>
<div class="tbl"><table><tr><th>Method</th><th>Answers</th></tr><tr><td><code>pmf(k)</code> / <code>pdf(x)</code></td><td>how likely is exactly k / how dense is it at x</td></tr><tr><td><code>cdf(x)</code></td><td>probability of x <b>or less</b></td></tr><tr><td><code>sf(x)</code></td><td>probability of <b>more than</b> x</td></tr><tr><td><code>ppf(q)</code></td><td>which value has the share q below it</td></tr><tr><td><code>rvs(size)</code></td><td>draw random values</td></tr></table></div>
`,
      examples: [
        { caption: 'SciPy knows the formula', kind: 'cell', lang: 'python', code: `from scipy import stats
b = stats.binom(n=100, p=0.7)
print("exactly 70:   ", b.pmf(70).round(3))
print("at most 60:   ", b.cdf(60).round(3))
print("80 or more:   ", b.sf(79).round(4))          # sf(79): more than 79
print("mean and sd:  ", b.mean(), b.std().round(2))
print("middle 95%:   ", [int(x) for x in b.interval(0.95)])`, out: [{"k":"text","v":"exactly 70:    0.087\nat most 60:    0.021\n80 or more:    0.0165\nmean and sd:   70.0 4.58\nmiddle 95%:    [61, 79]\n"}] }
      ],
      tip: '"80 or more" is <code>sf(79)</code>, not <code>sf(80)</code>. With whole numbers it matters whether the border itself belongs to it. Say the sentence aloud before you type it.'
    },
    {
      heading: 'When is it binomial?',
      html: `
<p>Four conditions: a fixed number of tries, only yes or no, the same p for each, and <b>independent</b> of each other. The last one is broken most often. Seeds in the same tray share water, temperature and soil. Then the counts scatter more than the formula says.</p>
<div class="ds-slot" data-i="0"></div>
<p>Same average, more than twice the scatter. In Lesson 10.2 you will learn to spot this in counts.</p>
`,
      examples: [
        { caption: 'Trays that differ more than they should', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(4)
same_p = rng.binomial(50, 0.7, 20_000)                    # every tray with p = 0.7
own_p  = rng.binomial(50, rng.beta(7, 3, 20_000))         # each tray has its own p, on average 0.7
print("formula:", round((50 * 0.7 * 0.3) ** 0.5, 1), "  same p: sd", same_p.std().round(1), "  each its own p: sd", own_p.std().round(1))`, out: [{"k":"text","v":"formula: 3.2   same p: sd 3.2   each its own p: sd 7.7\n"}] }
      ]
    }
  ],
  exercises: [
    {
      id: 'binomial-1',
      title: 'Is this packet bad?',
      instructions: `<p>A supplier promises 85% germination. Omar sows 60 seeds, and 44 come up.</p>
<ol><li><code>expected</code>: how many should come up on average?</li><li><code>p_low</code>: the probability of 44 <b>or fewer</b>, if the promise is true.</li><li><code>border</code>: the count that is undershot in only about 5% of good packets. (<code>ppf(0.05)</code>)</li><li><code>p_exact</code>: the probability of exactly 51.</li><li><code>complain</code>: <code>True</code> or <code>False</code>.</li></ol>`,
      kind: 'nb',
      cells: [`from scipy import stats
n, p, up = 60, 0.85, 44`, ``],
      goals: [
      { t: 'The expected number', py: `assert near(expected, 51), "n × p"` },
      { t: '44 or fewer', py: `assert near(p_low, stats.binom.cdf(44, 60, .85), 1e-6), "<code>stats.binom(60, 0.85).cdf(44)</code>"` },
      { t: 'The border', py: `assert border == stats.binom.ppf(.05, 60, .85), "<code>.ppf(0.05)</code>"` },
      { t: 'Exactly 51', py: `assert near(p_exact, stats.binom.pmf(51, 60, .85), 1e-6), "<code>.pmf(51)</code>"` },
      { t: 'The decision', py: `assert complain is True or complain == True, "Compare 44 with the border."` }
    ],
      done: 'A good packet does so badly in only about 1 of 80 cases. That is a good reason to complain, or to sow a second tray first.',
      hint: 'Create the distribution once: <code>b = stats.binom(n, p)</code>.',
      solution: `# %%
from scipy import stats
n, p, up = 60, 0.85, 44
# %%
b = stats.binom(n, p)
expected = b.mean()
p_low = b.cdf(up)
border = b.ppf(0.05)
p_exact = b.pmf(51)
complain = bool(up < border)
expected, p_low, border, p_exact, complain`
    },
    {
      id: 'binomial-2',
      title: 'Binomial or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Binomial', 'Not binomial'],
      items: [
      { text: 'Of 200 newsletters, how many are opened?', bucket: 'Binomial', why: 'Fixed number, yes or no, hardly any influence on each other.' },
      { text: 'Of 60 seeds in separate pots, how many come up?', bucket: 'Binomial', why: 'All four conditions hold.' },
      { text: 'How many customers come in an hour?', bucket: 'Not binomial', why: 'There is no fixed number of tries. Next lesson!' },
      { text: 'How long does a battery last?', bucket: 'Not binomial', why: 'That is a time, not a count.' },
      { text: 'How many family members of five have a cold?', bucket: 'Not binomial', why: 'They infect each other, so not independent.' },
      { text: 'Seeds are sown until the first one comes up. How many are needed?', bucket: 'Not binomial', why: 'The number of tries isn\'t fixed. (That is the geometric distribution.)' }
    ]
    }
  ],
  quiz: [
    { q: 'n = 100 and p = 0.7. How do you get the probability of 80 or more?', options: ['<code>sf(80)</code>', '<code>sf(79)</code>', '<code>cdf(80)</code>', '<code>pmf(80)</code>'], answer: 1, explain: '<code>sf(79)</code> means more than 79, so from 80 on.' },
    { q: 'Which condition of the binomial distribution is broken most often in practice?', options: ['Only yes or no', 'A fixed number', 'Independence', 'p lies between 0 and 1'], answer: 2, explain: 'Whatever stands, travels or lives together shares its fate.' },
    { q: 'What does <code>ppf(0.05)</code> give?', options: ['The probability of 0.05', 'The value below which about 5% lie', '5% of n', 'The most likely value'], answer: 1, explain: 'It is the opposite of <code>cdf</code>.' }
  ],
  project:
  {
    id: 'binomial-p',
    title: 'How many seeds should go into the box?',
    instructions: `<p>Rosa sells boxes "with at least 20 seedlings". Every seed comes up with p = 0.78. How many seeds must go into each box, so that at least 95% of the customers get their 20?</p>
<ol><li>A function <code>ok(n)</code>: the probability of at least 20 seedlings out of n seeds.</li><li><code>need</code>: the smallest n with <code>ok(n)</code> of at least 0.95.</li><li>A chart of <code>ok(n)</code> for n from 20 to 40, with a line at 0.95 and a title that names the answer.</li><li><code>check</code>: the same probability for <code>need</code> seeds, simulated with 50,000 boxes.</li><li><code>trouble</code>: a sentence. When would this calculation be too optimistic?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(20)`, ``, `trouble = ""`],
    goals: [
    { t: 'The function', py: `assert near(ok(20), .78 ** 20, 1e-6) and near(ok(30), stats.binom.sf(19, 30, .78), 1e-6), "At least 20 means <code>sf(19)</code>."` },
    { t: 'The smallest number', py: `assert need == next(n for n in range(20, 60) if stats.binom.sf(19, n, .78) >= .95), "Go up from 20 until it is enough."` },
    { t: 'The chart', py: `assert any(any(len(l.get_ydata()) >= 20 for l in a.lines) and str(need) in a.get_title() + a.get_title(loc="left") for a in axes), "<code>ax.plot(range(20, 41), [...])</code>, and the number in the title."` },
    { t: 'Checked by simulation', py: `assert near(check, ok(need), .01) and "rng" in src, "<code>(rng.binomial(need, 0.78, 50_000) >= 20).mean()</code>"` },
    { t: 'What could go wrong', py: `assert len(trouble) > 40, "What do all the seeds in one box share?"` }
  ],
    hint: '<code>next(n for n in range(20, 60) if ok(n) &gt;= 0.95)</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(20)
# %%
def ok(n):
    return stats.binom.sf(19, n, 0.78)

need = next(n for n in range(20, 60) if ok(n) >= 0.95)
check = (rng.binomial(need, 0.78, 50_000) >= 20).mean()
fig, ax = plt.subplots(figsize=(6, 3))
N = range(20, 41)
ax.plot(N, [ok(n) for n in N], marker="o")
ax.axhline(0.95, linestyle="--", linewidth=1)
ax.set_xlabel("seeds per box"); ax.set_ylabel("P(at least 20 come up)")
ax.set_title(f"{need} seeds are needed");
# %%
trouble = "All seeds of a box share the same soil and the same journey. If a box freezes, all of them fail together."`
  }
});
