window.LESSONS.push({
  id: 'ranges-stock',
  title: 'Ranges and stock',
  summary: 'Prediction intervals, and ordering by the cost of being wrong.',
  sections: [
    {
      heading: '"120" is not a forecast',
      html: `
<p>"120 ferns next week" sounds precise. "Between 90 and 155 in 8 of 10 weeks" is a forecast with which you can work. Three ways to get a range:</p>
<ol><li>From the model (<code>get_forecast(...).conf_int()</code>): quick, but usually <b>too narrow</b>, since it only knows the noise and not its own mistakes.</li><li>From the errors of the <b>rolling test:</b> take the 10% and the 90% quantile of the earlier errors at the same distance and add them to the forecast. Simple and honest.</li><li>By quantile regression (Lesson 17.5) or boosting with a quantile loss.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A range from earlier errors', kind: 'cell', lang: 'python', code: `import warnings; warnings.simplefilter("ignore")
import numpy as np, pandas as pd
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"], index_col="date")["orders"].asfreq("D")
w = o.resample("W").sum().iloc[1:-1]
f = w.shift(52) * (w.shift(1) / w.shift(53))              # last year, times this year's level
ratio = (w / f).dropna()
old, new = ratio[:"2025-12-31"], ratio["2026-01-01":]
lo, hi = old.quantile([0.1, 0.9])
print(f"80% range: {lo:.2f} to {hi:.2f} times the forecast")
print(f"real values in the range in 2026: {new.between(lo, hi).mean():.0%} of {len(new)} weeks")`, out: [{"k":"text","v":"80% range: 0.89 to 1.14 times the forecast\nreal values in the range in 2026: 73% of 26 weeks\n"}] }
      ]
    },
    {
      heading: 'Check the ranges',
      html: `
<p>An 80% range should contain the real value in about 80% of the cases (<b>coverage</b>). Measure this in the rolling test. Too few hits: too sure. Too many: too vague, nobody can use it.</p>
`
    },
    {
      heading: 'How much to order?',
      html: `
<p>Omar doesn't order "the forecast". He asks: what does it cost if I'm wrong?</p>
<ul><li>One too <b>few</b> (a customer goes away): lost margin, for example $7</li><li>One too <b>many</b> (it withers): purchase price, for example $3</li></ul>
<p>Then you shouldn't order the middle, but so much that it is enough with the probability</p>
<p><b>too few / (too few + too many)</b> = 7 / (7 + 3) = 70%</p>
<p>So the 70% quantile of the demand. This is the <b>newsvendor</b> rule: how many newspapers does a seller buy in the morning, if the rest is waste paper in the evening?</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Trying out all amounts', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(257)
demand = rng.negative_binomial(8, 8 / (8 + 40), 100_000)              # about 40 ferns, with a spread
def profit(q): return 7 * np.minimum(demand, q) - 3 * np.maximum(q - demand, 0)
best = max(range(20, 90), key=lambda q: profit(q).mean())
print("best amount:", best, "  70% quantile:", int(np.quantile(demand, 0.7)), "  mean:", round(demand.mean()))
print("profit with the mean:", round(profit(40).mean(), 1), "  with the best amount:", round(profit(best).mean(), 1))`, out: [{"k":"text","v":"best amount: 47   70% quantile: 47   mean: 40\nprofit with the mean: 218.7   with the best amount: 223.6\n"}] }
      ]
    },
    {
      heading: 'Goods that keep',
      html: `
<p>Whatever isn't sold today can be sold next week. Then "too many" only costs storage, and the reserve may be larger. The <b>safety stock</b> covers the spread of the demand <b>during the delivery time</b>. With a longer delivery time, both the demand and the uncertainty grow.</p>
`,
      tip: 'Ask for the two costs first, then for the forecast. The one for whom "too few" is ten times as bad doesn\'t want to know the mean.'
    }
  ],
  exercises: [
    {
      id: 'ranges-stock-1',
      title: 'How many ferns?',
      instructions: `<p><code>h</code> contains 60 weeks: <code>forecast</code> and <code>sold</code> (the demand, there was always enough). A fern costs $4 in purchase and is sold for $13. What is left over is given away.</p>
<ol><li><code>ratio</code>: <code>sold / forecast</code>. <code>lo</code>, <code>hi</code>: its 10% and 90% quantile in the first 40 weeks. <code>cover</code>: the share of the last 20 weeks with <code>sold</code> between <code>lo · forecast</code> and <code>hi · forecast</code>.</li><li><code>cu</code> (cost of one too few), <code>co</code> (cost of one too many), <code>level</code> = cu / (cu + co).</li><li><code>factor</code>: the <code>level</code> quantile of <code>ratio</code> in the first 40 weeks.</li><li><code>profit(q, d)</code>: 13 · min(q, d) − 4 · q.</li><li>For the last 20 weeks: <code>P</code>: a dictionary with the total profit if you order <code>forecast</code> (<code>"middle"</code>), <code>forecast · factor</code> (<code>"smart"</code>) and <code>forecast · 1.6</code> (<code>"plenty"</code>). Round the amounts up (<code>np.ceil</code>).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2571); _f = (55 + 25 * _n.sin(_n.arange(60) / 52 * 2 * _n.pi)).round(0); h = _p.DataFrame({"week": range(1, 61), "forecast": _f, "sold": _r.poisson(_f * _r.lognormal(-.03, .25, 60))})`,
      cells: [`import numpy as np, pandas as pd
old, new = h.iloc[:40], h.iloc[40:]
h.head(3)`, ``],
      goals: [
      { t: 'The range', py: `r_ = h.sold / h.forecast; a_, b_ = r_[:40].quantile([.1, .9]); assert near([lo, hi], [a_, b_]) and near(cover, r_[40:].between(a_, b_).mean()), "<code>ratio[:40].quantile([0.1, 0.9])</code>"` },
      { t: 'Two costs', py: `assert cu == 9 and co == 4 and near(level, 9 / 13), "One too few: the margin of 13 − 4. One too many: the purchase price."` },
      { t: 'The factor', py: `r_ = h.sold / h.forecast; assert near(factor, r_[:40].quantile(9 / 13)) and near(profit(10, 7), 13 * 7 - 40), "<code>ratio[:40].quantile(level)</code>"` },
      { t: 'Three ways to order', py: `f_ = lambda k: profit(np.ceil(new.forecast * k), new.sold).sum(); assert near(P["middle"], f_(1), .1) and near(P["smart"], f_(factor), .1) and near(P["plenty"], f_(1.6), .1) and P["smart"] > P["middle"] and P["smart"] > P["plenty"], "Add up over the last 20 weeks"` }
    ],
      hint: '<code>np.minimum(q, d)</code> works for whole columns.',
      solution: `# %%
import numpy as np, pandas as pd
old, new = h.iloc[:40], h.iloc[40:]
h.head(3)
# %%
ratio = h["sold"] / h["forecast"]
lo, hi = ratio[:40].quantile([0.1, 0.9])
cover = ratio[40:].between(lo, hi).mean()
cu, co = 13 - 4, 4
level = cu / (cu + co)
factor = ratio[:40].quantile(level)
def profit(q, d):
    return 13 * np.minimum(q, d) - 4 * q

P = {name: profit(np.ceil(new["forecast"] * k), new["sold"]).sum() for name, k in {"middle": 1, "smart": factor, "plenty": 1.6}.items()}
round(lo, 2), round(hi, 2), cover, round(level, 2), round(factor, 2), P`
    },
    {
      id: 'ranges-stock-2',
      title: 'Wedding flowers',
      instructions: `<p>For a wedding, one flower too few costs the good name ($200), one too many costs $2. Which quantile do you order?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'About 99%', why: 'Yes. 200 / (200 + 2). A large reserve is cheap here.' },
      { text: '50%', why: 'This would be the middle: too few in every second case.' },
      { text: '80%', why: 'Calculate 200 / 202.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'An "80% range" contained the real value in only 55% of the weeks. What does this mean?', options: ['The range is too wide', 'The range is too narrow, the forecast is too sure of itself', 'That is normal', 'The mean is wrong'], answer: 1, explain: 'Widen it with the errors from the rolling test.' },
    { q: 'One too few costs $6, one too many $2. Which quantile do you order?', options: ['25%', '50%', '75%', '100%'], answer: 2, explain: '6 / (6 + 2).' },
    { q: 'Why are the ranges from the model itself usually too narrow?', options: ['Because of rounding', 'They only count the noise, not that the model itself may be wrong', 'They are always correct', 'Because of the holidays'], answer: 1, explain: 'Measured errors contain both.' }
  ],
  project:
  {
    id: 'ranges-stock-p',
    title: 'Order for next week',
    instructions: `<p>For the 12 best-selling products: how much should Omar order for the next week? The goods go bad after one week (assumption), a missed sale costs the margin (<code>price</code> − <code>cost</code>), a leftover costs <code>cost</code>.</p>
<ol><li><code>W</code>: weekly units per product (as in Lesson 25.5), <code>top</code>: the 12 products with the most units.</li><li>The forecast for a week: the mean of the 8 weeks before. <code>ratio</code> (DataFrame, weeks × 12): <code>W[top] / forecast</code>, without the first 8 weeks.</li><li><code>plan</code>: a DataFrame (index = product_id) with <code>product</code>, <code>forecast</code> (for the week after the end of the data), <code>level</code> (margin / price), <code>order</code>: forecast · quantile of the ratio at <code>level</code>, rounded up.</li><li><code>sim</code>: a DataFrame with the mean weekly profit over the last 26 weeks per product for <code>middle</code> (order the forecast, rounded up) and <code>smart</code> (forecast · quantile, calculated from <b>all weeks before</b> the last 26).</li><li><code>gain</code>: how much more does <code>smart</code> bring per year for all 12 (52 weeks)? <code>explain</code>: explain to Omar why the order is larger than the forecast for all of them, and for which product the most.</li></ol>`,
    kind: 'nb',
    data: ['order_lines', 'orders', 'products'],
    cells: [`import numpy as np, pandas as pd
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv").set_index("product_id")`, ``, `explain = ""`],
    goals: [
    { t: 'Forecast and ratio', py: `f_ = W[top].shift(1).rolling(8).mean(); assert len(top) == 12 and near(ratio.iloc[30].tolist(), (W[top] / f_).iloc[38].tolist(), 1e-3), "<code>W[top].shift(1).rolling(8).mean()</code>"` },
    { t: 'The plan', py: `k_ = top[0]; l_ = (p.price[k_] - p.cost[k_]) / p.price[k_]; assert near(plan.loc[k_, "level"], l_) and near(plan.loc[k_, "forecast"], W[k_].iloc[-8:].mean()) and plan.loc[k_, "order"] == np.ceil(W[k_].iloc[-8:].mean() * ratio[k_].quantile(l_)), "(price − cost) / price, because margin / (margin + cost)"` },
    { t: 'Looking back', py: `k_ = top[2]; f_ = W[k_].shift(1).rolling(8).mean().iloc[-26:]; d_ = W[k_].iloc[-26:]; o_ = np.ceil(f_); assert near(sim.loc[k_, "middle"], (p.price[k_] * np.minimum(o_, d_) - p.cost[k_] * o_).mean(), .01), "price · min(order, demand) − cost · order"` },
    { t: 'Worth it?', py: `assert near(gain, 52 * (sim["smart"] - sim["middle"]).sum(), 1) and gain > 0 and len(explain) > 80, "Sum over the products, times 52"` }
  ],
    hint: 'For the quantile per product: <code>pd.Series({k: ratio[k].iloc[:-26].quantile(level[k]) for k in top})</code>',
    solution: `# %%
import numpy as np, pandas as pd
q = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/orders.csv", parse_dates=["order_date"]), on="order_id")
p = pd.read_csv("data/products.csv").set_index("product_id")
# %%
W = q.pivot_table(index=pd.Grouper(key="order_date", freq="W"), columns="product_id", values="quantity", aggfunc="sum", fill_value=0).iloc[1:-1]
top = W.sum().nlargest(12).index.tolist()
f = W[top].shift(1).rolling(8).mean()
ratio = (W[top] / f).iloc[8:]
price, cost = p["price"][top], p["cost"][top]
level = (price - cost) / price
def factor(r):
    return pd.Series({k: r[k].quantile(level[k]) for k in top})

now = W[top].iloc[-8:].mean()
plan = pd.DataFrame({"product": p["product"][top], "forecast": now, "level": level, "order": np.ceil(now * factor(ratio))})
last, d = f.iloc[-26:], W[top].iloc[-26:]
def weekly(orders):
    return (np.minimum(orders, d) * price - orders * cost).mean()

sim = pd.DataFrame({"middle": weekly(np.ceil(last)), "smart": weekly(np.ceil(last * factor(ratio.iloc[:-26])))})
gain = 52 * (sim["smart"] - sim["middle"]).sum()
print(round(gain))
plan.round(2)
# %%
explain = f"For all 12, the margin is larger than the purchase price: one too few hurts more than one too many, so we order more than the forecast. The reserve is largest for {plan.loc[(plan['order'] / plan['forecast']).idxmax(), 'product']}, with a high margin and very uneven weeks. If the margin were smaller than the cost, we would order less than the forecast. Over a year this brings about \${gain:,.0f} for these 12 products, if leftovers are really worth nothing."`
  }
});
