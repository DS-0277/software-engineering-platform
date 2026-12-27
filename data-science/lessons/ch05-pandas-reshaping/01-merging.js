window.LESSONS.push({
  id: 'merging',
  title: 'Merging tables',
  summary: 'Join types, keys, validate and indicator.',
  sections: [
    {
      heading: 'Side by side, by a key',
      html: `
<p>The orders know the customer number, but not the town. The customers know both. <code>merge</code> puts two tables together by a column they share, the <b>key</b>. It is the same as a join in SQL.</p>
<div class="ds-slot" data-i="0"></div>
<div class="tbl"><table><tr><th><code>how</code></th><th>Keeps</th></tr><tr><td><code>inner</code></td><td>only keys that appear on both sides (this is the default)</td></tr><tr><td><code>left</code></td><td>everything from the left, gaps where the right has nothing</td></tr><tr><td><code>outer</code></td><td>everything from both sides</td></tr><tr><td><code>cross</code></td><td>every row with every row, without a key</td></tr></table></div>
`,
      examples: [
        { caption: 'Orders with the town of the customer', kind: 'cell', lang: 'python', code: `import pandas as pd
orders = pd.read_csv("data/orders.csv")
customers = pd.read_csv("data/customers.csv")
j = orders.merge(customers[["customer_id", "town"]], on="customer_id", how="left")
print(len(orders), len(j))
j[["order_id", "customer_id", "town"]].head(3)`, out: [{"k":"text","v":"16699 16699\n"},{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>order_id</th><th>customer_id</th><th>town</th></tr></thead><tbody><tr><th>0</th><td>10001</td><td>204.0</td><td>Oakford</td></tr><tr><th>1</th><td>10002</td><td>20.0</td><td>Saltmarsh</td></tr><tr><th>2</th><td>10003</td><td>6.0</td><td>Saltmarsh</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] }
      ]
    },
    {
      heading: 'The two ways to go wrong',
      html: `
<p><b>Rows get lost.</b> With <code>inner</code>, orders without a customer number simply fall out:</p>
<div class="ds-slot" data-i="0"></div>
<p><b>Rows are doubled.</b> If a key stands twice on the right side, every matching row from the left comes twice. All sums grow, and there is no message.</p>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'Where have they gone?', kind: 'cell', lang: 'python', code: `print(len(orders.merge(customers, on="customer_id")), "of", len(orders), "orders are left")`, out: [{"k":"text","v":"11845 of 16699 orders are left\n"}] },
        { caption: 'One customer entered twice', kind: 'cell', lang: 'python', code: `twice = pd.concat([customers, customers.iloc[:3]])
print(len(orders.merge(twice, on="customer_id", how="left")), "rows instead of", len(orders))`, out: [{"k":"text","v":"16761 rows instead of 16699\n"}] }
      ]
    },
    {
      heading: 'Two safety belts',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>validate="many_to_one"</code> means: on the right, every key stands only once. If that isn't true, pandas stops. Write it into <b>every</b> merge. It costs nothing, and it is the best protection against doubled sums.</p>
<div class="ds-slot" data-i="1"></div>
<p>With <code>left_only</code> you find those who have no partner, here the customers without a subscription.</p>
`,
      examples: [
        { caption: 'validate: say what you expect', kind: 'cell', lang: 'python', code: `orders.merge(twice, on="customer_id", how="left", validate="many_to_one")`, out: [{"k":"err","v":"pandas.errors.MergeError: Merge keys are not unique in right dataset; not a many-to-one merge\n\nDuplicates in right:\n  customer_id\n           1\n           2\n           3 ...","lines":[{"cell":"cell 4","n":1,"code":"orders.merge(twice, on=\"customer_id\", how=\"left\", validate=\"many_to_one\")"}],"full":"Traceback (most recent call last):\n  File \"<exec>\", line 94, in _exec\n  File \"<cell 4>\", line 1, in <module>\n    orders.merge(twice, on=\"customer_id\", how=\"left\", validate=\"many_to_one\")\n    ~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\n  File \"/lib/python3.14/site-packages/pandas/core/frame.py\", line 12888, in merge\n    return merge(\n        self,\n    ...<10 lines>...\n        validate=validate,\n    )\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/merge.py\", line 385, in merge\n    op = _MergeOperation(\n        left_df,\n    ...<10 lines>...\n        validate=validate,\n    )\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/merge.py\", line 1037, in __init__\n    self._validate_validate_kwd(validate)\n    ~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/merge.py\", line 2019, in _validate_validate_kwd\n    raise MergeError(\n    ...<3 lines>...\n    )\npandas.errors.MergeError: Merge keys are not unique in right dataset; not a many-to-one merge\n\nDuplicates in right:\n  customer_id\n           1\n           2\n           3 ...\n"}] },
        { caption: 'indicator: where does each row come from?', kind: 'cell', lang: 'python', code: `subs = pd.read_csv("data/subscriptions.csv")
check = customers.merge(subs[["customer_id", "plan"]], on="customer_id", how="left", indicator=True)
print(check["_merge"].value_counts())`, out: [{"k":"text","v":"_merge\nleft_only     2437\nboth           505\nright_only       0\nName: count, dtype: int64\n"}] }
      ],
      tip: 'Always write down two numbers, before and after a merge: the rows and one total. With a left join onto a clean table, both stay the same.'
    }
  ],
  exercises: [
    {
      id: 'merging-1',
      title: 'Prices for the lines',
      instructions: `<p>Tess needs the profit per category.</p>
<ol><li><code>t</code>: <code>order_lines</code> with <code>category</code> and <code>cost</code> from <code>products</code>. Keep all lines, and let pandas check that every product stands only once in <code>products</code>.</li><li><code>same_rows</code>: <code>True</code> if no row was lost or added.</li><li>A column <code>profit</code> in <code>t</code>: quantity times (unit price minus cost).</li><li><code>by_category</code>: the profit per category, highest first.</li></ol>`,
      kind: 'nb',
      data: ['order_lines', 'products'],
      cells: [`import pandas as pd
order_lines = pd.read_csv("data/order_lines.csv")
products = pd.read_csv("data/products.csv")`, ``],
      goals: [
      { t: 'Category and cost beside each line', py: `assert len(t) == 31479 and {"category", "cost"} <= set(t.columns) and t["cost"].notna().all(), "<code>order_lines.merge(products[[\\"product_id\\", \\"category\\", \\"cost\\"]], on=\\"product_id\\", how=\\"left\\")</code>"
assert used("validate"), "Let pandas check it: <code>validate=\\"many_to_one\\"</code>"` },
      { t: 'The same number of rows', py: `assert bool(same_rows) is True and used("len") or used("shape"), "Compare <code>len(t)</code> with <code>len(order_lines)</code>."` },
      { t: 'The profit of each line', py: `assert near(t["profit"], t["quantity"] * (t["unit_price"] - t["cost"])), "Quantity times (unit price − cost)."` },
      { t: 'Per category', py: `assert near(by_category.values, t.groupby("category")["profit"].sum().sort_values(ascending=False).values), "Group, add up, sort."` }
    ],
      hint: 'Take only the columns you need from the right table. Otherwise you carry along <code>price</code>, <code>supplier</code> and so on.',
      solution: `# %%
import pandas as pd
order_lines = pd.read_csv("data/order_lines.csv")
products = pd.read_csv("data/products.csv")
# %%
t = order_lines.merge(products[["product_id", "category", "cost"]], on="product_id", how="left", validate="many_to_one")
same_rows = len(t) == len(order_lines)
t["profit"] = t["quantity"] * (t["unit_price"] - t["cost"])
by_category = t.groupby("category")["profit"].sum().sort_values(ascending=False)
same_rows, by_category`
    },
    {
      id: 'merging-2',
      title: 'The sudden growth',
      instructions: `<p>Since yesterday the report shows 12% more revenue for the whole of last year. Nobody has sold anything in the past. What do you check first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Whether the tills are broken.', why: 'The past doesn\'t change through broken tills.' },
      { text: 'Whether the currency has changed.', why: 'Possible, but rare.' },
      { text: 'Whether a table on the right side of a merge has got doubled keys.', why: 'Yes. A second row for a shop or product doubles all its sales. <code>validate</code> would have stopped the notebook.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which join keeps all orders, even those without a known customer?', options: ['<code>inner</code>', '<code>left</code>, with the orders on the left', '<code>right</code>, with the orders on the left', '<code>cross</code>'], answer: 1, explain: 'What has no partner gets gaps in the new columns.' },
    { q: 'What does <code>validate="many_to_one"</code> check?', options: ['That both tables have the same number of rows', 'That no key is missing', 'That every key stands only once on the right side', 'That the keys are numbers'], answer: 2, explain: 'If not, pandas stops before your sums are doubled.' },
    { q: 'After a left join, the table has more rows than before. What does this mean?', options: ['All is well', 'Some keys stand more than once on the right', 'Some keys are missing on the right', 'The keys have different types'], answer: 1, explain: 'Missing keys only give gaps. Doubled keys give more rows.' }
  ],
  project:
  {
    id: 'merging-p',
    title: 'Who has never ordered?',
    instructions: `<p>Ida wants to write to three groups. Build them with merges.</p>
<ol><li><code>per_customer</code>: one row per customer in <code>orders</code> (without the missing numbers) with the column <code>n_orders</code>.</li><li><code>all_c</code>: all customers with their <code>n_orders</code>. Whoever has never ordered gets a 0.</li><li><code>never</code>: how many have never ordered?</li><li><code>sub_no_order</code>: how many customers have a subscription, but only one order or none?</li><li><code>towns</code>: the average <code>n_orders</code> per town, as a Series.</li></ol>`,
    kind: 'nb',
    data: ['orders', 'customers', 'subscriptions'],
    cells: [`import pandas as pd
orders = pd.read_csv("data/orders.csv")
customers = pd.read_csv("data/customers.csv")
subs = pd.read_csv("data/subscriptions.csv")`, ``],
    goals: [
    { t: 'Orders per customer', py: `n = orders.dropna(subset=["customer_id"]).groupby("customer_id").size()
P = per_customer.reset_index() if "customer_id" not in per_customer.columns else per_customer
assert len(P) == len(n) and near(P.sort_values("customer_id")["n_orders"].values, n.values), "<code>groupby(\\"customer_id\\", as_index=False).agg(n_orders=(\\"order_id\\", \\"size\\"))</code>"` },
    { t: 'All customers, with zeros', py: `assert len(all_c) == 2942 and all_c["n_orders"].isna().sum() == 0 and all_c["n_orders"].sum() == orders["customer_id"].notna().sum(), "Left join with the customers on the left, then <code>fillna(0)</code>."` },
    { t: 'Never ordered', py: `assert never == (~customers.customer_id.isin(orders.customer_id)).sum(), "Those with <code>n_orders == 0</code>."` },
    { t: 'Subscription, but hardly any orders', py: `n = customers.customer_id.map(orders.customer_id.value_counts()).fillna(0)
assert sub_no_order == (customers.customer_id.isin(subs.customer_id) & (n <= 1)).sum(), "Merge with <code>subs</code>, or use <code>isin</code>."` },
    { t: 'The average per town', py: `assert near(towns.sort_index().values, all_c.groupby("town")["n_orders"].mean().sort_index().values), "<code>all_c.groupby(\\"town\\")[\\"n_orders\\"].mean()</code>"` }
  ],
    hint: 'Put the customers on the left: everybody stays, even without an order.',
    solution: `# %%
import pandas as pd
orders = pd.read_csv("data/orders.csv")
customers = pd.read_csv("data/customers.csv")
subs = pd.read_csv("data/subscriptions.csv")
# %%
per_customer = orders.dropna(subset=["customer_id"]).groupby("customer_id", as_index=False).agg(n_orders=("order_id", "size"))
all_c = customers.merge(per_customer, on="customer_id", how="left", validate="one_to_one")
all_c["n_orders"] = all_c["n_orders"].fillna(0)
never = (all_c["n_orders"] == 0).sum()
sub_no_order = (all_c["customer_id"].isin(subs["customer_id"]) & (all_c["n_orders"] <= 1)).sum()
towns = all_c.groupby("town")["n_orders"].mean()
never, sub_no_order, towns`
  }
});
