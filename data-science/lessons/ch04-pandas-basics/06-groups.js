window.LESSONS.push({
  id: 'groups',
  title: 'Groups',
  summary: 'Split, apply, combine, with named results.',
  sections: [
    {
      heading: 'Sort onto tables, count each table, put it together',
      html: `
<p>Nearly every question in a company contains "per": sales <b>per</b> shop, returns <b>per</b> product. In pandas this is <code>groupby</code>, and it always runs in three steps.</p>
<div class="ds-slot" data-i="0"></div>
<ol><li><b>Split</b>: the rows are sorted onto tables, one for each category.</li><li><b>Apply</b>: the mean is worked out on each table.</li><li><b>Combine</b>: the results become a new table, with the category as its index.</li></ol>
`,
      examples: [
        { caption: 'One line, three steps', kind: 'cell', lang: 'python', code: `import pandas as pd
products = pd.read_csv("data/products.csv")
products.groupby("category")["price"].mean().round(2)`, out: [{"k":"text","v":"category\nCare              7.80\nGarden plants    15.92\nHouseplants      19.40\nPots             17.40\nSeeds & bulbs     3.52\nTools            13.00\nName: price, dtype: float64\n"}] }
      ]
    },
    {
      heading: 'Several numbers, with names',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>This is the form to get used to. Every result gets a name you can understand, and <code>as_index=False</code> keeps the category as a normal column.</p>
<p><code>size</code> counts rows, <code>count</code> counts values that aren't missing, <code>nunique</code> counts different values. Three words that are often mixed up.</p>
`,
      examples: [
        { caption: 'Named results: name = (column, function)', kind: 'cell', lang: 'python', code: `overview = products.groupby("category", as_index=False).agg(
    products=("product", "size"),
    average=("price", "mean"),
    dearest=("price", "max"),
    suppliers=("supplier", "nunique"),
)
overview.round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>category</th><th>products</th><th>average</th><th>dearest</th><th>suppliers</th></tr></thead><tbody><tr><th>0</th><td>Care</td><td>4</td><td>7.80</td><td>11.0</td><td>2</td></tr><tr><th>1</th><td>Garden plants</td><td>8</td><td>15.92</td><td>65.0</td><td>3</td></tr><tr><th>2</th><td>Houseplants</td><td>10</td><td>19.40</td><td>48.0</td><td>3</td></tr><tr><th>3</th><td>Pots</td><td>5</td><td>17.40</td><td>34.0</td><td>1</td></tr><tr><th>4</th><td>Seeds &amp; bulbs</td><td>6</td><td>3.52</td><td>5.5</td><td>2</td></tr><tr><th>5</th><td>Tools</td><td>4</td><td>13.00</td><td>19.5</td><td>1</td></tr></tbody></table><small>6 rows × 5 columns</small>"}] }
      ]
    },
    {
      heading: 'Those without a group',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>groupby</code> leaves out rows whose group is missing, without a message. 4,854 orders were paid in a shop without a customer card. If you add up "sales per customer", they are gone.</p>
`,
      examples: [
        { caption: 'Where are the missing ones?', kind: 'cell', lang: 'python', code: `orders = pd.read_csv("data/orders.csv")
print(len(orders), orders.groupby("customer_id").size().sum(), orders.groupby("customer_id", dropna=False).size().sum())`, out: [{"k":"text","v":"16699 11845 16699\n"}] }
      ],
      tip: 'Check: do the sums of the groups add up to the total of the whole table? One line, and you find lost rows at once.'
    }
  ],
  exercises: [
    {
      id: 'groups-1',
      title: 'Per variety, per bed',
      instructions: `<ol><li><code>by_variety</code>: one row per <code>variety</code> with the columns <code>plants</code> (number), <code>average</code> and <code>best</code> (mean and maximum of <code>yield_kg</code>). The variety stays a normal column.</li><li><code>feed_table</code>: the mean yield for each combination of <code>variety</code> and <code>feed_g</code>, with the varieties as rows and the feeds as columns. <code>unstack</code> helps.</li><li><code>complete</code>: <code>True</code> if the plants of the groups add up to all plants.</li></ol>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")`, ``],
      goals: [
      { t: 'One row per variety, with names', py: `T = pd.read_csv("data/tomatoes.csv").groupby("variety", as_index=False).agg(plants=("plant", "size"), average=("yield_kg", "mean"), best=("yield_kg", "max"))
assert list(by_variety.columns) == ["variety", "plants", "average", "best"], "Four columns: variety, plants, average, best. <code>as_index=False</code> keeps the first one."
assert same(by_variety, T), "Named results: <code>average=(\\"yield_kg\\", \\"mean\\")</code>."` },
      { t: 'A table of varieties and feeds', py: `T = pd.read_csv("data/tomatoes.csv").groupby(["variety", "feed_g"])["yield_kg"].mean().unstack()
assert feed_table.shape == (3, 4) and near(feed_table.values, T.values), "<code>groupby([\\"variety\\", \\"feed_g\\"])[\\"yield_kg\\"].mean().unstack()</code>"` },
      { t: 'Nothing got lost', py: `assert bool(complete) is True and used("sum"), "Compare the sum of <code>plants</code> with <code>len(tomatoes)</code>."` }
    ],
      hint: '<code>unstack()</code> turns the inner level of the index into columns.',
      solution: `# %%
import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
# %%
by_variety = tomatoes.groupby("variety", as_index=False).agg(plants=("plant", "size"), average=("yield_kg", "mean"), best=("yield_kg", "max"))
feed_table = tomatoes.groupby(["variety", "feed_g"])["yield_kg"].mean().unstack()
complete = by_variety["plants"].sum() == len(tomatoes)
display(by_variety, feed_table.round(2))
complete`
    },
    {
      id: 'groups-2',
      title: 'The average of averages',
      instructions: `<p>Three shops have an average order of $20, $30 and $40. What is the average order of the whole company?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'That can\'t be said without the number of orders.', why: 'Right. Add up the money and the orders first, then divide. Never average averages.' },
      { text: '$40, the largest counts.', why: 'No.' },
      { text: '$30.', why: 'Only if all shops have the same number of orders.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What are the three steps of <code>groupby</code>?', options: ['Load, clean, save', 'Split, apply, combine', 'Sort, filter, count', 'Select, join, order'], answer: 1, explain: 'Onto tables, one result per table, back together.' },
    { q: 'A column has 10 rows, 2 of them empty, and 3 different values. What does <code>count</code> give?', options: ['10', '8', '3', '2'], answer: 1, explain: '<code>size</code> gives 10, <code>count</code> 8, <code>nunique</code> 3.' },
    { q: 'What does <code>groupby("customer_id")</code> do with rows without a customer number?', options: ['It puts them into a group called 0', 'It stops with an error', 'It leaves them out without a message', 'It adds them to the first group'], answer: 2, explain: '<code>dropna=False</code> keeps them as a group of their own.' }
  ],
  project:
  {
    id: 'groups-p',
    title: 'The month in one table',
    instructions: `<p>Rosa wants one table for June 2026.</p>
<ol><li><code>june</code>: one row per shop <b>name</b> with the columns <code>orders</code>, <code>customers</code> (different ones), <code>revenue</code> and <code>per_order</code>, sorted by revenue, highest first. The table <code>m</code> already has one row for each order line, with the shop and the <code>money</code>. Take only the status <code>complete</code>.</li><li><code>no_card</code>: the share of June orders without a customer number, for each shop, as a Series.</li><li><code>ok</code>: <code>True</code> if the revenue of the four shops adds up to the revenue of all June lines.</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv", parse_dates=["order_date"]); _l = _p.read_csv("data/order_lines.csv"); _s = _p.read_csv("data/shops.csv")
m = _l.merge(_o, on="order_id").merge(_s[["shop_id", "shop"]], on="shop_id"); m["money"] = (m.quantity * m.unit_price * (1 - m.discount)).round(2)
m = m[["order_id", "order_date", "shop", "customer_id", "status", "product_id", "quantity", "money"]]`,
    cells: [`import pandas as pd
m.head()`, ``],
    goals: [
    { t: 'One row per shop', py: `j = m[(m.order_date >= "2026-06-01") & (m.order_date < "2026-07-01") & (m.status == "complete")]
t = j.groupby("shop", as_index=False).agg(orders=("order_id", "nunique"), customers=("customer_id", "nunique"), revenue=("money", "sum")); t["per_order"] = t.revenue / t.orders; t = t.sort_values("revenue", ascending=False)
J = june if "shop" in june.columns else june.reset_index()
assert list(J.columns) == ["shop", "orders", "customers", "revenue", "per_order"], "Five columns in this order: shop, orders, customers, revenue, per_order."
assert near(J["orders"], t["orders"]), "One order has several lines. Count <b>different</b> order numbers with <code>nunique</code>, and only complete orders of June."
assert same(J, t), "Revenue is the sum of <code>money</code>. Per order: revenue divided by orders. Sort by revenue."` },
    { t: 'Orders without a card', py: `j = m[(m.order_date >= "2026-06-01") & (m.order_date < "2026-07-01") & (m.status == "complete")].drop_duplicates("order_id")
t = j.customer_id.isna().groupby(j.shop).mean()
assert near(no_card.sort_index().values, t.sort_index().values), "First one row per order (<code>drop_duplicates(\\"order_id\\")</code>), then the share of gaps per shop."` },
    { t: 'The totals agree', py: `assert bool(ok) is True, "Compare the sum of the four shops with the sum of all June lines. Rounding: compare with a tolerance."` }
  ],
    hint: '<code>june_lines["customer_id"].isna().groupby(june_lines["shop"]).mean()</code> works for any condition.',
    solution: `# %%
import pandas as pd
lines = m[(m["order_date"] >= "2026-06-01") & (m["order_date"] < "2026-07-01") & (m["status"] == "complete")]
june = lines.groupby("shop", as_index=False).agg(orders=("order_id", "nunique"), customers=("customer_id", "nunique"), revenue=("money", "sum"))
june["per_order"] = june["revenue"] / june["orders"]
june = june.sort_values("revenue", ascending=False)
june
# %%
one = lines.drop_duplicates("order_id")
no_card = one["customer_id"].isna().groupby(one["shop"]).mean()
ok = abs(june["revenue"].sum() - lines["money"].sum()) < 0.01
no_card, ok`
  }
});
