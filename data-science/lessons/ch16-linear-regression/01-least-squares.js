window.LESSONS.push({
  id: 'least-squares',
  title: 'Least squares',
  summary: 'What the line minimises, and fitting it in code.',
  sections: [
    {
      heading: 'A line through a cloud',
      html: `
<p>180 tomato plants, each with its hours of sun and its harvest. The points form a cloud that rises to the right. Which line describes it best?</p>
<p>For each point there is a <b>residual</b>: the measured value minus the value on the line. A good line makes the residuals small. <b>Least squares</b> says exactly how: the sum of the <b>squared</b> residuals has to be as small as possible.</p>
<div class="ds-slot" data-i="0"></div>
<p>Read the result as a sentence: "Plants with one more hour of sun bring <b>0.50 kg more</b> on average." The intercept, 0.81 kg, would be the harvest without any sun. There is no such plant in the data, so nobody should read anything into this number.</p>
`,
      examples: [
        { caption: 'The line in three ways', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
x, y = t["sun_hours"], t["yield_kg"]

b = x.cov(y) / x.var()                      # 1. by formula
a = y.mean() - b * x.mean()
print("formula:     ", round(a, 3), round(b, 3))
print("polyfit:     ", np.polyfit(x, y, 1)[::-1].round(3))
fit = smf.ols("yield_kg ~ sun_hours", t).fit()
print("statsmodels: ", fit.params.round(3).to_dict())`, out: [{"k":"text","v":"formula:      0.809 0.504\npolyfit:      [0.809 0.504]\nstatsmodels:  {'Intercept': 0.809, 'sun_hours': 0.504}\n"}] }
      ]
    },
    {
      heading: 'Why squares?',
      html: `
<ul><li>Plus and minus don't cancel each other out.</li><li>One large mistake counts more than many small ones: twice as far off costs four times as much.</li><li>There is exactly one best line, and a formula for it.</li></ul>
<p>The price: outliers pull hard (Lesson 16.7).</p>
`
    },
    {
      heading: 'Predict, and how much is left',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><b>R²</b> is the share of the scatter that the line explains: 0 = no better than the mean, 1 = all points on the line. A high R² doesn't mean that the model is right, and a low one doesn't mean that it is useless.</p>
`,
      examples: [
        { caption: 'Prediction and R²', kind: 'cell', lang: 'python', code: `new = pd.DataFrame({"sun_hours": [4, 7, 9.5]})
print(fit.predict(new).round(2).tolist())
res = fit.resid
print(f"typical error {res.std(ddof=2):.2f} kg, R² = {1 - (res ** 2).sum() / ((y - y.mean()) ** 2).sum():.2f}")`, out: [{"k":"text","v":"[2.83, 4.34, 5.6]\ntypical error 0.67 kg, R² = 0.71\n"}] }
      ],
      tip: 'Never extend the line beyond the data. With 20 hours of sun a day it would promise almost 11 kg per plant.'
    }
  ],
  exercises: [
    {
      id: 'least-squares-1',
      title: 'Your own line',
      instructions: `<p><code>d</code> holds 40 deliveries: <code>km</code> and <code>minutes</code>.</p>
<ol><li><code>b</code> and <code>a</code>: slope and intercept <b>by the formula</b>.</li><li>A function <code>sse(a, b)</code>: the sum of the squared residuals.</li><li><code>worse</code>: <code>True</code> if every one of the four neighbours (a ± 1, b ± 0.1) has a larger <code>sse</code>.</li><li><code>fit</code>: the same line with <code>smf.ols</code>.</li><li><code>r2</code>: R², calculated by yourself.</li><li><code>far</code>: the prediction for 15 km.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(161); _k = _r.uniform(2, 25, 40); d = _p.DataFrame({"km": _k.round(1), "minutes": (12 + 2.3 * _k + _r.normal(0, 7, 40)).round(0)})`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d.head(3)`, ``],
      goals: [
      { t: 'Slope and intercept', py: `q = np.polyfit(d.km, d.minutes, 1); assert near([b, a], q, 1e-6), "b = cov / var, a = mean of y − b · mean of x"` },
      { t: 'The sum of squares', py: `assert near(sse(10, 2), ((d.minutes - 10 - 2 * d.km) ** 2).sum()), "<code>((y - a - b * x) ** 2).sum()</code>"` },
      { t: 'Nothing is better', py: `assert worse == True, "Compare <code>sse(a ± 1, b)</code> and <code>sse(a, b ± 0.1)</code> with <code>sse(a, b)</code>."` },
      { t: 'statsmodels agrees', py: `assert near(fit.params["km"], b, 1e-6) and near(r2, fit.rsquared, 1e-6), "<code>smf.ols(\\"minutes ~ km\\", d).fit()</code>, and 1 − residual sum / total sum"` },
      { t: '15 km', py: `assert near(far, a + 15 * b), "a + 15 · b"` }
    ],
      hint: '<code>worse = all(sse(p, q) &gt; sse(a, b) for p, q in [...])</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
x, y = d["km"], d["minutes"]
b = x.cov(y) / x.var()
a = y.mean() - b * x.mean()
def sse(a, b):
    return ((y - a - b * x) ** 2).sum()

worse = all(sse(p, q) > sse(a, b) for p, q in [(a + 1, b), (a - 1, b), (a, b + 0.1), (a, b - 0.1)])
fit = smf.ols("minutes ~ km", d).fit()
r2 = 1 - sse(a, b) / ((y - y.mean()) ** 2).sum()
far = a + 15 * b
a, b, worse, r2, far`
    },
    {
      id: 'least-squares-2',
      title: 'What does the slope say?',
      instructions: `<p>"Per hour of sun, 0.50 kg more." The data was only observed: nobody assigned the sunny places by lot. What may you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'If I give a plant one more hour of sun, it will bring 0.50 kg more.', why: 'Perhaps. But the sunny places might also have better soil.' },
      { text: 'Plants in places with one more hour of sun bring 0.50 kg more on average.', why: 'Yes. That is a comparison, not yet a cause.' },
      { text: 'Every plant with 8 hours has a larger harvest than every plant with 7.', why: 'No, the points scatter around the line.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does least squares minimise?', options: ['The number of points above the line', 'The sum of the squared vertical distances', 'The sum of the distances', 'The slope'], answer: 1, explain: 'Measured minus predicted, squared, added up.' },
    { q: 'R² = 0.70. What does it mean?', options: ['70% of the points are on the line', 'The model is right with 70%', 'The line explains 70% of the scatter of y', 'The slope is 0.70'], answer: 2, explain: 'The rest remains in the residuals.' },
    { q: 'Why don\'t you predict for 20 hours of sun?', options: ['The computer can\'t do it', 'The data only goes from 3 to 10 hours. Nobody knows what happens beyond', 'R² would be negative', 'The intercept is missing'], answer: 1, explain: 'This is extrapolation.' }
  ],
  project:
  {
    id: 'least-squares-p',
    title: 'Rolling downhill',
    instructions: `<p>How does a computer find the line without a formula? It rolls downhill. This is <b>gradient descent</b>, the basis of nearly all machine learning.</p>
<ol><li><code>x</code>: the sun hours of the tomatoes, standardised (minus mean, divided by the standard deviation with <code>ddof=0</code>). <code>y</code>: the yield.</li><li>Start with <code>a = 0</code>, <code>b = 0</code>. In each of 200 steps: residuals <code>e = y − a − b·x</code>; <code>a += 0.1 · 2 · mean(e)</code>; <code>b += 0.1 · 2 · mean(e·x)</code>. Store the mean squared error of each step in <code>loss</code> (a list with 200 values, before the step).</li><li><code>a</code>, <code>b</code>: the result.</li><li><code>slope</code>: b converted back into kg per hour.</li><li><code>boom</code>: the loss after 50 steps with a step size of 1.2 instead of 0.1.</li><li>A chart of <code>loss</code>.</li></ol>`,
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
t = pd.read_csv("data/tomatoes.csv")`, ``],
    goals: [
    { t: 'Standardised', py: `assert abs(np.mean(x)) < 1e-9 and near(np.std(x), 1) and len(y) == 180, "<code>(s - s.mean()) / s.std(ddof=0)</code>"` },
    { t: '200 steps downhill', py: `assert len(loss) == 200 and near(loss[0], (t.yield_kg ** 2).mean(), .001) and loss[-1] < loss[0] / 10, "The first loss belongs to a = b = 0."` },
    { t: 'At the bottom', py: `q = np.polyfit(t.sun_hours, t.yield_kg, 1); assert near(slope, q[0], 1e-4) and near(a, t.yield_kg.mean(), 1e-4), "slope = b / standard deviation of the hours"` },
    { t: 'Too large a step', py: `assert boom > 1e6, "With 1.2 each step jumps over the valley and lands higher up."` },
    { t: 'The curve', py: `assert any(any(len(l.get_ydata()) >= 200 for l in q.lines) for q in axes), "<code>plt.plot(loss)</code>"` }
  ],
    hint: 'Write a function <code>descend(rate, steps)</code> that returns a, b and the losses.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
t = pd.read_csv("data/tomatoes.csv")
# %%
s = t["sun_hours"]
x, y = ((s - s.mean()) / s.std(ddof=0)).to_numpy(), t["yield_kg"].to_numpy()
def descend(rate, steps):
    a = b = 0.0
    loss = []
    for _ in range(steps):
        e = y - a - b * x
        loss.append((e ** 2).mean())
        a += rate * 2 * e.mean()
        b += rate * 2 * (e * x).mean()
    return a, b, loss

a, b, loss = descend(0.1, 200)
slope = b / s.std(ddof=0)
boom = descend(1.2, 51)[2][-1]
fig, ax = plt.subplots(figsize=(6, 2.8))
ax.plot(loss)
ax.set_xlabel("step"); ax.set_ylabel("mean squared error")
a, b, slope, boom`
  }
});
