window.LESSONS.push({
  id: 'features-forecast',
  title: 'Forecasting with features',
  summary: 'Lags and trees, one model for many products.',
  sections: [
    {
      heading: 'From a series to a table',
      html: `
<p>You know everything about models for tables. So turn the series into a table: one row = one product in one week. The columns look <b>back</b>:</p>
<ul><li><b>Lags:</b> sales 1, 2, 4 and 52 weeks ago</li><li><b>Moving values:</b> the mean and the spread of the last 4 and 12 weeks (without the current week!)</li><li><b>Calendar:</b> week of the year, holidays in the week</li><li><b>Product:</b> category, price, planned offer</li></ul>
<p>Then the target: the sales of <b>this</b> week. Now you can use a linear model, a forest or boosting.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>shift(1)</code> <b>before</b> <code>rolling</code> is the most important line. Without it, the current week is in its own mean.</p>
`,
      examples: [
        { caption: 'A table with a memory', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
long = W.stack().rename("sold").reset_index()
g = long.groupby("product_id")["sold"]
long["lag1"], long["lag2"] = g.shift(1), g.shift(2)
long["mean8"] = g.transform(lambda s: s.shift(1).rolling(8).mean())     # first shift, then the mean
print(long[long["product_id"] == W.columns[0]].tail(3).round(2).to_string(index=False))`, out: [{"k":"text","v":"order_date  product_id  sold  lag1  lag2  mean8\n2026-06-14           1     6   5.0   7.0   8.00\n2026-06-21           1    10   6.0   5.0   7.25\n2026-06-28           1    10  10.0   6.0   7.75\n"}] }
      ]
    },
    {
      heading: 'One model for all',
      html: `
<p>With 37 products, you could train 37 models with 130 rows each. Or <b>one</b> with 4,800 rows. The common (<b>global</b>) model learns patterns that hold for all of them: how strongly last week counts, how spring affects plants. Products with little data benefit most.</p>
<p>So that large and small products fit together, divide by their own level (for example by <code>mean8</code>), and multiply again at the end.</p>
`
    },
    {
      heading: 'Several weeks ahead',
      html: `
<p>For next week, <code>lag1</code> is known. For the week after next, it isn't. Two ways:</p>
<ul><li><b>Directly:</b> a separate model (or a column "how far ahead?") for each distance, only with lags that are known then. Simple and robust.</li><li><b>Step by step:</b> use your own forecast as the next lag. Errors can add up.</li></ul>
`
    },
    {
      heading: 'Trees and trends',
      html: `
<p>Trees can't go beyond what they have seen (Lesson 21.4). If the sales are growing, they get stuck at the old maximum. Remedy: predict the <b>ratio</b> or the <b>difference</b> to the recent level, not the level itself.</p>
`,
      tip: 'For many products with short histories, a global model with a few good lags beats almost everything. With a single long series, ETS is hard to beat.'
    }
  ],
  exercises: [
    {
      id: 'features-forecast-1',
      title: '37 products at once',
      instructions: `<p><code>W</code> is the table from the lesson: weeks × 37 products, units sold.</p>
<ol><li><code>long</code>: columns <code>week</code>, <code>product_id</code>, <code>sold</code>. Add per product: <code>lag1</code>, <code>lag2</code>, <code>lag52</code>, <code>mean4</code>, <code>mean12</code> (both shifted by 1 first). <code>woy</code>: the week of the year (<code>dt.isocalendar().week</code>, as int).</li><li><code>data</code>: without gaps. <code>train</code>: before 2026-01-01, <code>test</code>: from then on.</li><li><code>E</code>: a Series with the MAE on <code>test</code> for <code>last</code> (<code>lag1</code>), <code>mean12</code>, <code>linear</code> (<code>LinearRegression</code> on all six columns), <code>boost</code> (<code>HistGradientBoostingRegressor(max_iter=80, learning_rate=0.06, random_state=0)</code>).</li><li><code>ratio</code>: boosting again, but on the target <code>sold / mean12</code> with the features <code>lag1 / mean12</code>, <code>lag2 / mean12</code>, <code>mean4 / mean12</code>, <code>lag52 / mean12</code>, <code>woy</code>, and multiplied by <code>mean12</code> at the end. Replace a <code>mean12</code> of 0 by 0.1. MAE.</li><li><code>leak</code>: what happens to the error of the linear model if <code>mean4</code> is calculated <b>without</b> the shift?</li></ol>`,
      kind: 'nb',
      data: ['order_lines', 'orders'],
      cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
feats = ["lag1", "lag2", "lag52", "mean4", "mean12", "woy"]`, ``],
      goals: [
      { t: 'The long table', py: `p_ = W.columns[3]; u_ = long[long.product_id == p_].sort_values("week"); assert len(long) == W.size and near(u_["mean4"].iloc[20], W[p_].iloc[16:20].mean()) and near(u_["lag52"].iloc[60], W[p_].iloc[8]), "<code>g.transform(lambda s: s.shift(1).rolling(4).mean())</code>"` },
      { t: 'Training and test', py: `assert train["week"].max() < pd.Timestamp("2026-01-01") <= test["week"].min() and data[feats].isna().sum().sum() == 0, "First <code>dropna()</code>, then split by date"` },
      { t: 'Four forecasts', py: `assert near(E["last"], (test["lag1"] - test["sold"]).abs().mean()) and near(E["linear"], np.abs(LinearRegression().fit(train[feats], train["sold"]).predict(test[feats]) - test["sold"]).mean(), .02) and E["linear"] < E["mean12"] and E["linear"] < E["last"], "The same rows for all"` },
      { t: 'Ratios, and the leak', py: `assert E["linear"] * .8 < ratio < E["last"] and leak < E["linear"] * .95, "Without the shift, the current week is in its own mean: the error is wonderfully small and worthless."` }
    ],
      hint: '<code>long = W.stack().rename("sold").reset_index().rename(columns={"order_date": "week"})</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
feats = ["lag1", "lag2", "lag52", "mean4", "mean12", "woy"]
# %%
long = W.stack().rename("sold").reset_index().rename(columns={"order_date": "week"})
g = long.groupby("product_id")["sold"]
for k in [1, 2, 52]:
    long[f"lag{k}"] = g.shift(k)
for k in [4, 12]:
    long[f"mean{k}"] = g.transform(lambda s: s.shift(1).rolling(k).mean())
long["woy"] = long["week"].dt.isocalendar().week.astype(int)
data = long.dropna()
train, test = data[data["week"] < "2026-01-01"], data[data["week"] >= "2026-01-01"]
def mae(p, d=test):
    return np.abs(p - d["sold"]).mean()
def boost():
    return HistGradientBoostingRegressor(max_iter=80, learning_rate=0.06, random_state=0)

E = pd.Series({"last": mae(test["lag1"]), "mean12": mae(test["mean12"]),
               "linear": mae(LinearRegression().fit(train[feats], train["sold"]).predict(test[feats])),
               "boost": mae(boost().fit(train[feats], train["sold"]).predict(test[feats]))})
def scaled(d):
    base = d["mean12"].clip(lower=0.1)
    return d[["lag1", "lag2", "mean4", "lag52"]].div(base, axis=0).assign(woy=d["woy"]), base

(Xa, ba), (Xb, bb) = scaled(train), scaled(test)
ratio = mae(boost().fit(Xa, train["sold"] / ba).predict(Xb) * bb)
bad = long.assign(mean4=g.transform(lambda s: s.rolling(4).mean())).dropna()
a, b = bad[bad["week"] < "2026-01-01"], bad[bad["week"] >= "2026-01-01"]
leak = mae(LinearRegression().fit(a[feats], a["sold"]).predict(b[feats]), b)
print("ratio", round(ratio, 2), " with the leak", round(leak, 2))
E.round(2)`
    },
    {
      id: 'features-forecast-2',
      title: 'A forest for a growing shop',
      instructions: `<p>The sales of a new shop double every year. You train a forest on lags and level. What will probably happen?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It forecasts too low, since it knows no larger values. Better: predict the ratio to the recent level', why: 'Yes.' },
      { text: 'It forecasts too high', why: 'Trees never exaggerate beyond the known maximum.' },
      { text: 'It learns the growth', why: 'It can\'t go beyond the values it has seen.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why <code>shift(1)</code> before <code>rolling(4).mean()</code>?', options: ['For speed', 'Otherwise the current week, which you want to predict, is in the mean', 'Because of missing values', 'So that the table gets shorter'], answer: 1, explain: 'A classic leak.' },
    { q: 'What is the advantage of one model for all products?', options: ['It needs no features', 'It learns common patterns from many more rows, which helps small products most', 'It is always linear', 'It needs no testing'], answer: 1, explain: '4,800 rows instead of 130.' },
    { q: 'You forecast three weeks ahead. Which lag may you use?', options: ['lag1', 'lag2', 'lag3 or older', 'All of them'], answer: 2, explain: 'The two weeks in between aren\'t known yet.' }
  ],
  project:
  {
    id: 'features-forecast-p',
    title: 'Three weeks ahead',
    instructions: `<p>Omar orders on Monday, and the goods only arrive after two weeks. So he needs the forecast for <b>three</b> weeks ahead, not for one.</p>
<ol><li><code>long</code>: as in the lab, but only with columns that are known three weeks before: <code>lag3</code>, <code>lag4</code>, <code>mean8</code> (mean of 8 weeks, shifted by 3), <code>lag52</code>, <code>woy</code>, and <code>category</code> as dummies.</li><li><code>train</code> (before 2026-01-01), <code>test</code>.</li><li><code>T</code>: a Series: MAE of <code>guess</code> (<code>mean8</code>), <code>linear</code>, <code>boost</code> (as in the lab), and <code>mix</code>: the mean of <code>linear</code> and <code>boost</code>.</li><li><code>one_week</code>: the MAE of a <code>LinearRegression</code> with the same columns, but <code>lag1</code>, <code>lag2</code> and <code>mean8</code> shifted by only 1. <code>price</code>: how many percent larger is the error of <code>linear</code> three weeks ahead?</li><li><code>per_cat</code>: the MAE of <code>mix</code> per category, divided by the mean sales of the category (in percent).</li><li><code>for_omar</code>: which category can he order with confidence, where should he keep a reserve?</li></ol>`,
    kind: 'nb',
    data: ['order_lines', 'orders', 'products'],
    cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv")
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]`, ``, `for_omar = ""`],
    goals: [
    { t: 'Only what is known', py: `p_ = W.columns[5]; u_ = train[train.product_id == p_].sort_values("week"); k_ = W.index.get_loc(u_["week"].iloc[4]); assert not {"lag1", "lag2"} & set(train.columns) and near(u_["lag3"].iloc[4], W[p_].iloc[k_ - 3]) and near(u_["mean8"].iloc[4], W[p_].iloc[k_ - 10:k_ - 2].mean()), "<code>s.shift(3).rolling(8).mean()</code>"` },
    { t: 'Four forecasts', py: `assert set(T.index) == {"guess", "linear", "boost", "mix"} and near(T["guess"], (test["mean8"] - test["sold"]).abs().mean()) and T["mix"] < T["guess"], "The mean of two forecasts is often better than each one."` },
    { t: 'The price of the distance', py: `assert near(price, 100 * (T["linear"] / one_week - 1), .3) and 0 < price < 60, "Error three weeks ahead / error one week ahead − 1"` },
    { t: 'For Omar', py: `assert len(per_cat) == p.category.nunique() and per_cat.max() > per_cat.min() and len(for_omar) > 60, "MAE / mean sales, per category"` }
  ],
    hint: '<code>long.merge(p[["product_id", "category"]])</code>, then <code>pd.get_dummies</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv")
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
# %%
def build(ahead):
    long = W.stack().rename("sold").reset_index().rename(columns={"order_date": "week"})
    g = long.groupby("product_id")["sold"]
    long[f"lag{ahead}"], long[f"lag{ahead + 1}"], long["lag52"] = g.shift(ahead), g.shift(ahead + 1), g.shift(52)
    long["mean8"] = g.transform(lambda s: s.shift(ahead).rolling(8).mean())
    long["woy"] = long["week"].dt.isocalendar().week.astype(int)
    long = long.merge(p[["product_id", "category"]], on="product_id")
    long = long.join(pd.get_dummies(long["category"], dtype=float)).dropna()
    f = [c for c in long if c not in ["week", "product_id", "sold", "category"]]
    return long[long["week"] < "2026-01-01"], long[long["week"] >= "2026-01-01"], f
def mae(pred, d):
    return np.abs(pred - d["sold"]).mean()

train, test, f = build(3)
lin = LinearRegression().fit(train[f], train["sold"]).predict(test[f])
boo = HistGradientBoostingRegressor(max_iter=80, learning_rate=0.06, random_state=0).fit(train[f], train["sold"]).predict(test[f])
mix = (lin + boo) / 2
T = pd.Series({"guess": mae(test["mean8"], test), "linear": mae(lin, test), "boost": mae(boo, test), "mix": mae(mix, test)})
a, b, f1 = build(1)
one_week = mae(LinearRegression().fit(a[f1], a["sold"]).predict(b[f1]), b)
price = 100 * (T["linear"] / one_week - 1)
e = (mix - test["sold"]).abs().groupby(test["category"]).mean()
per_cat = (100 * e / test.groupby("category")["sold"].mean()).sort_values()
print(T.round(2).to_dict(), round(one_week, 2), round(price, 1))
per_cat.round(0)
# %%
for_omar = f"The forecast for {per_cat.index[0]} is the safest, with a mean error of {per_cat.iloc[0]:.0f}% of the sales. For {per_cat.index[-1]} it is {per_cat.iloc[-1]:.0f}%, so keep a larger reserve there or order more often in small amounts."`
  }
});
