window.LESSONS.push({
  id: 'normal',
  title: 'The normal curve',
  summary: 'Where it comes from, z-scores, when it doesn\'t fit.',
  sections: [
    {
      heading: 'Why it is everywhere',
      html: `
<p>Let a ball fall through rows of pegs. At each one it goes left or right, by chance. At the bottom, a <b>bell</b> builds up. No single peg knows anything about a bell. It appears because <b>many small, independent influences are added up</b>.</p>
<p>The height of a plant has hundreds of small causes: water, light, soil, genes. So heights are often close to normal. The curve has only two numbers: the middle μ (mu) and the width σ (sigma).</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The rule of 68, 95 and 99.7', kind: 'cell', lang: 'python', code: `from scipy import stats
z = stats.norm()                          # mean 0, sd 1
for k in [1, 2, 3]:
    print(f"within ±{k} sd: {z.cdf(k) - z.cdf(-k):.1%}")
print("95% lie within ±", z.ppf(0.975).round(2))`, out: [{"k":"text","v":"within ±1 sd: 68.3%\nwithin ±2 sd: 95.4%\nwithin ±3 sd: 99.7%\n95% lie within ± 1.96\n"}] }
      ]
    },
    {
      heading: 'z-scores: how unusual is it?',
      html: `
<p>z = (value − mean) / sd. It says <b>how many standard deviations</b> a value lies from the middle. This lets you compare things in different units.</p>
<div class="ds-slot" data-i="0"></div>
<p>The sunflower has grown 40 cm above average, the lavender only 13. And yet the lavender is the more remarkable one.</p>
`,
      examples: [
        { caption: 'A tall lavender and a tall sunflower', kind: 'cell', lang: 'python', code: `lavender  = (58 - 45) / 5        # 58 cm; the usual: 45 ± 5
sunflower = (230 - 190) / 25     # 230 cm; the usual: 190 ± 25
print(f"lavender z = {lavender:.1f}, sunflower z = {sunflower:.1f}")
print("taller than", f"{stats.norm.cdf(lavender):.1%} of the lavender")`, out: [{"k":"text","v":"lavender z = 2.6, sunflower z = 1.6\ntaller than 99.5% of the lavender\n"}] }
      ]
    },
    {
      heading: 'When it doesn\'t fit',
      html: `
<ul><li><b>Something can't go below zero</b> and lies near it: amounts, times, incomes.</li><li><b>A few huge values</b> that the bell would never allow.</li><li><b>Two groups</b> in one pot.</li><li><b>Shared influences</b>: they don't cancel each other out.</li></ul>
<p>In a true bell curve a value at 6 σ happens about once in 500 million. If you see one of these every year, it isn't a bell. Whole banks have gone bankrupt over this point.</p>
`,
      tip: '"Normal" doesn\'t mean "as it should be". It is only a name. Data that isn\'t normal is neither ill nor wrong.'
    }
  ],
  exercises: [
    {
      id: 'normal-1',
      title: 'Sizes for the pots',
      instructions: `<p>The root balls of the young trees are normal with a mean of 14 cm and a sd of 1.6 cm.</p>
<ol><li><code>p_big</code>: the share over 17 cm, which don't fit the standard pot.</li><li><code>size</code>: which pot diameter is enough for 99% of the trees?</li><li><code>middle</code>: a pair with the borders between which the middle 80% lie.</li><li><code>z</code>: the z-score of a tree with 19.2 cm.</li><li><code>n_big</code>: how many of 2,500 trees will have more than 17 cm?</li></ol>`,
      kind: 'nb',
      cells: [`from scipy import stats
ball = stats.norm(14, 1.6)`, ``],
      goals: [
      { t: 'Too large for the pot', py: `assert near(p_big, stats.norm.sf(17, 14, 1.6), 1e-6), "<code>ball.sf(17)</code>"` },
      { t: 'Enough for 99%', py: `assert near(size, stats.norm.ppf(.99, 14, 1.6), 1e-6), "<code>ball.ppf(0.99)</code>"` },
      { t: 'The middle 80%', py: `assert near(list(middle), stats.norm.ppf([.1, .9], 14, 1.6), 1e-6), "10% below, 10% above: <code>ball.ppf([0.1, 0.9])</code>, or <code>ball.interval(0.8)</code>"` },
      { t: 'The z-score', py: `assert near(z, 3.25), "(19.2 − 14) / 1.6"` },
      { t: 'How many trees?', py: `assert near(n_big, 2500 * stats.norm.sf(17, 14, 1.6), .6), "Share × number"` }
    ],
      hint: '<code>ppf</code> turns a share into a value, <code>cdf</code> and <code>sf</code> turn a value into a share.',
      solution: `# %%
from scipy import stats
ball = stats.norm(14, 1.6)
# %%
p_big = ball.sf(17)
size = ball.ppf(0.99)
middle = ball.interval(0.8)
z = (19.2 - 14) / 1.6
n_big = 2500 * p_big
p_big, size, middle, z, n_big`
    },
    {
      id: 'normal-2',
      title: 'Six sigma',
      instructions: `<p>A sensor usually shows 20 °C with a sd of 0.5. Today it says 23.5, which is 7 sd higher. A colleague calculates: "Probability one in a trillion. Impossible!" What is the most sensible reaction?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the value.', why: 'Perhaps the heating really is broken.' },
      { text: 'Then it must be a miracle.', why: 'The number is only true if the bell curve holds that far out.' },
      { text: 'The bell curve doesn\'t describe the rare cases. Look at the sensor, the heating and the window.', why: 'Exactly. The model is far more likely to be wrong than the trillion to be right.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Where does the bell curve come from?', options: ['From measuring exactly', 'From many small independent influences that are added up', 'From large amounts of data of any kind', 'From the shape of the plants'], answer: 1, explain: 'If they are multiplied, or if one influence dominates, another shape appears.' },
    { q: 'A value has z = −2. What does this mean?', options: ['It is negative', 'It lies two standard deviations below the mean', 'It is two units too small', 'It has a probability of 2%'], answer: 1, explain: 'In a bell curve, only about 2.3% are smaller.' },
    { q: 'Which data is certainly not normal?', options: ['Heights of adults of one sex', 'Errors of a good pair of scales', 'The value of orders, with many small and a few huge ones', 'The average of 100 measurements'], answer: 2, explain: 'It can\'t fall below zero, and it has a long tail on the right.' }
  ],
  project:
  {
    id: 'normal-p',
    title: 'Your own peg board',
    instructions: `<p>Build the peg board in NumPy and find out what makes the bell appear, and what destroys it.</p>
<ol><li><code>balls</code>: 20,000 balls with 30 pegs each. Every peg moves a ball by −1 or +1. The end position is the sum.</li><li><code>within</code>: the share within ±1 sd and ±2 sd as a list. Compare it with 68% and 95%.</li><li><code>windy</code>: the same, but 30% of the balls are blown to the side: for them every step is +1 with a probability of 0.8.</li><li><code>gust</code>: the same as 1, but in each step <b>all</b> influences are multiplied: start at 100, and each of the 30 steps multiplies by 0.9 or 1.1.</li><li>Three histograms side by side. <code>lesson</code>: a sentence on what destroys the bell.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(30)`, ``, `lesson = ""`],
    goals: [
    { t: 'The plain board', py: `assert len(balls) == 20000 and abs(np.mean(balls)) < .2 and abs(np.std(balls) - 30 ** .5) < .15, "<code>rng.choice([-1, 1], (20000, 30)).sum(axis=1)</code>"` },
    { t: 'Shares within 1 and 2 sd', py: `s = np.std(balls); m = np.mean(balls); assert near(within, [(abs(balls - m) < k * s).mean() for k in (1, 2)], .02), "<code>(abs(balls - balls.mean()) < k * balls.std()).mean()</code>"` },
    { t: 'With wind', py: `assert len(windy) == 20000 and 4.5 < np.mean(windy) < 6.3 and np.std(windy) > 8, "30% of the balls have p = 0.8 at every peg, so on average they land at +18."` },
    { t: 'Multiplied', py: `assert len(gust) == 20000 and np.min(gust) > 0 and np.median(gust) < np.mean(gust) - 5, "<code>100 * rng.choice([0.9, 1.1], (20000, 30)).prod(axis=1)</code>"` },
    { t: 'Three pictures and a sentence', py: `assert len([a for a in axes if len(a.patches) >= 8]) >= 3 and len(lesson) > 30, "<code>plt.subplots(1, 3)</code>"` }
  ],
    hint: '<code>p = np.where(rng.random((20_000, 1)) &lt; 0.3, 0.8, 0.5)</code> gives one p per ball.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(30)
# %%
shape = (20_000, 30)
balls = rng.choice([-1, 1], shape).sum(axis=1)
within = [(abs(balls - balls.mean()) < k * balls.std()).mean() for k in (1, 2)]
p = np.where(rng.random((20_000, 1)) < 0.3, 0.8, 0.5)
windy = np.where(rng.random(shape) < p, 1, -1).sum(axis=1)
gust = 100 * rng.choice([0.9, 1.1], shape).prod(axis=1)
fig, ax = plt.subplots(1, 3, figsize=(8, 2.6))
for a, x, t in zip(ax, [balls, windy, gust], ["added up", "with wind", "multiplied"]):
    a.hist(x, bins=30); a.set_title(t)
within
# %%
lesson = "A shared influence makes a second hump, and multiplying instead of adding makes a long tail to the right."`
  }
});
