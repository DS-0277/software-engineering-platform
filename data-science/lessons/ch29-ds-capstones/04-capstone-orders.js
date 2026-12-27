window.LESSONS.push({
  id: 'capstone-orders',
  title: 'How much to order',
  summary: 'Forecasts with ranges for 37 products, turned into orders.',
  sections: [
    {
      heading: 'The brief',
      html: `
<p>Omar orders every Monday for the coming week, 37 products. So far by feeling. This week, the money is tight: at most $900 for the purchase. What should be on the list?</p>
<p>The data: <code>orders.csv</code>, <code>order_lines.csv</code>, <code>products.csv</code>. Simplification for this project: what is left over at the end of the week is worth nothing any more, and missed sales are lost.</p>
`
    },
    {
      heading: 'Your route',
      html: `
<ol><li><b>The weekly table</b>, and a fair contest of forecasting methods over many weeks (Lesson 25.6).</li><li><b>From the forecast to a distribution:</b> the earlier errors tell you how far off you usually are.</li><li><b>From the distribution to the order:</b> what is the next piece worth?</li><li><b>With a tight budget:</b> spend each dollar where it brings the most.</li></ol>
`
    },
    {
      heading: 'What is one more piece worth?',
      html: `
<p>The 20th fern is only sold if at least 20 customers come. Its expected profit is</p>
<p><b>price · P(demand ≥ 20) − cost</b></p>
<p>The first pieces of a product are almost certain to be sold, the later ones hardly ever. So with a tight budget: put <b>all</b> pieces of <b>all</b> products in one long line, sorted by expected profit <b>per dollar of purchase</b>, and take from the front until the money is gone.</p>
`,
      tip: 'Such a "take the best next step" method is called <b>greedy</b>. Here it gives almost exactly the best possible solution, because each further piece of a product is worth less than the one before it.'
    }
  ],
  exercises: [
    {
      id: 'capstone-orders-1',
      title: 'Part 1: which forecast?',
      instructions: `<ol><li><code>W</code>: weekly pieces per product (weeks × 37), without the first and the last incomplete week.</li><li>Three forecasts for each week, each only from earlier weeks, as DataFrames in the shape of <code>W</code>. <code>F["mean8"]</code>: the mean of the last 8 weeks. <code>F["year"]</code>: the value 52 weeks ago. <code>F["both"]</code>: the mean of the values 51, 52 and 53 weeks ago, times the growth of the whole shop: all pieces of the last 8 weeks divided by all pieces of the same 8 weeks one year earlier.</li><li><code>E</code>: per method: WAPE over the last 26 weeks and all products: sum of the errors / sum of the sales.</li><li><code>best</code>: the name of the best one. <code>bias</code>: sum of its forecasts / sum of the sales − 1 (last 26 weeks).</li><li><code>hard</code>: the 5 products with the largest own WAPE of the best method.</li></ol>`,
      kind: 'nb',
      data: ['orders', 'order_lines', 'products'],
      cells: [`import numpy as np, pandas as pd
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv").set_index("product_id")`, ``],
      goals: [
      { t: 'The weekly table', py: `assert W.shape == (129, 37) or (W.shape[1] == 37 and 125 < len(W) < 135) and W.isna().sum().sum() == 0, "<code>pivot_table(index=pd.Grouper(key=\\"order_date\\", freq=\\"W\\"), ...)</code>"` },
      { t: 'Three forecasts', py: `t_ = W.sum(axis=1); g_ = t_.shift(1).rolling(8).sum() / t_.shift(53).rolling(8).sum(); assert near(F["mean8"].iloc[60].tolist(), W.iloc[52:60].mean().tolist()) and near(F["year"].iloc[60].tolist(), W.iloc[8].tolist()) and near(F["both"].iloc[70].tolist(), (W.iloc[17:20].mean() * g_.iloc[70]).tolist(), 1e-3), "<code>total = W.sum(axis=1)</code>, growth = <code>total.shift(1).rolling(8).sum() / total.shift(53).rolling(8).sum()</code>"` },
      { t: 'The contest', py: `r_ = W.iloc[-26:]; w_ = {k: (F[k].iloc[-26:] - r_).abs().to_numpy().sum() / r_.to_numpy().sum() for k in F}; assert near([E[k] for k in F], list(w_.values())) and best == min(w_, key=w_.get) and near(bias, F[best].iloc[-26:].to_numpy().sum() / r_.to_numpy().sum() - 1), "Sum over all weeks and products"` },
      { t: 'The difficult ones', py: `r_ = W.iloc[-26:]; w_ = (F[best].iloc[-26:] - r_).abs().sum() / r_.sum(); assert set(hard) == set(w_.nlargest(5).index), "<code>.sum()</code> per column"` }
    ],
      hint: '<code>total.shift(53).rolling(8).sum()</code> are the eight weeks before last year\'s week. For multiplying a table by a Series per row: <code>.mul(growth, axis=0)</code>.',
      solution: `# %%
import numpy as np, pandas as pd
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv").set_index("product_id")
# %%
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
total = W.sum(axis=1)
growth = total.shift(1).rolling(8).sum() / total.shift(53).rolling(8).sum()
around = (W.shift(51) + W.shift(52) + W.shift(53)) / 3
F = {"mean8": W.shift(1).rolling(8).mean(), "year": W.shift(52), "both": around.mul(growth, axis=0)}
real = W.iloc[-26:]
def error(f):
    return (f.iloc[-26:] - real).abs()

E = {k: error(f).to_numpy().sum() / real.to_numpy().sum() for k, f in F.items()}
best = min(E, key=E.get)
bias = F[best].iloc[-26:].to_numpy().sum() / real.to_numpy().sum() - 1
hard = (error(F[best]).sum() / real.sum()).nlargest(5).index.tolist()
print(W.shape, {k: round(v, 3) for k, v in E.items()}, best, round(bias, 3))
p.loc[hard, "product"].tolist()`
    },
    {
      id: 'capstone-orders-2',
      title: 'Part 2: the order list',
      instructions: `<p><code>f</code> (Series) is the forecast for next week per product, <code>ratio</code> (DataFrame) the earlier values real / forecast, one column per product. <code>p</code> is the product table (index <code>product_id</code>).</p>
<ol><li><code>chance(k, n)</code>: P(demand of product <code>k</code> ≥ n): the share of the earlier ratios with <code>ratio[k] * f[k] &gt;= n</code>. (Leave out gaps.)</li><li><code>line</code>: a DataFrame: one row per possible piece: <code>product_id</code>, <code>n</code> (1st, 2nd, ... piece, up to 3 · forecast rounded up), <code>cost</code>, <code>value</code> = price · chance − cost, <code>per_dollar</code> = value / cost. Only pieces with <code>value</code> > 0.</li><li><code>free</code>: the order without a limit: number of pieces per product (Series). <code>free_cost</code>: what does it cost?</li><li><code>order</code>: with at most $900: go through <code>line</code> in the order of <code>per_dollar</code> (largest first) and take every piece that still fits into the budget. Series: pieces per product.</li><li><code>spent</code>, <code>expected</code>: total cost and total expected profit (sum of <code>value</code>) of <code>order</code>.</li><li><code>simple</code>: the expected profit if Omar instead cuts all <code>free</code> amounts by the same factor (900 / <code>free_cost</code>, rounded down).</li></ol>`,
      kind: 'nb',
      data: ['orders', 'order_lines', 'products'],
      setup: `import pandas as _p
_q = _p.read_csv("data/order_lines.csv").merge(_p.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id"); p = _p.read_csv("data/products.csv").set_index("product_id")
_W = _q.pivot_table(index=_p.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]; _t = _W.sum(axis=1); _g = _t.shift(1).rolling(8).sum() / _t.shift(53).rolling(8).sum()
_F = ((_W.shift(51) + _W.shift(52) + _W.shift(53)) / 3).mul(_g, axis=0); ratio = (_W / _F).iloc[-60:].replace([float("inf")], float("nan")); f = (_W.iloc[-52] + _W.iloc[-51] + _W.iloc[-50]) / 3 * _t.iloc[-8:].sum() / _t.iloc[-60:-52].sum()`,
      cells: [`import numpy as np, pandas as pd
pd.DataFrame({"product": p["product"], "forecast": f.round(1), "cost": p["cost"], "price": p["price"]}).head(4)`, ``],
      goals: [
      { t: 'A chance for each piece', py: `k_ = p.index[2]; r_ = ratio[k_].dropna(); assert near(chance(k_, 1), (r_ * f[k_] >= 1).mean()) and near(chance(k_, 10), (r_ * f[k_] >= 10).mean()), "<code>(ratio[k].dropna() * f[k] &gt;= n).mean()</code>"` },
      { t: 'The long line', py: `k_ = line.product_id.iloc[0]; z_ = line[line.product_id == k_]; assert (line.value > 0).all() and near(line.value.iloc[0], p.price[k_] * chance(k_, line.n.iloc[0]) - p.cost[k_]) and near(line.per_dollar.iloc[0], line.value.iloc[0] / line.cost.iloc[0]) and near(free_cost, line.cost.sum(), .01) and free.sum() == len(line), "Two loops: products, pieces"` },
      { t: 'Within the budget', py: `assert spent <= 900 and spent > 890 and near(spent, sum(order.get(k, 0) * p.cost[k] for k in p.index), .01) and order.sum() < free.sum(), "Go through the sorted line, and add as long as it fits"` },
      { t: 'Better than cutting everything', py: `assert near(expected, sum(p.price[k] * chance(k, n) - p.cost[k] for k, m in order.items() for n in range(1, int(m) + 1)), .5) and expected > simple > 0, "Same budget, more profit"` }
    ],
      hint: 'Collect the rows in a list of dictionaries, and only then create the DataFrame.',
      solution: `# %%
import numpy as np, pandas as pd
pd.DataFrame({"product": p["product"], "forecast": f.round(1), "cost": p["cost"], "price": p["price"]}).head(4)
# %%
demand = {k: ratio[k].dropna().to_numpy() * f[k] for k in p.index}
def chance(k, n):
    return (demand[k] >= n).mean()

rows = [{"product_id": k, "n": n, "cost": p["cost"][k], "value": p["price"][k] * chance(k, n) - p["cost"][k]}
        for k in p.index for n in range(1, int(np.ceil(3 * f[k])) + 1)]
line = pd.DataFrame(rows).query("value > 0").reset_index(drop=True)
line["per_dollar"] = line["value"] / line["cost"]
free, free_cost = line.groupby("product_id").size(), line["cost"].sum()

BUDGET, spent, taken = 900, 0.0, []
for i, row in line.sort_values("per_dollar", ascending=False, kind="stable").iterrows():
    if spent + row["cost"] <= BUDGET:
        spent += row["cost"]
        taken.append(i)
order = line.loc[taken].groupby("product_id").size()
expected = line.loc[taken, "value"].sum()
cut = np.floor(free * BUDGET / free_cost)
simple = line[line["n"] <= line["product_id"].map(cut)]["value"].sum()
print(int(free.sum()), round(free_cost), int(order.sum()), round(spent, 2), round(expected), round(simple))
show = pd.DataFrame({"product": p["product"], "forecast": f.round(1), "free": free, "order": order}).fillna(0)
show.sort_values("free", ascending=False).head(8)`
    }
  ],
  quiz: [
    { q: 'The 30th piece costs $4, sells for $10, and is needed with a probability of 35%. Do you order it?', options: ['Yes, a profit of $6', 'No: 0.35 · 10 − 4 = −0.50', 'Yes, 35% is more than nothing', 'That depends on the 31st'], answer: 1, explain: 'Expected income 3.50, cost 4.' },
    { q: 'Why can the order be larger than the forecast?', options: ['Because of rounding', 'If a missed sale costs more than a leftover, a reserve is worth it', 'The forecast is always too low', 'Because suppliers want it'], answer: 1, explain: 'The costs decide which quantile you order.' },
    { q: 'The budget is tight. What is the best order in which to buy the pieces?', options: ['By price', 'By forecast', 'By expected profit per dollar of purchase', 'Alphabetically'], answer: 2, explain: 'Each dollar goes where it brings the most.' }
  ],
  project:
  {
    id: 'capstone-orders-p',
    title: 'Part 3: instructions for Omar',
    instructions: `<p>Write the sheet that lies beside the order list on Monday.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How to read the list', placeholder: 'Forecast, order, why they differ', rows: 4 }, { label: 'What was assumed', placeholder: 'Leftovers, missed sales, past weeks', rows: 4 }, { label: 'When Omar should overrule the list', placeholder: 'Weddings, closed bridge, offers', rows: 4 }, { label: 'What more money would bring', placeholder: 'From $900 to the free order', rows: 4 }, { label: 'How we check whether the list is any good', placeholder: 'Which number, how often?', rows: 4 }],
    checklist: ['The difference between forecast and order is explained', 'The simplifications are named', 'Omar knows when to overrule the list', 'There is a comparison with the old way'],
    model: `<p><b>How to read it:</b> "Forecast" is what we expect on average. "Order" is what is worth buying. If a piece costs little and earns a lot, the order is above the forecast. If the money is tight, expensive slow products drop out first.</p>
<p><b>Assumed:</b> what is left on Sunday is worth nothing. That is true for cut flowers and herbs, but not for pots and tools. For those, you can safely order a stock for several weeks, and the list is too careful. We also only know what was <b>sold</b>. If the shelf was empty, more was wanted.</p>
<p><b>Overrule it when you know something that the past doesn't:</b> a large order, an offer by Ida, a closed bridge, heat. Please write down the change and the reason.</p>
<p><b>More money:</b> with the free order, we would expect somewhat more profit. The last dollars bring much less than the first. Whether that is worth a loan, Tess can see from the two numbers on the list.</p>
<p><b>Check:</b> for eight weeks we order half of the products with the list and half in the old way, by lot. Then we compare margin minus leftovers. And every Monday: how many products were sold out before Saturday?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
