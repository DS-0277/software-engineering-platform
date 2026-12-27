window.LESSONS.push({
  id: 'sql-and-pandas',
  title: 'SQL and pandas together',
  summary: 'What to do in the database and what in Python.',
  sections: [
    {
      heading: 'Don\'t carry the whole warehouse home',
      html: `
<p>Often the data sits in a database. Beginners write <code>SELECT * FROM orders</code>, load ten million rows, and then filter in pandas. It is quicker to let the <b>database</b> sort out first and to load only the result.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>read_sql</code> sends a question to the database and gives you a table. The connection <code>con</code> looks different for each database (PostgreSQL, BigQuery, Snowflake), the rest stays the same.</p>
`,
      examples: [
        { caption: 'A small database in the notebook', kind: 'cell', lang: 'python', code: `import sqlite3
import pandas as pd
con = sqlite3.connect("garden.db")
for name in ["orders", "order_lines", "products"]:
    pd.read_csv(f"data/{name}.csv").to_sql(name, con, if_exists="replace", index=False)     # data/orders.csv data/order_lines.csv data/products.csv

pd.read_sql("SELECT status, COUNT(*) AS n FROM orders GROUP BY status", con)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>status</th><th>n</th></tr></thead><tbody><tr><th>0</th><td>cancelled</td><td>136</td></tr><tr><th>1</th><td>complete</td><td>16563</td></tr></tbody></table><small>2 rows × 2 columns</small>"}] }
      ]
    },
    {
      heading: 'Who does what?',
      html: `
<div class="tbl"><table><tr><th>Better in the database</th><th>Better in Python</th></tr><tr><td>choose rows and columns</td><td>charts</td></tr><tr><td>join large tables</td><td>tests, models, simulations</td></tr><tr><td>count and add up per group</td><td>difficult text cleaning</td></tr><tr><td>everything that makes a lot into a little</td><td>everything that you try out again and again</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>36 rows travel over the line. pandas then does what it is good at: turning the table, drawing it.</p>
`,
      examples: [
        { caption: 'Push the work down', kind: 'cell', lang: 'python', code: `query = """
SELECT p.category, substr(o.order_date, 1, 7) AS month,
       SUM(l.quantity * l.unit_price * (1 - o.discount)) AS revenue
FROM order_lines l
JOIN orders o   ON o.order_id = l.order_id
JOIN products p ON p.product_id = l.product_id
WHERE o.status = 'complete' AND o.order_date >= :since
GROUP BY p.category, month
"""
monthly = pd.read_sql(query, con, params={"since": "2026-01-01"})
print(len(monthly), "rows came over, instead of 31,479")
monthly.pivot(index="category", columns="month", values="revenue").round(0)`, out: [{"k":"text","v":"36 rows came over, instead of 31,479\n"},{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th>month</th><th>2026-01</th><th>2026-02</th><th>2026-03</th><th>2026-04</th><th>2026-05</th><th>2026-06</th></tr><tr><th>category</th><th></th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>Care</th><td>948.0</td><td>979.0</td><td>1693.0</td><td>2039.0</td><td>1981.0</td><td>1605.0</td></tr><tr><th>Garden plants</th><td>411.0</td><td>1130.0</td><td>4197.0</td><td>6606.0</td><td>8663.0</td><td>6185.0</td></tr><tr><th>Houseplants</th><td>6682.0</td><td>5959.0</td><td>5912.0</td><td>4535.0</td><td>5780.0</td><td>4826.0</td></tr><tr><th>Pots</th><td>2020.0</td><td>2178.0</td><td>3150.0</td><td>3449.0</td><td>3910.0</td><td>3421.0</td></tr><tr><th>Seeds &amp; bulbs</th><td>1198.0</td><td>1941.0</td><td>2733.0</td><td>2055.0</td><td>1693.0</td><td>543.0</td></tr><tr><th>Tools</th><td>464.0</td><td>702.0</td><td>1541.0</td><td>2127.0</td><td>1607.0</td><td>1234.0</td></tr></tbody></table><small>6 rows × 6 columns</small>"}] }
      ]
    },
    {
      heading: 'Never glue values into the question',
      html: `
<p>See <code>:since</code> and <code>params</code>? Never build the question with an f-string from things that others have typed in. Somebody could type <code>'; DROP TABLE orders; --</code>. With <code>params</code>, the database treats the value as a value, whatever is in it. The placeholder looks different for each database: <code>:name</code>, <code>%(name)s</code> or <code>?</code>.</p>
`,
      tip: 'Save the question next to the result: as a <code>.sql</code> file or in the first cell. "Where does this number come from?" is asked in every meeting.'
    }
  ],
  exercises: [
    {
      id: 'sql-and-pandas-1',
      title: 'Push the work down',
      instructions: `<p><code>con</code> is connected to a database with the tables <code>orders</code>, <code>order_lines</code>, <code>products</code>, <code>shops</code>. Use SQL, and bring over as few rows as possible.</p>
<ol><li><code>per_shop</code>: for each shop <b>name</b> the number of complete orders in 2026. Columns <code>shop</code> and <code>n</code>. Four rows should come over.</li><li><code>best</code>: the five products with the most pieces sold (over all time, all orders), columns <code>product</code> and <code>pieces</code>, best first.</li><li>A function <code>orders_of(customer)</code>: gives back all orders of one customer, with a parameter and not with an f-string.</li></ol>`,
      kind: 'nb',
      data: ['orders', 'order_lines', 'products', 'shops'],
      setup: `import sqlite3 as _q, pandas as _p
con = _q.connect(":memory:")
_p.read_csv("data/orders.csv").to_sql("orders", con, index=False); _p.read_csv("data/order_lines.csv").to_sql("order_lines", con, index=False)
_p.read_csv("data/products.csv").to_sql("products", con, index=False); _p.read_csv("data/shops.csv").to_sql("shops", con, index=False)`,
      cells: [`import pandas as pd
pd.read_sql("SELECT * FROM shops LIMIT 3", con)`, ``],
      goals: [
      { t: 'Orders per shop', py: `O = pd.read_csv("data/orders.csv").merge(pd.read_csv("data/shops.csv"), on="shop_id"); k = O[(O.status == "complete") & (O.order_date >= "2026-01-01")].groupby("shop").size()
assert list(per_shop.columns) == ["shop", "n"] and near(per_shop.sort_values("shop")["n"].values, k.sort_index().values), "<code>JOIN shops s ON s.shop_id = o.shop_id ... GROUP BY s.shop</code>"` },
      { t: 'The five best products', py: `L = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/products.csv"), on="product_id").groupby("product").quantity.sum().nlargest(5)
assert list(best.columns) == ["product", "pieces"] and near(best["pieces"].values, L.values), "<code>SUM(l.quantity) AS pieces ... ORDER BY pieces DESC LIMIT 5</code>"` },
      { t: 'A safe question for one customer', py: `k = pd.read_csv("data/orders.csv"); assert len(orders_of(204)) == (k.customer_id == 204).sum() and len(orders_of("204 OR 1=1")) == 0, "<code>pd.read_sql(\\"SELECT * FROM orders WHERE customer_id = :c\\", con, params={\\"c\\": customer})</code>"` }
    ],
      hint: 'Dates are stored as text here: <code>order_date &gt;= \'2026-01-01\'</code>.',
      solution: `# %%
import pandas as pd
per_shop = pd.read_sql("""
SELECT s.shop, COUNT(*) AS n
FROM orders o JOIN shops s ON s.shop_id = o.shop_id
WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
GROUP BY s.shop""", con)
best = pd.read_sql("""
SELECT p.product, SUM(l.quantity) AS pieces
FROM order_lines l JOIN products p ON p.product_id = l.product_id
GROUP BY p.product ORDER BY pieces DESC LIMIT 5""", con)

def orders_of(customer):
    """All orders of one customer."""
    return pd.read_sql("SELECT * FROM orders WHERE customer_id = :c", con, params={"c": customer})
display(per_shop, best)
len(orders_of(204))`
    },
    {
      id: 'sql-and-pandas-2',
      title: 'Database or Python?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Database', 'Python'],
      items: [
      { text: 'Add up two billion rows per day', bucket: 'Database', why: 'Only a few hundred rows have to travel.' },
      { text: 'Join customers and orders of ten years', bucket: 'Database', why: 'It has indexes for that.' },
      { text: 'Keep only the last 30 days', bucket: 'Database', why: 'Filter as early as possible.' },
      { text: 'A bootstrap with 10,000 repetitions', bucket: 'Python', why: 'SQL isn\'t made for that.' },
      { text: 'Try eight versions of a chart', bucket: 'Python', why: 'With the small table you already have.' },
      { text: 'Fit a regression', bucket: 'Python', why: 'Load the prepared rows, then calculate.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why not <code>SELECT *</code> and filter in pandas?', options: ['pandas can\'t filter', 'Far more data than needed has to travel and be stored', 'SQL is always right', 'It is forbidden'], answer: 1, explain: 'Filter and add up where the data lives.' },
    { q: 'Why <code>params</code> instead of an f-string?', options: ['It looks nicer', 'It is faster', 'Whatever is typed in stays a value and can\'t become a command', 'f-strings don\'t work with SQL'], answer: 2, explain: 'This is called SQL injection, and it is one of the oldest attacks.' },
    { q: 'What belongs into Python rather than the database?', options: ['Counting rows per day', 'Joining two large tables', 'Simulating and fitting models', 'Choosing columns'], answer: 2, explain: 'Bring over the small, prepared table for it.' }
  ],
  project:
  {
    id: 'sql-and-pandas-p',
    title: 'From question to chart',
    instructions: `<p>Tess asks: "How much of our revenue comes from customers who came through Instagram, month by month in 2026?" Do the heavy part in SQL and the rest in pandas.</p>
<ol><li><code>monthly</code>: from <b>one</b> SQL question: <code>month</code> (such as 2026-01), <code>channel</code>, <code>revenue</code>. Complete orders of 2026. Orders without a customer number appear with the channel <code>unknown</code>.</li><li>The question must not bring over more than 60 rows.</li><li><code>share</code>: a Series with the share of Instagram in the <b>whole</b> revenue of each month, unknown ones included.</li><li>A line chart of <code>share</code>.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'order_lines', 'customers'],
    setup: `import sqlite3 as _q, pandas as _p
con = _q.connect(":memory:")
for _t in ["orders", "order_lines", "customers"]: _p.read_csv("data/" + _t + ".csv").to_sql(_t, con, index=False)`,
    cells: [`import pandas as pd
pd.read_sql("SELECT * FROM customers LIMIT 3", con)`, ``],
    goals: [
    { t: 'Revenue per month and channel', py: `O = pd.read_csv("data/orders.csv"); L = pd.read_csv("data/order_lines.csv").merge(O[(O.status == "complete") & (O.order_date >= "2026-01-01")], on="order_id").merge(pd.read_csv("data/customers.csv")[["customer_id", "channel"]], on="customer_id", how="left")
L["channel"] = L.channel.fillna("unknown"); L["r"] = L.quantity * L.unit_price * (1 - L.discount); k = L.groupby([L.order_date.str[:7], "channel"]).r.sum()
assert "unknown" in set(monthly["channel"]), "Use a <code>LEFT JOIN</code> to the customers, and <code>COALESCE(c.channel, 'unknown')</code>."
assert near(monthly.sort_values(["month", "channel"])["revenue"].values, k.sort_index().values, .5), "Quantity times price, minus the discount, added up per month and channel."` },
    { t: 'Few rows travel', py: `assert len(monthly) <= 60 and used("GROUP BY"), "Let the database add up."` },
    { t: 'The share of Instagram', py: `O = pd.read_csv("data/orders.csv"); L = pd.read_csv("data/order_lines.csv").merge(O[(O.status == "complete") & (O.order_date >= "2026-01-01")], on="order_id").merge(pd.read_csv("data/customers.csv")[["customer_id", "channel"]], on="customer_id", how="left")
k = (L.quantity * L.unit_price * (1 - L.discount)).groupby([L.order_date.str[:7], L.channel.fillna("unknown")]).sum()
assert near(share.sort_index().values, (k.unstack()["Instagram"] / k.unstack().sum(axis=1)).values, .001), "Pivot by channel, then divide by the sum of the row."` },
    { t: 'A line', py: `assert axes and axes[0].lines, "<code>share.plot(marker=\\"o\\")</code>"` }
  ],
    hint: '<code>substr(o.order_date, 1, 7) AS month</code>',
    solution: `# %%
import pandas as pd
monthly = pd.read_sql("""
SELECT substr(o.order_date, 1, 7) AS month, COALESCE(c.channel, 'unknown') AS channel,
       SUM(l.quantity * l.unit_price * (1 - o.discount)) AS revenue
FROM order_lines l
JOIN orders o ON o.order_id = l.order_id
LEFT JOIN customers c ON c.customer_id = o.customer_id
WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
GROUP BY month, 2""", con)
wide = monthly.pivot(index="month", columns="channel", values="revenue")
share = wide["Instagram"] / wide.sum(axis=1)
share.plot(marker="o", title="Share of revenue from Instagram customers");`
  }
});
