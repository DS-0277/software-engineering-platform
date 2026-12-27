window.LESSONS.push({
  id: 'yes-or-no',
  title: 'Yes or no',
  summary: 'Logistic regression, from a line to an S-curve.',
  sections: [
    {
      heading: 'When a line leaves the building',
      html: `
<p>Does a seed sprout? Does a subscriber leave? The answer is 0 or 1. You <b>can</b> put a straight line through zeros and ones. It then predicts a chance, and at some point this chance is above 100% or below zero.</p>
<p><b>Logistic regression</b> bends the line into an S. It never leaves the space between 0 and 1.</p>
`
    },
    {
      heading: 'Two steps',
      html: `
<ol><li>A normal line: <code>z = a + b · x</code>. It may take any value.</li><li>The S-curve turns z into a chance: <code>p = 1 / (1 + e^(−z))</code>.</li></ol>
<div class="tbl"><table><tr><th>z</th><th>−4</th><th>−2</th><th>0</th><th>2</th><th>4</th></tr><tr><td>chance</td><td>2%</td><td>12%</td><td>50%</td><td>88%</td><td>98%</td></tr></table></div>
<p>The computer looks for the a and b that make the zeros and ones that really happened as probable as possible (<b>maximum likelihood</b>, Lesson 11.4).</p>
<div class="ds-slot" data-i="0"></div>
<p>Without any late delivery 7% leave, with three it is about 29%. <code>predict</code> gives <b>chances</b>, not yes or no.</p>
`,
      examples: [
        { caption: 'Subscribers and late deliveries', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s = pd.read_csv("data/subscribers.csv")
fit = smf.logit("left ~ late_deliveries", s).fit(disp=0)
print(fit.params.round(2).to_dict())
new = pd.DataFrame({"late_deliveries": [0, 1, 2, 3]})
print("model: ", fit.predict(new).round(3).tolist())
print("counted:", s.groupby("late_deliveries")["left"].mean().round(3).tolist()[:4])`, out: [{"k":"text","v":"{'Intercept': -2.64, 'late_deliveries': 0.59}\nmodel:  [0.067, 0.114, 0.188, 0.293]\ncounted: [0.067, 0.109, 0.195, 0.365]\n"}] }
      ]
    },
    {
      heading: 'From a chance to a decision',
      html: `
<p>Whether 29% is "a lot" is not decided by the model. It depends on what a mistake costs. A call for $2 to save a customer worth $60 pays off at a chance far below 50%. More about this in Chapter 20.</p>
`,
      tip: 'If one column separates the zeros and ones <b>perfectly</b>, the slope runs off towards infinity, and statsmodels complains about "perfect separation". Often this column knows the answer, because it was only written down afterwards.'
    }
  ],
  exercises: [
    {
      id: 'yes-or-no-1',
      title: 'Will it sprout?',
      instructions: `<p><code>w</code> holds 240 seeds: <code>temp</code> (soil temperature in °C) and <code>up</code> (1 = sprouted).</p>
<ol><li><code>line</code>: the predictions of a straight line (<code>smf.ols</code>) for 5, 15, 25 and 35 °C, as a list.</li><li><code>fit</code>: the logistic regression. <code>p</code>: its predictions for the same four temperatures.</li><li><code>half</code>: the temperature with a chance of exactly 50% (z = 0).</li><li><code>T</code>: cut <code>temp</code> into the bins 5, 10, 15, 20, 25, 30, and give per bin the share that sprouted (<code>real</code>) and the mean prediction (<code>model</code>).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(171); _t = _r.uniform(5.1, 29.9, 240).round(1); w = _p.DataFrame({"temp": _t, "up": (_r.random(240) < 1 / (1 + _n.exp(6.2 - .4 * _t))).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
grid = pd.DataFrame({"temp": [5, 15, 25, 35]})
w.head(3)`, ``],
      goals: [
      { t: 'The straight line', py: `assert near(list(line), smf.ols("up ~ temp", w).fit().predict(grid).tolist()), "<code>smf.ols(\\"up ~ temp\\", w).fit().predict(grid)</code>"` },
      { t: 'The S-curve', py: `assert near(list(p), smf.logit("up ~ temp", w).fit(disp=0).predict(grid).tolist(), 1e-4), "<code>smf.logit(\\"up ~ temp\\", w).fit(disp=0)</code>"` },
      { t: 'Half and half', py: `m = smf.logit("up ~ temp", w).fit(disp=0).params; assert near(half, -m["Intercept"] / m["temp"], 1e-3), "a + b · temp = 0. Solve for temp."` },
      { t: 'Counted and predicted', py: `c = w.assign(m=smf.logit("up ~ temp", w).fit(disp=0).predict(w)).groupby(pd.cut(w.temp, [5, 10, 15, 20, 25, 30]), observed=True)[["up", "m"]].mean(); assert near(T["real"].tolist(), c.up.tolist()) and near(T["model"].tolist(), c.m.tolist(), 1e-4), "<code>pd.cut</code>, then <code>groupby</code> with two means"` }
    ],
      hint: '<code>w.assign(p=fit.predict(w)).groupby(pd.cut(w["temp"], [...]), observed=True).agg(real=("up", "mean"), model=("p", "mean"))</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
grid = pd.DataFrame({"temp": [5, 15, 25, 35]})
# %%
line = smf.ols("up ~ temp", w).fit().predict(grid).tolist()
fit = smf.logit("up ~ temp", w).fit(disp=0)
p = fit.predict(grid).tolist()
half = -fit.params["Intercept"] / fit.params["temp"]
T = (w.assign(p=fit.predict(w))
      .groupby(pd.cut(w["temp"], [5, 10, 15, 20, 25, 30]), observed=True)
      .agg(real=("up", "mean"), model=("p", "mean")))
print(np.round(line, 2), np.round(p, 2), round(half, 1))
T.round(2)`
    },
    {
      id: 'yes-or-no-2',
      title: 'What does 0.29 mean?',
      instructions: `<p>For one subscriber, the model says 0.29. What do you know now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Of 100 customers who look like this one, about 29 leave.', why: 'Yes. If the model is any good, you can check this by counting.' },
      { text: 'They will leave in 29 days.', why: 'The model knows nothing about time. For that, see Lesson 17.5.' },
      { text: 'They will stay, because 0.29 is less than 0.5.', why: 'Most probably. But of 100 such customers, 29 will leave. Perhaps a call is worth it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does logistic regression predict?', options: ['Yes or no', 'A chance between 0 and 1', 'The number of yeses', 'An odds ratio'], answer: 1, explain: 'You make the yes or no out of it yourself, with a threshold.' },
    { q: 'z = 0. What is the chance?', options: ['0%', '10%', '50%', '100%'], answer: 2, explain: '1 / (1 + e⁰) = 1/2' },
    { q: 'Why not simply use a straight line?', options: ['Computers can\'t do it', 'It predicts chances below 0 and above 1', 'It needs more data', 'It is always worse'], answer: 1, explain: 'In the middle the two are often very similar. At the edges, the line makes no sense.' }
  ],
  project:
  {
    id: 'yes-or-no-p',
    title: 'Whom do we call?',
    instructions: `<p>Ida has time for 200 calls. Use the subscribers.</p>
<ol><li><code>fit</code>: a logistic regression of <code>left</code> on <code>late_deliveries</code>, <code>skipped_boxes</code>, <code>support_calls</code>, <code>months</code>, <code>gift</code> and <code>emails_opened</code>.</li><li><code>s["p"]</code>: the predicted chance for everyone.</li><li><code>top</code>: the 200 rows with the highest chance.</li><li><code>hit</code>: the share of those in <code>top</code> who really left. <code>lift</code>: how many times as high is this as the share among all?</li><li><code>caught</code>: what share of all who left is in <code>top</code>?</li><li><code>leak</code>: the share of those with <code>goodbye_email = 1</code> who left. <code>why_not</code>: why must this column not go into the model? One sentence.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s = pd.read_csv("data/subscribers.csv")`, ``, `why_not = ""`],
    goals: [
    { t: 'Six columns', py: `m = smf.logit("left ~ late_deliveries + skipped_boxes + support_calls + months + gift + emails_opened", s).fit(disp=0); assert near(s["p"].tolist(), m.predict(s).tolist(), 1e-3), "<code>s[\\"p\\"] = fit.predict(s)</code>"` },
    { t: 'The top 200', py: `assert len(top) == 200 and near(top["p"].min(), s["p"].nlargest(200).min(), 1e-6), "<code>s.nlargest(200, \\"p\\")</code>"` },
    { t: 'Hit and lift', py: `b_ = s["p"].nlargest(200).index; assert near(hit, s.loc[b_, "left"].mean(), .02) and near(lift, s.loc[b_, "left"].mean() / s.left.mean(), .02), "Share in top, divided by the share overall"` },
    { t: 'Caught', py: `assert near(caught, s.loc[s["p"].nlargest(200).index, "left"].sum() / s.left.sum(), .02), "Those who left in top, divided by all who left"` },
    { t: 'A column that knows too much', py: `assert near(leak, s[s.goodbye_email == 1].left.mean()) and len(why_not) > 40, "When is a goodbye email sent?"` }
  ],
    hint: 'A formula can run over several lines if you put it in round brackets: <code>("left ~ a + b" " + c")</code>.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s = pd.read_csv("data/subscribers.csv")
# %%
fit = smf.logit("left ~ late_deliveries + skipped_boxes + support_calls + months + gift + emails_opened", s).fit(disp=0)
s["p"] = fit.predict(s)
top = s.nlargest(200, "p")
hit = top["left"].mean()
lift = hit / s["left"].mean()
caught = top["left"].sum() / s["left"].sum()
leak = s.loc[s["goodbye_email"] == 1, "left"].mean()
print(f"{hit:.1%} of the 200 left, {lift:.1f} times the average, {caught:.0%} of all who left. Leak: {leak:.0%}")
# %%
why_not = "The goodbye email is only sent after somebody has cancelled. On the day of the prediction it does not exist yet."`
  }
});
