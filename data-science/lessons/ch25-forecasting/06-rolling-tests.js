window.LESSONS.push({
  id: 'rolling-tests',
  title: 'Testing over time',
  summary: 'Rolling tests, good error measures.',
  sections: [
    {
      heading: 'Not one test, but many',
      html: `
<p>A single test month may happen to be easy. So you go through time and pretend, again and again, that it is "today" (<b>backtest</b>, <b>rolling origin</b>):</p>
<ol><li>Train with everything up to today.</li><li>Forecast the next h days.</li><li>Compare. Move "today" on by some days. From the beginning.</li></ol>
<p>At the end you have an error for many starting points, and you can also see: how does the error grow with the distance?</p>
<div class="ds-slot" data-i="0"></div>
<p>The error depends a lot on the time of the year. A single test would have told you half of the story.</p>
`,
      examples: [
        { caption: 'Ten starting points', kind: 'cell', lang: 'python', code: `import warnings; warnings.simplefilter("ignore")
import numpy as np, pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
rows = []
for today in pd.date_range("2025-07-01", "2026-05-01", periods=10).normalize():
    past, future = o[:today], o[today + pd.Timedelta(days=1):].iloc[:28]
    f = ExponentialSmoothing(past, trend="add", damped_trend=True, seasonal="add", seasonal_periods=7).fit().forecast(28)
    rows.append((f - future).abs().to_numpy())
E = np.array(rows)
print("error per starting point:", E.mean(axis=1).round(0))
print("week 1 to 4 ahead:       ", E.reshape(10, 4, 7).mean(axis=(0, 2)).round(1))`, out: [{"k":"text","v":"error per starting point: [25. 17. 18. 17. 17. 52. 19. 18. 35. 39.]\nweek 1 to 4 ahead:        [20.6 24.9 26.3 30.8]\n"}] }
      ]
    },
    {
      heading: 'Which error?',
      html: `
<div class="tbl"><table><tr><th>measure</th><th>meaning</th><th>watch out</th></tr><tr><td>MAE</td><td>mean absolute error, in units</td><td>belongs to the <b>median</b> as the best forecast</td></tr><tr><td>RMSE</td><td>punishes large errors more</td><td>belongs to the <b>mean</b></td></tr><tr><td>MAPE</td><td>mean error in percent</td><td>explodes at small values, impossible at 0, favours forecasts that are too low</td></tr><tr><td>WAPE</td><td>sum of the errors / sum of the sales</td><td>a sensible percentage for many products</td></tr><tr><td>MASE</td><td>MAE divided by the MAE of the simple forecast (last week)</td><td>below 1 = better than simple</td></tr><tr><td>bias</td><td>mean error with its sign</td><td>always look at it as well: always too low = empty shelves</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Why MAPE deceives', kind: 'cell', lang: 'python', code: `real = np.array([1, 2, 1, 40, 60])
low, good = np.array([1, 1, 1, 25, 38]), np.array([3, 3, 3, 41, 59])
for name, f in [("too low", low), ("good", good)]:
    e = np.abs(f - real)
    print(f"{name:<8} MAPE {(e / real).mean():>4.0%}   WAPE {e.sum() / real.sum():.0%}")`, out: [{"k":"text","v":"too low  MAPE  25%   WAPE 37%\ngood     MAPE  91%   WAPE 7%\n"}] }
      ]
    },
    {
      heading: 'Compare fairly',
      html: `
<p>Always take a simple forecast along: the same weekday last week, the same week last year. If your model isn't better than that at most starting points, take the simple one. In the large international forecasting contests (the M competitions), complicated methods lost for decades against simple ones. Only with many related series have learning models clearly won, for example in the M5 contest of 2020 with Walmart data.</p>
`,
      tip: 'Test at exactly the distance at which the forecast is used. If Omar orders three weeks ahead, the error for tomorrow is irrelevant.'
    }
  ],
  exercises: [
    {
      id: 'rolling-tests-1',
      title: 'Walk through time',
      instructions: `<p><code>x</code> is a daily Series (500 days) with a week and a trend. Two forecasts are given as functions: <code>naive(past, h)</code> (last week again) and <code>drift(past, h)</code> (last week plus trend).</p>
<ol><li><code>backtest(f, h=14, first=200, step=20)</code>: for the starting points n = 200, 220, ... as long as n + h ≤ 500: train with <code>x[:n]</code>, forecast h days, and collect the absolute errors. Returns an array (starting points × h).</li><li><code>A</code>, <code>B</code>: the results of <code>naive</code> and <code>drift</code>.</li><li><code>wins</code>: the share of the starting points at which <code>drift</code> has the smaller mean error.</li><li><code>far</code>: a DataFrame with the columns <code>naive</code> and <code>drift</code>: the mean error for week 1 and week 2 ahead (index 1, 2).</li><li><code>wape(real, f)</code> and <code>mase</code>: the MAE of <code>drift</code> divided by the one of <code>naive</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2561); _t = _n.arange(500); x = _p.Series((80 + .25 * _t + _n.array([-10, -6, 0, 3, 8, 18, -13])[_t % 7] + _r.normal(0, 5, 500)).round(0), _p.date_range("2025-01-06", periods=500, freq="D"))`,
      cells: [`import numpy as np, pandas as pd
def naive(past, h):
    return np.resize(past.iloc[-7:].to_numpy(), h)
def drift(past, h):
    per_day = (past.iloc[-28:].mean() - past.iloc[-56:-28].mean()) / 28
    return np.resize(past.iloc[-28:].to_numpy().reshape(4, 7).mean(axis=0), h) + per_day * (14.5 + np.arange(h))`, ``],
      goals: [
      { t: 'The backtest', py: `w_ = backtest(naive); assert w_.shape == (15, 14) and near(w_[2].tolist(), np.abs(naive(x.iloc[:240], 14) - x.iloc[240:254].to_numpy()).tolist()), "<code>range(first, len(x) - h + 1, step)</code>"` },
      { t: 'Who wins more often?', py: `assert near(wins, (B.mean(axis=1) < A.mean(axis=1)).mean()) and near(B.mean(), backtest(drift).mean()) and wins > .5, "Compare per starting point: <code>A.mean(axis=1)</code>"` },
      { t: 'Further ahead', py: `assert near(far.loc[2, "naive"], A[:, 7:].mean()) and near(far.loc[1, "drift"], B[:, :7].mean()), "Columns 0 to 6 are the first week"` },
      { t: 'Two measures', py: `assert near(wape(np.array([10, 0, 30]), np.array([8, 1, 33])), 6 / 40) and near(mase, B.mean() / A.mean()) and mase < 1, "Sum of the errors / sum of the real values"` }
    ],
      hint: '<code>np.array([np.abs(f(x.iloc[:n], h) - x.iloc[n:n + h].to_numpy()) for n in ...])</code>',
      solution: `# %%
import numpy as np, pandas as pd
def naive(past, h):
    return np.resize(past.iloc[-7:].to_numpy(), h)
def drift(past, h):
    per_day = (past.iloc[-28:].mean() - past.iloc[-56:-28].mean()) / 28
    return np.resize(past.iloc[-28:].to_numpy().reshape(4, 7).mean(axis=0), h) + per_day * (14.5 + np.arange(h))
# %%
def backtest(f, h=14, first=200, step=20):
    return np.array([np.abs(f(x.iloc[:n], h) - x.iloc[n:n + h].to_numpy()) for n in range(first, len(x) - h + 1, step)])

A, B = backtest(naive), backtest(drift)
wins = (B.mean(axis=1) < A.mean(axis=1)).mean()
far = pd.DataFrame({"naive": [A[:, :7].mean(), A[:, 7:].mean()], "drift": [B[:, :7].mean(), B[:, 7:].mean()]}, index=[1, 2])
def wape(real, f):
    return np.abs(np.asarray(real) - np.asarray(f)).sum() / np.sum(real)

mase = B.mean() / A.mean()
print(A.shape, round(wins, 2), round(mase, 2))
far.round(2)`
    },
    {
      id: 'rolling-tests-2',
      title: 'MAPE of 180%',
      instructions: `<p>For a slow product (0 to 3 pieces per week), your MAPE is 180%. What does this tell you?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The forecast is useless', why: '3 instead of 1 is already 200% off, but only by 2 pieces.' },
      { text: 'MAPE is the wrong measure for small numbers. Look at the error in pieces, or at WAPE', why: 'Yes.' },
      { text: 'You have to train longer', why: 'The measure remains the same.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why several starting points instead of one test period?', options: ['It is faster', 'A single period may happen to be easy or difficult', 'To use more columns', 'Because of the holidays only'], answer: 1, explain: 'You also see the spread.' },
    { q: 'MASE = 1.2. What does this mean?', options: ['20% better than the simple forecast', '20% worse than the simple forecast', '1.2 units off', '120% accuracy'], answer: 1, explain: 'Then take the simple one.' },
    { q: 'Which measure has problems with zeros?', options: ['MAE', 'RMSE', 'MAPE', 'WAPE'], answer: 2, explain: 'Division by the real value.' }
  ],
  project:
  {
    id: 'rolling-tests-p',
    title: 'Three candidates for the company',
    instructions: `<p>Which method should forecast the daily orders for the next 14 days? Test from July 2025.</p>
<ol><li>Three functions <code>f(past, h)</code> (they get a Series and return h numbers): <code>week</code> (same weekday last week), <code>ets</code> (Holt-Winters as in the lesson), <code>calendar</code>: a <code>LinearRegression</code> on weekday dummies, and sine and cosine of the year (<code>sin(2π · dayofyear / 365.25)</code>), trained on the last 730 days, plus the mean residual of its last 14 days.</li><li><code>today</code>: 12 starting points: every 28 days, the first one is 2025-07-01 (this day belongs to the past).</li><li><code>R</code>: a DataFrame: rows = starting points, columns = the three methods: MAE over 14 days.</li><li><code>S</code>: per method <code>mae</code> (mean), <code>worst</code> (largest), <code>wins</code> (at how many starting points is it the best?).</li><li><code>mase</code>: the MAE of each method divided by the one of <code>week</code>.</li><li><code>decision</code>: which one do you take, and why? Name the bias (mean of real minus forecast) of your choice: <code>bias</code>.</li></ol>`,
    kind: 'nb',
    data: ['daily_orders'],
    cells: [`import numpy as np, pandas as pd, warnings
from sklearn.linear_model import LinearRegression
from statsmodels.tsa.holtwinters import ExponentialSmoothing
warnings.simplefilter("ignore")
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")`, ``, `decision = ""`],
    goals: [
    { t: 'Three functions', py: `z_ = o[:"2025-09-01"]; assert near(np.asarray(week(z_, 14)).tolist(), np.resize(z_.iloc[-7:].to_numpy(), 14).tolist()) and len(ets(z_, 14)) == 14 and len(calendar(z_, 14)) == 14 and abs(np.mean(calendar(z_, 14)) - o["2025-09-02":"2025-09-15"].mean()) < 45, "Each one returns h numbers and only sees <code>past</code>"` },
    { t: 'Twelve starting points', py: `assert len(today) == 12 and R.shape == (12, 3) and near(R["week"].iloc[0], np.abs(week(o[:"2025-07-01"], 14) - o["2025-07-02":"2025-07-15"].to_numpy()).mean()), "<code>pd.date_range(\\"2025-07-01\\", periods=12, freq=\\"28D\\")</code>"` },
    { t: 'Summary', py: `assert near(S["mae"].reindex(R.columns).tolist(), R.mean().tolist()) and S["wins"].sum() == 12 and near(mase["ets"], R["ets"].mean() / R["week"].mean()), "<code>R.idxmin(axis=1).value_counts()</code>"` },
    { t: 'The decision', py: `assert len(decision) > 80 and abs(bias) < 60, "The mean error, the worst case, the bias"` }
  ],
    hint: '<code>fit(X(past.index[-730:]))</code> with <code>X(days)</code> = table of features for given days',
    solution: `# %%
import numpy as np, pandas as pd, warnings
from sklearn.linear_model import LinearRegression
from statsmodels.tsa.holtwinters import ExponentialSmoothing
warnings.simplefilter("ignore")
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
# %%
def week(past, h):
    return np.resize(past.iloc[-7:].to_numpy(), h)
def ets(past, h):
    return ExponentialSmoothing(past, trend="add", damped_trend=True, seasonal="add", seasonal_periods=7).fit().forecast(h).to_numpy()
def table(days):
    a = 2 * np.pi * days.dayofyear / 365.25
    return np.column_stack([days.dayofweek == k for k in range(1, 7)] + [np.sin(a), np.cos(a)]).astype(float)
def calendar(past, h):
    p = past.iloc[-730:]
    m = LinearRegression().fit(table(p.index), p)
    level = (p - m.predict(table(p.index))).iloc[-14:].mean()
    return m.predict(table(pd.date_range(past.index[-1] + pd.Timedelta(days=1), periods=h))) + level

today = pd.date_range("2025-07-01", periods=12, freq="28D")
methods = {"week": week, "ets": ets, "calendar": calendar}
diff = {k: [o[t + pd.Timedelta(days=1):].iloc[:14].to_numpy() - f(o[:t], 14) for t in today] for k, f in methods.items()}
R = pd.DataFrame({k: [np.abs(v).mean() for v in d] for k, d in diff.items()}, index=today)
S = pd.DataFrame({"mae": R.mean(), "worst": R.max(), "wins": R.idxmin(axis=1).value_counts()}).fillna(0)
mase = S["mae"] / S.loc["week", "mae"]
best = S["mae"].idxmin()
bias = np.mean(diff[best])
print(mase.round(2).to_dict(), best, round(bias, 1))
S.round(1)
# %%
decision = f"I take '{best}': over 12 starting points its mean error is {S.loc[best, 'mae']:.0f} orders a day, {1 - mase[best]:.0%} less than 'same as last week'. In its worst fortnight it was {S.loc[best, 'worst']:.0f}. On average it is off by {bias:+.0f} orders, so we check this once a month."`
  }
});
