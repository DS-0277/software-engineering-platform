window.LESSONS.push({
  id: 'choosing-priors',
  title: 'Choosing priors',
  summary: 'Weak, informed and dangerous priors, checking the effect.',
  sections: [
    {
      heading: '"But that is subjective!"',
      html: `
<p>Yes, a prior is a decision. But so are the model, the wild values you delete, and the limit of 0.05. The difference is that the prior is written down openly, and you can test what happens if it is another one.</p>
`
    },
    {
      heading: 'Three kinds',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Example for a click rate</th><th>When</th></tr><tr><td><b>Flat</b></td><td>Beta(1, 1): even 95% would be as likely as 3%</td><td>seldom wise. It believes in absurd values</td></tr><tr><td><b>Weakly informed</b></td><td>Beta(2, 40): somewhere in the low percents</td><td>the good everyday choice</td></tr><tr><td><b>Informed</b></td><td>Beta(300, 9,700): we have known this rate for years</td><td>if there really is earlier knowledge</td></tr></table></div>
<p>A flat prior isn't "neutral". For an ad, a click rate of 60% isn't as plausible as one of 3%, and with little data you notice this.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: '3 of 10 clicked', kind: 'cell', lang: 'python', code: `from scipy import stats
for name, a, b in [("flat", 1, 1), ("weakly informed", 2, 40), ("informed", 300, 9700)]:
    p = stats.beta(a + 3, b + 7)
    print(f"{name:<16} {p.mean():.1%}   95%: {p.ppf(0.025):.1%} to {p.ppf(0.975):.1%}")`, out: [{"k":"text","v":"flat             33.3%   95%: 10.9% to 61.0%\nweakly informed  9.6%   95%: 3.3% to 18.9%\ninformed         3.0%   95%: 2.7% to 3.4%\n"}] }
      ]
    },
    {
      heading: 'Look at what your prior believes',
      html: `
<p><b>Prior predictive check</b>: let the prior create data before you see any real data. Is it absurd? Then the prior is absurd.</p>
<div class="ds-slot" data-i="0"></div>
<p>The "harmless" wide prior believes that a new button most likely makes nearly everybody click, or nobody at all.</p>
`,
      examples: [
        { caption: 'What does "effect ~ Normal(0, 10)" mean for a click rate in log-odds?', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(2)
base = np.log(0.04 / 0.96)
for sd in [10, 0.3]:
    rate = 1 / (1 + np.exp(-(base + rng.normal(0, sd, 50_000))))
    print(f"sd = {sd:>4}: P(new rate over 90% or under 0.1%) = {((rate > 0.9) | (rate < 0.001)).mean():.0%}")`, out: [{"k":"text","v":"sd =   10: P(new rate over 90% or under 0.1%) = 65%\nsd =  0.3: P(new rate over 90% or under 0.1%) = 0%\n"}] }
      ]
    },
    {
      heading: 'Always: the sensitivity check',
      html: `
<p>Calculate with a sceptical, a neutral and an optimistic prior. If all three lead to the same decision, the prior doesn't matter. If not, say honestly: "The data isn't enough yet. The answer depends on what you believed before."</p>
`,
      tip: 'A sceptical prior for A/B tests: most changes bring very little. An effect prior centred at 0 with a small width protects you from the winner\'s curse.'
    }
  ],
  exercises: [
    {
      id: 'choosing-priors-1',
      title: 'A sceptical prior for the lift',
      instructions: `<p>A test shows a lift of <code>+4.0</code> points with a standard error of <code>2.0</code>. Both the prior and the data are normal, so there is a formula: the weight of each is 1 / variance.</p>
<ol><li>A function <code>combine(m0, s0, x, se)</code> that returns <code>(mean, sd)</code>: precision = 1/s0² + 1/se², mean = (m0/s0² + x/se²) / precision, sd = √(1/precision).</li><li><code>sceptic</code>: with the prior Normal(0, 1). <code>neutral</code>: with Normal(0, 10).</li><li><code>p_sceptic</code>, <code>p_neutral</code>: the probability that the true lift is over 0.</li><li><code>large</code>: the sceptic's posterior if the same lift had been measured with <code>se = 0.4</code>.</li><li><code>agree</code>: do the sceptic and the neutral one both see over 95%, with <code>se = 0.4</code>? (<code>True</code>/<code>False</code>)</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
from scipy import stats`, ``],
      goals: [
      { t: 'The formula', py: `assert near(combine(0, 1, 4, 2), [.8, .8 ** .5]) and near(combine(2, 1, 4, 1), [3, .5 ** .5]), "Weights 1/s0² and 1/se²."` },
      { t: 'Two people', py: `assert near(sceptic, [.8, .8 ** .5]) and near(neutral, combine(0, 10, 4, 2)), "<code>combine(0, 1, 4, 2)</code> and <code>combine(0, 10, 4, 2)</code>"` },
      { t: 'Over 0?', py: `assert near(p_sceptic, stats.norm.sf(0, *sceptic)) and near(p_neutral, stats.norm.sf(0, *neutral)), "<code>stats.norm.sf(0, mean, sd)</code>"` },
      { t: 'With more data', py: `assert near(large, combine(0, 1, 4, .4)) and agree == True, "Now the data has far more weight."` }
    ],
      done: 'From +4 the sceptic makes +0.8 at first. That looks harsh, but for tests where most ideas bring little, it is usually closer to the truth.',
      hint: '<code>prec = 1 / s0**2 + 1 / se**2</code>',
      solution: `# %%
import numpy as np
from scipy import stats
def combine(m0, s0, x, se):
    prec = 1 / s0 ** 2 + 1 / se ** 2
    return (m0 / s0 ** 2 + x / se ** 2) / prec, np.sqrt(1 / prec)

sceptic = combine(0, 1, 4, 2)
neutral = combine(0, 10, 4, 2)
p_sceptic, p_neutral = stats.norm.sf(0, *sceptic), stats.norm.sf(0, *neutral)
large = combine(0, 1, 4, 0.4)
agree = bool(stats.norm.sf(0, *large) > 0.95 and stats.norm.sf(0, *combine(0, 10, 4, 0.4)) > 0.95)
sceptic, neutral, p_sceptic, p_neutral, large, agree`
    },
    {
      id: 'choosing-priors-2',
      title: 'Which prior is a good idea?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Dangerous'],
      items: [
      { text: '"Newsletters of the last three years: 18% to 32% open rate"', bucket: 'Good', why: 'Real earlier knowledge.' },
      { text: '"Lift around 0, rarely more than 5 points"', bucket: 'Good', why: 'Sceptical and realistic.' },
      { text: '"Germination between 40% and 98%, nearly everything possible"', bucket: 'Good', why: 'Weak, but not absurd.' },
      { text: '"The effect is certainly not negative" (probability 0)', bucket: 'Dangerous', why: 'Then you will never discover harm.' },
      { text: 'A prior taken from the same data that you analyse', bucket: 'Dangerous', why: 'The data counts twice.' },
      { text: 'Chosen afterwards, because it gives the desired result', bucket: 'Dangerous', why: 'Then you don\'t need any data.' }
    ]
    }
  ],
  quiz: [
    { q: 'When does the choice of the prior matter most?', options: ['With a lot of data', 'With little data', 'Never', 'Always equally'], answer: 1, explain: 'That is why you check several priors, above all with small samples.' },
    { q: 'What does a prior predictive check do?', options: ['It checks the real data', 'It lets the prior create data, to see whether it believes absurd things', 'It calculates the p-value', 'It replaces the experiment'], answer: 1, explain: 'It is done before you look at the real data.' },
    { q: 'A sceptic and an optimist reach different decisions with the same data. What do you report?', options: ['Only the optimist\'s result', 'The mean of both', 'That the data isn\'t enough to settle it yet', 'Nothing'], answer: 2, explain: 'That is an honest and useful piece of information.' }
  ],
  project:
  {
    id: 'choosing-priors-p',
    title: 'Would they agree?',
    instructions: `<p>A new fertiliser: 18 of 20 plants survive, usually 70% do. Three people have different priors:</p>
<p><code>P = {"sceptic": (35, 15), "neutral": (1, 1), "seller": (19, 1)}</code></p>
<ol><li><code>post</code>: a dictionary {name: (a, b)} with the posteriors.</li><li><code>better</code>: a dictionary {name: probability that the rate is over 0.70}.</li><li>A chart with the three posterior curves and a line at 0.70.</li><li>A function <code>after(k, n)</code> that returns the three probabilities as a dictionary for any data.</li><li><code>n_agree</code>: assume that exactly 90% survive (k = 0.9 · n). What is the smallest n out of 20, 40, 60, ... for which <b>all three</b> are over 95% sure?</li><li><code>summary</code>: a sentence for the meeting.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
P = {"sceptic": (35, 15), "neutral": (1, 1), "seller": (19, 1)}`, ``, `summary = ""`],
    goals: [
    { t: 'Three posteriors', py: `assert all(tuple(post[n]) == (a + 18, b + 2) for n, (a, b) in P.items()), "Beta(a + 18, b + 2)"` },
    { t: 'Over 70%?', py: `assert all(near(better[n], stats.beta.sf(.7, a + 18, b + 2)) for n, (a, b) in P.items()), "<code>stats.beta.sf(0.70, a, b)</code>"` },
    { t: 'The chart', py: `assert any(len([l for l in a.lines if len(l.get_ydata()) > 50]) >= 3 for a in axes), "Three curves with <code>stats.beta.pdf</code>"` },
    { t: 'A function, and agreement', py: `x = after(36, 40); assert near(x["neutral"], stats.beta.sf(.7, 37, 5)) and n_agree == next(n for n in range(20, 400, 20) if all(stats.beta.sf(.7, a + .9 * n, b + .1 * n) > .95 for a, b in P.values())), "Go up in steps of 20 until <code>min(after(0.9 * n, n).values()) > 0.95</code>."` },
    { t: 'The summary', py: `assert len(summary) > 50, "Who needs to be convinced, and what does it take?"` }
  ],
    hint: '<code>next(n for n in range(20, 400, 20) if min(after(0.9 * n, n).values()) &gt; 0.95)</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
P = {"sceptic": (35, 15), "neutral": (1, 1), "seller": (19, 1)}
# %%
def after(k, n):
    return {name: stats.beta.sf(0.70, a + k, b + n - k) for name, (a, b) in P.items()}

post = {name: (a + 18, b + 2) for name, (a, b) in P.items()}
better = after(18, 20)
x = np.linspace(0.4, 1, 400)
fig, ax = plt.subplots(figsize=(6, 3))
for name, (a, b) in post.items():
    ax.plot(x, stats.beta.pdf(x, a, b), label=name)
ax.axvline(0.70, linestyle="--", linewidth=1)
ax.legend(); ax.set_xlabel("share that survives")
n_agree = next(n for n in range(20, 400, 20) if min(after(0.9 * n, n).values()) > 0.95)
better, n_agree
# %%
summary = f"After 20 plants, the seller is convinced and the sceptic isn't. If the 90% hold up, about {n_agree} plants will be enough for all of us to agree."`
  }
});
