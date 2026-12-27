window.LESSONS.push({
  id: 'baseline',
  title: 'Beat the simple guess',
  summary: 'Baselines, and errors in units people understand.',
  sections: [
    {
      heading: '"Error: 27." Is that good?',
      html: `
<p>Nobody can answer this without a comparison. So the first "model" is always a <b>simple guess</b> (baseline):</p>
<div class="tbl"><table><tr><th>task</th><th>simple guess</th></tr><tr><td>A number</td><td>the mean or the median of the training data</td></tr><tr><td>Yes or no</td><td>always the more frequent answer; or the average chance</td></tr><tr><td>A time series</td><td>the same as yesterday, or as <b>on the same weekday last week</b></td></tr><tr><td>There is already a rule</td><td>the present rule</td></tr></table></div>
<p>A model that doesn't beat it is of no use. And a good baseline is often surprisingly hard to beat.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Tomorrow\'s orders, without a model', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")["orders"]
test = o["2026"]
guess = pd.DataFrame({
    "the mean until 2025": o[:"2025"].mean(),
    "same as yesterday": o.shift(1),
    "same weekday last week": o.shift(7),
    "mean of the last 7 days": o.shift(1).rolling(7).mean(),
}, index=o.index).loc[test.index]
print(guess.sub(test, axis=0).abs().mean().round(1).to_string())`, out: [{"k":"text","v":"the mean until 2025        51.3\nsame as yesterday          41.1\nsame weekday last week     27.9\nmean of the last 7 days    34.4\n"}] }
      ]
    },
    {
      heading: 'Three ways to measure an error',
      html: `
<div class="tbl"><table><tr><th>measure</th><th>what it is</th><th>what it is like</th></tr><tr><td><b>MAE</b></td><td>mean absolute error</td><td>"On average we are off by 28 orders." Easy to explain.</td></tr><tr><td><b>RMSE</b></td><td>root of the mean squared error</td><td>Large mistakes count extra. Always ≥ MAE.</td></tr><tr><td><b>MAPE</b></td><td>mean error in percent</td><td>Handy for comparing, but it explodes near zero, and favours guesses that are too low.</td></tr></table></div>
<p>The best guess depends on the measure: for the MAE it is the <b>median</b>, for the RMSE the <b>mean</b>.</p>
`
    },
    {
      heading: 'Better by how much?',
      html: `
<p>"Skill" = 1 − error of the model / error of the simple guess. 0 = no better, 1 = perfect, negative = worse than guessing.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Which guess for which measure?', kind: 'cell', lang: 'python', code: `d = pd.read_csv("data/deliveries.csv")["hours"]
for name, g in [("mean", d.mean()), ("median", d.median())]:
    print(f"{name:>6} {g:.2f} h:  MAE {(d - g).abs().mean():.3f}   RMSE {np.sqrt(((d - g) ** 2).mean()):.3f}")`, out: [{"k":"text","v":"  mean 8.34 h:  MAE 1.627   RMSE 2.169\nmedian 7.90 h:  MAE 1.592   RMSE 2.213\n"}] }
      ],
      tip: 'Say the error in the unit of the action: "On a normal day we are off by 20 orders, that is half an hour of packing."'
    }
  ],
  exercises: [
    {
      id: 'baseline-1',
      title: 'Tomorrow\'s orders',
      instructions: `<ol><li><code>naive</code>: the MAE of "same weekday last week" in 2026.</li><li><code>X</code>: a table with <code>last7</code> (orders 7 days ago), <code>mean7</code> (mean of the 7 days before), <code>offer</code>, <code>holiday</code>, <code>sunshine_h</code> and weekday dummies. All columns must be known the evening before (the sunshine comes from the forecast).</li><li><code>model</code>: a <code>LinearRegression</code>, trained on the days before 2026 (without missing values). <code>mae</code>: its MAE in 2026.</li><li><code>skill</code>: 1 − mae / naive.</li><li><code>worst</code>: the date with the largest error of the model in 2026.</li></ol>`,
      kind: 'nb',
      data: ['daily_orders'],
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")`, ``],
      goals: [
      { t: 'The simple guess', py: `assert near(naive, (o.orders - o.orders.shift(7))["2026"].abs().mean()), "<code>o[\\"orders\\"].shift(7)</code>, only for 2026"` },
      { t: 'Known the evening before', py: `assert near(X["last7"].iloc[50], o.orders.iloc[43]) and near(X["mean7"].iloc[50], o.orders.iloc[43:50].mean()) and X.shape[1] >= 11, "<code>shift(1).rolling(7).mean()</code>: first shift, then average"` },
      { t: 'The model', py: `Z_ = X.dropna(); a_ = Z_[:"2025"]; m_ = LinearRegression().fit(a_, o.orders[a_.index]); e_ = o.orders["2026"] - m_.predict(X.loc["2026"][a_.columns]); assert near(mae, e_.abs().mean(), .01) and near(skill, 1 - mae / naive), "Train until the end of 2025, test on 2026"` },
      { t: 'The worst day', py: `Z_ = X.dropna(); a_ = Z_[:"2025"]; e_ = o.orders["2026"] - LinearRegression().fit(a_, o.orders[a_.index]).predict(X.loc["2026"][a_.columns]); assert str(worst)[:10] == str(e_.abs().idxmax())[:10], "<code>error.abs().idxmax()</code>"` }
    ],
      hint: '<code>pd.get_dummies(o.index.dayofweek, prefix="wd", dtype=float).set_index(o.index)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")
# %%
y = o["orders"]
naive = (y - y.shift(7))["2026"].abs().mean()
X = o[["offer", "holiday", "sunshine_h"]].assign(last7=y.shift(7), mean7=y.shift(1).rolling(7).mean())
X = X.join(pd.get_dummies(o.index.dayofweek, prefix="wd", dtype=float).set_index(o.index))
train = X.dropna()[:"2025"]
model = LinearRegression().fit(train, y[train.index])
error = y["2026"] - model.predict(X.loc["2026"])
mae = error.abs().mean()
skill = 1 - mae / naive
worst = error.abs().idxmax()
naive, mae, skill, worst`
    },
    {
      id: 'baseline-2',
      title: '99% accuracy',
      instructions: `<p>"Our model recognises faulty parcels with 99% accuracy!" 1 of 100 parcels is faulty. What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How good "always say: fine" would be.', why: 'Yes. It would have 99% accuracy, too, and find nothing.' },
      { text: 'Whether 99.5% is possible.', why: 'Even this could be a model that finds almost nothing.' },
      { text: 'Which programming language was used.', why: 'It doesn\'t matter.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The simplest useful comparison for daily sales with a strong weekly pattern?', options: ['The mean of all days', 'Zero', 'The same weekday last week', 'The best day'], answer: 2, explain: 'It already contains the weekday.' },
    { q: 'Which number minimises the mean absolute error?', options: ['The mean', 'The median', 'The maximum', 'Zero'], answer: 1, explain: 'The mean minimises the squared error.' },
    { q: 'Skill = −0.1. What does this mean?', options: ['10% error', '10% better than the simple guess', '10% worse than the simple guess', 'A calculation mistake'], answer: 2, explain: 'Then rather use the simple guess.' }
  ],
  project:
  {
    id: 'baseline-p',
    title: 'The right measure',
    instructions: `<p>Two models predict the sales of 8 products (in pieces). <code>f</code> has the columns <code>actual</code>, <code>m1</code>, <code>m2</code>.</p>
<ol><li><code>T</code>: a table with the rows <code>m1</code>, <code>m2</code> and the columns <code>MAE</code>, <code>RMSE</code>, <code>MAPE</code> (in percent).</li><li><code>by_mae</code>, <code>by_rmse</code>, <code>by_mape</code>: the name of the better model for each measure.</li><li><code>cost</code>: a piece too many costs $1, one too few $4. The total costs for both models (Series).</li><li><code>best_const</code>: the one number that has the smallest MAE for all 8 products if you predict it for each. <code>best_const_rmse</code>: the same for the RMSE.</li><li><code>advice</code>: which model do you recommend to Omar, who orders the goods, and why?</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
f = _p.DataFrame({"actual": [4, 6, 9, 12, 20, 35, 60, 110], "m1": [9, 11, 14, 17, 25, 40, 65, 115], "m2": [4, 6, 8, 11, 19, 33, 55, 82]}, index=["Cactus", "Bonsai", "Rose", "Ficus", "Fern", "Lavender", "Basil", "Tomato"])`,
    cells: [`import numpy as np, pandas as pd
f`, ``, `advice = ""`],
    goals: [
    { t: 'Three measures', py: `e_ = {k: f[k] - f.actual for k in ("m1", "m2")}; assert near(T.loc["m1"].tolist(), [e_["m1"].abs().mean(), (e_["m1"] ** 2).mean() ** .5, 100 * (e_["m1"].abs() / f.actual).mean()], .001) and near(T.loc["m2"].tolist(), [e_["m2"].abs().mean(), (e_["m2"] ** 2).mean() ** .5, 100 * (e_["m2"].abs() / f.actual).mean()], .001), "MAPE: divide by <code>actual</code>, not by the prediction."` },
    { t: 'Different winners', py: `assert (by_mae, by_rmse, by_mape) == (T["MAE"].idxmin(), T["RMSE"].idxmin(), T["MAPE"].idxmin()), "<code>T[\\"MAE\\"].idxmin()</code>"` },
    { t: 'In dollars', py: `c_ = {k: float((np.where(f[k] > f.actual, f[k] - f.actual, 4 * (f.actual - f[k]))).sum()) for k in ("m1", "m2")}; assert near([cost["m1"], cost["m2"]], [c_["m1"], c_["m2"]]), "<code>np.where(too_many, difference, 4 * difference)</code>"` },
    { t: 'One number for all', py: `assert 12 <= best_const <= 20 and near(best_const_rmse, 32), "The median and the mean"` },
    { t: 'The advice', py: `assert len(advice) > 50, "What costs Omar more: too many or too few?"` }
  ],
    hint: '<code>np.where(e &gt; 0, e, -4 * e).sum()</code>',
    solution: `# %%
import numpy as np, pandas as pd
# %%
def measures(p):
    e = p - f["actual"]
    return {"MAE": e.abs().mean(), "RMSE": np.sqrt((e ** 2).mean()), "MAPE": 100 * (e.abs() / f["actual"]).mean()}

T = pd.DataFrame({k: measures(f[k]) for k in ["m1", "m2"]}).T
by_mae, by_rmse, by_mape = T["MAE"].idxmin(), T["RMSE"].idxmin(), T["MAPE"].idxmin()
def dollars(p):
    e = p - f["actual"]
    return np.where(e > 0, e, -4 * e).sum()

cost = pd.Series({k: dollars(f[k]) for k in ["m1", "m2"]})
best_const, best_const_rmse = f["actual"].median(), f["actual"].mean()
print(by_mae, by_rmse, by_mape, cost.to_dict())
T.round(1)
# %%
advice = "Model 1, although its error in percent is higher. It always orders a little too much, which costs 1 dollar a piece, while model 2 leaves us without tomatoes, which costs 4 dollars a piece."`
  }
});
