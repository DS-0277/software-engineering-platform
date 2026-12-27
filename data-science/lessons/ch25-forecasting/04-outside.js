window.LESSONS.push({
  id: 'outside',
  title: 'Weather, holidays and offers',
  summary: 'Outside causes, and needing their future values.',
  sections: [
    {
      heading: 'The series doesn\'t know everything',
      html: `
<p>A series only knows itself. That it is Easter on Sunday, or that Ida is starting an offer, it can't know. So give the model additional columns (<b>exogenous</b> variables): it becomes a regression whose errors are allowed to have an echo.</p>
<div class="ds-slot" data-i="0"></div>
<p>An offer brings about 50 orders more, a holiday costs over 100, and each hour of sun above five brings some more. And yesterday's surprise still echoes today.</p>
`,
      examples: [
        { caption: 'Regression with an echo', kind: 'cell', lang: 'python', code: `import warnings; warnings.simplefilter("ignore")
import numpy as np, pandas as pd
from statsmodels.tsa.statespace.sarimax import SARIMAX
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date").asfreq("D")
X = pd.get_dummies(d.index.day_name(), dtype=float).set_index(d.index).drop(columns="Monday")
X["offer"], X["holiday"], X["sun"] = d["offer"], d["holiday"], (d["sunshine_h"] - 5).clip(lower=0)
m = SARIMAX(d["orders"], exog=X, order=(1, 0, 0), trend="c").fit(disp=0)
print(m.params[["offer", "holiday", "sun", "ar.L1"]].round(2).to_string())`, out: [{"k":"text","v":"offer       49.45\nholiday   -113.77\nsun          3.74\nar.L1        0.69\n"}] }
      ]
    },
    {
      heading: 'The catch: you need the future',
      html: `
<p>To forecast Saturday, the model needs the values of the columns <b>for Saturday</b>:</p>
<div class="tbl"><table><tr><th>column</th><th>do you know it?</th></tr><tr><td>weekday, holiday, school holidays</td><td>yes, for years ahead</td></tr><tr><td>offers, prices, opening hours</td><td>yes, if the plan is really fixed</td></tr><tr><td>weather</td><td>only as a <b>forecast</b>, usable for a few days</td></tr><tr><td>the orders of the competition</td><td>no</td></tr></table></div>
<p>If you test the model with the <b>real</b> weather, it looks better than it will ever be. So test with the weather <b>forecast</b> that was available at that time, or make your own simple one ("the mean of the last three days").</p>
`
    },
    {
      heading: 'Holidays are stubborn',
      html: `
<p>Easter moves. Before a holiday, people buy more, on the day itself nothing. So also create columns for the day before and the day after. With three years of data, you have seen each holiday only three times: calculate with <b>one</b> common effect for similar holidays.</p>
`,
      tip: 'Ask for a <b>calendar</b> before you ask for a model: holidays, school holidays, offers, building sites, days on which the shop was closed.'
    }
  ],
  exercises: [
    {
      id: 'outside-1',
      title: 'Add the sunshine',
      instructions: `<p>Work with <code>daily_orders.csv</code> up to the end of August 2025. Test period: March to August 2025, one-day-ahead forecasts with a simple linear regression.</p>
<ol><li><code>X</code>: the columns <code>yesterday</code> and <code>last_week</code> (<code>orders</code> shifted by 1 and 7), <code>offer</code>, <code>holiday</code>, plus weekday dummies. <code>test_mae(X)</code>: train a <code>LinearRegression</code> on everything before 2025-03-01 (rows without gaps), return the MAE from 2025-03-01 on.</li><li><code>base</code>: <code>test_mae(X)</code>.</li><li><code>real_sun</code>: with the additional column <code>sun</code> = hours of sunshine above 5 (<code>(sunshine_h - 5).clip(lower=0)</code>), the real ones of the day.</li><li><code>guess_sun</code>: trained with the real sun, but in the test period with a <b>guess</b>: the mean of <code>sunshine_h</code> of the three days before, then above 5 as well.</li><li><code>gain_real</code>, <code>gain_guess</code>: how much smaller is the error in percent of <code>base</code>?</li><li><code>honest</code>: which of the two numbers may you tell Omar? (<code>"real"</code> or <code>"guess"</code>)</li></ol>`,
      kind: 'nb',
      data: ['daily_orders'],
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")[:"2025-08-31"]
start = "2025-03-01"`, ``],
      goals: [
      { t: 'The columns', py: `assert X.shape == (974, 10) or X.shape == (974, 11), "2 + 2 columns and 6 or 7 weekday dummies"
assert near(X["yesterday"].iloc[5], d.orders.iloc[4]) and near(X["last_week"].iloc[9], d.orders.iloc[2]), "<code>d[\\"orders\\"].shift(1)</code>"` },
      { t: 'The basis', py: `u_ = X.dropna(); a_, b_ = u_[u_.index < start], u_[u_.index >= start]; assert near(base, np.abs(LinearRegression().fit(a_, d.orders[a_.index]).predict(b_) - d.orders[b_.index]).mean(), .05), "Train before 1 March, test from then on"` },
      { t: 'With the real sun, and with a guess', py: `s_ = (d.sunshine_h - 5).clip(lower=0); g_ = (d.sunshine_h.shift(1).rolling(3).mean() - 5).clip(lower=0); u_ = X.assign(sun=s_).dropna(); a_, b_ = u_[u_.index < start], u_[u_.index >= start]; m_ = LinearRegression().fit(a_, d.orders[a_.index]); w_ = lambda b: np.abs(m_.predict(b) - d.orders[b.index]).mean(); assert near(real_sun, w_(b_), .05) and near(guess_sun, w_(b_.assign(sun=g_[b_.index])), .05), "<code>d[\\"sunshine_h\\"].shift(1).rolling(3).mean()</code>"` },
      { t: 'What you may tell Omar', py: `assert near(gain_real, 100 * (base - real_sun) / base, .1) and near(gain_guess, 100 * (base - guess_sun) / base, .1) and gain_guess < gain_real and honest == "guess", "In real use, nobody knows tomorrow's sun. With a poor guess, the gain is gone."` }
    ],
      hint: 'Let <code>test_mae(X, future=None)</code> replace the test rows if you pass other ones.',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")[:"2025-08-31"]
start = "2025-03-01"
# %%
y = d["orders"]
X = pd.DataFrame({"yesterday": y.shift(1), "last_week": y.shift(7), "offer": d["offer"], "holiday": d["holiday"]})
X = X.join(pd.get_dummies(d.index.dayofweek, prefix="wd", dtype=float).set_index(d.index).iloc[:, 1:])
def test_mae(X, X_test=None):
    X = X.dropna()
    a = X[X.index < start]
    b = (X if X_test is None else X_test.dropna()).loc[start:]
    return np.abs(LinearRegression().fit(a, y[a.index]).predict(b) - y[b.index]).mean()
def above5(h):
    return (h - 5).clip(lower=0)

base = test_mae(X)
known = X.assign(sun=above5(d["sunshine_h"]))
guessed = X.assign(sun=above5(d["sunshine_h"].shift(1).rolling(3).mean()))
real_sun, guess_sun = test_mae(known), test_mae(known, guessed)
gain_real, gain_guess = 100 * (base - real_sun) / base, 100 * (base - guess_sun) / base
honest = "guess"
round(base, 1), round(real_sun, 1), round(guess_sun, 1), round(gain_real, 1), round(gain_guess, 1)`
    },
    {
      id: 'outside-2',
      title: 'Known in time?',
      instructions: `<p>It is Thursday. You forecast the sales of the Saturday in two weeks.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Known', 'Only as a guess', 'Not known'],
      items: [
      { text: 'Is it a holiday?', bucket: 'Known', why: 'In the calendar.' },
      { text: 'Is an offer planned?', bucket: 'Known', why: 'If the plan is fixed.' },
      { text: 'The hours of sunshine', bucket: 'Only as a guess', why: 'Nobody forecasts these reliably for 16 days.' },
      { text: 'The sales on the day before', bucket: 'Not known', why: 'This day also lies in the future.' },
      { text: 'The number of visitors on this Saturday', bucket: 'Not known', why: 'You would have to forecast them as well.' }
    ]
    }
  ],
  quiz: [
    { q: 'You test a sales model with the real weather of the test days. What is wrong?', options: ['Nothing', 'In real use, you only have a weather forecast, so the error will be larger', 'Weather is never useful', 'The model gets too slow'], answer: 1, explain: 'Test with what was known at that time.' },
    { q: 'Which column can you use without problems for a forecast 8 weeks ahead?', options: ['Sunshine', 'Yesterday\'s orders', 'The holiday calendar', 'Number of visitors'], answer: 2, explain: 'It is fixed years in advance.' },
    { q: 'Why does a holiday also spoil the day one week later?', options: ['People are still tired', 'The column "last week" contains the low holiday value', 'The season has changed', 'It doesn\'t'], answer: 1, explain: 'A flag or a repaired column helps.' }
  ],
  project:
  {
    id: 'outside-p',
    title: 'The Easter calendar',
    instructions: `<p>Improve the forecast around holidays. One-day-ahead, <code>LinearRegression</code>, training before 2025-07-01, test from then on.</p>
<ol><li><code>base_X</code>: weekday dummies (6), <code>offer</code>, <code>holiday</code>, <code>sun</code> (above 5 hours, real), <code>yesterday</code>, <code>last_week</code>.</li><li>The problem: 7 days after a holiday, <code>last_week</code> is far too low, and one day after a holiday, <code>yesterday</code> is. Create <code>after1</code> and <code>after7</code>: 1 if the day 1 or 7 days before was a holiday.</li><li><code>clean</code>: repair the two columns instead: <code>orders</code> with holidays replaced by the value of the same weekday one week before (<code>d["orders"].where(d["holiday"] == 0, d["orders"].shift(7))</code>), then shift this series by 1 and 7: <code>yesterday_c</code>, <code>last_week_c</code>.</li><li><code>T</code>: a table: rows <code>base</code>, <code>flags</code> (base + the two flags), <code>clean</code> (base with the two repaired columns instead of the raw ones); columns <code>all</code> (MAE on all test days) and <code>near</code> (MAE on the days 1 or 7 days after a holiday).</li><li><code>winner</code>: the row with the smallest error on all days. <code>note</code>: one sentence for the next person who looks after this.</li></ol>`,
    kind: 'nb',
    data: ['daily_orders'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")
start = "2025-07-01"`, ``, `note = ""`],
    goals: [
    { t: 'The basis', py: `assert {"offer", "holiday", "sun", "yesterday", "last_week"} <= set(base_X.columns) and base_X.shape[1] == 11, "6 dummies and 5 columns"` },
    { t: 'Flags and repaired columns', py: `assert after1.sum() >= d.holiday.iloc[:-1].sum() - 1 and near(after7.iloc[7:].tolist(), d.holiday.shift(7).iloc[7:].tolist()) and near(clean.iloc[20], (d.orders.where(d.holiday == 0, d.orders.shift(7))).iloc[20]), "<code>d[\\"holiday\\"].shift(7)</code>"` },
    { t: 'The table', py: `assert T.shape == (3, 2) and T.loc["clean", "near"] < T.loc["base", "near"] and T.loc["flags", "near"] < T.loc["base", "near"] and winner == T["all"].idxmin(), "Always the same training and test days"` },
    { t: 'A note for later', py: `assert len(note) > 40, "What has to be done with holidays every year?"` }
  ],
    hint: '<code>near_days = (after1 == 1) | (after7 == 1)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")
start = "2025-07-01"
# %%
y = d["orders"]
base_X = pd.get_dummies(d.index.dayofweek, prefix="wd", dtype=float).set_index(d.index).iloc[:, 1:]
base_X = base_X.assign(offer=d["offer"], holiday=d["holiday"], sun=(d["sunshine_h"] - 5).clip(lower=0), yesterday=y.shift(1), last_week=y.shift(7))
after1, after7 = d["holiday"].shift(1).fillna(0), d["holiday"].shift(7).fillna(0)
clean = y.where(d["holiday"] == 0, y.shift(7))
versions = {"base": base_X, "flags": base_X.assign(after1=after1, after7=after7),
            "clean": base_X.drop(columns=["yesterday", "last_week"]).assign(yesterday_c=clean.shift(1), last_week_c=clean.shift(7))}
near_days = (after1 == 1) | (after7 == 1)
rows = {}
for name, X in versions.items():
    X = X.iloc[14:]
    a, b = X[X.index < start], X[X.index >= start]
    e = (y[b.index] - LinearRegression().fit(a, y[a.index]).predict(b)).abs()
    rows[name] = {"all": e.mean(), "near": e[near_days[b.index]].mean()}
T = pd.DataFrame(rows).T
winner = T["all"].idxmin()
print(winner)
T.round(1)
# %%
note = "Holidays spoil the days after them too, because the model compares with yesterday and last week. Enter all holidays of the coming year in the calendar table every December."`
  }
});
