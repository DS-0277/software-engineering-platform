window.LESSONS.push({
  id: 'arima',
  title: 'ARIMA',
  summary: 'Differences, lags, reading the output.',
  sections: [
    {
      heading: 'Three letters, three numbers',
      html: `
<p><b>ARIMA(p, d, q)</b> describes the echo directly:</p>
<ul><li><b>I (d):</b> how often do we take differences until the series is calm? Usually 0 or 1.</li><li><b>AR (p):</b> the value depends on the last p <b>values</b>: "yesterday high, so today rather high too".</li><li><b>MA (q):</b> it depends on the last q <b>surprises</b> (forecast errors): "yesterday was unexpectedly high, part of it remains".</li></ul>
<p>For seasons there is a second set in brackets: ARIMA(1, 0, 1)(0, 1, 1)₇ takes the difference from the same weekday last week, and also learns from last week's surprise.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A model for the daily orders', kind: 'cell', lang: 'python', code: `import warnings; warnings.simplefilter("ignore")
import numpy as np, pandas as pd
from statsmodels.tsa.statespace.sarimax import SARIMAX
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
train, test = o[:"2025-12-31"], o["2026-01-01":"2026-01-28"]
m = SARIMAX(train, order=(1, 0, 1), seasonal_order=(0, 1, 1, 7)).fit(disp=0)
print(m.params.round(2).to_string())
print("AIC:", round(m.aic), "  error for 28 days:", round(float((m.forecast(28) - test).abs().mean()), 1))`, out: [{"k":"text","v":"ar.L1        0.99\nma.L1       -0.82\nma.S.L7     -0.99\nsigma2     624.95\nAIC: 10132   error for 28 days: 17.4\n"}] }
      ]
    },
    {
      heading: 'Reading the output',
      html: `
<ul><li><b>ar.L1</b> close to 1: long memory, the level wanders slowly.</li><li><b>ma.L1</b> negative: part of yesterday's surprise is taken back.</li><li><b>ma.S.L7</b> close to −1: the weekly pattern is very stable.</li><li><b>AIC:</b> smaller is better. It compares models with the <b>same</b> differences (d), and punishes additional numbers.</li></ul>
`
    },
    {
      heading: 'Has it heard everything?',
      html: `
<p>What remains, the <b>residuals</b>, should be white noise. If there is still an echo in them, the model has missed something. The <b>Ljung-Box test</b> checks several lags at once: a small p-value means "there is still something there".</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Is there still an echo?', kind: 'cell', lang: 'python', code: `from statsmodels.stats.diagnostic import acorr_ljungbox
r = m.resid[30:]
print("echo at lag 1, 7, 14:", [round(float(r.autocorr(k)), 2) for k in [1, 7, 14]])
print("Ljung-Box, 14 lags: p =", round(float(acorr_ljungbox(r, lags=[14])["lb_pvalue"].iloc[0]), 3))`, out: [{"k":"text","v":"echo at lag 1, 7, 14: [0.04, 0.04, -0.01]\nLjung-Box, 14 lags: p = 0.105\n"}] }
      ]
    },
    {
      heading: 'How do you find p, d and q?',
      html: `
<p>In the past, people read them from pictures of the autocorrelation. Today you usually let the computer try out a few combinations and take the smallest AIC, or better: the smallest error in a rolling test (Lesson 25.6). For most business series, ARIMA and ETS are equally good. Try both.</p>
`,
      tip: 'Large orders like (5, 2, 5) are almost always learned by heart. Stay at 0, 1 or 2.'
    }
  ],
  exercises: [
    {
      id: 'arima-1',
      title: 'Which order fits?',
      instructions: `<p><code>y</code> is a Series with 300 days.</p>
<ol><li><code>calm</code>: does <code>y</code> need a difference? Compare: <code>var0</code> = the variance of <code>y</code>, <code>var1</code> = the variance of <code>y.diff()</code>. <code>d</code> = 0 or 1 (whichever has the smaller variance).</li><li><code>A</code>: a DataFrame: rows p = 0, 1, 2, columns q = 0, 1, 2: the AIC of <code>SARIMAX(y, order=(p, d, q))</code> (use <code>.fit(disp=0)</code>).</li><li><code>best</code>: the tuple (p, d, q) with the smallest AIC. <code>m</code>: this model.</li><li><code>pval</code>: the p-value of the Ljung-Box test with 10 lags on <code>m.resid[10:]</code>.</li><li><code>f</code>: the forecast for 10 days with a 95% range: <code>m.get_forecast(10).summary_frame()</code>. <code>wider</code>: how many times wider is the range on day 10 than on day 1?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2531); _e = _r.normal(0, 2, 300); _d = _n.zeros(300)
for _i in range(1, 300): _d[_i] = .6 * _d[_i - 1] + _e[_i]
y = _p.Series((200 + _d.cumsum()).round(2), _p.date_range("2025-09-01", periods=300, freq="D"))`,
      cells: [`import numpy as np, pandas as pd, warnings
from statsmodels.stats.diagnostic import acorr_ljungbox
from statsmodels.tsa.statespace.sarimax import SARIMAX
warnings.simplefilter("ignore")
y.plot(figsize=(7, 2.4));`, ``],
      goals: [
      { t: 'A difference?', py: `assert near(var0, y.var()) and near(var1, y.diff().var()) and d == 1, "<code>y.diff().var()</code> is much smaller."` },
      { t: 'Nine models', py: `assert A.shape == (3, 3) and near(A.loc[1, 0], SARIMAX(y, order=(1, 1, 0)).fit(disp=0).aic, .5) and best == (int(A.stack().idxmin()[0]), 1, int(A.stack().idxmin()[1])), "<code>A.stack().idxmin()</code> gives (p, q)"` },
      { t: 'Nothing left?', py: `assert near(pval, acorr_ljungbox(m.resid[10:], lags=[10])["lb_pvalue"].iloc[0], .02) and pval > .05, "No echo left: the p-value isn't small."` },
      { t: 'The range grows', py: `q = (f["mean_ci_upper"] - f["mean_ci_lower"]); assert len(f) == 10 and near(wider, q.iloc[9] / q.iloc[0], .02) and wider > 3, "Upper minus lower limit, day 10 divided by day 1"` }
    ],
      hint: 'Two loops, <code>A.loc[p, q] = SARIMAX(...).fit(disp=0).aic</code>',
      solution: `# %%
import numpy as np, pandas as pd, warnings
from statsmodels.stats.diagnostic import acorr_ljungbox
from statsmodels.tsa.statespace.sarimax import SARIMAX
warnings.simplefilter("ignore")
y.plot(figsize=(7, 2.4));
# %%
var0, var1 = y.var(), y.diff().var()
d = int(var1 < var0)
A = pd.DataFrame({q: {p: SARIMAX(y, order=(p, d, q)).fit(disp=0).aic for p in range(3)} for q in range(3)})
p, q = A.stack().idxmin()
best = (int(p), d, int(q))
m = SARIMAX(y, order=best).fit(disp=0)
pval = acorr_ljungbox(m.resid[10:], lags=[10])["lb_pvalue"].iloc[0]
f = m.get_forecast(10).summary_frame()
width = f["mean_ci_upper"] - f["mean_ci_lower"]
wider = width.iloc[9] / width.iloc[0]
print(round(var0, 1), round(var1, 1), best, round(pval, 2), round(wider, 1))
A.round(1)`
    },
    {
      id: 'arima-2',
      title: 'The Ljung-Box test says p = 0.0001',
      instructions: `<p>What does this mean for your model?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It overfits', why: 'The test says nothing about this.' },
      { text: 'It is excellent', why: 'A small p-value is a warning here.' },
      { text: 'There is still an echo in the residuals that the model hasn\'t used', why: 'Yes. Perhaps the week or the holidays are missing.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does d = 1 mean?', options: ['One day ahead', 'The model works with the differences from one step to the next', 'One season', 'One column'], answer: 1, explain: 'This removes a wandering level or a trend.' },
    { q: 'What should the residuals of a good model look like?', options: ['Like the original', 'Like white noise', 'Like a trend', 'Like a sine wave'], answer: 1, explain: 'Everything predictable is then in the model.' },
    { q: 'What does the 7 in (0, 1, 1)₇ stand for?', options: ['Seven parameters', 'The season repeats every 7 steps', 'Seven forecasts', 'The error'], answer: 1, explain: 'A week with daily data.' }
  ],
  project:
  {
    id: 'arima-p',
    title: 'Weekly orders',
    instructions: `<p>Forecast the weekly orders of the whole company for the next 13 weeks.</p>
<ol><li><code>w</code>: the weekly sums (<code>resample("W")</code>) from <code>daily_orders.csv</code>, without the first and the last (incomplete) week.</li><li><code>train</code> = without the last 13 weeks, <code>test</code> = the last 13.</li><li><code>F</code>: a DataFrame (index as <code>test</code>) with four forecasts: <code>last</code> (the last value of <code>train</code>), <code>year</code> (the value 52 weeks before), <code>arima</code> (<code>SARIMAX(train, order=(1, 1, 1))</code>), <code>arima_year</code>: first subtract the year: <code>z = train - train.shift(52)</code>, ARIMA(1, 0, 0) with <code>trend="c"</code> on <code>z.dropna()</code>, then add the values of 52 weeks before again.</li><li><code>E</code>: the MAE of each, sorted. <code>pct</code>: the same in percent of the mean of <code>test</code>.</li><li><code>lesson_learned</code>: why does the plain ARIMA fail here?</li></ol>`,
    kind: 'nb',
    data: ['daily_orders'],
    cells: [`import numpy as np, pandas as pd, warnings
from statsmodels.tsa.statespace.sarimax import SARIMAX
warnings.simplefilter("ignore")
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"]`, ``, `lesson_learned = ""`],
    goals: [
    { t: 'Whole weeks', py: `w_ = o.resample("W").sum().iloc[1:-1]; assert len(w) == len(w_) and near(w.iloc[3], w_.iloc[3]) and len(test) == 13, "<code>o.resample(\\"W\\").sum().iloc[1:-1]</code>"` },
    { t: 'Two simple ones', py: `assert near(F["last"].iloc[5], train.iloc[-1]) and near(F["year"].tolist(), w.shift(52).iloc[-13:].tolist()), "<code>w.shift(52).iloc[-13:]</code>"` },
    { t: 'Two ARIMA models', py: `z_ = (train - train.shift(52)).dropna(); f_ = SARIMAX(z_, order=(1, 0, 0), trend="c").fit(disp=0).forecast(13).to_numpy() + w.shift(52).iloc[-13:].to_numpy(); assert near(F["arima_year"].tolist(), f_.tolist(), 3) and near(F["arima"].iloc[0], SARIMAX(train, order=(1, 1, 1)).fit(disp=0).forecast(1).iloc[0], 3), "Add the year again at the end"` },
    { t: 'The comparison', py: `assert E.index[0] == "arima_year" and near(E["year"], (F["year"] - test).abs().mean(), .1) and near(pct["year"], 100 * E["year"] / test.mean(), .1) and len(lesson_learned) > 50, "<code>F.sub(test, axis=0).abs().mean().sort_values()</code>"` }
  ],
    hint: '<code>w.shift(52)</code> only uses values that were already known 13 weeks ahead.',
    solution: `# %%
import numpy as np, pandas as pd, warnings
from statsmodels.tsa.statespace.sarimax import SARIMAX
warnings.simplefilter("ignore")
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"]
# %%
w = o.resample("W").sum().iloc[1:-1]
train, test = w.iloc[:-13], w.iloc[-13:]
before = w.shift(52)
z = (train - before[train.index]).dropna()
F = pd.DataFrame({"last": train.iloc[-1], "year": before[test.index],
                  "arima": SARIMAX(train, order=(1, 1, 1)).fit(disp=0).forecast(13).to_numpy(),
                  "arima_year": SARIMAX(z, order=(1, 0, 0), trend="c").fit(disp=0).forecast(13).to_numpy() + before[test.index].to_numpy()}, index=test.index)
E = F.sub(test, axis=0).abs().mean().sort_values()
pct = 100 * E / test.mean()
pct.round(1)
# %%
lesson_learned = "ARIMA(1, 1, 1) only knows the last few weeks and has never heard of spring: it draws an almost flat line while the season is rising. After subtracting last year, only a small, calm rest remains, and that is what it can forecast."`
  }
});
