window.LESSONS.push({
  id: 'selecting',
  title: 'Selecting',
  summary: 'Columns, loc, iloc, conditions and query.',
  sections: [
    {
      heading: 'Three questions, three tools',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>loc</code> uses the labels, <code>iloc</code> the places. One detail to remember: <code>iloc[0:3]</code> leaves out the end, as everywhere in Python. <code>loc["a":"c"]</code> <b>includes</b> it.</p>
`,
      examples: [
        { caption: 'Which columns? By label? By place?', kind: 'cell', lang: 'python', code: `import pandas as pd
products = pd.read_csv("data/products.csv").set_index("product")
print(products[["category", "price"]].head(2))        # columns
print(products.loc["Lavender", "price"])              # by label
print(products.iloc[0, 3])                            # by place: first row, fourth column`, out: [{"k":"text","v":"                category  price\nproduct                        \nMonstera     Houseplants   24.0\nSnake plant  Houseplants   18.0\n6.5\n24.0\n"}] }
      ]
    },
    {
      heading: 'Conditions',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Put together with <code>&amp;</code> (and), <code>|</code> (or) and <code>~</code> (not), with brackets around every condition. Some helpers make it shorter:</p>
<ul><li><code>products["category"].isin(["Pots", "Tools"])</code>: one of several values.</li><li><code>products["price"].between(5, 10)</code>: both borders included.</li><li><code>products["supplier"].str.startswith("R")</code>: for text.</li></ul>
<div class="ds-slot" data-i="1"></div>
<p><code>query</code> is easier to read when conditions get long. A variable from Python is written with <code>@</code>.</p>
`,
      examples: [
        { caption: 'Houseplants under 15 dollars', kind: 'cell', lang: 'python', code: `cheap = products[(products["category"] == "Houseplants") & (products["price"] < 15)]
cheap[["supplier", "price"]]`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>supplier</th><th>price</th></tr><tr><th>product</th><th></th><th></th></tr></thead><tbody><tr><th>Boston fern</th><td>Fernhill</td><td>12.5</td></tr><tr><th>Pothos</th><td>Fernhill</td><td>9.5</td></tr><tr><th>Mini cactus</th><td>Lindqvist</td><td>4.5</td></tr></tbody></table><small>3 rows × 2 columns</small>"}] },
        { caption: 'The same as a sentence', kind: 'cell', lang: 'python', code: `limit = 5
products.query("category == 'Pots' and price < @limit")`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product_id</th><th>category</th><th>supplier</th><th>price</th><th>cost</th></tr><tr><th>product</th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>Clay pot, small</th><td>25</td><td>Pots</td><td>Kiln &amp; Co</td><td>4.0</td><td>1.5</td></tr></tbody></table><small>1 rows × 5 columns</small>"}] }
      ]
    },
    {
      heading: 'One row, or a table with one row?',
      html: `
<p><code>products.loc["Lavender"]</code> gives a Series, the row standing on its end. <code>products.loc[["Lavender"]]</code> with double brackets gives a table with one row. If something complains about a Series where you expected a table, look for the missing pair of brackets.</p>
`,
      tip: '<code>df.loc[condition, "column"]</code> does both at once: choose rows and a column. This is also the only safe way to change some of the values, as the next lesson shows.'
    }
  ],
  exercises: [
    {
      id: 'selecting-1',
      title: 'Find the right rows',
      instructions: `<ol><li><code>pots</code>: all products of the category <code>Pots</code>.</li><li><code>mid</code>: all products with a price from 10 to 20, both included.</li><li><code>fernhill_cheap</code>: the products of the supplier <code>Fernhill</code> under 4 dollars. Only the columns <code>product</code> and <code>price</code>.</li><li><code>not_plants</code>: how many products are neither <code>Houseplants</code> nor <code>Garden plants</code>?</li></ol>`,
      kind: 'nb',
      data: ['products'],
      cells: [`import pandas as pd
products = pd.read_csv("data/products.csv")
products["category"].unique()`, ``],
      goals: [
      { t: 'The pots', py: `T = pd.read_csv("data/products.csv")
assert same(pots, T[T.category == "Pots"], order=False), "<code>products[products[\\"category\\"] == \\"Pots\\"]</code>"` },
      { t: 'From 10 to 20', py: `T = pd.read_csv("data/products.csv")
assert same(mid, T[T.price.between(10, 20)], order=False), "<code>.between(10, 20)</code> includes both borders."` },
      { t: 'Cheap things from Fernhill', py: `T = pd.read_csv("data/products.csv")
assert same(fernhill_cheap, T.loc[(T.supplier == "Fernhill") & (T.price < 4), ["product", "price"]], order=False), "Rows and columns in one go: <code>products.loc[condition, [\\"product\\", \\"price\\"]]</code>"` },
      { t: 'Neither the one nor the other', py: `T = pd.read_csv("data/products.csv")
assert not_plants == (~T.category.isin(["Houseplants", "Garden plants"])).sum(), "<code>~products[\\"category\\"].isin([...])</code>, then count."` }
    ],
      hint: 'The sum of a condition counts the rows that are true.',
      solution: `# %%
import pandas as pd
products = pd.read_csv("data/products.csv")
# %%
pots = products[products["category"] == "Pots"]
mid = products[products["price"].between(10, 20)]
fernhill_cheap = products.loc[(products["supplier"] == "Fernhill") & (products["price"] < 4), ["product", "price"]]
not_plants = (~products["category"].isin(["Houseplants", "Garden plants"])).sum()
display(fernhill_cheap)
not_plants`
    },
    {
      id: 'selecting-2',
      title: 'What about the gaps?',
      instructions: `<p><code>orders[orders["customer_id"] != 204]</code> should give all orders except those of customer 204. What happens to orders without a customer number?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'They are left out, because a comparison with a gap is unknown.', why: 'SQL works like this, pandas with <code>float64</code> doesn\'t.' },
      { text: 'There is an error.', why: 'No message at all.' },
      { text: 'They are included, because a gap is not equal to 204.', why: 'Yes. With <code>== 204</code>, they are left out. In SQL it is the other way round: there <code>&lt;&gt; 204</code> drops the gaps.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>loc</code> and <code>iloc</code>?', options: ['<code>loc</code> is for columns, <code>iloc</code> for rows', '<code>loc</code> uses labels, <code>iloc</code> uses places', '<code>iloc</code> is older', 'None'], answer: 1, explain: 'i for integer: the place as a whole number.' },
    { q: 'How do you pick rows where the price is under 5 <b>or</b> above 50?', options: ['<code>df[df.price &lt; 5 or df.price &gt; 50]</code>', '<code>df[df.price &lt; 5 &amp; df.price &gt; 50]</code>', '<code>df[(df.price &lt; 5) | (df.price &gt; 50)]</code>', '<code>df[df.price &lt; 5, df.price &gt; 50]</code>'], answer: 2, explain: '<code>|</code> means or, and each condition needs its brackets.' },
    { q: 'What does <code>df.loc["b":"d"]</code> include?', options: ['b and c', 'b, c and d', 'Only b', 'c and d'], answer: 1, explain: 'With labels the end is included. With <code>iloc</code> it isn\'t.' }
  ],
  project:
  {
    id: 'selecting-p',
    title: 'Which orders need a call?',
    instructions: `<p>Milo wants to call the customers whose online order has not arrived. Give him the list.</p>
<ol><li><code>open_orders</code>: orders of the online shop (<code>shop_id</code> 4) with the status <code>complete</code>, placed on or after 1 June 2026, that have no delivery date.</li><li><code>late</code>: online orders placed in 2026 that took <b>more than 6 days</b> to arrive.</li><li><code>share_late</code>: the share of late ones among all online orders of 2026 that have arrived.</li><li><code>call</code>: from <code>late</code>, the ten with the longest wait, with the columns <code>order_id</code>, <code>customer_id</code> and <code>days</code>.</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import pandas as pd
orders = pd.read_csv("data/orders.csv", parse_dates=["order_date", "delivered"])
orders["days"] = (orders["delivered"] - orders["order_date"]).dt.days
orders["status"].value_counts()`, ``],
    goals: [
    { t: 'Not arrived yet', py: `O = pd.read_csv("data/orders.csv", parse_dates=["order_date", "delivered"])
assert same(open_orders[["order_id"]], O.loc[(O.shop_id == 4) & (O.status == "complete") & (O.order_date >= "2026-06-01") & O.delivered.isna(), ["order_id"]], order=False), "Four conditions. A missing date is found with <code>.isna()</code>."` },
    { t: 'The late ones of 2026', py: `O = pd.read_csv("data/orders.csv", parse_dates=["order_date", "delivered"]); O["days"] = (O.delivered - O.order_date).dt.days
assert same(late[["order_id"]], O.loc[(O.shop_id == 4) & (O.order_date >= "2026-01-01") & (O.days > 6), ["order_id"]], order=False), "Online, in 2026, more than 6 days."` },
    { t: 'The share', py: `O = pd.read_csv("data/orders.csv", parse_dates=["order_date", "delivered"]); O["days"] = (O.delivered - O.order_date).dt.days; k = O[(O.shop_id == 4) & (O.order_date >= "2026-01-01") & O.days.notna()]
assert near(share_late, (k.days > 6).mean()), "Divide by the online orders of 2026 that have a delivery date."` },
    { t: 'Ten to call', py: `assert len(call) == 10 and list(call.columns) == ["order_id", "customer_id", "days"] and call["days"].min() >= late["days"].nlargest(10).min(), "<code>late.nlargest(10, \\"days\\")[[...]]</code>"` }
  ],
    hint: 'Store the online orders of 2026 as a table of their own first. You need them three times.',
    solution: `# %%
import pandas as pd
orders = pd.read_csv("data/orders.csv", parse_dates=["order_date", "delivered"])
orders["days"] = (orders["delivered"] - orders["order_date"]).dt.days
# %%
online = orders[(orders["shop_id"] == 4) & (orders["order_date"] >= "2026-01-01")]
open_orders = online[(online["status"] == "complete") & (online["order_date"] >= "2026-06-01") & online["delivered"].isna()]
late = online[online["days"] > 6]
share_late = len(late) / online["delivered"].notna().sum()
call = late.nlargest(10, "days")[["order_id", "customer_id", "days"]]
display(call)
len(open_orders), len(late), share_late`
  }
});
