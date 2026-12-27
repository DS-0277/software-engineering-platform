window.LESSONS.push({
  id: 'hidden-cause',
  title: 'How strong would a hidden cause be?',
  summary: 'Sensitivity and placebo checks.',
  sections: [
    {
      heading: 'You can\'t measure everything',
      html: `
<p>After matching and regression, one objection always remains: "But perhaps there is something that you haven't measured." It is true, always. A better question is: <b>how strong would it have to be to wipe out the result?</b></p>
`
    },
    {
      heading: 'A simple formula',
      html: `
<p>Assume there is a hidden cause U. The error in your estimate is:</p>
<p><b>error = (how much U differs between the groups) × (how much one unit of U changes the outcome)</b></p>
<p>Both among cases that are alike in the measured columns.</p>
<div class="ds-slot" data-i="0"></div>
<p>And now compare with something you know.</p>
<div class="ds-slot" data-i="1"></div>
<p>A hidden cause would have to be about 51% as important as last year's spend, <b>after</b> last year's spend is already accounted for. This isn't impossible, but you'd have to name a candidate.</p>
`,
      examples: [
        { caption: 'What would have to be true?', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/card_customers.csv")
full = smf.ols("spend_after ~ card + spend_before + distance_km + age", d).fit()
effect = full.params["card"]
print(f"effect of the card: {effect:.1f}")
for diff in [0.2, 0.5, 1.0]:                       # difference in U between the groups, in standard deviations
    print(f"if card holders are {diff} sd higher in U: one sd of U must bring \${effect / diff:.0f} a month")`, out: [{"k":"text","v":"effect of the card: 6.0\nif card holders are 0.2 sd higher in U: one sd of U must bring $30 a month\nif card holders are 0.5 sd higher in U: one sd of U must bring $12 a month\nif card holders are 1.0 sd higher in U: one sd of U must bring $6 a month\n"}] },
        { caption: 'As strong as the strongest cause we know?', kind: 'cell', lang: 'python', code: `sd = d["spend_before"].std()
print(f"one sd of spend_before brings \${full.params['spend_before'] * sd:.0f}")
gap = smf.ols("spend_before ~ card + distance_km + age", d).fit().params["card"] / sd
print(f"and card holders are {gap:.1f} sd higher in it")`, out: [{"k":"text","v":"one sd of spend_before brings $13\nand card holders are 0.9 sd higher in it\n"}] }
      ]
    },
    {
      heading: 'Attack your own result',
      html: `
<div class="tbl"><table><tr><th>attack</th><th>how</th></tr><tr><td><b>Placebo outcome</b></td><td>Something the treatment <b>can't</b> have changed, for example the spend <b>before</b>. If you find an effect there, the groups are different.</td></tr><tr><td><b>Placebo treatment</b></td><td>A made-up start, a made-up line, a made-up group.</td></tr><tr><td><b>Another way</b></td><td>A different method with other weaknesses. If the result stays, this is worth more than a small p-value.</td></tr><tr><td><b>Dose</b></td><td>More of the treatment, more of the effect?</td></tr></table></div>
`,
      tip: 'Write the check down <b>before</b> you run it, together with what you will conclude if it fails. Otherwise you will find an excuse.'
    }
  ],
  exercises: [
    {
      id: 'hidden-cause-1',
      title: 'Attack your own result',
      instructions: `<p>The table <code>z</code>: 3,000 customers, <code>course</code> (1 = attended the gardening course), <code>spend_last</code> (last year), <code>spend</code> (this year), <code>umbrellas</code> (umbrellas bought this year) and <code>age</code>. The claim: "The course brings $8."</p>
<ol><li><code>claim</code>: the coefficient of <code>course</code> in <code>spend ~ course + age</code>.</li><li><code>placebo</code>: the same with <code>spend_last</code> as the outcome. The course took place <b>after</b> it.</li><li><code>better</code>: the coefficient of <code>course</code> in <code>spend ~ course + age + spend_last</code>.</li><li><code>umbrella</code>: the coefficient of <code>course</code> in <code>umbrellas ~ course + age + spend_last</code>, with its p-value <code>umbrella_p</code>. A course on gardening has no effect on umbrellas.</li><li><code>need</code>: assume that a hidden cause is 0.3 sd higher among participants. How many $ per sd would it have to bring to explain <code>better</code> completely?</li><li><code>verdict</code>: what remains of the claim? Two sentences.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1891); _k = _r.normal(0, 1, 3000); _a = _r.integers(20, 80, 3000); _c = (_r.random(3000) < 1 / (1 + _n.exp(1.1 - .8 * _k))).astype(int); _b = 40 + 9 * _k + .05 * _a + _r.normal(0, 4, 3000); z = _p.DataFrame({"age": _a, "course": _c, "spend_last": _b.round(2), "spend": (6 + .85 * _b + 2.5 * _c + _r.normal(0, 7, 3000)).round(2), "umbrellas": _r.poisson(.3, 3000)})`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
z.head(3)`, ``, `verdict = ""`],
      goals: [
      { t: 'The claim and the placebo', py: `assert near(claim, smf.ols("spend ~ course + age", z).fit().params["course"], 1e-4) and near(placebo, smf.ols("spend_last ~ course + age", z).fit().params["course"], 1e-4), "Same formula, but with last year on the left"` },
      { t: 'With last year', py: `assert near(better, smf.ols("spend ~ course + age + spend_last", z).fit().params["course"], 1e-4), "Add <code>spend_last</code> on the right."` },
      { t: 'Umbrellas', py: `k = smf.ols("umbrellas ~ course + age + spend_last", z).fit(); assert near(umbrella, k.params["course"], 1e-4) and near(umbrella_p, k.pvalues["course"], 1e-3), "An outcome that can't have changed"` },
      { t: 'How strong?', py: `assert near(need, better / .3, 1e-3), "effect / difference"` },
      { t: 'The verdict', py: `assert len(verdict) > 100, "What did the placebo show, and what is left now?"` }
    ],
      hint: '<code>smf.ols("spend_last ~ course + age", z).fit().params["course"]</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
def course(f):
    return smf.ols(f, z).fit()

claim = course("spend ~ course + age").params["course"]
placebo = course("spend_last ~ course + age").params["course"]
better = course("spend ~ course + age + spend_last").params["course"]
u = course("umbrellas ~ course + age + spend_last")
umbrella, umbrella_p = u.params["course"], u.pvalues["course"]
need = better / 0.3
claim, placebo, better, umbrella, umbrella_p, need
# %%
verdict = "The participants already spent much more in the year before the course, so most of the claimed effect was there before. If we compare people with the same spend last year, about 2 to 3 dollars remain, and a hidden cause would have to be fairly strong to explain these as well."`
    },
    {
      id: 'hidden-cause-2',
      title: 'What does a failed placebo mean?',
      instructions: `<p>In a before-and-after comparison with other shops you find an "effect" of 5% for the made-up start in spring, and 6% for the real start in summer. What do you report?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '1%, that is 6 minus 5.', why: 'You can\'t simply subtract. You don\'t know whether the drift continued in the same way.' },
      { text: 'That this comparison doesn\'t show an effect of the card, and why.', why: 'Yes. Then look for other comparison shops or another method.' },
      { text: '6%, because the p-value is small.', why: 'The same method finds 5% where nothing happened.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The effect is $6. Participants are 0.5 sd higher in a hidden cause. How much must one sd bring to explain everything?', options: ['$3', '$6', '$12', '$0.50'], answer: 2, explain: '6 / 0.5' },
    { q: 'What is a placebo outcome?', options: ['The most important metric', 'Something the treatment can\'t have changed', 'An outcome without values', 'The outcome of the control group'], answer: 1, explain: 'If you find an "effect" there, something is wrong with the comparison.' },
    { q: 'What is most convincing?', options: ['One method with p = 0.0001', 'A high R²', 'Different methods with different weaknesses that arrive at a similar result', 'Many decimal places'], answer: 2, explain: 'And checks that could have failed.' }
  ],
  project:
  {
    id: 'hidden-cause-p',
    title: 'The objection',
    instructions: `<p>Tess says about the loyalty card: "Card holders are simply keener. Your $6 are worth nothing." Answer with numbers. Use the card customers.</p>
<ol><li><code>base</code>: the effect with <code>spend_before</code>, <code>distance_km</code> and <code>age</code>.</li><li><code>M</code>: a table with the <b>remaining</b> effect for a hidden cause. Rows: difference between the groups in sd (0, 0.2, 0.4, 0.6, 0.8), columns: $ per sd (0, 2, 5, 10, 15). Remaining = base − difference × dollars.</li><li><code>gone</code>: how many of the 25 cells are 0 or less?</li><li><code>drop</code>: for each of the three known columns, the change in the effect if you leave <b>only this one</b> out (Series: effect without it − base).</li><li><code>fake</code>: 200 times: shuffle <code>card</code> among the customers and calculate the effect with the same model. A list. <code>inside</code>: are 95% of them between −1.96 · se and +1.96 · se of the real model? (the share)</li><li><code>answer</code>: your answer to Tess, three sentences at most.</li></ol>`,
    kind: 'nb',
    data: ['card_customers'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(189)
d = pd.read_csv("data/card_customers.csv")`, ``, `answer = ""`],
    goals: [
    { t: 'The effect', py: `k = smf.ols("spend_after ~ card + spend_before + distance_km + age", d).fit(); assert near(base, k.params["card"], 1e-4), "The model from the lesson"` },
    { t: 'The table of objections', py: `assert M.shape == (5, 5) and near(M.to_numpy().ravel().tolist(), [base - a * b for a in (0, .2, .4, .6, .8) for b in (0, 2, 5, 10, 15)], 1e-3) and gone == int((M <= 0).to_numpy().sum()), "<code>base - np.outer([0, 0.2, ...], [0, 2, ...])</code>"` },
    { t: 'Which column matters?', py: `f_ = lambda c: smf.ols("spend_after ~ card + " + " + ".join(c), d).fit().params["card"]; a_ = ["spend_before", "distance_km", "age"]; assert near([drop[c] for c in a_], [f_([x for x in a_ if x != c]) - base for c in a_], 1e-3), "Three models, each without one column"` },
    { t: 'Shuffled cards', py: `k = smf.ols("spend_after ~ card + spend_before + distance_km + age", d).fit(); assert len(fake) == 200 and abs(np.mean(fake)) < .15 and near(inside, np.mean(np.abs(fake) < 1.96 * k.bse["card"]), .001), "<code>d.assign(card=rng.permutation(d[\\"card\\"]))</code>"` },
    { t: 'The answer', py: `assert len(answer) > 120 and any(c.isdigit() for c in answer), "With numbers: what would have to be true for Tess to be right?"` }
  ],
    hint: '<code>rng.permutation(d["card"])</code> gives a shuffled copy.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(189)
d = pd.read_csv("data/card_customers.csv")
# %%
cols = ["spend_before", "distance_km", "age"]
def fit(t, c):
    return smf.ols("spend_after ~ card + " + " + ".join(c), t).fit()

real = fit(d, cols)
base = real.params["card"]
diffs, dollars = [0, 0.2, 0.4, 0.6, 0.8], [0, 2, 5, 10, 15]
M = pd.DataFrame(base - np.outer(diffs, dollars), index=diffs, columns=dollars)
gone = int((M <= 0).to_numpy().sum())
drop = pd.Series({c: fit(d, [x for x in cols if x != c]).params["card"] - base for c in cols})
fake = [fit(d.assign(card=rng.permutation(d["card"])), cols).params["card"] for _ in range(200)]
inside = np.mean(np.abs(fake) < 1.96 * real.bse["card"])
print(round(base, 1), gone, round(inside, 2), drop.round(2).to_dict())
M.round(1)
# %%
answer = "You are right that card holders are keener, and that is why we compare customers with the same spend last year: this alone takes the difference from 19 down to about 6 dollars. A further hidden cause would have to be 0.6 standard deviations higher among card holders and bring 10 dollars per standard deviation to wipe out the rest. If you have an idea what that could be, we will measure it, or we give the next cards out by lot."`
  }
});
