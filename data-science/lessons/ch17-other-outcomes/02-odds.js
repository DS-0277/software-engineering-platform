window.LESSONS.push({
  id: 'odds',
  title: 'Odds in plain words',
  summary: 'Odds ratios, and turning them back into chances.',
  sections: [
    {
      heading: 'What are odds?',
      html: `
<p>Of 100 seeds, 80 sprout and 20 don't. The <b>chance</b> is 80 out of 100. The <b>odds</b> are 80 to 20, so 4.</p>
<div class="tbl"><table><tr><th>chance</th><th>1%</th><th>10%</th><th>20%</th><th>50%</th><th>80%</th><th>90%</th></tr><tr><td>odds</td><td>0.01</td><td>0.11</td><td>0.25</td><td>1</td><td>4</td><td>9</td></tr></table></div>
<p>The slope of a logistic regression works on the odds: one more unit of x <b>multiplies the odds by e^b</b>. This factor is the <b>odds ratio</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>"The odds of leaving are 2.4 times as high for gift subscriptions." Correct. And nobody outside this room understands it.</p>
`,
      examples: [
        { caption: 'Coefficients become odds ratios', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s = pd.read_csv("data/subscribers.csv")
fit = smf.logit("left ~ late_deliveries + gift + months", s).fit(disp=0)
T = pd.DataFrame({"coef": fit.params, "odds_ratio": np.exp(fit.params)}).join(np.exp(fit.conf_int()).set_axis(["low", "high"], axis=1))
print(T.round(2))`, out: [{"k":"text","v":"                 coef  odds_ratio   low  high\nIntercept       -2.23        0.11  0.09  0.13\nlate_deliveries  0.62        1.85  1.64  2.09\ngift             0.88        2.41  1.84  3.16\nmonths          -0.03        0.97  0.96  0.98\n"}] }
      ]
    },
    {
      heading: 'The most common mistake',
      html: `
<p>"2.4 times the odds" is read as "2.4 times as many people". This is only roughly true when the event is rare.</p>
`
    },
    {
      heading: 'Back to chances',
      html: `
<p>Three ways to say it so that everybody understands:</p>
<ul><li><b>Examples:</b> predict for two typical customers who differ in one thing only.</li><li><b>Average marginal effect:</b> calculate the difference for everyone in the table, then take the mean. <code>fit.get_margeff()</code> does this.</li><li><b>People:</b> "Of 100 customers with a gift subscription, about 18 leave, of 100 others about 9."</li></ul>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The average difference in percentage points', kind: 'cell', lang: 'python', code: `all_gift, no_gift = fit.predict(s.assign(gift=1)), fit.predict(s.assign(gift=0))
print(f"if all had a gift subscription: {all_gift.mean():.1%}")
print(f"if none had one:                {no_gift.mean():.1%}")
print(f"difference:                     {100 * (all_gift - no_gift).mean():.1f} percentage points")`, out: [{"k":"text","v":"if all had a gift subscription: 18.0%\nif none had one:                8.7%\ndifference:                     9.3 percentage points\n"}] }
      ],
      tip: 'In a report: chances first, the odds ratio in brackets at most. And always give the starting point with it.'
    }
  ],
  exercises: [
    {
      id: 'odds-1',
      title: 'From odds to people',
      instructions: `<ol><li><code>odds(p)</code>: a function, chance to odds. <code>chance(o)</code>: back again.</li><li><code>after(p, ratio)</code>: the new chance if the odds are multiplied by <code>ratio</code>.</li><li><code>T</code>: a table with the starting chances 0.01, 0.1, 0.3, 0.6, 0.9 as the index, and the columns <code>new</code> (the chance after an odds ratio of 2) and <code>times</code> (new / old).</li><li><code>back</code>: a study reports an odds ratio of 3 and a chance of 40% in the first group. How high is it in the second?</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np, pandas as pd`, ``],
      goals: [
      { t: 'There and back', py: `assert near(odds(.8), 4) and near(chance(4), .8) and near(chance(odds(.37)), .37), "p / (1 − p) and o / (1 + o)"` },
      { t: 'Multiply the odds', py: `assert near(after(.5, 2), 2 / 3) and near(after(.2, 1), .2), "<code>chance(odds(p) * ratio)</code>"` },
      { t: 'Twice the odds', py: `v_ = [2 * q / (1 - q) / (1 + 2 * q / (1 - q)) for q in [.01, .1, .3, .6, .9]]; assert near(T["new"].tolist(), v_) and near(T["times"].tolist(), [a / b for a, b in zip(v_, [.01, .1, .3, .6, .9])]) and near(list(T.index), [.01, .1, .3, .6, .9]), "Only at 1% does \\"twice the odds\\" mean \\"twice as many people\\"."` },
      { t: 'Back to the second group', py: `assert near(back, 2 / 3), "40% are odds of 2 to 3. Times 3."` }
    ],
      hint: 'If you write the functions with <code>/</code>, <code>*</code> and <code>+</code> only, they also work with whole arrays.',
      solution: `# %%
import numpy as np, pandas as pd
# %%
def odds(p): return p / (1 - p)
def chance(o): return o / (1 + o)
def after(p, ratio): return chance(odds(p) * ratio)

p = np.array([0.01, 0.1, 0.3, 0.6, 0.9])
T = pd.DataFrame({"new": after(p, 2), "times": after(p, 2) / p}, index=p)
back = after(0.4, 3)
print(round(back, 3))
T.round(3)`
    },
    {
      id: 'odds-2',
      title: 'The headline',
      instructions: `<p>A study: 60% of the watered cuttings took root, 80% of the watered and misted ones. Which sentence is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Misting makes rooting 2.7 times as likely."', why: '2.7 is the odds ratio (4 / 1.5). The chance is only 1.33 times as high.' },
      { text: '"With misting, 80 of 100 cuttings take root instead of 60."', why: 'Yes. It has both chances, and everyone can picture it.' },
      { text: '"Misting raises the chance by 20%."', why: 'By 20 percentage <b>points</b>. In percent it would be 33%.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The chance is 75%. What are the odds?', options: ['0.75', '1.5', '3', '75'], answer: 2, explain: '75 to 25.' },
    { q: 'When is the odds ratio about the same as "times as many people"?', options: ['Always', 'When the event is rare', 'With large samples', 'When it is above 1'], answer: 1, explain: 'At 1% the odds and the chance are almost the same number.' },
    { q: 'What is best for a report to the boss?', options: ['Coefficients of the logistic regression', 'Odds ratios', 'Chances for typical cases, with the starting point', 'The p-value'], answer: 2, explain: '"18 of 100 instead of 9 of 100."' }
  ],
  project:
  {
    id: 'odds-p',
    title: 'Effects in percentage points',
    instructions: `<p>Make a table that Rosa understands.</p>
<ol><li><code>fit</code>: <code>left</code> on <code>late_deliveries</code>, <code>skipped_boxes</code>, <code>gift</code>, <code>months</code> and <code>emails_opened</code> (subscribers).</li><li><code>ame_gift</code>: the mean difference in the predicted chance between "all gift = 1" and "all gift = 0".</li><li><code>ame_late</code>: the mean difference if everybody had <b>one more</b> late delivery than today.</li><li><code>both</code>: a Series with the odds ratios of these two columns (index <code>gift</code>, <code>late_deliveries</code>).</li><li><code>CI</code>: a 95% interval for <code>ame_gift</code> with the bootstrap: 200 times draw 4,000 customers with replacement, fit, calculate. A list with two values.</li><li><code>say</code>: one sentence for Rosa about gift subscriptions, with numbers of people.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(17)
s = pd.read_csv("data/subscribers.csv")
f = "left ~ late_deliveries + skipped_boxes + gift + months + emails_opened"`, ``, `say = ""`],
    goals: [
    { t: 'Gift', py: `m = smf.logit(f, s).fit(disp=0); assert near(ame_gift, (m.predict(s.assign(gift=1)) - m.predict(s.assign(gift=0))).mean(), 1e-3), "Two predictions for the whole table, with <code>s.assign(gift=...)</code>"` },
    { t: 'One more late delivery', py: `m = smf.logit(f, s).fit(disp=0); assert near(ame_late, (m.predict(s.assign(late_deliveries=s.late_deliveries + 1)) - m.predict(s)).mean(), 1e-3), "<code>s.assign(late_deliveries=s[\\"late_deliveries\\"] + 1)</code>"` },
    { t: 'Odds ratios', py: `m = smf.logit(f, s).fit(disp=0); assert near([both["gift"], both["late_deliveries"]], np.exp([m.params["gift"], m.params["late_deliveries"]]), 1e-3), "<code>np.exp(fit.params[[\\"gift\\", \\"late_deliveries\\"]])</code>"` },
    { t: 'The interval', py: `assert len(CI) == 2 and .045 < CI[0] < .075 and .11 < CI[1] < .145, "<code>s.sample(4000, replace=True, random_state=rng)</code>, then <code>np.percentile</code>"` },
    { t: 'The sentence', py: `assert len(say) > 50 and any(c.isdigit() for c in say) and "odds" not in say.lower(), "\\"Of 100 customers ...\\", without the word odds"` }
  ],
    hint: 'Write one function <code>effect(data)</code> that fits and returns the difference. You need it for the real table and 200 times for the bootstrap.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(17)
s = pd.read_csv("data/subscribers.csv")
f = "left ~ late_deliveries + skipped_boxes + gift + months + emails_opened"
# %%
def effect(d):
    m = smf.logit(f, d).fit(disp=0)
    return (m.predict(d.assign(gift=1)) - m.predict(d.assign(gift=0))).mean()

fit = smf.logit(f, s).fit(disp=0)
ame_gift = effect(s)
ame_late = (fit.predict(s.assign(late_deliveries=s["late_deliveries"] + 1)) - fit.predict(s)).mean()
both = np.exp(fit.params[["gift", "late_deliveries"]])
CI = np.percentile([effect(s.sample(4000, replace=True, random_state=rng)) for _ in range(200)], [2.5, 97.5]).tolist()
print(f"{100 * ame_gift:.1f} points, 95% interval {100 * CI[0]:.1f} to {100 * CI[1]:.1f}, one more late delivery {100 * ame_late:.1f} points")
both.round(2)
# %%
say = "Of 100 customers with a gift subscription, about 9 more leave than of 100 otherwise similar customers who chose it themselves."`
  }
});
