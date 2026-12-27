window.LESSONS.push({
  id: 'smoothing',
  title: 'Smoothing with trend and season',
  summary: 'Exponential smoothing (ETS).',
  sections: [
    {
      heading: 'Yesterday counts more than last year',
      html: `
<p>The mean of all days is slow: it still remembers 2023. The last value is nervous. <b>Exponential smoothing</b> lies in between. The level is moved a little towards every new value:</p>
<p>new level = α · today + (1 − α) · old level</p>
<p>With α = 0.1 it reacts calmly, with α = 0.9 nervously. Older values fade away more and more.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'One line per day', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
def smooth(x, alpha):
    level, one_step = x.iloc[0], []
    for v in x:
        one_step.append(level)                      # the forecast for this day, made yesterday
        level = alpha * v + (1 - alpha) * level
    return pd.Series(one_step, x.index)
for a in [0.05, 0.2, 0.5, 1.0]:
    print(f"alpha {a}: mean error for the next day {(o - smooth(o, a)).abs()['2025':].mean():.1f}")`, out: [{"k":"text","v":"alpha 0.05: mean error for the next day 32.6\nalpha 0.2: mean error for the next day 32.8\nalpha 0.5: mean error for the next day 35.3\nalpha 1.0: mean error for the next day 36.1\n"}] }
      ]
    },
    {
      heading: 'Three layers',
      html: `
<p>But orders have more than a level. The <b>Holt-Winters</b> method keeps three layers, and each one learns with its own dial:</p>
<ul><li><b>Level</b> (α): where are we now?</li><li><b>Trend</b> (β): how much is added per step?</li><li><b>Season</b> (γ): how much is Saturday above or below average?</li></ul>
<p>The forecast adds up the three: level + steps · trend + the season of that day.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Holt-Winters in statsmodels', kind: 'cell', lang: 'python', code: `from statsmodels.tsa.holtwinters import ExponentialSmoothing
train, test = o[:"2025-12-31"], o["2026-01-01":"2026-01-28"]
m = ExponentialSmoothing(train, trend="add", damped_trend=True, seasonal="add", seasonal_periods=7).fit()
f = m.forecast(28)
print(f"Holt-Winters:          {(test - f).abs().mean():.1f}")
print(f"same weekday last week: {(test - np.tile(train[-7:], 4)).abs().mean():.1f}")
print("alpha", round(float(m.params["smoothing_level"]), 2), " gamma", round(float(m.params["smoothing_seasonal"]), 2))`, out: [{"k":"text","v":"Holt-Winters:          17.3\nsame weekday last week: 36.1\nalpha 0.17  gamma 0.0\n"}] }
      ]
    },
    {
      heading: 'Add or multiply?',
      html: `
<p>If the Saturday always brings 60 orders more, the season is <b>additive</b>. If it always brings 30% more, it is <b>multiplicative</b> (<code>seasonal="mul"</code>): in the high season, the swings then get larger. You can see this in the picture. Or you take the logarithm and stay with adding.</p>
<p>A trend that goes on for ever is dangerous. <code>damped_trend=True</code> lets it fade away. For forecasts far ahead, this is almost always wiser.</p>
`,
      tip: 'The name <b>ETS</b> stands for error, trend, season. It is the strongest simple method for single series. Anything more complicated first has to beat it.'
    }
  ],
  exercises: [
    {
      id: 'smoothing-1',
      title: 'Build Holt-Winters yourself',
      instructions: `<p><code>x</code> holds 160 days (a Series) with a level, a trend and a week. <code>future</code> holds the 14 days after.</p>
<ol><li><code>ses(x, alpha)</code>: simple smoothing: returns the level <b>after</b> the last day (start: the first value).</li><li><code>flat</code>: the MAE of the forecast "14 times <code>ses(x, 0.2)</code>" for <code>future</code>.</li><li><code>hw(x, a, b, g, h)</code>: Holt-Winters with a week. Start: level = mean of the first 7 days, trend = 0, season[i] = x[i] − level for i = 0 to 6. Then for each day t from 7 on:</li></ol>
<p>   <code>new = a * (x[t] - season[t % 7]) + (1 - a) * (level + trend)</code>; <code>trend = b * (new - level) + (1 - b) * trend</code>; <code>season[t % 7] = g * (x[t] - new) + (1 - g) * season[t % 7]</code>; <code>level = new</code>. Return h forecasts: level + k · trend + season (k = 1 to h).</p>
<ol><li><code>mine</code>: the MAE of <code>hw(x, 0.2, 0.05, 0.1, 14)</code>.</li><li><code>sm</code>: the MAE of <code>ExponentialSmoothing(x, trend="add", seasonal="add", seasonal_periods=7).fit()</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2521); _t = _n.arange(174); _v = 100 + .4 * _t + _n.array([-14, -8, -3, 2, 10, 22, -9])[_t % 7] + _r.normal(0, 5, 174); _s = _p.Series(_v.round(0), _p.date_range("2026-01-05", periods=174, freq="D")); x, future = _s[:160], _s[160:]`,
      cells: [`import numpy as np, pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing
x.plot(figsize=(7, 2.4));`, ``],
      goals: [
      { t: 'Simple smoothing', py: `l_ = x.iloc[0]
for v_ in x.iloc[1:]: l_ = .3 * v_ + .7 * l_
assert near(ses(x, .3), l_, .02) and near(flat, (future - ses(x, .2)).abs().mean()), "<code>level = alpha * v + (1 - alpha) * level</code>"` },
      { t: 'Three layers by hand', py: `v_ = x.to_numpy(); L_, T_ = v_[:7].mean(), 0.; S_ = list(v_[:7] - L_)
for t in range(7, 160):
    n_ = .2 * (v_[t] - S_[t % 7]) + .8 * (L_ + T_); T_ = .05 * (n_ - L_) + .95 * T_; S_[t % 7] = .1 * (v_[t] - n_) + .9 * S_[t % 7]; L_ = n_
w_ = [L_ + k * T_ + S_[(159 + k) % 7] for k in range(1, 15)]; assert near(list(hw(x, .2, .05, .1, 14)), w_, .01), "The season of the k-th day ahead: <code>season[(n - 1 + k) % 7]</code>"` },
      { t: 'Better than flat', py: `assert near(mine, np.abs(future.to_numpy() - np.array(hw(x, .2, .05, .1, 14))).mean(), .01) and mine < flat * .6, "MAE against <code>future</code>"` },
      { t: 'The finished one', py: `assert near(sm, (ExponentialSmoothing(x, trend="add", seasonal="add", seasonal_periods=7).fit().forecast(14) - future).abs().mean(), .1), "<code>m.forecast(14)</code>"` }
    ],
      hint: 'Work with <code>v = x.to_numpy()</code>, then the positions are simple numbers.',
      solution: `# %%
import numpy as np, pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing
x.plot(figsize=(7, 2.4));
# %%
def ses(x, alpha):
    level = x.iloc[0]
    for v in x.iloc[1:]:
        level = alpha * v + (1 - alpha) * level
    return level

def hw(x, a, b, g, h):
    v = x.to_numpy()
    level, trend = v[:7].mean(), 0.0
    season = list(v[:7] - level)
    for t in range(7, len(v)):
        new = a * (v[t] - season[t % 7]) + (1 - a) * (level + trend)
        trend = b * (new - level) + (1 - b) * trend
        season[t % 7] = g * (v[t] - new) + (1 - g) * season[t % 7]
        level = new
    return [level + k * trend + season[(len(v) - 1 + k) % 7] for k in range(1, h + 1)]

flat = (future - ses(x, 0.2)).abs().mean()
mine = (future - hw(x, 0.2, 0.05, 0.1, 14)).abs().mean()
sm = (ExponentialSmoothing(x, trend="add", seasonal="add", seasonal_periods=7).fit().forecast(14) - future).abs().mean()
flat, mine, sm`
    },
    {
      id: 'smoothing-2',
      title: 'Which alpha?',
      instructions: `<p>A sensor measures the temperature in the soil. It changes slowly, but the readings jitter a lot. Which α fits?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '0, so that nothing moves', why: 'Then the level never learns anything.' },
      { text: '0.9, so that nothing is missed', why: 'Then you follow every jitter.' },
      { text: '0.1, so that single readings hardly pull', why: 'Yes. Calm world, noisy measurement: a small α.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a large α mean?', options: ['Calm, long memory', 'The level quickly follows the newest values', 'A strong trend', 'A long season'], answer: 1, explain: 'Close to 1, it is almost "like yesterday".' },
    { q: 'In the high season, the swings between weekdays get larger. What fits?', options: ['An additive season', 'A multiplicative season, or a logarithm', 'No season', 'A larger α'], answer: 1, explain: 'The swings grow with the level.' },
    { q: 'Why dampen the trend?', options: ['To save time', 'Because hardly any trend goes on unchanged for ever', 'Because it is always negative', 'To remove the season'], answer: 1, explain: 'It fades away instead of shooting into the sky.' }
  ],
  project:
  {
    id: 'smoothing-p',
    title: 'Next week for four shops',
    instructions: `<p>Make a forecast for the coming seven days for each shop from <code>orders.csv</code>.</p>
<ol><li><code>W</code>: a table: one row per day, one column per <code>shop_id</code>, values = number of orders (missing days = 0). Without the last 7 days: <code>train</code>; the last 7 days: <code>test</code>.</li><li><code>last_week(x)</code>: the seven last values again. <code>ets(x)</code>: Holt-Winters (<code>trend="add"</code>, <code>damped_trend=True</code>, <code>seasonal="add"</code>, 7).</li><li><code>E</code>: a table: rows = shops, columns <code>last_week</code>, <code>ets</code>: MAE on <code>test</code>.</li><li>One week is little. So: <code>R</code>: the same, but as a mean over the last <b>eight</b> weeks (each time: forget everything from the week on, forecast it, compare).</li><li><code>final</code>: a DataFrame with the forecasts for the 7 days after the end of the data (index = dates, columns = shops, rounded, never below 0).</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import numpy as np, pandas as pd, warnings
from statsmodels.tsa.holtwinters import ExponentialSmoothing
warnings.simplefilter("ignore")
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])`, ``],
    goals: [
    { t: 'The table', py: `assert W.shape[1] == o.shop_id.nunique() and W.to_numpy().sum() == len(o) and len(W) == (o.order_date.max() - o.order_date.min()).days + 1 and len(test) == 7, "<code>o.groupby([\\"order_date\\", \\"shop_id\\"]).size().unstack(fill_value=0).asfreq(\\"D\\", fill_value=0)</code>"` },
    { t: 'One week', py: `c_ = W.columns[0]; assert near(E.loc[c_, "last_week"], np.abs(W[c_].iloc[-14:-7].to_numpy() - W[c_].iloc[-7:].to_numpy()).mean()) and E.shape == (W.shape[1], 2), "The seven values before, once more"` },
    { t: 'Eight weeks', py: `c_ = W.columns[0]; v_ = W[c_].to_numpy(); n_ = len(v_); assert near(R.loc[c_, "last_week"], np.mean([np.abs(v_[n_ - 7 * k - 7:n_ - 7 * k] - v_[n_ - 7 * k:n_ - 7 * k + 7]).mean() for k in range(1, 9)]), .01) and R["ets"].mean() < R["last_week"].mean(), "For k = 1 to 8: train up to n − 7k, test the 7 days after"` },
    { t: 'The forecast', py: `assert final.shape == (7, W.shape[1]) and final.index[0] == W.index[-1] + pd.Timedelta(days=1) and (final >= 0).all().all(), "<code>.clip(lower=0).round()</code>"` }
  ],
    hint: '<code>def test_week(x, k, f): n = len(x) - 7 * k; return np.abs(f(x.iloc[:n]) - x.iloc[n:n + 7].to_numpy()).mean()</code>',
    solution: `# %%
import numpy as np, pandas as pd, warnings
from statsmodels.tsa.holtwinters import ExponentialSmoothing
warnings.simplefilter("ignore")
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
# %%
W = o.groupby(["order_date", "shop_id"]).size().unstack(fill_value=0).asfreq("D", fill_value=0)
train, test = W.iloc[:-7], W.iloc[-7:]
def last_week(x):
    return x.iloc[-7:].to_numpy()
def ets(x):
    return ExponentialSmoothing(x.astype(float), trend="add", damped_trend=True, seasonal="add", seasonal_periods=7).fit().forecast(7).to_numpy()
def week_error(x, k, f):
    n = len(x) - 7 * k
    return np.abs(f(x.iloc[:n]) - x.iloc[n:n + 7].to_numpy()).mean()

both = {"last_week": last_week, "ets": ets}
E = pd.DataFrame({name: {c: week_error(W[c], 1, f) for c in W} for name, f in both.items()})
R = pd.DataFrame({name: {c: np.mean([week_error(W[c], k, f) for k in range(1, 9)]) for c in W} for name, f in both.items()})
days = pd.date_range(W.index[-1] + pd.Timedelta(days=1), periods=7)
final = pd.DataFrame({c: ets(W[c]) for c in W}, index=days).clip(lower=0).round()
print(R.round(2))
final`
  }
});
