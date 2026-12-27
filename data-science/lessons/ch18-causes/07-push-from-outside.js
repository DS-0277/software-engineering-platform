window.LESSONS.push({
  id: 'push-from-outside',
  title: 'A push from outside',
  summary: 'Instrumental variables.',
  sections: [
    {
      heading: 'The rainy-day voucher',
      html: `
<p>At the checkout, staff hand out vouchers "as they see fit": preferably to customers who look undecided. Customers with a voucher spend hardly more in the following month than the others. Is the voucher useless? Or did it go to those who otherwise would have spent <b>less</b>?</p>
<p>Nobody wrote down who looked undecided. Matching doesn't help. But there is a push from outside: <b>on rainy days</b> the shop is quiet, and staff hand out many more vouchers. The rain knows nothing about the customers.</p>
`
    },
    {
      heading: 'The idea',
      html: `
<p>Rain isn't the question. It is the <b>instrument</b>: it moves the voucher without having anything to do with the rest.</p>
<ol><li>How much more often is there a voucher on rainy days?</li><li>How much more do rainy-day customers spend next month?</li><li>If the rain acts <b>only</b> through the voucher, the second is due to the first: divide.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>On rainy days, 38 more of 100 customers get a voucher, and 100 customers together spend $190 more next month. So each additional voucher brings about $5. The simple comparison said $1.2.</p>
`,
      examples: [
        { caption: 'Two differences, one division', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
v = pd.read_csv("data/vouchers.csv")
print(f"simple comparison: {v.groupby('voucher')['spend_next_month'].mean().diff().iloc[1]:.2f}")
m = v.groupby("rain")[["voucher", "spend_next_month"]].mean()
print(m.round(3))
d = m.loc[1] - m.loc[0]
print(f"effect of the voucher: {d['spend_next_month']:.2f} / {d['voucher']:.3f} = {d['spend_next_month'] / d['voucher']:.1f}")`, out: [{"k":"text","v":"simple comparison: 1.22\n      voucher  spend_next_month\nrain                           \n0       0.284            35.661\n1       0.666            37.565\neffect of the voucher: 1.90 / 0.382 = 5.0\n"}] }
      ]
    },
    {
      heading: 'Three conditions',
      html: `
<div class="tbl"><table><tr><th>condition</th><th>what it means here</th></tr><tr><td><b>It pushes</b></td><td>Rain changes the number of vouchers clearly. You can check this.</td></tr><tr><td><b>It is like a lottery</b></td><td>Rainy-day customers are the same kind of people. You can check a part of this.</td></tr><tr><td><b>No other way</b></td><td>Rain acts on next month's spend <b>only</b> through the voucher. Nobody can prove this. You have to argue for it.</td></tr></table></div>
<p>The third one is the weak point. If only keen gardeners come in the rain, the whole calculation collapses.</p>
`
    },
    {
      heading: 'For whom does the number hold?',
      html: `
<p>For those who get a voucher <b>because</b> it rains. Those who would always or never get one don't show up in the difference. This is the effect for the <b>compliers</b> (LATE).</p>
`,
      tip: 'If the push is weak, you divide by almost nothing, and small disturbances become huge. A rule of thumb: the F-value of the first step should be well above 10.'
    }
  ],
  exercises: [
    {
      id: 'push-from-outside-1',
      title: 'Two steps by hand',
      instructions: `<ol><li><code>push</code>: how much higher is the share of vouchers on rainy days? <code>ripple</code>: how much higher is the spend next month?</li><li><code>wald</code>: the effect of the voucher from these two numbers.</li><li>Now with regressions (<b>two-stage least squares</b>): <code>v["hat"]</code>: the prediction of <code>voucher ~ rain</code>. <code>tsls</code>: the coefficient of <code>hat</code> in <code>spend_next_month ~ hat</code>. It has to be the same as <code>wald</code>.</li><li><code>F</code>: the F-value of the first regression (<code>fit.fvalue</code>).</li><li><code>CI</code>: a 95% interval for <code>wald</code> with 1,000 bootstrap samples (list with two values).</li></ol>`,
      kind: 'nb',
      data: ['vouchers'],
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(187)
v = pd.read_csv("data/vouchers.csv")`, ``],
      goals: [
      { t: 'Push and ripple', py: `m = v.groupby("rain")[["voucher", "spend_next_month"]].mean(); assert near(push, m.voucher[1] - m.voucher[0]) and near(ripple, m.spend_next_month[1] - m.spend_next_month[0]), "<code>groupby(\\"rain\\")</code>, once for the voucher and once for the spend"` },
      { t: 'One division', py: `assert near(wald, ripple / push), "ripple / push"` },
      { t: 'The same in two stages', py: `assert near(tsls, wald, 1e-4) and near(v["hat"].nunique(), 2), "The prediction only takes two values: the shares without and with rain."` },
      { t: 'A strong push', py: `assert near(F, smf.ols("voucher ~ rain", v).fit().fvalue, .01), "<code>smf.ols(\\"voucher ~ rain\\", v).fit().fvalue</code>"` },
      { t: 'The interval', py: `assert len(CI) == 2 and 3 < CI[0] < 4.1 and 5.8 < CI[1] < 7, "Draw 5,000 rows with replacement, calculate ripple / push, 1,000 times."` }
    ],
      hint: 'For the bootstrap, NumPy arrays are much quicker: <code>i = rng.integers(0, n, n)</code>, then <code>r, t, y = rain[i], voucher[i], spend[i]</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(187)
v = pd.read_csv("data/vouchers.csv")
# %%
rain, voucher, spend = v["rain"].to_numpy() == 1, v["voucher"].to_numpy(), v["spend_next_month"].to_numpy()
def steps(r, t, y):
    return t[r].mean() - t[~r].mean(), y[r].mean() - y[~r].mean()

push, ripple = steps(rain, voucher, spend)
wald = ripple / push
first = smf.ols("voucher ~ rain", v).fit()
v["hat"] = first.predict(v)
tsls = smf.ols("spend_next_month ~ hat", v).fit().params["hat"]
F = first.fvalue
boot = []
for _ in range(1000):
    i = rng.integers(0, len(v), len(v))
    a, b = steps(rain[i], voucher[i], spend[i])
    boot.append(b / a)
CI = np.percentile(boot, [2.5, 97.5]).tolist()
push, ripple, wald, tsls, F, CI`
    },
    {
      id: 'push-from-outside-2',
      title: 'Is it a good instrument?',
      instructions: `<p>The question: does <b>the gardening course</b> make people spend more? What could serve as a push from outside?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Useful', 'Rather not'],
      items: [
      { text: 'Places in the course were drawn by lot among the applicants', bucket: 'Useful', why: 'The best instrument: a real lottery, even if not everyone who won came.' },
      { text: 'An invitation was printed on every second receipt, by chance', bucket: 'Useful', why: 'It pushes, and chance decides.' },
      { text: 'Distance from home to the course', bucket: 'Rather not', why: 'Those who live close also shop here more often: a second way.' },
      { text: 'Interest in gardening', bucket: 'Rather not', why: 'It acts on the spend directly.' },
      { text: 'Shoe size', bucket: 'Rather not', why: 'It doesn\'t push anybody into a course.' }
    ]
    }
  ],
  quiz: [
    { q: 'What must an instrument not do?', options: ['Change the treatment', 'Act on the outcome in any other way than through the treatment', 'Be random', 'Be known'], answer: 1, explain: 'That is the "no other way" condition.' },
    { q: 'Rain raises the share of vouchers by 0.4 and the spend by $2. What is the effect of one voucher?', options: ['$0.80', '$2', '$5', '$2.40'], answer: 2, explain: '2 / 0.4' },
    { q: 'Why is a weak instrument dangerous?', options: ['It costs a lot', 'You divide by almost nothing, and small disturbances grow huge', 'It has no intercept', 'It only works in the rain'], answer: 1, explain: 'Look at the F-value of the first step.' }
  ],
  project:
  {
    id: 'push-from-outside-p',
    title: 'When the push is weak',
    instructions: `<p>We play it through. The true effect is 5.</p>
<ol><li>A function <code>world(strength, leak=0)</code>: n = 2,000. <code>rain</code>: 0/1 by chance (half and half). <code>mood</code>: normal(0, 1). <code>voucher</code>: 1 if <code>rng.random(n) &lt; 0.4 + strength * (rain - 0.5) + 0.1 * mood</code> (as 0/1). <code>spend</code>: 30 + 5 · voucher − 6 · mood + leak · rain + normal(0, 8). It returns ripple / push.</li><li><code>strong</code>: 500 results with <code>strength = 0.4</code>. <code>weak</code>: 500 with <code>strength = 0.05</code>. Lists.</li><li><code>S</code>: a table with the rows <code>strong</code>, <code>weak</code>, and the columns <code>median</code>, <code>low</code>, <code>high</code> (5% and 95% quantiles).</li><li><code>leaky</code>: the median of 200 worlds with <code>strength = 0.4</code> and <code>leak = 1</code> (rain itself brings $1). <code>error</code>: its distance from 5.</li><li><code>rule</code>: a sentence: why does a small leak cause a large error, above all when the push is weak?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(1871)
n = 2000`, ``, `rule = ""`],
    goals: [
    { t: 'A strong push', py: `assert len(strong) == 500 and abs(np.median(strong) - 5) < .35 and np.quantile(strong, .95) - np.quantile(strong, .05) < 5, "The results should scatter closely around 5."` },
    { t: 'A weak push', py: `assert len(weak) == 500 and np.quantile(weak, .95) - np.quantile(weak, .05) > 15, "With 0.05 you divide by very small numbers."` },
    { t: 'The table', py: `assert near(S.loc["weak", "low"], np.quantile(weak, .05)) and near(S.loc["strong", "median"], np.median(strong)), "<code>np.quantile(x, [0.5, 0.05, 0.95])</code>"` },
    { t: 'A second way', py: `assert 6.5 < leaky < 8.5 and near(error, abs(leaky - 5)), "The error is about leak / push: 1 / 0.4."` },
    { t: 'The rule', py: `assert len(rule) > 50, "Which number stands below the line of the fraction?"` }
  ],
    hint: '<code>t = (rng.random(n) &lt; ...).astype(int)</code>',
    solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(1871)
n = 2000
# %%
def world(strength, leak=0):
    rain = rng.integers(0, 2, n)
    mood = rng.normal(0, 1, n)
    voucher = (rng.random(n) < 0.4 + strength * (rain - 0.5) + 0.1 * mood).astype(int)
    spend = 30 + 5 * voucher - 6 * mood + leak * rain + rng.normal(0, 8, n)
    r = rain == 1
    return (spend[r].mean() - spend[~r].mean()) / (voucher[r].mean() - voucher[~r].mean())

strong = [world(0.4) for _ in range(500)]
weak = [world(0.05) for _ in range(500)]
S = pd.DataFrame({k: np.quantile(x, [0.5, 0.05, 0.95]) for k, x in [("strong", strong), ("weak", weak)]}, index=["median", "low", "high"]).T
leaky = np.median([world(0.4, leak=1) for _ in range(200)])
error = abs(leaky - 5)
print(round(leaky, 1), round(error, 1))
S.round(1)
# %%
rule = "The leak is divided by the push, just like the real effect. With a push of 0.05, a leak of one dollar becomes an error of twenty."`
  }
});
