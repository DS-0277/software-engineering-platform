window.LESSONS.push({
  id: 'groups-in-depth',
  title: 'Groups in depth',
  summary: 'transform, filter, several keys, custom functions.',
  sections: [
    {
      heading: 'Give each row the number of its group',
      html: `
<p><code>agg</code> makes one row out of each group. Often you need the opposite: every row keeps its place and <b>gets the result of its group written beside it</b>. That is <code>transform</code>.</p>
<div class="ds-slot" data-i="0"></div>
<p>Is 24 dollars a lot? For a tool yes, for a houseplant less so. Dividing by the average of its own group makes unequal things comparable.</p>
`,
      examples: [
        { caption: 'Compared with its own category', kind: 'cell', lang: 'python', code: `import pandas as pd
products = pd.read_csv("data/products.csv")
products["average"] = products.groupby("category")["price"].transform("mean")
products["ratio"] = products["price"] / products["average"]
products.nlargest(4, "ratio")[["product", "category", "price", "average", "ratio"]].round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>category</th><th>price</th><th>average</th><th>ratio</th></tr></thead><tbody><tr><th>16</th><td>Japanese maple</td><td>Garden plants</td><td>65.0</td><td>15.92</td><td>4.08</td></tr><tr><th>9</th><td>Olive tree</td><td>Houseplants</td><td>48.0</td><td>19.40</td><td>2.47</td></tr><tr><th>28</th><td>Plant stand</td><td>Pots</td><td>34.0</td><td>17.40</td><td>1.95</td></tr><tr><th>18</th><td>Tulip bulbs</td><td>Seeds &amp; bulbs</td><td>5.5</td><td>3.52</td><td>1.56</td></tr></tbody></table><small>4 rows × 5 columns</small>"}] }
      ]
    },
    {
      heading: 'Keep or drop whole groups',
      html: `
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Only suppliers with at least six products', kind: 'cell', lang: 'python', code: `big = products.groupby("supplier").filter(lambda g: len(g) >= 6)
print(products["supplier"].nunique(), "suppliers,", big["supplier"].nunique(), "of them with six or more products")`, out: [{"k":"text","v":"5 suppliers, 4 of them with six or more products\n"}] }
      ]
    },
    {
      heading: 'The first, the last, the nth of each group',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Sort first, then <code>groupby(...).head(2)</code>. <code>cumcount()</code> numbers the rows within each group, starting at 0. This way you find the first order of each customer.</p>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'The two dearest of each category', kind: 'cell', lang: 'python', code: `(products.sort_values("price", ascending=False)
         .groupby("category").head(2)
         .sort_values(["category", "price"], ascending=[True, False])[["category", "product", "price"]].head(6))`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>category</th><th>product</th><th>price</th></tr></thead><tbody><tr><th>36</th><td>Care</td><td>Moisture meter</td><td>11.0</td></tr><tr><th>33</th><td>Care</td><td>Potting soil 20 l</td><td>8.0</td></tr><tr><th>16</th><td>Garden plants</td><td>Japanese maple</td><td>65.0</td></tr><tr><th>12</th><td>Garden plants</td><td>Climbing rose</td><td>19.0</td></tr><tr><th>9</th><td>Houseplants</td><td>Olive tree</td><td>48.0</td></tr><tr><th>0</th><td>Houseplants</td><td>Monstera</td><td>24.0</td></tr></tbody></table><small>6 rows × 3 columns</small>"}] },
        { caption: 'Which order of this customer is it?', kind: 'cell', lang: 'python', code: `orders = pd.read_csv("data/orders.csv").dropna(subset=["customer_id"]).sort_values("order_date")
orders["nth"] = orders.groupby("customer_id").cumcount() + 1
print((orders["nth"] == 1).sum(), "first orders,", (orders["nth"] > 1).sum(), "repeat orders")`, out: [{"k":"text","v":"2938 first orders, 8907 repeat orders\n"}] }
      ]
    },
    {
      heading: 'Your own function',
      html: `
<p><code>agg</code> also takes a function of yours. It gets the values of one group, one group after the other:</p>
<div class="ds-slot" data-i="0"></div>
<p>Such functions are far slower than the built-in ones, because Python is called once for each group. For 6 groups that is no problem, for 600,000 it is.</p>
`,
      examples: [
        { caption: 'The distance between the middle values', kind: 'cell', lang: 'python', code: `def spread(x):
    """from the lower to the upper quarter"""
    return x.quantile(0.75) - x.quantile(0.25)

products.groupby("category")["price"].agg(["median", spread]).round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>median</th><th>spread</th></tr><tr><th>category</th><th></th><th></th></tr></thead><tbody><tr><th>Care</th><td>7.40</td><td>2.30</td></tr><tr><th>Garden plants</th><td>8.75</td><td>13.10</td></tr><tr><th>Houseplants</th><td>18.75</td><td>8.62</td></tr><tr><th>Pots</th><td>14.00</td><td>9.00</td></tr><tr><th>Seeds &amp; bulbs</th><td>3.05</td><td>2.10</td></tr><tr><th>Tools</th><td>12.75</td><td>9.50</td></tr></tbody></table><small>6 rows × 2 columns</small>"}] }
      ],
      tip: '<code>transform</code> for the row, <code>agg</code> for the group. If the result should have as many rows as the table you started with, it is <code>transform</code>.'
    }
  ],
  exercises: [
    {
      id: 'groups-in-depth-1',
      title: 'Fair comparisons',
      instructions: `<p>Harbour Street sells more than Station Road. This says little about a single day. Compare each day with its own shop.</p>
<p><code>d</code> has one row per shop and day, with the <code>sales</code>.</p>
<ol><li><code>typical</code>: a new column with the <b>median</b> sales of the same shop.</li><li><code>index</code>: a new column with sales divided by <code>typical</code>.</li><li><code>best3</code>: the three best days of each shop by <code>index</code>.</li><li><code>quiet</code>: only the shops whose median is under 100, all their rows. Use <code>filter</code>.</li></ol>`,
      kind: 'nb',
      data: ['orders'],
      setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv"); _l = _p.read_csv("data/order_lines.csv"); _s = _p.read_csv("data/shops.csv")
_m = _l.merge(_o[(_o.status == "complete") & (_o.order_date >= "2026-01-01")], on="order_id").merge(_s[["shop_id", "shop"]], on="shop_id"); _m["money"] = _m.quantity * _m.unit_price * (1 - _m.discount)
d = _m.groupby(["shop", "order_date"], as_index=False)["money"].sum().round(2).rename(columns={"money": "sales", "order_date": "date"})`,
      cells: [`import pandas as pd
d.groupby("shop")["sales"].describe().round(0)`, ``],
      goals: [
      { t: 'The typical day of the shop', py: `assert near(d["typical"], d.groupby("shop")["sales"].transform("median")), "<code>groupby(\\"shop\\")[\\"sales\\"].transform(\\"median\\")</code>"` },
      { t: 'Compared with it', py: `assert near(d["index"], d["sales"] / d.groupby("shop")["sales"].transform("median")), "Sales divided by <code>typical</code>."` },
      { t: 'Three best days per shop', py: `assert len(best3) == 3 * d["shop"].nunique() and near(best3["index"].sort_values().values, d.sort_values("index").groupby("shop").tail(3)["index"].sort_values().values), "Sort by <code>index</code>, then <code>groupby(\\"shop\\").head(3)</code>."` },
      { t: 'Only the quiet shops', py: `M = d.groupby("shop")["sales"].median()
assert set(quiet["shop"]) == set(M[M < 100].index) and len(quiet) == d["shop"].isin(M[M < 100].index).sum(), "<code>d.groupby(\\"shop\\").filter(lambda g: g[\\"sales\\"].median() &lt; 100)</code>"` }
    ],
      hint: '<code>d.index</code> is already the name of the row labels. Use the brackets: <code>d["index"]</code>.',
      solution: `# %%
import pandas as pd
d["typical"] = d.groupby("shop")["sales"].transform("median")
d["index"] = d["sales"] / d["typical"]
best3 = d.sort_values("index", ascending=False).groupby("shop").head(3)
quiet = d.groupby("shop").filter(lambda g: g["sales"].median() < 100)
print(quiet["shop"].unique())
best3.sort_values(["shop", "index"])`
    },
    {
      id: 'groups-in-depth-2',
      title: 'agg, transform or filter?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['agg', 'transform', 'filter'],
      items: [
      { text: 'The total sales of each shop', bucket: 'agg', why: 'One row per shop.' },
      { text: 'The number of different customers per month', bucket: 'agg', why: 'One row per month.' },
      { text: 'Each order\'s share of its month\'s sales', bucket: 'transform', why: 'Every order keeps its row.' },
      { text: 'Fill a gap with the median of the same category', bucket: 'transform', why: 'Each row gets the number of its group.' },
      { text: 'Only customers with at least three orders, with all their orders', bucket: 'filter', why: 'Whole groups stay or go.' },
      { text: 'Drop beds with fewer than ten plants', bucket: 'filter', why: 'The same.' }
    ]
    }
  ],
  quiz: [
    { q: 'The result of <code>transform</code> has how many rows?', options: ['One per group', 'As many as the original table', 'Always one', 'Half of them'], answer: 1, explain: 'That is why you can put it straight into a new column.' },
    { q: 'How do you get the two dearest products of each category?', options: ['<code>groupby("category").max()</code>', '<code>nlargest(2, "price")</code>', 'Sort by price, then <code>groupby("category").head(2)</code>', '<code>groupby("category").transform("max")</code>'], answer: 2, explain: '<code>nlargest</code> alone gives the two dearest of all.' },
    { q: 'When is a function of your own in <code>agg</code> a bad idea?', options: ['Always', 'With text columns', 'With very many groups, because it is slow', 'With fewer than ten groups'], answer: 2, explain: 'Look for a built-in function first.' }
  ],
  project:
  {
    id: 'groups-in-depth-p',
    title: 'The second order',
    instructions: `<p>A customer who orders a second time usually stays. Find out how quickly this happens.</p>
<ol><li><code>nth</code>: a new column in <code>orders</code>: the number of this order for its customer (1, 2, 3 …), by date. For orders on the same day the <code>order_id</code> decides.</li><li><code>first</code> and <code>second</code>: Series with the date of the first and the second order, <code>customer_id</code> as index.</li><li><code>came_back</code>: the share of all customers who have a second order.</li><li><code>days</code>: the median number of days between the first and the second order.</li><li><code>by_channel</code>: <code>came_back</code> for each channel, highest first.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'customers'],
    cells: [`import pandas as pd
orders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
orders = orders[orders["status"] == "complete"].dropna(subset=["customer_id"])
customers = pd.read_csv("data/customers.csv")`, ``],
    goals: [
    { t: 'The number of the order', py: `T = orders.sort_values(["customer_id", "order_date", "order_id"]); n = T.groupby("customer_id").cumcount() + 1
assert near(orders.set_index("order_id")["nth"].sort_index().values, pd.Series(n.values, index=T.order_id).sort_index().values), "Sort by date and order number, then <code>cumcount() + 1</code>."` },
    { t: 'First and second order', py: `T = orders.sort_values(["order_date", "order_id"]); f = T.groupby("customer_id")["order_date"].nth(0)
assert len(first) == orders["customer_id"].nunique() and len(second) == (orders.groupby("customer_id").size() >= 2).sum(), "<code>orders[orders[\\"nth\\"] == 1].set_index(\\"customer_id\\")[\\"order_date\\"]</code>"` },
    { t: 'Who came back', py: `assert near(came_back, (orders.groupby("customer_id").size() >= 2).mean()), "The number of second orders divided by the number of first ones."` },
    { t: 'The typical wait', py: `T = orders.sort_values(["customer_id", "order_date", "order_id"]); g = T.groupby("customer_id")["order_date"]; w = (T["order_date"] - g.shift(1))[g.cumcount() == 1].dt.days
assert near(days, w.median()), "Subtract the two Series: pandas finds the partners by the customer number."` },
    { t: 'By channel', py: `k = (orders.groupby("customer_id").size() >= 2).rename("b").reset_index().merge(customers, on="customer_id").groupby("channel")["b"].mean().sort_values(ascending=False)
assert near(by_channel.values, k.values), "<code>customers.set_index(\\"customer_id\\")[\\"channel\\"]</code> gives the channel of each customer. Only customers with at least one order."` }
  ],
    hint: '<code>(second - first).dt.days</code> works at once, because both have the same index. Customers without a second order become <code>NaN</code>, and <code>isin(second.index)</code> tells who came back.',
    solution: `# %%
import pandas as pd
orders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
orders = orders[orders["status"] == "complete"].dropna(subset=["customer_id"])
customers = pd.read_csv("data/customers.csv")
# %%
orders = orders.sort_values(["customer_id", "order_date", "order_id"])
orders["nth"] = orders.groupby("customer_id").cumcount() + 1
first = orders[orders["nth"] == 1].set_index("customer_id")["order_date"]
second = orders[orders["nth"] == 2].set_index("customer_id")["order_date"]
came_back = len(second) / len(first)
days = (second - first).dt.days.median()
came_back, days
# %%
channel = customers.set_index("customer_id")["channel"].reindex(first.index)
back = pd.Series(first.index.isin(second.index), index=first.index)
by_channel = back.groupby(channel).mean().sort_values(ascending=False)
by_channel`
  }
});
