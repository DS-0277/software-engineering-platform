window.LESSONS.push({
  id: 'measurement-error',
  title: 'Measurement error',
  summary: 'Noisy sensors, disagreeing people, and what noise does to a slope.',
  sections: [
    {
      heading: 'No measurement is exact',
      html: `
<p>Two people measure the same plant: 22.4 and 23.1 cm. The thermometer in the sun shows one degree more than the one beside it. There are two kinds of error:</p>
<ul><li><b>Chance errors</b> go up and down. On average they cancel out, and more measurements help.</li><li><b>Systematic errors</b> always go in the same direction. A ruler that begins at 0.5 is wrong every time, and a million measurements don't help.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>The second ruler looks more reliable, because its readings hardly differ. That is exactly the trap.</p>
`,
      examples: [
        { caption: 'A thousand readings can\'t cure a crooked ruler', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(2)
true = 22.0
shaky = true + rng.normal(0, 1.5, 1000)
crooked = true + 0.8 + rng.normal(0, 0.2, 1000)
print("shaky ruler:  ", shaky[:3].round(1), "mean", shaky.mean().round(2))
print("crooked ruler:", crooked[:3].round(1), "mean", crooked.mean().round(2))`, out: [{"k":"text","v":"shaky ruler:   [22.3 21.2 21.4] mean 21.97\ncrooked ruler: [22.7 22.3 22.7] mean 22.78\n"}] }
      ]
    },
    {
      heading: 'Noise makes a relation look weaker',
      html: `
<p>Noise in the <b>result</b> (the harvest) only widens the scatter. The slope stays right on average. But noise in the <b>cause</b> (the hours of sun) makes the slope <b>flatter</b>. This surprises nearly everybody.</p>
<div class="ds-slot" data-i="0"></div>
<p>With an error of 2 hours, the sun seems to bring only a third of what it really does. The formula behind it: the slope shrinks by the factor <i>true variance / (true variance + error variance)</i>. This factor is called the <b>reliability</b>. If you know it, you can divide by it.</p>
<p>What does it mean? "We found hardly any effect" can also mean "we measured the cause badly".</p>
`,
      examples: [
        { caption: 'The same plants, with a bad light meter', kind: 'cell', lang: 'python', code: `sun = rng.normal(6.5, 1.5, 5000)
kg = 1.8 + 0.5 * sun + rng.normal(0, 0.7, 5000)
for noise in [0, 1, 2]:
    measured = sun + rng.normal(0, noise, 5000)
    slope = np.polyfit(measured, kg, 1)[0]
    print(f"error {noise} h: slope {slope:.2f}, expected {0.5 * 1.5**2 / (1.5**2 + noise**2):.2f}")`, out: [{"k":"text","v":"error 0 h: slope 0.49, expected 0.50\nerror 1 h: slope 0.34, expected 0.35\nerror 2 h: slope 0.17, expected 0.18\n"}] }
      ]
    },
    {
      heading: 'How large is the error?',
      html: `
<p>Measure the same thing twice. The difference between the two readings shows you the error:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Two readings of each plant', kind: 'cell', lang: 'python', code: `a = sun + rng.normal(0, 1, 5000)
b = sun + rng.normal(0, 1, 5000)
error = (a - b).std() / np.sqrt(2)
print(f"error of one reading: {error:.2f} h, reliability: {np.corrcoef(a, b)[0, 1]:.2f}")
print(f"slope from one reading {np.polyfit(a, kg, 1)[0]:.2f}, repaired {np.polyfit(a, kg, 1)[0] / np.corrcoef(a, b)[0, 1]:.2f}")`, out: [{"k":"text","v":"error of one reading: 1.00 h, reliability: 0.69\nslope from one reading 0.34, repaired 0.50\n"}] }
      ]
    },
    {
      heading: 'When people judge',
      html: `
<p>"Is this review a complaint?" Two people, two opinions. The share of agreement alone misleads: if 90% of reviews are friendly, two people who always say "friendly" agree perfectly without having read anything. <b>Cohen's kappa</b> takes away the agreement that comes by chance:</p>
<div class="ds-slot" data-i="0"></div>
<p>1 means perfect, 0 no better than guessing. As a rough guide: under 0.4 the question is unclear, above 0.8 people really agree. If kappa is low, the people are seldom to blame. Usually the <b>instruction</b> is unclear.</p>
`,
      examples: [
        { caption: 'Agreement beyond chance', kind: 'cell', lang: 'python', code: `import pandas as pd
from sklearn.metrics import cohen_kappa_score
L = pd.read_csv("data/labels.csv").dropna()
for x in ["person_b", "person_c"]:
    same = (L["person_a"] == L[x]).mean()
    print(f"A and {x[-1].upper()}: {same:.0%} the same, kappa {cohen_kappa_score(L['person_a'], L[x]):.2f}")`, out: [{"k":"text","v":"A and B: 95% the same, kappa 0.89\nA and C: 81% the same, kappa 0.58\n"}] }
      ],
      tip: 'Measure ten things twice before every larger measurement. It takes an hour and tells you how good the rest will be.'
    }
  ],
  exercises: [
    {
      id: 'measurement-error-1',
      title: 'How good is our scale?',
      instructions: `<p>Milo weighed 60 parcels twice on the old scale (<code>old1</code>, <code>old2</code>) and once on a new one that is exact (<code>exact</code>).</p>
<ol><li><code>bias</code>: by how much does the old scale show too much on average? Use the mean of both old readings.</li><li><code>error</code>: the chance error of <b>one</b> old reading: the standard deviation of <code>old1 - old2</code>, divided by √2.</li><li><code>reliability</code>: the correlation between <code>old1</code> and <code>old2</code>.</li><li><code>averaging_helps</code>: a dictionary with the keys <code>"bias"</code> and <code>"error"</code>: does it get smaller if every parcel is weighed ten times and averaged? <code>True</code> or <code>False</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(16); _t = _r.gamma(4, 1.1, 60) + .5; w = _p.DataFrame({"exact": _t.round(2), "old1": (_t + .35 + _r.normal(0, .4, 60)).round(2), "old2": (_t + .35 + _r.normal(0, .4, 60)).round(2)})`,
      cells: [`import numpy as np, pandas as pd
w.head()`, ``],
      goals: [
      { t: 'The systematic error', py: `assert near(bias, ((w.old1 + w.old2) / 2 - w.exact).mean()), "Mean of the old readings minus the exact weight, on average."` },
      { t: 'The chance error of one reading', py: `assert near(error, (w.old1 - w.old2).std() / np.sqrt(2)) or near(error, np.std(w.old1 - w.old2) / np.sqrt(2)), "The difference holds the error twice, therefore √2."` },
      { t: 'The reliability', py: `assert near(reliability, w.old1.corr(w.old2)), "<code>w[\\"old1\\"].corr(w[\\"old2\\"])</code>"` },
      { t: 'What averaging can do', py: `assert averaging_helps == {"bias": False, "error": True}, "Chance errors cancel out. A crooked scale stays crooked."` }
    ],
      hint: '<code>(w["old1"] - w["old2"]).std() / np.sqrt(2)</code>',
      solution: `# %%
import numpy as np, pandas as pd
bias = ((w["old1"] + w["old2"]) / 2 - w["exact"]).mean()
error = (w["old1"] - w["old2"]).std() / np.sqrt(2)
reliability = w["old1"].corr(w["old2"])
averaging_helps = {"bias": False, "error": True}
bias, error, reliability`
    },
    {
      id: 'measurement-error-2',
      title: 'No effect of advertising?',
      instructions: `<p>Ida's question in the survey: "How many of our adverts have you seen in the last month?" There is hardly any relation between the answers and what people buy. What is a possible reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Too many people were asked.', why: 'More people would even help a little.' },
      { text: 'Advertising never works.', why: 'The data can\'t say that.' },
      { text: 'Nobody remembers this exactly. Such a noisy cause makes any relation look flatter than it is.', why: 'Yes. Better use the number of adverts that were really shown.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does averaging many readings help against?', options: ['Chance errors', 'Systematic errors', 'Both', 'Neither'], answer: 0, explain: 'A crooked ruler stays crooked, however often you measure.' },
    { q: 'The cause was measured with a lot of noise. What happens to the slope?', options: ['It gets steeper', 'It gets flatter, closer to zero', 'It stays the same', 'Its sign changes'], answer: 1, explain: 'Noise in the result alone only widens the scatter.' },
    { q: 'Two people give the same answer in 90% of cases. Kappa is 0.1. How is this possible?', options: ['A calculation mistake', 'Nearly all cases have the same answer anyway, so they would agree by chance, too', 'They worked together', '90% is very little'], answer: 1, explain: 'Kappa only counts agreement beyond chance.' }
  ],
  project:
  {
    id: 'measurement-error-p',
    title: 'Clear instructions, better labels',
    instructions: `<p>500 reviews were read by two people: is it a complaint? In the first round there was only the question, in the second round there was a page with examples.</p>
<ol><li><code>same1</code> and <code>same2</code>: the share of equal answers in round 1 and round 2.</li><li><code>kappa1</code> and <code>kappa2</code>: Cohen's kappa for both rounds.</li><li><code>by_chance</code>: how often would the two in round 1 agree by chance? Share of A's yes × share of B's yes, plus the same for no.</li><li><code>check_kappa</code>: work out <code>kappa1</code> yourself: (same1 − by_chance) / (1 − by_chance).</li><li><code>advice</code>: a sentence for Ida: is round 2 good enough to train a model with, and why?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(27); _t = _r.random(500) < .15; _f = lambda miss, wrong: _n.where(_t, _r.random(500) >= miss, _r.random(500) < wrong).astype(int)
rounds = _p.DataFrame({"a1": _f(.35, .05), "b1": _f(.4, .06), "a2": _f(.07, .01), "b2": _f(.08, .012)})`,
    cells: [`import pandas as pd
from sklearn.metrics import cohen_kappa_score
rounds.mean()`, ``, `advice = ""`],
    goals: [
    { t: 'The same answers', py: `assert near(same1, (rounds.a1 == rounds.b1).mean()) and near(same2, (rounds.a2 == rounds.b2).mean()), "The mean of a comparison."` },
    { t: 'Kappa for both rounds', py: `from sklearn.metrics import cohen_kappa_score as K
assert near(kappa1, K(rounds.a1, rounds.b1)) and near(kappa2, K(rounds.a2, rounds.b2)), "<code>cohen_kappa_score(a, b)</code>"` },
    { t: 'Agreement by chance', py: `a, b = rounds.a1.mean(), rounds.b1.mean(); assert near(by_chance, a * b + (1 - a) * (1 - b)), "Both say yes, or both say no."` },
    { t: 'Worked out by hand', py: `assert near(check_kappa, kappa1), "(same1 − by_chance) / (1 − by_chance)"` },
    { t: 'A sentence for Ida', py: `assert len(advice) > 50, "What do the two kappas say about the instructions?"` }
  ],
    hint: '85% the same sounds good. But by chance alone it would already be about 75%.',
    solution: `# %%
import pandas as pd
from sklearn.metrics import cohen_kappa_score
same1, same2 = (rounds["a1"] == rounds["b1"]).mean(), (rounds["a2"] == rounds["b2"]).mean()
kappa1, kappa2 = cohen_kappa_score(rounds["a1"], rounds["b1"]), cohen_kappa_score(rounds["a2"], rounds["b2"])
a, b = rounds["a1"].mean(), rounds["b1"].mean()
by_chance = a * b + (1 - a) * (1 - b)
check_kappa = (same1 - by_chance) / (1 - by_chance)
same1, by_chance, kappa1, same2, kappa2
# %%
advice = "Round 2 is good enough: with the examples, the two agree far beyond chance. The labels of round 1 should not be used."`
  }
});
