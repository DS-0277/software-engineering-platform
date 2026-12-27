window.LESSONS.push({
  id: 'dates-history',
  title: 'Dates, places and history',
  summary: 'Seasons, distance, "in the last 30 days".',
  sections: [
    {
      heading: 'What is in a date?',
      html: `
<p>"2026-05-16" means nothing to a model. Inside there are: Saturday, May, week 20, two days before the holiday, day 866 since the opening. Take out what matters:</p>
<ul><li><b>Weekday and month</b> as categories.</li><li><b>Time since something:</b> days since the last order, months since joining.</li><li><b>Counting up:</b> a running number for the trend.</li><li><b>Round things:</b> December and January are neighbours. With sine and cosine of the angle they stay neighbours for a linear model.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>2 January and 30 December almost have the same sine and cosine, although one has month 1 and the other month 12.</p>
`,
      examples: [
        { caption: 'A date in pieces', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
t = pd.DataFrame({"date": pd.to_datetime(["2026-01-02", "2026-05-16", "2026-12-30"])})
angle = 2 * np.pi * t["date"].dt.dayofyear / 365.25
t = t.assign(weekday=t["date"].dt.day_name(), month=t["date"].dt.month, sin=np.sin(angle).round(2), cos=np.cos(angle).round(2))
print(t.to_string(index=False))`, out: [{"k":"text","v":"      date   weekday  month   sin  cos\n2026-01-02    Friday      1  0.03  1.0\n2026-05-16  Saturday      5  0.72 -0.7\n2026-12-30 Wednesday     12 -0.02  1.0\n"}] }
      ]
    },
    {
      heading: 'Places',
      html: `
<p>Coordinates alone say little. <b>Distances</b> say more: to the shop, to the town centre, to the next competitor. Within a town the straight line is enough (haversine formula). For delivery times you need the way by road.</p>
`
    },
    {
      heading: 'History: the strongest columns, and the most dangerous',
      html: `
<p>What a customer did <b>in the last 30 days</b> is nearly always the best feature. And nearly always the place where the future sneaks in. The rule: <b>strictly before the day of the prediction.</b></p>
<div class="ds-slot" data-i="0"></div>
<p><code>closed="left"</code> leaves out the day itself. <code>cumcount</code> only counts what came before. <code>shift(1)</code> does the same for running means.</p>
`,
      examples: [
        { caption: 'In the last 30 days, without today', kind: 'cell', lang: 'python', code: `o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
o = o[(o["status"] == "complete") & o["customer_id"].notna()].sort_values(["customer_id", "order_date", "order_id"])
g = o.groupby("customer_id")["order_date"]
o["earlier_orders"] = g.cumcount()                         # how many before this one
o["days_since"] = g.diff().dt.days                         # since the previous one
one = o.set_index("order_date").groupby("customer_id")["order_id"]
o["last_90"] = one.rolling("90D", closed="left").count().to_numpy()    # closed="left": without the day itself
print(o.loc[o["customer_id"] == 6, ["order_date", "earlier_orders", "days_since", "last_90"]].head(5).to_string(index=False))`, out: [{"k":"text","v":"order_date  earlier_orders  days_since  last_90\n2024-01-02               0         NaN      NaN\n2024-01-07               1         5.0      1.0\n2024-01-27               2        20.0      2.0\n2024-01-28               3         1.0      3.0\n2024-02-01               4         4.0      4.0\n"}] }
      ],
      tip: 'Ask of every history column: "If I calculate it today for 1 March, does the same number come out as on 1 March itself?" If not, something is leaking in from later.'
    }
  ],
  exercises: [
    {
      id: 'dates-history-1',
      title: 'Only what we knew then',
      instructions: `<p>For <b>every completed order</b>, columns that were known just before it. <code>o</code> is ready: completed orders with a customer, sorted by customer, date and order number, with <code>value</code> (order value).</p>
<ol><li><code>o["n_before"]</code>: the number of earlier orders of this customer.</li><li><code>o["days_since"]</code>: days since the previous order (empty for the first).</li><li><code>o["mean_before"]</code>: the mean value of <b>all earlier</b> orders (empty for the first).</li><li><code>o["shop_7"]</code>: how many orders did <b>this shop</b> have in the 7 days before, without the day itself?</li><li><code>r_leak</code>: the correlation of <code>value</code> with the mean of <b>all</b> orders of this customer (including this and later ones). <code>r_true</code>: with <code>mean_before</code>.</li></ol>`,
      kind: 'nb',
      data: ['orders', 'order_lines'],
      cells: [`import numpy as np, pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
l = pd.read_csv("data/order_lines.csv")
o["value"] = o["order_id"].map((l["quantity"] * l["unit_price"]).groupby(l["order_id"]).sum())
o = o[(o["status"] == "complete") & o["customer_id"].notna()].sort_values(["customer_id", "order_date", "order_id"]).reset_index(drop=True)
o.head(3)`, ``],
      goals: [
      { t: 'Earlier orders', py: `g_ = o.groupby("customer_id"); assert o["n_before"].tolist() == g_.cumcount().tolist() and near(o["days_since"].fillna(-1).tolist(), g_.order_date.diff().dt.days.fillna(-1).tolist()), "<code>groupby(\\"customer_id\\").cumcount()</code> and <code>[\\"order_date\\"].diff().dt.days</code>"` },
      { t: 'The mean so far', py: `v_ = o.groupby("customer_id").value.transform(lambda s: s.shift(1).expanding().mean()); assert near(o["mean_before"].fillna(-1).tolist(), v_.fillna(-1).tolist()), "First <code>shift(1)</code>, then <code>expanding().mean()</code>, in each group"` },
      { t: 'What the shop had', py: `d_ = o.groupby(["shop_id", "order_date"]).size().unstack(0).asfreq("D").fillna(0); w_ = d_.shift(1).rolling(7, min_periods=1).sum().fillna(0).stack(); k_ = pd.MultiIndex.from_frame(o[["order_date", "shop_id"]]); assert near(o["shop_7"].fillna(0).tolist(), w_.reindex(k_).fillna(0).tolist()), "Count orders per shop and day, all days, then <code>shift(1).rolling(7).sum()</code>"` },
      { t: 'The leak', py: `a_ = o.groupby("customer_id").value.transform("mean"); assert near(r_leak, o.value.corr(a_), .001) and near(r_true, o.value.corr(o.mean_before), .001) and r_leak > r_true + .2, "<code>groupby(\\"customer_id\\")[\\"value\\"].transform(\\"mean\\")</code> contains the order itself."` }
    ],
      hint: 'For the shop: <code>daily = o.groupby(["shop_id", "order_date"]).size().unstack(0).asfreq("D").fillna(0)</code>, then shift, rolling, <code>stack()</code>, and <code>join</code> on the two columns.',
      solution: `# %%
import numpy as np, pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
l = pd.read_csv("data/order_lines.csv")
o["value"] = o["order_id"].map((l["quantity"] * l["unit_price"]).groupby(l["order_id"]).sum())
o = o[(o["status"] == "complete") & o["customer_id"].notna()].sort_values(["customer_id", "order_date", "order_id"]).reset_index(drop=True)
# %%
g = o.groupby("customer_id")
o["n_before"] = g.cumcount()
o["days_since"] = g["order_date"].diff().dt.days
o["mean_before"] = g["value"].transform(lambda s: s.shift(1).expanding().mean())
daily = o.groupby(["shop_id", "order_date"]).size().unstack(0).asfreq("D").fillna(0)
last7 = daily.shift(1).rolling(7, min_periods=1).sum().fillna(0).stack().rename("shop_7")
o = o.join(last7, on=["order_date", "shop_id"])
r_leak = o["value"].corr(g["value"].transform("mean"))
r_true = o["value"].corr(o["mean_before"])
print(round(r_leak, 2), round(r_true, 2))
o[["customer_id", "order_date", "value", "n_before", "days_since", "mean_before", "shop_7"]].head(6)`
    },
    {
      id: 'dates-history-2',
      title: 'Which one leaks?',
      instructions: `<p>Prediction on Monday, 8:00: will the customer order this week? Which column is forbidden?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The customer\'s birthday is this week', why: 'It lies in the future, but has been known for a long time.' },
      { text: 'The total orders of the customer (from the customer table, as of today)', why: 'If you built the training data from old Mondays, today\'s total also contains the orders <b>after</b> those Mondays.' },
      { text: 'Orders in the 28 days up to yesterday evening', why: 'Known on Monday morning.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why sine and cosine for the day of the year?', options: ['They are easier to calculate', 'So that the end of December and the beginning of January lie close together', 'They remove the season', 'Because dates are angles'], answer: 1, explain: 'Otherwise 1 and 365 are as far apart as possible.' },
    { q: 'What does <code>closed="left"</code> do in <code>rolling("30D")</code>?', options: ['It leaves out the first 30 days', 'It leaves out the present day', 'It counts Saturdays double', 'It sorts the data'], answer: 1, explain: 'Only what came before.' },
    { q: '"Total orders of the customer" from today\'s customer table in training data for last March: what is the problem?', options: ['The column is too large', 'It also contains what happened after March', 'It is a category', 'Customers have no total'], answer: 1, explain: 'Calculate it as of that day.' }
  ],
  project:
  {
    id: 'dates-history-p',
    title: 'Who comes back?',
    instructions: `<p>Build a training table from several Mondays, and see which kind of column brings the most.</p>
<ol><li><code>snap(day)</code>: for all customers with an order in the 180 days before <code>day</code>: <code>n_180</code>, <code>n_30</code> (orders in the last 180 and 30 days), <code>days_since</code> (last order), <code>spend_180</code>, and <code>y</code> (1 if an order follows within 30 days <b>from</b> <code>day</code> on), with <code>day</code> as a column.</li><li><code>train</code>: the snapshots of the first days of September 2025 to February 2026, one below the other. <code>test</code>: 1 May 2026.</li><li><code>auc(cols)</code>: <code>LogisticRegression</code> in a pipeline with <code>StandardScaler</code>, trained on <code>train</code>, AUC on <code>test</code>.</li><li><code>R</code>: a Series: <code>"last order"</code> (<code>days_since</code>), <code>"frequency"</code> (<code>n_180</code>), <code>"both"</code>, <code>"all"</code> (all four).</li><li><code>simple</code>: the AUC of <code>-days_since</code> without any model.</li><li><code>gap_days</code>: how many days lie between the last training target (its end) and the test day? It must not be negative.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'order_lines'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
l = pd.read_csv("data/order_lines.csv")
o["value"] = o["order_id"].map((l["quantity"] * l["unit_price"]).groupby(l["order_id"]).sum())
o = o[(o["status"] == "complete") & o["customer_id"].notna()]`, ``],
    goals: [
    { t: 'A snapshot', py: `q = snap("2026-05-01"); D_ = pd.Timestamp("2026-05-01"); u = o[(o.order_date < D_) & (o.order_date >= D_ - pd.Timedelta(days=180))]; assert len(q) == u.customer_id.nunique() and near(q["n_180"].sum(), len(u)) and near(q["n_30"].sum(), (u.order_date >= D_ - pd.Timedelta(days=30)).sum()) and q["days_since"].min() >= 1, "Only orders with <code>order_date &lt; day</code>"
f_ = o[(o.order_date >= D_) & (o.order_date < D_ + pd.Timedelta(days=30))].customer_id; assert q["y"].sum() == len(set(u.customer_id) & set(f_)), "The target: an order from <code>day</code> to <code>day + 30 days</code>"` },
    { t: 'Six months of training', py: `assert train["day"].nunique() == 6 and pd.to_datetime(train["day"]).max() == pd.Timestamp("2026-02-01") and pd.to_datetime(test["day"]).unique()[0] == pd.Timestamp("2026-05-01"), "<code>pd.concat([snap(d) for d in pd.date_range(\\"2025-09-01\\", \\"2026-02-01\\", freq=\\"MS\\")])</code>"` },
    { t: 'Four models', py: `def f_(c):
    m = make_pipeline(StandardScaler(), LogisticRegression()).fit(train[c], train.y); return roc_auc_score(test.y, m.predict_proba(test[c])[:, 1])
assert near(R["last order"], f_(["days_since"]), .003) and near(R["both"], f_(["days_since", "n_180"]), .003) and near(R["all"], f_(["n_180", "n_30", "days_since", "spend_180"]), .003), "Train on <code>train</code>, measure on <code>test</code>"` },
    { t: 'Without a model', py: `assert near(simple, roc_auc_score(test.y, -test.days_since)) and gap_days == 59, "1 February + 30 days, until 1 May"` }
  ],
    hint: '<code>past.groupby("customer_id").agg(n_180=("order_id", "size"), spend_180=("value", "sum"), last=("order_date", "max"))</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
l = pd.read_csv("data/order_lines.csv")
o["value"] = o["order_id"].map((l["quantity"] * l["unit_price"]).groupby(l["order_id"]).sum())
o = o[(o["status"] == "complete") & o["customer_id"].notna()]
# %%
def days(n):
    return pd.Timedelta(days=n)
def snap(day):
    day = pd.Timestamp(day)
    past = o[(o["order_date"] < day) & (o["order_date"] >= day - days(180))]
    recent = past[past["order_date"] >= day - days(30)]
    future = o[(o["order_date"] >= day) & (o["order_date"] < day + days(30))]
    t = past.groupby("customer_id").agg(n_180=("order_id", "size"), spend_180=("value", "sum"), last=("order_date", "max"))
    t["n_30"] = recent.groupby("customer_id").size().reindex(t.index).fillna(0)
    t["days_since"] = (day - t.pop("last")).dt.days
    t["y"] = t.index.isin(future["customer_id"]).astype(int)
    return t.assign(day=day)

train = pd.concat([snap(d) for d in pd.date_range("2025-09-01", "2026-02-01", freq="MS")])
test = snap("2026-05-01")
def auc(cols):
    m = make_pipeline(StandardScaler(), LogisticRegression()).fit(train[cols], train["y"])
    return roc_auc_score(test["y"], m.predict_proba(test[cols])[:, 1])

R = pd.Series({"last order": auc(["days_since"]), "frequency": auc(["n_180"]),
               "both": auc(["days_since", "n_180"]), "all": auc(["n_180", "n_30", "days_since", "spend_180"])})
simple = roc_auc_score(test["y"], -test["days_since"])
gap_days = (pd.Timestamp("2026-05-01") - (pd.Timestamp("2026-02-01") + days(30))).days
print(round(simple, 3), gap_days)
R.round(3)`
  }
});
