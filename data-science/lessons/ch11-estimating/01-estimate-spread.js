window.LESSONS.push({
  id: 'estimate-spread',
  title: 'The estimate and its spread',
  summary: 'Sampling distributions and standard error.',
  sections: [
    {
      heading: 'You only see one sample',
      html: `
<p>In the big field stand 10,000 lavender plants. You measure 25. Their mean is 44.1 cm. Is that the mean of the field? Certainly not exactly. If you had picked 25 others, it would have been 45.3 or 43.6.</p>
<p>Three words belong here:</p>
<ul><li>the <b>parameter</b>: the true value in the whole field. You never see it.</li><li>the <b>estimate</b>: what your sample says.</li><li>the <b>sampling distribution</b>: all the estimates you might have got.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>On average, the estimates hit the truth. But each one is off by about 2 cm. This typical distance is called the <b>standard error (SE)</b>.</p>
`,
      examples: [
        { caption: 'Pretend that you know the field', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(11)
field = rng.gamma(20, 2.25, 10_000)                 # 10,000 plants, true mean about 45 cm
print("truth:            ", field.mean().round(2))

means = np.array([rng.choice(field, 25, replace=False).mean() for _ in range(5000)])
print("first estimates:  ", means[:6].round(1))
print("mean of estimates:", means.mean().round(2))
print("sd of estimates:  ", means.std().round(2))`, out: [{"k":"text","v":"truth:             45.07\nfirst estimates:   [44.8 47.6 43.6 47.5 44.3 44.4]\nmean of estimates: 45.07\nsd of estimates:   2.04\n"}] }
      ]
    },
    {
      heading: 'The standard error from a single sample',
      html: `
<p>In real life you have just one sample, and can't try 5,000 others. The nice thing is that you don't have to: SE = sd / √n.</p>
<div class="ds-slot" data-i="0"></div>
<p><b>SD</b> says how different the plants are. <b>SE</b> says how uncertain the average is. <code>ddof=1</code> divides by n − 1 instead of n, because the sample's own mean always lies a little too close to its values. pandas does it on its own, NumPy doesn't.</p>
`,
      examples: [
        { caption: 'From just 25 plants', kind: 'cell', lang: 'python', code: `one = rng.choice(field, 25, replace=False)
se = one.std(ddof=1) / np.sqrt(25)
print(f"mean {one.mean():.1f}, sd {one.std(ddof=1):.1f}, standard error {se:.1f}")`, out: [{"k":"text","v":"mean 44.6, sd 10.1, standard error 2.0\n"}] }
      ]
    },
    {
      heading: 'The size of the field doesn\'t matter',
      html: `
<p>Is it harder to describe 10 million plants than 10,000? No. What counts is the size of the <b>sample</b>, not its share of the whole. One spoon is enough to taste a small pot of soup and a large one, as long as it has been <b>stirred well</b>. (Only if you take more than about a tenth of everything does the estimate get a bit more exact.)</p>
`
    },
    {
      heading: 'What it doesn\'t tell you',
      html: `
<p>The SE only knows the error by <b>chance</b>. If you only measured plants at the edge of the path, all of them are too large, and the SE calmly says "±0.3 cm". Wrong samples don't get better through size, only more certain of the wrong thing.</p>
`,
      tip: 'For a share p, the formula is SE = √(p(1−p)/n). It is largest at 50%. Rule of thumb for the 95% range of a share: ± 1/√n. With 100 people ±10 points, with 1,000 ±3.'
    }
  ],
  exercises: [
    {
      id: 'estimate-spread-1',
      title: 'From one sample to the field',
      instructions: `<p><code>s</code> holds the height of 60 plants from a large field.</p>
<ol><li><code>mean</code> and <code>sd</code> (with <code>ddof=1</code>).</li><li><code>se</code>: the standard error.</li><li><code>n_half</code>: how many plants would you have to measure for half this standard error?</li><li><code>share</code> and <code>se_share</code>: the share of the plants over 50 cm, and its standard error.</li><li><code>spread</code>: the sd of the means of 4,000 samples of 60 plants from <code>field</code> (with <code>rng.choice</code>). Compare it with <code>se</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
field = _n.random.default_rng(61).normal(46, 7.5, 50000).round(1); s = _n.random.default_rng(62).choice(field, 60, replace=False)`,
      cells: [`import numpy as np
rng = np.random.default_rng(1)
s[:8]`, ``],
      goals: [
      { t: 'Mean and sd', py: `assert near([mean, sd], [s.mean(), s.std(ddof=1)]), "<code>s.std(ddof=1)</code>"` },
      { t: 'The standard error', py: `assert near(se, s.std(ddof=1) / 60 ** .5), "sd / √n"` },
      { t: 'Twice as exact', py: `assert n_half == 240, "Half the error needs four times as much."` },
      { t: 'The share over 50 cm', py: `p = (s > 50).mean(); assert near([share, se_share], [p, (p * (1 - p) / 60) ** .5]), "√(p(1−p)/n)"` },
      { t: 'The spread of many samples', py: `assert abs(spread - field.std() / 60 ** .5) < .06, "<code>np.std([rng.choice(field, 60).mean() for _ in range(4000)])</code>"` }
    ],
      done: 'A single sample of 60 plants told you quite exactly how far it may be off itself. All of statistics rests on this trick.',
      hint: '<code>spread</code> uses the whole field, which you normally don\'t have. It should come out close to <code>se</code>.',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(1)
# %%
mean, sd = s.mean(), s.std(ddof=1)
se = sd / np.sqrt(len(s))
n_half = 4 * len(s)
share = (s > 50).mean()
se_share = np.sqrt(share * (1 - share) / len(s))
spread = np.std([rng.choice(field, 60).mean() for _ in range(4000)])
mean, sd, se, share, se_share, spread`
    },
    {
      id: 'estimate-spread-2',
      title: 'The large survey',
      instructions: `<p>A magazine asks its readers: "Do you garden?" 200,000 answer, 87% say yes. A small study with 1,000 people chosen at random says 41%. Which one do you trust for the whole country?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The large one, its standard error is tiny.', why: 'It is exactly wrong. Those who don\'t garden didn\'t read the magazine and didn\'t answer.' },
      { text: 'The small one. Its error by chance is ±3 points, and it asked everybody with the same chance.', why: 'Yes. How the sample came about counts more than its size.' },
      { text: 'The mean of both.', why: 'You would mix a good value with a bad one.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the standard error?', options: ['The error of the measuring tape', 'The scatter of the single values', 'How much the estimate would typically vary from sample to sample', 'The difference between two groups'], answer: 2, explain: 'It is the sd of the sampling distribution.' },
    { q: 'One study asks 1,000 people in a town of 50,000, another 1,000 in a country of 50 million. Which is more exact?', options: ['The one in the town, by far', 'The one in the country', 'Both about equally', 'Neither can be judged'], answer: 2, explain: 'The number of people asked counts, not the share of the total.' },
    { q: 'A sample was taken only at the edge of the path. What does a small standard error mean?', options: ['The estimate is good', 'The estimate is precise, but possibly precisely wrong', 'The sample was too small', 'The path doesn\'t matter'], answer: 1, explain: 'The SE only covers chance, not a wrong selection.' }
  ],
  project:
  {
    id: 'estimate-spread-p',
    title: 'How many do we have to count?',
    instructions: `<p>Juno wants to know the share of plants with aphids in a field with 20,000 plants, to within ±5 points (95%).</p>
<ol><li><code>n_safe</code>: how many plants if nothing is known about the share? (Worst case p = 0.5: n = 1.96² × p(1−p) / 0.05², rounded up)</li><li><code>n_ten</code>: how many, if the share is certainly about 10%?</li><li><code>inside</code>: simulate 5,000 samples of size <code>n_safe</code> from a field with a true share of 10%, and calculate how many of the estimates lie within ±5 points.</li><li>A chart: the half width of the 95% range (in points) against n from 20 to 2,000, for p = 0.5 and p = 0.1, with a legend.</li><li><code>advice</code>: a sentence for Juno.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(5)`, ``, `advice = ""`],
    goals: [
    { t: 'The worst case', py: `assert n_safe == 385, "1.96² × 0.25 / 0.0025 = 384.2, rounded up."` },
    { t: 'With 10%', py: `assert n_ten == 139, "The same with p = 0.1."` },
    { t: 'Simulated', py: `assert inside > .99, "<code>rng.binomial(385, 0.1, 5000) / 385</code>, then the share within 0.05 of 0.1."` },
    { t: 'Two curves', py: `assert any(len(a.lines) >= 2 and a.get_legend() for a in axes), "<code>1.96 * np.sqrt(p * (1 - p) / n) * 100</code> for both p."` },
    { t: 'Advice', py: `assert len(advice) > 40, "How many plants, and how should they be chosen?"` }
  ],
    hint: '<code>np.ceil</code> rounds up.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(5)
# %%
def need(p, half=0.05):
    return int(np.ceil(1.96 ** 2 * p * (1 - p) / half ** 2))

n_safe, n_ten = need(0.5), need(0.1)
est = rng.binomial(n_safe, 0.1, 5000) / n_safe
inside = (abs(est - 0.1) <= 0.05).mean()
n = np.arange(20, 2001)
fig, ax = plt.subplots(figsize=(6, 3))
for p in [0.5, 0.1]:
    ax.plot(n, 196 * np.sqrt(p * (1 - p) / n), label=f"p = {p}")
ax.set_xlabel("plants counted"); ax.set_ylabel("± points")
ax.legend()
n_safe, n_ten, inside
# %%
advice = "Count about 385 plants, spread over the whole field by random numbers, not just along the path. If there are few aphids, 140 are enough."`
  }
});
