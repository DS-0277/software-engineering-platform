window.LESSONS.push({
  id: 'echo',
  title: 'Yesterday\'s echo',
  summary: 'Autocorrelation, white noise and random walks.',
  sections: [
    {
      heading: 'Neighbours in time',
      html: `
<p>With a normal table, you can shuffle the rows. With a time series, this destroys everything: today resembles yesterday, and Monday resembles last Monday. This resemblance is measured by the <b>autocorrelation</b>: the correlation of a series with itself, shifted by k steps (<b>lag</b> k).</p>
<div class="ds-slot" data-i="0"></div>
<p>The peaks at 7, 14 and 21 are the week. That all values are high shows something slow as well: season and trend.</p>
`,
      examples: [
        { caption: 'The echo of the orders', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
print({k: round(float(o.autocorr(k)), 2) for k in [1, 2, 3, 6, 7, 8, 14, 21]})`, out: [{"k":"text","v":"{1: 0.59, 2: 0.34, 3: 0.23, 6: 0.57, 7: 0.74, 8: 0.56, 14: 0.7, 21: 0.66}\n"}] }
      ]
    },
    {
      heading: 'Two worlds without a pattern',
      html: `
<ul><li><b>White noise:</b> pure chance, every value independent. Autocorrelation about 0 everywhere. The best forecast is the mean, for ever.</li><li><b>Random walk:</b> each value is the last one <b>plus</b> chance. It looks full of meaning: trends, turning points, "support lines". The best forecast is the last value. Many exchange rates behave almost like this.</li></ul>
<p>The trick to tell them apart: look at the <b>differences</b> from one step to the next. With a random walk, these are white noise.</p>
<div class="ds-slot" data-i="0"></div>
<p>Two series that both wander about often correlate without having anything to do with each other. So correlate <b>differences</b>, not levels.</p>
`,
      examples: [
        { caption: 'Walks look like trends', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(251)
walks = rng.normal(size=(1000, 200)).cumsum(axis=1)
x = np.arange(200)
r = np.array([np.corrcoef(x, w)[0, 1] for w in walks])
print(f"random walks with |correlation with time| above 0.5: {(np.abs(r) > 0.5).mean():.0%}")
a, b = walks[:500], walks[500:]
r2 = np.array([np.corrcoef(p, q)[0, 1] for p, q in zip(a, b)])
print(f"pairs of independent walks with |r| above 0.5: {(np.abs(r2) > 0.5).mean():.0%}")`, out: [{"k":"text","v":"random walks with |correlation with time| above 0.5: 64%\npairs of independent walks with |r| above 0.5: 40%\n"}] }
      ]
    },
    {
      heading: 'Stationary',
      html: `
<p>A series is <b>stationary</b> if its rules don't change: the same mean, the same spread, the same echo, no matter where you look. Many methods assume this. Trends and seasons are removed beforehand: by differences (<code>diff()</code>, <code>diff(7)</code>), or with a model.</p>
`,
      tip: 'Before every forecast: draw the series, draw the differences, look at the autocorrelation. This takes two minutes and often saves two days.'
    }
  ],
  exercises: [
    {
      id: 'echo-1',
      title: 'Listen to the echo',
      instructions: `<p><code>S</code> is a DataFrame with 400 days and four series <code>a</code>, <code>b</code>, <code>c</code>, <code>d</code>.</p>
<ol><li><code>acf(x, k)</code>: the autocorrelation at lag k: with y = x − mean: Σ y[t] · y[t−k] / Σ y².</li><li><code>T</code>: a table: index = the lags 1, 2, 7, 14, columns = the four series.</li><li><code>D</code>: the same for <code>S.diff().dropna()</code>.</li><li><code>kind</code>: a dictionary: <code>a</code> to <code>d</code> to one of <code>"noise"</code>, <code>"walk"</code>, <code>"echo"</code> (today is similar to yesterday, but always returns to the mean), <code>"week"</code>.</li><li><code>limit</code>: the size above which an autocorrelation is noticeable: 1.96 / √n.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2511); _e = _r.normal(size=(4, 400)); _c = _n.zeros(400)
for _i in range(1, 400): _c[_i] = .65 * _c[_i - 1] + _e[2, _i]
S = _p.DataFrame({"a": _e[0].cumsum() + 30, "b": 20 + 2 * _n.sin(2 * _n.pi * _n.arange(400) / 7) + .8 * _e[1], "c": 10 + _c, "d": 50 + 3 * _e[3]}).round(2)`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
fig, ax = plt.subplots(4, 1, figsize=(7, 5), sharex=True)
for q, name in zip(ax, S):
    q.plot(S[name], linewidth=0.8); q.set_ylabel(name)`, ``],
      goals: [
      { t: 'The formula', py: `y_ = S["c"] - S["c"].mean(); assert near(acf(S["c"], 2), (y_.to_numpy()[2:] * y_.to_numpy()[:-2]).sum() / (y_ ** 2).sum(), 1e-3), "<code>y[k:]</code> times <code>y[:-k]</code> (as arrays)"` },
      { t: 'Levels and differences', py: `assert T.shape == D.shape == (4, 4) and near(T.loc[7, "b"], acf(S["b"], 7)) and near(D.loc[1, "a"], acf(S["a"].diff().dropna(), 1)), "The same table for <code>S.diff().dropna()</code>"` },
      { t: 'Who is who?', py: `assert kind == {"a": "walk", "b": "week", "c": "echo", "d": "noise"}, "Walk: levels near 1, differences near 0. Week: a peak at 7 and 14. Echo: falls off quickly. Noise: always near 0."` },
      { t: 'Noticeable', py: `assert near(limit, 1.96 / 20), "n = 400"` }
    ],
      hint: '<code>pd.DataFrame({c: [acf(S[c], k) for k in lags] for c in S}, index=lags)</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
fig, ax = plt.subplots(4, 1, figsize=(7, 5), sharex=True)
for q, name in zip(ax, S):
    q.plot(S[name], linewidth=0.8); q.set_ylabel(name)
# %%
def acf(x, k):
    y = np.asarray(x) - np.mean(x)
    return (y[k:] * y[:-k]).sum() / (y ** 2).sum()

lags = [1, 2, 7, 14]
def table(d):
    return pd.DataFrame({c: [acf(d[c], k) for k in lags] for c in d}, index=lags)

T, D = table(S), table(S.diff().dropna())
kind = {"a": "walk", "b": "week", "c": "echo", "d": "noise"}
limit = 1.96 / np.sqrt(len(S))
pd.concat({"levels": T, "differences": D}, axis=1).round(2)`
    },
    {
      id: 'echo-2',
      title: 'Up for five days',
      instructions: `<p>A price has risen for five days. The differences from day to day are white noise. What will happen tomorrow?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It has to fall now, for balance', why: 'The gambler\'s error. Chance keeps no accounts.' },
      { text: 'Nobody knows. The best estimate is today\'s price', why: 'Yes. That is a random walk.' },
      { text: 'It will rise again, the trend is your friend', why: 'The differences have no memory.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is white noise?', options: ['A series with a trend', 'A series without any echo: each value is independent of those before', 'A very loud series', 'A season'], answer: 1, explain: 'The mean is the best forecast.' },
    { q: 'How do you recognise a random walk?', options: ['Its autocorrelation is 0', 'Its differences are white noise, although the levels are strongly autocorrelated', 'It always rises', 'It repeats every 7 steps'], answer: 1, explain: 'The last value plus chance.' },
    { q: 'Two series both rise over the years, r = 0.9. What do you do before you believe in a connection?', options: ['Take a longer period', 'Compare the changes from step to step', 'Scale both', 'Calculate the p-value of r'], answer: 1, explain: 'Common trends create high correlations out of nothing.' }
  ],
  project:
  {
    id: 'echo-p',
    title: 'A portrait of the orders',
    instructions: `<p>Get to know the daily orders before anybody makes a forecast.</p>
<ol><li><code>s</code>: <code>orders</code> as a Series with a daily index.</li><li><code>wd</code>: the mean per weekday (index 0 to 6), divided by the overall mean.</li><li><code>level</code>: the 28-day moving average (centred). <code>growth</code>: the mean of <code>s</code> in the last 365 days, divided by the mean of the 365 days before, minus 1.</li><li><code>rest</code>: <code>s</code> minus <code>s.shift(7)</code>, without gaps. <code>echo</code>: a dictionary with the autocorrelation of <code>rest</code> at lag 1, 7 and 14 (<code>.autocorr</code>).</li><li><code>odd</code>: the five days on which <code>rest</code> is largest in size (index). How many of them are a holiday, or 7 days after a holiday (<code>n_holiday</code>)?</li><li><code>portrait</code>: three sentences: week, year, special days.</li></ol>`,
    kind: 'nb',
    data: ['daily_orders'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
d.head(3)`, ``, `portrait = ""`],
    goals: [
    { t: 'A daily series', py: `assert len(s) == 1277 and near(s.iloc[1], d.orders[1]) and hasattr(s.index, "dayofweek"), "<code>d.set_index(\\"date\\")[\\"orders\\"]</code>"` },
    { t: 'The week', py: `assert len(wd) == 7 and near(wd.iloc[5], s[s.index.dayofweek == 5].mean() / s.mean(), .005) and wd.max() > 1.2, "<code>s.groupby(s.index.dayofweek).mean() / s.mean()</code>"` },
    { t: 'Slow movements', py: `assert near(growth, s.iloc[-365:].mean() / s.iloc[-730:-365].mean() - 1, .002) and near(level.dropna().iloc[0], s.iloc[:28].mean(), .5), "<code>s.rolling(28, center=True).mean()</code>"` },
    { t: 'What remains', py: `r_ = (s - s.shift(7)).dropna(); h_ = set(d.date[d.holiday == 1]); o_ = r_.abs().nlargest(5).index; assert near(echo[7], r_.autocorr(7)) and set(odd) == set(o_) and n_holiday == sum((x in h_) or (x - pd.Timedelta(days=7) in h_) for x in o_) and len(portrait) > 100, "<code>rest.abs().nlargest(5).index</code>"` }
  ],
    hint: '<code>x - pd.Timedelta(days=7) in holidays</code>',
    solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
# %%
s = d.set_index("date")["orders"]
wd = s.groupby(s.index.dayofweek).mean() / s.mean()
level = s.rolling(28, center=True).mean()
growth = s.iloc[-365:].mean() / s.iloc[-730:-365].mean() - 1
rest = (s - s.shift(7)).dropna()
echo = {k: rest.autocorr(k) for k in [1, 7, 14]}
odd = rest.abs().nlargest(5).index
holidays = set(d.loc[d["holiday"] == 1, "date"])
n_holiday = sum(x in holidays or x - pd.Timedelta(days=7) in holidays for x in odd)
fig, ax = plt.subplots(figsize=(7, 3))
ax.plot(s, linewidth=0.4, color="tan"); ax.plot(level, color="darkgreen")
print(wd.round(2).tolist(), round(growth, 3), {k: round(v, 2) for k, v in echo.items()}, n_holiday)
# %%
portrait = f"Saturday is the strongest day, with {wd[5]:.1f} times the average. The year has a high season in spring and early summer, and the last 12 months were {growth:.0%} above the 12 before. {n_holiday} of the 5 most unusual changes have to do with holidays, so a forecast needs a holiday column."`
  }
});
