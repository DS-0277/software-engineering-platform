window.LESSONS.push({
  id: 'forecast-fix-it',
  title: 'Fix-it set: five forecasts that failed in use',
  summary: 'Splendid in the test, useless in the shop.',
  sections: [
    {
      heading: 'The five questions',
      html: `
<ol><li>Would each column really have been <b>known</b> at the time of the forecast?</li><li>Was the test done <b>forwards</b> in time, and at the right distance?</li><li>Is it better than "<b>same as last week</b>"?</li><li>Are sales the same as <b>demand</b>, or was the shelf empty?</li><li>Does the <b>error measure</b> fit the decision?</li></ol>
`,
      tip: 'When a forecast fails, first look at the three worst weeks. They usually tell the whole story.'
    }
  ],
  exercises: [
    {
      id: 'forecast-fix-it-1',
      title: 'Ticket 1: the lag that wasn\'t one',
      instructions: `<p>"Our model for tomorrow has an R² of 0.99." The column <code>avg7</code> is the mean of the last seven days. Including today, as it turned out. Repair <code>avg7</code> and calculate <code>r2</code> on the last 100 days again.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2581); s = _p.Series((100 + _r.normal(0, 4, 500).cumsum() * .5 + _r.normal(0, 10, 500)).round(1), _p.date_range("2025-01-01", periods=500), name="sales")`,
      cells: [`import pandas as pd
from sklearn.linear_model import LinearRegression`, `d = pd.DataFrame({"sales": s, "avg7": s.rolling(7).mean(), "six": s.shift(1).rolling(6).sum()}).dropna()
a, b = d.iloc[:-100], d.iloc[-100:]
cols = ["avg7", "six"]
r2 = LinearRegression().fit(a[cols], a["sales"]).score(b[cols], b["sales"])
r2`],
      goals: [
      { t: 'Only looking back', py: `assert near(d["avg7"].iloc[-1], s.iloc[-8:-1].mean(), 1e-3), "<code>s.shift(1).rolling(7).mean()</code>"` },
      { t: 'The honest number', py: `assert r2 < .9 and near(r2, LinearRegression().fit(a[cols], a["sales"]).score(b[cols], b["sales"])), "Calculate <code>r2</code> again after the repair"` }
    ],
      hint: 'avg7 · 7 − six = today\'s sales. The model had only learned to calculate.',
      solution: `# %%
import pandas as pd
from sklearn.linear_model import LinearRegression
# %%
d = pd.DataFrame({"sales": s, "avg7": s.shift(1).rolling(7).mean(), "six": s.shift(1).rolling(6).sum()}).dropna()
a, b = d.iloc[:-100], d.iloc[-100:]
cols = ["avg7", "six"]
r2 = LinearRegression().fit(a[cols], a["sales"]).score(b[cols], b["sales"])
r2`
    },
    {
      id: 'forecast-fix-it-2',
      title: 'Ticket 2: tested for tomorrow, used for next month',
      instructions: `<p>"The error is only about 5." The forecast is "like yesterday", tested one day ahead. But it is used <b>28</b> days ahead. Calculate <code>mae28</code>: the MAE of "like 28 days before". And <code>year</code>: the MAE of "like 364 days before" (same weekday last year), both on the last 365 days.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2582); _t = _n.arange(1100); s = _p.Series((200 + 80 * _n.sin(2 * _n.pi * _t / 365.25) + _r.normal(0, 4, 1100)).round(0), _p.date_range("2023-06-01", periods=1100))`,
      cells: [`import pandas as pd
test = s.iloc[-365:]`, `mae1 = (test - s.shift(1)[test.index]).abs().mean()
mae1`],
      goals: [
      { t: 'At the right distance', py: `assert near(mae28, (test - s.shift(28)[test.index]).abs().mean()) and mae28 > 4 * mae1, "<code>s.shift(28)</code>"` },
      { t: 'Last year', py: `assert near(year, (test - s.shift(364)[test.index]).abs().mean()) and year < mae28, "<code>s.shift(364)</code>: 52 whole weeks"` }
    ],
      hint: 'Take the distance at which the forecast is really used.',
      solution: `# %%
import pandas as pd
test = s.iloc[-365:]
# %%
mae1 = (test - s.shift(1)[test.index]).abs().mean()
mae28 = (test - s.shift(28)[test.index]).abs().mean()
year = (test - s.shift(364)[test.index]).abs().mean()
mae1, mae28, year`
    },
    {
      id: 'forecast-fix-it-3',
      title: 'Ticket 3: the empty shelf',
      instructions: `<p>"The demand for orchids has halved, the model says order less." In fact, there were often none left: <code>stock_left</code> was 0. Then the sales are only a <b>lower limit</b> of the demand.</p>
<p>Calculate <code>naive</code> (the mean of <code>sold</code>), <code>sold_out</code> (the share of the days with an empty shelf in the evening) and <code>better</code>: the mean of <code>sold</code> only on the days with stock left. (Even this is still a bit low. Why?)</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2583); _d = _r.poisson(14, 300); _q = _r.choice([8, 11, 24], 300, p=[.35, .2, .45]); d = _p.DataFrame({"stock": _q, "sold": _n.minimum(_d, _q)}); d["stock_left"] = d.stock - d.sold`,
      cells: [`import pandas as pd`, `demand = d["sold"].mean()
demand`],
      goals: [
      { t: 'What was counted', py: `assert near(naive, d.sold.mean()) and near(sold_out, (d.stock_left == 0).mean()), "<code>(d[\\"stock_left\\"] == 0).mean()</code>"` },
      { t: 'Closer to the demand', py: `assert near(better, d.sold[d.stock_left > 0].mean()) and better > naive, "Only the days with <code>stock_left &gt; 0</code>"` }
    ],
      hint: 'On days with a high demand, the shelf is empty more often, so exactly these days are missing in <code>better</code>.',
      solution: `# %%
import pandas as pd
# %%
demand = d["sold"].mean()
naive = d["sold"].mean()
sold_out = (d["stock_left"] == 0).mean()
better = d.loc[d["stock_left"] > 0, "sold"].mean()
naive, sold_out, better`
    },
    {
      id: 'forecast-fix-it-4',
      title: 'Ticket 4: always too few',
      instructions: `<p>"We optimised the MAPE, 40%, a record!" But the shelves are empty. The forecast multiplies a base by a factor <code>k</code> that minimises the MAPE. Find instead <code>k_wape</code>: the k (from 0.50 to 1.50 in steps of 0.01) with the smallest <b>WAPE</b>, and <code>bias_mape</code> and <code>bias_wape</code>: the sum of the forecast divided by the sum of the sales, minus 1, for both.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2584); _b = _r.uniform(4, 40, 600); d = _p.DataFrame({"base": _b.round(1), "sold": _n.maximum(1, _r.poisson(_b * _r.lognormal(0, .5, 600)))})`,
      cells: [`import numpy as np, pandas as pd
ks = np.arange(0.5, 1.505, 0.01).round(2)`, `def mape(k):
    return ((k * d["base"] - d["sold"]).abs() / d["sold"]).mean()
k_mape = min(ks, key=mape)
k_mape`],
      goals: [
      { t: 'The better measure', py: `w_ = lambda k: (k * d.base - d.sold).abs().sum() / d.sold.sum(); assert near(k_wape, min(ks, key=w_)) and k_wape > k_mape + .1, "Sum of the errors / sum of the sales"` },
      { t: 'How much is missing?', py: `assert near(bias_mape, k_mape * d.base.sum() / d.sold.sum() - 1) and near(bias_wape, k_wape * d.base.sum() / d.sold.sum() - 1) and bias_mape < bias_wape, "Sum of the forecast / sum of the sales − 1"` }
    ],
      hint: 'MAPE punishes "too high" without a limit, but "too low" with 100% at most.',
      solution: `# %%
import numpy as np, pandas as pd
ks = np.arange(0.5, 1.505, 0.01).round(2)
# %%
def mape(k):
    return ((k * d["base"] - d["sold"]).abs() / d["sold"]).mean()
def wape(k):
    return (k * d["base"] - d["sold"]).abs().sum() / d["sold"].sum()
def bias(k):
    return k * d["base"].sum() / d["sold"].sum() - 1

k_mape, k_wape = min(ks, key=mape), min(ks, key=wape)
bias_mape, bias_wape = bias(k_mape), bias(k_wape)
k_mape, k_wape, bias_mape, bias_wape`
    }
  ],
  quiz: [
    { q: 'On sold-out days, the sales are ...', options: ['the demand', 'a lower limit of the demand', 'always zero', 'an outlier'], answer: 1, explain: 'Nobody counted those who went away.' },
    { q: 'A forecast for 28 days ahead was tested one day ahead. The promised error is ...', options: ['too large', 'too small', 'right', 'only shifted'], answer: 1, explain: 'Errors usually grow with the distance.' },
    { q: 'Optimising the MAPE usually leads to forecasts that are ...', options: ['too high', 'too low', 'exactly right', 'random'], answer: 1, explain: '"Too low" costs 100% at most, "too high" without a limit.' }
  ],
  project:
  {
    id: 'forecast-fix-it-p',
    title: 'Ticket 5: the launch that failed',
    instructions: `<p>A consultant delivered a forecast for the weekly sales (<code>c</code>: <code>week</code>, <code>sold</code>). Promised: "MAPE 6%". In the first 12 weeks of use, it was much worse. The code is in the first cell.</p>
<ol><li><code>flaws</code>: a dictionary with at least three numbered mistakes that you find in the code (one sentence each).</li><li><code>honest</code>: repair the test: features only from the past, split by time (the last 52 weeks as the test), MAE for <b>one week ahead</b>, the same model (<code>RandomForestRegressor(80, min_samples_leaf=3, random_state=0)</code>), features <code>lag1</code>, <code>lag52</code>, <code>mean4</code> (shifted).</li><li><code>simple</code>: the MAE of <code>lag52 * mean4 / (mean4 52 weeks ago)</code>. (Last year times this year's level.)</li><li><code>ratio_model</code>: the same forest, but it predicts <code>sold / mean4</code> from <code>lag1 / mean4</code> and <code>lag52 / mean4 a year ago</code>. MAE after multiplying back.</li><li><code>recommend</code>: <code>"honest"</code>, <code>"simple"</code> or <code>"ratio_model"</code>, the one with the smallest MAE. <code>letter</code>: to the management, without blaming anybody.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2585); _t = _n.arange(208); c = _p.DataFrame({"week": _p.date_range("2022-07-03", periods=208, freq="W"), "sold": ((180 * 1.0035 ** _t) * (1 + .35 * _n.sin(2 * _n.pi * _t / 52.18)) * _r.lognormal(0, .05, 208)).round(0)})`,
    cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
z = c.assign(mean3=c["sold"].rolling(3, center=True).mean(), next_week=c["sold"].shift(-1)).dropna()
tr, te = train_test_split(z, test_size=0.25, random_state=0)
m = RandomForestRegressor(80, random_state=0).fit(tr[["mean3", "next_week"]], tr["sold"])
print("MAPE:", round(float((np.abs(m.predict(te[["mean3", "next_week"]]) - te["sold"]) / te["sold"]).mean()), 3))`, ``, `flaws = {1: "", 2: "", 3: ""}
letter = ""`],
    goals: [
    { t: 'Three mistakes', py: `assert len(flaws) >= 3 and all(len(v) > 20 for v in flaws.values()), "Look at <code>center=True</code>, <code>shift(-1)</code> and <code>train_test_split</code>"` },
    { t: 'The honest test', py: `d_ = c.assign(lag1=c.sold.shift(1), lag52=c.sold.shift(52), mean4=c.sold.shift(1).rolling(4).mean()); d_["m52"] = d_.mean4.shift(52); a_, b_ = d_.iloc[:-52].dropna(subset=["lag1", "lag52", "mean4"]), d_.iloc[-52:]; f_ = ["lag1", "lag52", "mean4"]; assert near(honest, np.abs(RandomForestRegressor(80, min_samples_leaf=3, random_state=0).fit(a_[f_], a_.sold).predict(b_[f_]) - b_.sold).mean(), 2.5), "Training: everything before the last 52 weeks"` },
    { t: 'Simple, and with ratios', py: `d_ = c.assign(lag52=c.sold.shift(52), mean4=c.sold.shift(1).rolling(4).mean()); b_ = d_.assign(m52=d_.mean4.shift(52)).iloc[-52:]; assert near(simple, np.abs(b_.lag52 * b_.mean4 / b_.m52 - b_.sold).mean(), .05) and ratio_model < honest, "<code>mean4.shift(52)</code>"` },
    { t: 'The recommendation', py: `assert recommend == min({"honest": honest, "simple": simple, "ratio_model": ratio_model}.items(), key=lambda z: z[1])[0] and len(letter) > 120, "The smallest MAE, and a friendly letter"` }
  ],
    hint: 'The sales are growing: a forest on levels gets stuck at the old maximum.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
# %%
d = c.assign(lag1=c["sold"].shift(1), lag52=c["sold"].shift(52), mean4=c["sold"].shift(1).rolling(4).mean())
d["mean4_52"] = d["mean4"].shift(52)
d["r1"], d["r52"] = d["lag1"] / d["mean4"], d["lag52"] / d["mean4_52"]
test = d.iloc[-52:]
def forest(cols, target, scale=1):
    a = d.iloc[:-52].dropna(subset=cols + ["mean4"])
    m = RandomForestRegressor(80, min_samples_leaf=3, random_state=0).fit(a[cols], target[a.index])
    return np.abs(m.predict(test[cols]) * scale - test["sold"]).mean()

honest = forest(["lag1", "lag52", "mean4"], d["sold"])
simple = np.abs(test["r52"] * test["mean4"] - test["sold"]).mean()
ratio_model = forest(["r1", "r52"], d["sold"] / d["mean4"], test["mean4"])
all_three = {"honest": honest, "simple": simple, "ratio_model": ratio_model}
recommend = min(all_three, key=all_three.get)
print({k: round(float(v), 1) for k, v in all_three.items()}, recommend, round(test["sold"].mean()))
# %%
flaws = {1: "The centred mean contains the week itself and the week after it.", 2: "next_week is a value from the future that nobody knows.",
         3: "The weeks were split by lot, so the model was tested in the middle of known weeks."}
letter = f"Dear all, the promised accuracy could not be reached, because the test used information from the future. Tested forwards in time, we are off by about {all_three[recommend]:.0f} units a week with average sales of {test['sold'].mean():.0f}. I suggest the '{recommend}' forecast from now on, and a check of the real errors on the first Monday of every month."`
  }
});
