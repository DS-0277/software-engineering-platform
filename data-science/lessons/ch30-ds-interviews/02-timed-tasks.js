window.LESSONS.push({
  id: 'timed-tasks',
  title: 'pandas and SQL tasks',
  summary: 'Timed tasks, checked by code.',
  sections: [
    {
      heading: 'How such tasks run',
      html: `
<p>You share your screen, get two or three tables and 20 to 40 minutes. What is looked at isn't only the result:</p>
<ol><li><b>Ask before you type:</b> what is one row? Can there be duplicates, gaps? What should happen with ties?</li><li><b>Say the plan</b> in one sentence: "First join, then add up per customer, then rank."</li><li><b>Small steps</b>, and look at each result.</li><li><b>Check aloud:</b> "4 shops, 12 months, so 48 rows. Right."</li><li>Only then make it shorter or faster.</li></ol>
`
    },
    {
      heading: 'Patterns that come again and again',
      html: `
<div class="tbl"><table><tr><th>task</th><th>pandas</th><th>SQL</th></tr><tr><td>the best 2 per group</td><td><code>groupby().rank()</code> or <code>sort_values().groupby().head(2)</code></td><td><code>ROW_NUMBER() OVER (PARTITION BY ...)</code></td></tr><tr><td>compared with the month before</td><td><code>groupby().shift(1)</code></td><td><code>LAG(...) OVER (...)</code></td></tr><tr><td>running total</td><td><code>cumsum()</code></td><td><code>SUM(...) OVER (ORDER BY ...)</code></td></tr><tr><td>customers without an order</td><td><code>merge(how="left", indicator=True)</code></td><td><code>LEFT JOIN ... WHERE o.id IS NULL</code></td></tr><tr><td>days in a row</td><td>date minus running number</td><td>the same: "gaps and islands"</td></tr><tr><td>second purchase within 30 days</td><td><code>groupby().shift(-1)</code></td><td><code>LEAD(...)</code></td></tr><tr><td>each day, also those without orders</td><td><code>reindex</code> / <code>asfreq</code></td><td>a calendar table with <code>LEFT JOIN</code></td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The trick for "days in a row"', kind: 'cell', lang: 'python', code: `import pandas as pd
d = pd.Series(pd.to_datetime(["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-07", "2026-06-08"]))
start = d - pd.to_timedelta(range(len(d)), unit="D")       # equal within one run
print(d.groupby(start).agg(["min", "max", "size"]).to_string(index=False))`, out: [{"k":"text","v":"       min        max  size\n2026-06-01 2026-06-03     3\n2026-06-07 2026-06-08     2\n"}] }
      ]
    },
    {
      heading: 'Python and SQL in the same notebook',
      html: `
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'SQL on DataFrames', kind: 'cell', lang: 'python', code: `import sqlite3
con = sqlite3.connect(":memory:")
pd.read_csv("data/orders.csv").to_sql("orders", con, index=False)
print(pd.read_sql("""
    SELECT shop_id, order_id, discount,
           ROW_NUMBER() OVER (PARTITION BY shop_id ORDER BY discount DESC, order_id) AS place
    FROM orders WHERE order_date >= '2026-06-01'
""", con).query("place == 1").to_string(index=False))`, out: [{"k":"text","v":" shop_id  order_id  discount  place\n       1     26057       0.1      1\n       2     26046       0.1      1\n       3     26152       0.1      1\n       4     26108       0.1      1\n"}] }
      ],
      tip: 'Set a timer. If a task takes longer than 15 minutes, look at the solution, understand it, and do it again tomorrow without help.'
    }
  ],
  exercises: [
    {
      id: 'timed-tasks-1',
      title: 'Against the clock: pandas',
      instructions: `<p>40 minutes. <code>o</code> = orders (only complete ones with a customer), <code>l</code> = order lines, <code>p</code> = products.</p>
<ol><li><code>top2</code>: the two products with the most revenue (quantity · unit_price) <b>per category</b>: a DataFrame with <code>category</code>, <code>product</code>, <code>revenue</code>, sorted by category, then revenue descending.</li><li><code>back</code>: share of the customers who place a second order within 30 days after their <b>first</b> (first order up to 2026-05-31, customers with two orders on the same day count as well).</li><li><code>run</code>: the longest run of consecutive days on which a single customer ordered every day: the number of days.</li><li><code>silent</code>: how many customers from <code>customers.csv</code> have never placed an order (in <code>o</code>)?</li><li><code>grow</code>: per shop: the growth of the number of orders in May 2026 against April 2026 (Series, 0.1 = +10%).</li></ol>`,
      kind: 'nb',
      data: ['orders', 'order_lines', 'products', 'customers'],
      cells: [`import pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"]).query("status == 'complete'").dropna(subset=["customer_id"])
l, p = pd.read_csv("data/order_lines.csv"), pd.read_csv("data/products.csv")
print(o.shape, l.shape, p.shape)`, ``],
      goals: [
      { t: 'The best two per category', py: `r_ = l[l.order_id.isin(o.order_id)].merge(p, on="product_id"); r_["revenue"] = r_.quantity * r_.unit_price; g_ = r_.groupby(["category", "product"]).revenue.sum(); assert len(top2) == 2 * p.category.nunique() and near(top2.revenue.max(), g_.max(), .01) and near(top2.revenue.sum(), g_.groupby("category").nlargest(2).sum(), .01) and top2.category.is_monotonic_increasing, "Only lines of orders in <code>o</code>. <code>sort_values(...).groupby(\\"category\\").head(2)</code>"` },
      { t: 'The second order', py: `z_ = o.sort_values(["customer_id", "order_date", "order_id"]); f_ = z_.groupby("customer_id").order_date.agg(lambda s: (s.iloc[0], s.iloc[1] if len(s) > 1 else pd.NaT)); f_ = pd.DataFrame(f_.tolist(), columns=["a", "b"]); f_ = f_[f_.a <= "2026-05-31"]; assert near(back, ((f_.b - f_.a).dt.days <= 30).mean(), 1e-4), "Per customer: second date minus first date"` },
      { t: 'Days in a row', py: `u_ = o[["customer_id", "order_date"]].drop_duplicates().sort_values(["customer_id", "order_date"]); k_ = u_.order_date - pd.to_timedelta(u_.groupby("customer_id").cumcount(), unit="D"); assert run == u_.groupby([u_.customer_id, k_]).size().max(), "First <code>drop_duplicates()</code>, then date minus <code>cumcount()</code>"` },
      { t: 'Silent, and growth', py: `c_ = pd.read_csv("data/customers.csv"); n_ = lambda m: o[o.order_date.dt.strftime("%Y-%m") == m].groupby("shop_id").size(); assert silent == (~c_.customer_id.isin(o.customer_id)).sum() and near(grow.sort_index().tolist(), (n_("2026-05") / n_("2026-04") - 1).tolist()), "<code>~isin</code>, and May / April − 1"` }
    ],
      hint: '<code>first = z.groupby("customer_id")["order_date"].nth(0)</code> and <code>.nth(1)</code>, or <code>shift(-1)</code> with <code>cumcount() == 0</code>',
      solution: `# %%
import pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"]).query("status == 'complete'").dropna(subset=["customer_id"])
l, p = pd.read_csv("data/order_lines.csv"), pd.read_csv("data/products.csv")
print(o.shape, l.shape, p.shape)
# %%
r = l[l["order_id"].isin(o["order_id"])].merge(p, on="product_id")
r["revenue"] = r["quantity"] * r["unit_price"]
top2 = (r.groupby(["category", "product"], as_index=False)["revenue"].sum()
         .sort_values(["category", "revenue"], ascending=[True, False]).groupby("category").head(2))

z = o.sort_values(["customer_id", "order_date"])
g = z.groupby("customer_id")
first = z.assign(second=g["order_date"].shift(-1))[g.cumcount() == 0]
first = first[first["order_date"] <= "2026-05-31"]
back = ((first["second"] - first["order_date"]).dt.days <= 30).mean()

days = o[["customer_id", "order_date"]].drop_duplicates().sort_values(["customer_id", "order_date"])
start = days["order_date"] - pd.to_timedelta(days.groupby("customer_id").cumcount(), unit="D")
run = days.groupby([days["customer_id"], start]).size().max()

silent = (~pd.read_csv("data/customers.csv")["customer_id"].isin(o["customer_id"])).sum()
n = o.groupby([o["order_date"].dt.strftime("%Y-%m"), "shop_id"]).size().unstack()
grow = n.loc["2026-05"] / n.loc["2026-04"] - 1
print(round(back, 3), run, silent, grow.round(2).to_dict())
top2.head(4)`
    },
    {
      id: 'timed-tasks-2',
      title: 'Before you type',
      instructions: `<p>"Give me the average basket per customer." What do you ask first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Average of the baskets of each customer, or total revenue divided by customers? And do cancelled orders count?"', why: 'Yes. Two readings, two results.' },
      { text: '"How many rows are there?"', why: 'That only matters for the speed.' },
      { text: '"In pandas or SQL?"', why: 'Possible, but not the most important thing.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: '"The best two products per category." What do you ask before you start?', options: ['Nothing, it is clear', 'Best by what: revenue, pieces or margin? And what happens on a tie?', 'Which editor may be used', 'Whether categories are necessary'], answer: 1, explain: 'Questions show that you have done this before.' },
    { q: 'How do you find days in a row?', options: ['With a loop over all days', 'Date minus running number is the same within a run', 'With <code>rank()</code> on the price', 'That isn\'t possible in SQL'], answer: 1, explain: '"Gaps and islands".' },
    { q: 'Which function gives the value of the previous row in SQL?', options: ['<code>PREV()</code>', '<code>LAG(...) OVER (ORDER BY ...)</code>', '<code>SHIFT()</code>', '<code>FIRST()</code>'], answer: 1, explain: 'And <code>LEAD</code> gives the next one.' }
  ],
  project:
  {
    id: 'timed-tasks-p',
    title: 'Against the clock: SQL',
    instructions: `<p>30 minutes, only with SQL. <code>sql(q)</code> runs a query on the tables <code>orders</code>, <code>lines</code>, <code>products</code>, <code>shops</code> and returns a DataFrame. Use complete orders only (<code>status = 'complete'</code>).</p>
<ol><li><code>a</code>: columns <code>month</code> (like <code>2026-01</code>), <code>orders</code>: number of orders per month in 2026, sorted.</li><li><code>b</code>: columns <code>month</code>, <code>orders</code>, <code>change</code>: the same, plus the difference from the month before (<code>LAG</code>; the first is empty).</li><li><code>c</code>: columns <code>shop_id</code>, <code>product_id</code>, <code>pieces</code>: the best-selling product (most pieces) per shop, one row per shop (<code>ROW_NUMBER</code>; on a tie, the smaller <code>product_id</code>).</li><li><code>d</code>: columns <code>order_date</code>, <code>orders</code>, <code>running</code>: orders per day in June 2026, and the running total of the month.</li><li><code>e</code>: one row, column <code>share</code>: share of the orders of 2026 that contain at least one product of the category <code>Pots</code>.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'order_lines', 'products', 'shops'],
    setup: `import sqlite3 as _s, pandas as _p
_c = _s.connect(":memory:")
for _n, _f in [("orders", "data/orders.csv"), ("lines", "data/order_lines.csv"), ("products", "data/products.csv"), ("shops", "data/shops.csv")]: _p.read_csv(_f).to_sql(_n, _c, index=False)
def sql(q): return _p.read_sql(q, _c)`,
    cells: [`sql("SELECT * FROM lines LIMIT 3")`, ``],
    goals: [
    { t: 'Per month', py: `w_ = sql("SELECT substr(order_date, 1, 7) AS month, COUNT(*) AS orders FROM orders WHERE status = 'complete' AND order_date >= '2026-01-01' GROUP BY 1 ORDER BY 1"); assert a.month.tolist() == w_.month.tolist() and a.orders.tolist() == w_.orders.tolist(), "<code>substr(order_date, 1, 7)</code>"` },
    { t: 'Against the month before', py: `assert list(b.columns) == ["month", "orders", "change"] and pd.isna(b.change.iloc[0]) and b.change.iloc[1] == a.orders.iloc[1] - a.orders.iloc[0], "<code>orders - LAG(orders) OVER (ORDER BY month)</code>"` },
    { t: 'The best per shop', py: `w_ = sql("SELECT o.shop_id, l.product_id, SUM(l.quantity) AS pieces FROM lines l JOIN orders o USING (order_id) WHERE o.status = 'complete' GROUP BY 1, 2"); assert len(c) == w_.shop_id.nunique() and sorted(c.pieces.tolist()) == sorted(w_.groupby("shop_id").pieces.max().tolist()), "First add up (WITH), then number, then <code>WHERE place = 1</code>"` },
    { t: 'The running total, and the share', py: `import pandas as pd
assert d.running.iloc[-1] == d.orders.sum() and d.order_date.min() >= "2026-06-01", "<code>SUM(COUNT(*)) OVER (ORDER BY order_date)</code>, or a CTE"
w_ = sql("SELECT COUNT(DISTINCT o.order_id) AS n FROM orders o JOIN lines l USING (order_id) JOIN products p USING (product_id) WHERE o.status = 'complete' AND o.order_date >= '2026-01-01' AND p.category = 'Pots'").n[0] / a.orders.sum(); assert near(e.share[0], w_), "Count each order only once: <code>EXISTS</code> or <code>COUNT(DISTINCT ...)</code>"` }
  ],
    hint: '<code>WITH m AS (SELECT ... GROUP BY 1) SELECT *, LAG(orders) OVER (...) FROM m</code>',
    solution: `# %%
import pandas as pd
sql("SELECT * FROM lines LIMIT 3")
# %%
per_month = "SELECT substr(order_date, 1, 7) AS month, COUNT(*) AS orders FROM orders WHERE status = 'complete' AND order_date >= '2026-01-01' GROUP BY 1"
a = sql(per_month + " ORDER BY month")
b = sql(f"WITH m AS ({per_month}) SELECT month, orders, orders - LAG(orders) OVER (ORDER BY month) AS change FROM m ORDER BY month")
c = sql("""
WITH s AS (
    SELECT o.shop_id, l.product_id, SUM(l.quantity) AS pieces
    FROM lines l JOIN orders o USING (order_id)
    WHERE o.status = 'complete' GROUP BY 1, 2
), r AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY shop_id ORDER BY pieces DESC, product_id) AS place FROM s
)
SELECT shop_id, product_id, pieces FROM r WHERE place = 1 ORDER BY shop_id""")
d = sql("""
WITH t AS (SELECT order_date, COUNT(*) AS orders FROM orders WHERE status = 'complete' AND order_date >= '2026-06-01' GROUP BY 1)
SELECT order_date, orders, SUM(orders) OVER (ORDER BY order_date) AS running FROM t ORDER BY 1""")
e = sql("""
SELECT AVG(EXISTS (SELECT 1 FROM lines l JOIN products p USING (product_id)
                   WHERE l.order_id = o.order_id AND p.category = 'Pots')) AS share
FROM orders o WHERE status = 'complete' AND order_date >= '2026-01-01'""")
print(round(e["share"][0], 3), d["running"].iloc[-1])
b`
  }
});
