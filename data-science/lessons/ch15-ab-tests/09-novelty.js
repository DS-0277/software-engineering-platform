window.LESSONS.push({
  id: 'novelty',
  title: 'New, then normal',
  summary: 'Novelty, learning and long-term holdouts.',
  sections: [
    {
      heading: 'The first week lies',
      html: `
<p>People click on what is new because it is new. After two weeks nobody notices the blinking leaf any more. This is the <b>novelty effect</b>: strong at first, then it fades. The opposite also exists: regular customers look for the old button in vain, and only get faster after a while. That is the <b>learning effect</b>.</p>
`
    },
    {
      heading: 'How do you recognise it?',
      html: `
<p>Draw the effect over time. Best not by calendar day, but by <b>days since the first exposure</b>, because new people come in every day.</p>
<div class="ds-slot" data-i="0"></div>
<p>The mean over everything hides the most important point: in the end hardly anything is left.</p>
`,
      examples: [
        { caption: 'The effect by week since the first visit', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(159)
n = 90_000
d = pd.DataFrame({"new": rng.integers(0, 2, n), "week": rng.integers(1, 7, n)})
d["bought"] = rng.random(n) < 0.10 + d["new"] * 0.05 * np.exp(-(d["week"] - 1) / 1.2)
e = d.groupby(["week", "new"])["bought"].mean().unstack()
se = np.sqrt((e * (1 - e) / d.groupby(["week", "new"]).size().unstack()).sum(axis=1))
print(pd.DataFrame({"effect in points": 100 * (e[1] - e[0]), "± 95%": 196 * se}).round(1).T.to_string())
print(f"mean over all weeks: {100 * (d[d['new'] == 1]['bought'].mean() - d[d['new'] == 0]['bought'].mean()):+.1f} points")`, out: [{"k":"text","v":"week                1    2    3    4    5    6\neffect in points  4.9  2.6  1.1  0.6  0.9  0.1\n± 95%             1.1  1.0  1.0  1.0  1.0  1.0\nmean over all weeks: +1.7 points\n"}] }
      ]
    },
    {
      heading: 'A second clue: only the newcomers',
      html: `
<p><b>New</b> visitors have never seen the old version. For them nothing is "new". If the effect is only there for regulars and fades, it is novelty. If it is the same for newcomers, it is real.</p>
`
    },
    {
      heading: 'The long view: a holdout',
      html: `
<p>For really important changes: introduce it, but leave <b>5% of the customers</b> with the old version for half a year. This is called a <b>holdout</b>. It answers questions a two-week test can't:</p>
<ul><li>Does the effect last?</li><li>What do all our "winners" of a year bring <b>together</b>? (Often less than the sum of the individual results.)</li><li>Do customers get tired of the daily reminder?</li></ul>
<p>Price: 5% go without something good for a while. And someone has to remember to end it.</p>
`,
      tip: 'Fade-out isn\'t always novelty. Perhaps the weather has changed, or a rival has copied the idea. The old group shows you the difference: it experiences the same weather.'
    }
  ],
  exercises: [
    {
      id: 'novelty-1',
      title: 'Fading or staying?',
      instructions: `<p><code>h</code> holds a test over 8 weeks: <code>week</code> (since the first exposure), <code>regular</code> (0/1), <code>new</code> (0/1), <code>n</code>, <code>bought</code>.</p>
<ol><li><code>eff</code>: a table with the effect in points: rows <code>week</code>, columns <code>regular</code> (0 and 1).</li><li><code>slope_reg</code>, <code>slope_first</code>: the slope of a straight line through the 8 values for regulars and for newcomers (<code>np.polyfit</code>).</li><li><code>early</code>, <code>late</code>: the mean effect of the regulars in weeks 1–2 and 7–8.</li><li><code>kind</code>: <code>"novelty"</code>, <code>"learning"</code> or <code>"stable"</code>, for the regulars.</li><li><code>long_run</code>: your best estimate for the long run: the mean effect of the newcomers over all weeks.</li><li>A chart with both curves.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1591); _L = []
for _w in range(1, 9):
    for _g in (0, 1):
        for _t in (0, 1):
            _m = 6000; _L.append((_w, _g, _t, _m, _r.binomial(_m, .12 + _t * (.012 + (.04 * _n.exp(-(_w - 1) / 1.6) if _g else 0)))))
h = _p.DataFrame(_L, columns=["week", "regular", "new", "n", "bought"])`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
h.head(4)`, ``],
      goals: [
      { t: 'The effects', py: `q = h.assign(r=100 * h.bought / h.n).pivot(index=["week", "regular"], columns="new", values="r"); q = (q[1] - q[0]).unstack(); assert near(eff[1].tolist(), q[1].tolist()) and near(eff[0].tolist(), q[0].tolist()), "Rate in percent, then new − old for each week and type."` },
      { t: 'Two slopes', py: `assert near(slope_reg, np.polyfit(range(1, 9), eff[1], 1)[0]) and near(slope_first, np.polyfit(range(1, 9), eff[0], 1)[0]), "<code>np.polyfit(eff.index, eff[1], 1)[0]</code>"` },
      { t: 'Early and late', py: `assert near(early, eff[1].iloc[:2].mean()) and near(late, eff[1].iloc[-2:].mean()) and kind == "novelty", "Compare <code>early</code> and <code>late</code>."` },
      { t: 'The long run', py: `assert near(long_run, eff[0].mean()) and any(len(a.lines) >= 2 for a in axes), "The newcomers know no other version."` }
    ],
      hint: '<code>h["rate"] = 100 * h["bought"] / h["n"]</code>, then <code>pivot_table(index="week", columns=["regular", "new"], values="rate")</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
h["rate"] = 100 * h["bought"] / h["n"]
w = h.pivot_table(index="week", columns=["regular", "new"], values="rate")
eff = pd.DataFrame({g: w[g][1] - w[g][0] for g in (0, 1)})
slope_reg = np.polyfit(eff.index, eff[1], 1)[0]
slope_first = np.polyfit(eff.index, eff[0], 1)[0]
early, late = eff[1].iloc[:2].mean(), eff[1].iloc[-2:].mean()
kind = "novelty"
long_run = eff[0].mean()
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(eff[1], marker="o", label="regulars"); ax.plot(eff[0], marker="o", label="newcomers")
ax.axhline(0, color="grey", linewidth=1); ax.legend(); ax.set_xlabel("week"); ax.set_ylabel("effect in points")
early, late, slope_reg, slope_first, long_run`
    },
    {
      id: 'novelty-2',
      title: 'The new menu',
      instructions: `<p>Week 1: −4% orders for the new menu. Week 2: −2%. Week 3: 0%. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Stop, it is harmful.', why: 'In week 1 you would perhaps have thought so. But the trend points upwards.' },
      { text: 'Perhaps people first have to get used to it. Run it for longer, and look at new visitors separately.', why: 'Yes. If newcomers are better off from the start, that speaks for the new menu.' },
      { text: 'After week 3 it is a draw, so finish.', why: 'The curve is still rising.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What speaks for a novelty effect?', options: ['The effect is the same in every week', 'The effect fades for regulars, while newcomers show a small, steady one', 'The effect grows', 'p is small'], answer: 1, explain: 'Nothing is "new" for newcomers.' },
    { q: 'What is a holdout good for?', options: ['It saves visitors', 'It shows after months what one or all changes really bring', 'It replaces the test', 'It speeds up the decision'], answer: 1, explain: 'A small group keeps the old version for a long time.' },
    { q: 'By what do you order the days when you look for a novelty effect?', options: ['By calendar date only', 'By days since a visitor\'s first exposure', 'By sales', 'By weekday'], answer: 1, explain: 'Every calendar day mixes people who have just arrived with old hands.' }
  ],
  project:
  {
    id: 'novelty-p',
    title: 'The sum of the winners',
    instructions: `<p>In one year, 24 tests ran. Each had a true effect (mostly tiny). Those with p < 0.05 and a plus were introduced. A holdout group got none of them.</p>
<ol><li><code>true</code>: 24 true effects in percent: <code>rng.normal(0.1, 0.6, 24)</code>. <code>seen</code>: true + noise with sd 0.6.</li><li><code>win</code>: a mask: seen / 0.6 > 1.96.</li><li><code>promised</code>: the sum of <code>seen</code> of the winners. <code>real</code>: the sum of <code>true</code> of the winners.</li><li>Repeat this for 2,000 years: <code>ratio</code> = the mean of all <code>real</code> / the mean of all <code>promised</code>.</li><li><code>shrunk</code>: pull each value: <code>0.1 + (seen − 0.1) · 0.6² / (0.6² + 0.6²)</code>. <code>ratio2</code>: the mean of <code>real</code> / the mean of the sum of <code>shrunk</code> of the winners (over the 2,000 years).</li><li>A scatter chart: promised against real for the years, with the diagonal.</li><li><code>note</code>: a sentence for the annual report.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(24)`, ``, `note = ""`],
    goals: [
    { t: 'One year', py: `assert len(true) == 24 and len(seen) == 24 and near(np.asarray(win), np.asarray(seen) / .6 > 1.96) and near(promised, np.asarray(seen)[win].sum()) and near(real, np.asarray(true)[win].sum()), "Sums over the winners only."` },
    { t: '2,000 years', py: `assert .42 < ratio < .62, "Mean of real ÷ mean of promised"` },
    { t: 'With shrinkage', py: `assert .9 < ratio2 < 1.1, "Pulled values should be right on average."` },
    { t: 'A chart and a note', py: `assert any(a.collections and a.lines for a in axes) and len(note) > 40, "<code>ax.scatter(promised, real)</code> and a diagonal"` }
  ],
    hint: 'With arrays of the shape (2000, 24): <code>(seen * win).sum(axis=1)</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(24)
# %%
def years(size):
    t = rng.normal(0.1, 0.6, size)
    s = t + rng.normal(0, 0.6, size)
    return t, s, s / 0.6 > 1.96

true, seen, win = years(24)
promised, real = seen[win].sum(), true[win].sum()
T, S, W = years((2000, 24))
P, R = (S * W).sum(axis=1), (T * W).sum(axis=1)
ratio = R.mean() / P.mean()
shrunk = 0.1 + (S - 0.1) * 0.5
ratio2 = R.mean() / (shrunk * W).sum(axis=1).mean()
fig, ax = plt.subplots(figsize=(4.6, 3.6))
ax.scatter(P, R, s=8, alpha=0.3)
ax.plot([0, 12], [0, 12], linestyle="--", color="C1")
ax.set_xlabel("promised in %"); ax.set_ylabel("real in %")
promised, real, ratio, ratio2
# %%
note = f"All our winners together really bring only about {ratio:.0%} of what the individual reports promised. We will report pulled values from now on, and check them with the holdout group."`
  }
});
