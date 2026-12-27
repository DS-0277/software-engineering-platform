window.LESSONS.push({
  id: 'just-above',
  title: 'Just above and just below',
  summary: 'Regression discontinuity.',
  sections: [
    {
      heading: 'A line that somebody has drawn',
      html: `
<p>From 500 points a year, delivery is free. Those with 900 points spend much more than those with 100: that says nothing, they are different people. But who are the ones with <b>498</b> and with <b>503</b>? They are the same kind of customer. Which side they ended up on is almost a lottery.</p>
<p>If the monthly spend <b>jumps</b> exactly at the line, this jump is the effect of free delivery. This is called <b>regression discontinuity</b>.</p>
`
    },
    {
      heading: 'How to calculate it',
      html: `
<p>Take only the customers in a <b>window</b> around the line, and fit a line of its own on each side. The gap between the two lines at 500 is the effect.</p>
<div class="ds-slot" data-i="0"></div>
<p><b>Narrow window:</b> fair comparison, few people, shaky result. <b>Wide window:</b> many people, but the straight lines must hold over a long stretch. Always show several.</p>
`,
      examples: [
        { caption: 'One window, two lines', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
p = pd.read_csv("data/points_line.csv")
p["x"] = p["points"] - 500                                       # 0 = exactly at the line
def jump(width):
    w = p[p["x"].abs() <= width]
    fit = smf.ols("monthly_spend ~ free_delivery * x", w).fit(cov_type="HC1")
    return fit.params["free_delivery"], fit.bse["free_delivery"], len(w)
print(f"all with against all without: {p.groupby('free_delivery')['monthly_spend'].mean().diff().iloc[1]:.1f}")
for width in [50, 100, 200]:
    b, se, n = jump(width)
    print(f"window ±{width:>3}: jump {b:4.1f}  (± {1.96 * se:.1f}, {n} customers)")`, out: [{"k":"text","v":"all with against all without: 21.5\nwindow ± 50: jump 11.8  (± 3.5, 619 customers)\nwindow ±100: jump  8.9  (± 2.5, 1157 customers)\nwindow ±200: jump  8.2  (± 1.8, 2021 customers)\n"}] }
      ]
    },
    {
      heading: 'When does it work?',
      html: `
<ul><li>Nobody can <b>steer</b> exactly which side they land on. If customers with 495 points quickly buy a pack of seeds, those just above are the clever ones. Look at the number of customers: a heap just above the line is suspicious.</li><li><b>Nothing else</b> changes at the same line. If there is also a gift from 500 points, you measure both together.</li><li>The result holds <b>for customers around 500 points</b>, not for everyone.</li></ul>
`,
      tip: 'Such lines are everywhere: age limits, exam marks, free delivery, stock limits, opening dates. Whenever a rule cuts sharply, there is an experiment hidden in it.'
    }
  ],
  exercises: [
    {
      id: 'just-above-1',
      title: 'The jump at 500',
      instructions: `<ol><li><code>p["x"]</code>: points minus 500.</li><li><code>near_line</code>: the customers with |x| ≤ 100.</li><li><code>effect</code>, <code>se</code>: the jump with one line on each side (<code>free_delivery * x</code>, HC1).</li><li>A chart: the mean spend in bins 20 points wide from 300 to 700 (<code>B</code>: a Series, index = the left edge of the bin). You should be able to see the jump.</li><li><code>fake</code>: the jump at a <b>made-up</b> line at 400, with a window of 90, only customers below 500.</li><li><code>crowd</code>: the number of customers with 480 to 499 points, and with 500 to 519 (a list).</li></ol>`,
      kind: 'nb',
      data: ['points_line'],
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
p = pd.read_csv("data/points_line.csv")`, ``],
      goals: [
      { t: 'The window', py: `assert len(near_line) == ((p.points - 500).abs() <= 100).sum() and p["x"].min() == p.points.min() - 500, "<code>p[p[\\"x\\"].abs() <= 100]</code>"` },
      { t: 'The jump', py: `k = smf.ols("monthly_spend ~ free_delivery * x", p.assign(x=p.points - 500)[(p.points - 500).abs() <= 100]).fit(cov_type="HC1"); assert near(effect, k.params["free_delivery"], 1e-4) and near(se, k.bse["free_delivery"], 1e-4), "<code>smf.ols(\\"monthly_spend ~ free_delivery * x\\", near_line).fit(cov_type=\\"HC1\\")</code>"` },
      { t: 'The picture', py: `u = p[p.points.between(300, 699)]; assert len(B) == 20 and near(B.sort_index().tolist(), u.groupby(u.points // 20 * 20).monthly_spend.mean().tolist()) and len(figs), "<code>points // 20 * 20</code> gives the left edge."` },
      { t: 'A line where nothing happens', py: `u = p[(p.points < 500) & ((p.points - 400).abs() <= 90)].assign(z=lambda q: q.points - 400, up=lambda q: (q.points >= 400).astype(int)); assert near(fake, smf.ols("monthly_spend ~ up * z", u).fit().params["up"], 1e-4), "The same model with 400 instead of 500, and without customers from 500"` },
      { t: 'No heap', py: `assert list(crowd) == [p.points.between(480, 499).sum(), p.points.between(500, 519).sum()], "<code>p[\\"points\\"].between(480, 499).sum()</code>"` }
    ],
      hint: '<code>u.assign(x=u["points"] - 400, up=(u["points"] &gt;= 400).astype(int))</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
p = pd.read_csv("data/points_line.csv")
# %%
p["x"] = p["points"] - 500
near_line = p[p["x"].abs() <= 100]
fit = smf.ols("monthly_spend ~ free_delivery * x", near_line).fit(cov_type="HC1")
effect, se = fit.params["free_delivery"], fit.bse["free_delivery"]
u = p[p["points"].between(300, 699)]
B = u.groupby(u["points"] // 20 * 20)["monthly_spend"].mean()
fig, ax = plt.subplots(figsize=(6.5, 3))
ax.plot(B.index + 10, B, "o"); ax.axvline(500, linestyle="--", color="gray")
ax.set_xlabel("points"); ax.set_ylabel("monthly spend ($)")
f = p[(p["points"] < 500) & ((p["points"] - 400).abs() <= 90)]
f = f.assign(x=f["points"] - 400, up=(f["points"] >= 400).astype(int))
fake = smf.ols("monthly_spend ~ up * x", f).fit().params["up"]
crowd = [int(p["points"].between(480, 499).sum()), int(p["points"].between(500, 519).sum())]
effect, se, fake, crowd`
    },
    {
      id: 'just-above-2',
      title: 'A heap at the line',
      instructions: `<p>From 100 points in the exam you get the gardening certificate. 40 people have 98 or 99 points, 160 have 100 or 101. What do you suspect?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The exam was easy.', why: 'That would shift all the points, not make a heap at 100.' },
      { text: 'Examiners were kind to those just below the line. Those above aren\'t comparable any more.', why: 'Yes. Somebody has steered. Perhaps the likeable ones were lifted.' },
      { text: 'Chance.', why: '40 against 160 is far beyond chance.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Whom do you compare?', options: ['Everyone above with everyone below the line', 'Those just above with those just below', 'The best with the worst', 'Before and after'], answer: 1, explain: 'Close to the line, they hardly differ in anything else.' },
    { q: 'What makes the method worthless?', options: ['Few customers far away', 'A sloping line', 'If people can steer exactly which side they land on', 'If the jump is negative'], answer: 2, explain: 'Then those just above are a selected group.' },
    { q: 'You make the window narrower. What usually happens?', options: ['The interval gets narrower', 'The comparison gets fairer, the interval wider', 'The effect becomes zero', 'Nothing'], answer: 1, explain: 'Fewer people, but more similar ones.' }
  ],
  project:
  {
    id: 'just-above-p',
    title: 'How wide should the window be?',
    instructions: `<ol><li><code>T</code>: a table for the windows 25, 50, 75, 100, 150, 200, 300: <code>effect</code>, <code>low</code>, <code>high</code> (95% with HC1), <code>n</code>.</li><li>A chart: windows on the x axis, effect as dots, intervals as lines.</li><li><code>inside</code>: in how many of the seven intervals does the truth (9) lie?</li><li><code>false_lines</code>: the jump at the made-up lines 250, 300, 350, 400, 425 (window 75, only customers below 500): a list. <code>worst</code>: the largest in absolute value.</li><li><code>report</code>: two sentences for Rosa: the effect, for whom it holds, and how sure you are.</li></ol>`,
    kind: 'nb',
    data: ['points_line'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
p = pd.read_csv("data/points_line.csv")`, ``, `report = ""`],
    goals: [
    { t: 'Seven windows', py: `def f_(q, c, w):
    e = q.assign(x=q.points - c, up=(q.points >= c).astype(int)); e = e[e.x.abs() <= w]; return smf.ols("monthly_spend ~ up * x", e).fit(cov_type="HC1"), len(e)
v_ = [f_(p, 500, w) for w in (25, 50, 75, 100, 150, 200, 300)]; assert near(T["effect"].tolist(), [m.params["up"] for m, n in v_], 1e-4) and T["n"].tolist() == [n for m, n in v_] and near(T["low"].tolist(), [m.conf_int().loc["up", 0] for m, n in v_], 1e-3), "One function for one window, then a loop. <code>fit.conf_int().loc[...]</code>"` },
    { t: 'The picture', py: `assert len(figs), "<code>ax.errorbar(T.index, T[\\"effect\\"], yerr=[..., ...], fmt=\\"o\\")</code>"` },
    { t: 'The truth', py: `assert inside == ((T["low"] <= 9) & (T["high"] >= 9)).sum(), "<code>((T[\\"low\\"] <= 9) & (T[\\"high\\"] >= 9)).sum()</code>"` },
    { t: 'Made-up lines', py: `g_ = p[p.points < 500]
def h_(c):
    e = g_.assign(x=g_.points - c, up=(g_.points >= c).astype(int)); return smf.ols("monthly_spend ~ up * x", e[e.x.abs() <= 75]).fit().params["up"]
v_ = [h_(c) for c in (250, 300, 350, 400, 425)]; assert near(list(false_lines), v_, 1e-4) and near(abs(worst), max(abs(z) for z in v_), 1e-4), "The same function with another line, and a table without customers from 500"` },
    { t: 'The report', py: `assert len(report) > 100 and "500" in report, "Name the size, the range and the people it holds for."` }
  ],
    hint: '<code>def jump(d, line, width)</code> returns the fit.',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
p = pd.read_csv("data/points_line.csv")
# %%
def jump(d, line, width):
    w = d.assign(x=d["points"] - line, up=(d["points"] >= line).astype(int))
    w = w[w["x"].abs() <= width]
    return smf.ols("monthly_spend ~ up * x", w).fit(cov_type="HC1"), len(w)

rows = {}
for width in [25, 50, 75, 100, 150, 200, 300]:
    fit, n = jump(p, 500, width)
    low, high = fit.conf_int().loc["up"]
    rows[width] = {"effect": fit.params["up"], "low": low, "high": high, "n": n}
T = pd.DataFrame(rows).T
fig, ax = plt.subplots(figsize=(6, 3))
ax.errorbar(T.index, T["effect"], yerr=[T["effect"] - T["low"], T["high"] - T["effect"]], fmt="o", capsize=3)
ax.axhline(0, color="gray"); ax.set_xlabel("window"); ax.set_ylabel("jump ($)")
inside = int(((T["low"] <= 9) & (T["high"] >= 9)).sum())
below = p[p["points"] < 500]
false_lines = [jump(below, c, 75)[0].params["up"] for c in [250, 300, 350, 400, 425]]
worst = max(false_lines, key=abs)
print(inside, np.round(false_lines, 1))
T.round(1)
# %%
report = "For customers with around 500 points, free delivery raises the monthly spend by about $9, with a range from about $6 to $11 in the window of 100 points. For customers with far fewer or far more points this says nothing."`
  }
});
