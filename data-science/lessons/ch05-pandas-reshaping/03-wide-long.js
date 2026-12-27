window.LESSONS.push({
  id: 'wide-long',
  title: 'Wide and long',
  summary: 'pivot, melt, stack, pivot_table.',
  sections: [
    {
      heading: 'The same numbers, two shapes',
      html: `
<p>In a <b>wide</b> table, each month has a column of its own. People like to read this. In a <b>long</b> table there is one row per observation: product, month, number. Computers like this: <code>groupby</code>, charts and models all want it long.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>id_vars</code> stay as they are. All other column <b>names</b> move into one column, their values into another.</p>
<div class="ds-slot" data-i="1"></div>
<p>Do you see it? The months stand in alphabetical order. For a computer these are only words. A category with a fixed order repairs it:</p>
<div class="ds-slot" data-i="2"></div>
`,
      examples: [
        { caption: 'From wide to long: melt', kind: 'cell', lang: 'python', code: `import pandas as pd
wide = pd.read_csv("data/wide_sales.csv")
print(wide)
long = wide.melt(id_vars="product", var_name="month", value_name="sold")
print(long.shape)
long.head(3)`, out: [{"k":"text","v":"    product  Jan  Feb  Mar  Apr  May  Jun\n0      Fern   99   35   41   92  138   60\n1  Monstera  134   50   61   27  107   24\n2  Lavender  119  119  137   60   60   71\n3     Basil  112   60   81   80  123   46\n4      Rose  104  121  120   94   70   91\n(30, 3)\n"},{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>month</th><th>sold</th></tr></thead><tbody><tr><th>0</th><td>Fern</td><td>Jan</td><td>99</td></tr><tr><th>1</th><td>Monstera</td><td>Jan</td><td>134</td></tr><tr><th>2</th><td>Lavender</td><td>Jan</td><td>119</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] },
        { caption: 'From long to wide: pivot', kind: 'cell', lang: 'python', code: `back = long.pivot(index="product", columns="month", values="sold")
back`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th>month</th><th>Apr</th><th>Feb</th><th>Jan</th><th>Jun</th><th>Mar</th><th>May</th></tr><tr><th>product</th><th></th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>Basil</th><td>80</td><td>60</td><td>112</td><td>46</td><td>81</td><td>123</td></tr><tr><th>Fern</th><td>92</td><td>35</td><td>99</td><td>60</td><td>41</td><td>138</td></tr><tr><th>Lavender</th><td>60</td><td>119</td><td>119</td><td>71</td><td>137</td><td>60</td></tr><tr><th>Monstera</th><td>27</td><td>50</td><td>134</td><td>24</td><td>61</td><td>107</td></tr><tr><th>Rose</th><td>94</td><td>121</td><td>104</td><td>91</td><td>120</td><td>70</td></tr></tbody></table><small>5 rows × 6 columns</small>"}] },
        { caption: 'Months in the right order', kind: 'cell', lang: 'python', code: `order = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
long["month"] = pd.Categorical(long["month"], categories=order, ordered=True)
long.pivot(index="product", columns="month", values="sold").columns.tolist()`, out: [{"k":"text","v":"['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']\n"}] }
      ]
    },
    {
      heading: 'When several rows want the same place',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>pivot</code> only moves values. If two of them belong into one cell, it stops, and that is good: you have found doubled rows. <code>pivot_table</code> puts them together, and <b>you</b> have to say how:</p>
<div class="ds-slot" data-i="1"></div>
<p>If you leave out <code>aggfunc</code>, pandas takes the <b>mean</b>. Many wrong tables come from that.</p>
`,
      examples: [
        { caption: 'pivot refuses', kind: 'cell', lang: 'python', code: `both = pd.concat([long, long.head(1)])
both.pivot(index="product", columns="month", values="sold")`, out: [{"k":"err","v":"ValueError: Index contains duplicate entries, cannot reshape","lines":[{"cell":"cell 4","n":2,"code":"both.pivot(index=\"product\", columns=\"month\", values=\"sold\")"}],"full":"Traceback (most recent call last):\n  File \"<exec>\", line 94, in _exec\n  File \"<cell 4>\", line 2, in <module>\n    both.pivot(index=\"product\", columns=\"month\", values=\"sold\")\n    ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\n  File \"/lib/python3.14/site-packages/pandas/core/frame.py\", line 10974, in pivot\n    return pivot(self, index=index, columns=columns, values=values)\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/pivot.py\", line 910, in pivot\n    result = cast(\"DataFrame\", indexed.unstack(columns_listlike))  # type: ignore[arg-type]\n                               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^\n  File \"/lib/python3.14/site-packages/pandas/core/series.py\", line 4501, in unstack\n    return unstack(self, level, fill_value, sort)\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/reshape.py\", line 596, in unstack\n    unstacker = _Unstacker(\n        obj.index, level=level, constructor=obj._constructor_expanddim, sort=sort\n    )\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/reshape.py\", line 176, in __init__\n    self._make_selectors()\n    ~~~~~~~~~~~~~~~~~~~~^^\n  File \"/lib/python3.14/site-packages/pandas/core/reshape/reshape.py\", line 232, in _make_selectors\n    raise ValueError(\"Index contains duplicate entries, cannot reshape\")\nValueError: Index contains duplicate entries, cannot reshape\n"}] },
        { caption: 'pivot_table sums up, with totals', kind: 'cell', lang: 'python', code: `orders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
orders["year"] = orders["order_date"].dt.year
orders.pivot_table(index="shop_id", columns="year", values="order_id", aggfunc="count", margins=True)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th>year</th><th>2024</th><th>2025</th><th>2026</th><th>All</th></tr><tr><th>shop_id</th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>1</th><td>2153</td><td>2242</td><td>1243</td><td>5638</td></tr><tr><th>2</th><td>1624</td><td>1758</td><td>992</td><td>4374</td></tr><tr><th>3</th><td>1120</td><td>1180</td><td>479</td><td>2779</td></tr><tr><th>4</th><td>980</td><td>1649</td><td>1279</td><td>3908</td></tr><tr><th>All</th><td>5877</td><td>6829</td><td>3993</td><td>16699</td></tr></tbody></table><small>5 rows × 4 columns</small>"}] }
      ],
      tip: 'A long table with 3 products and 6 months has 18 rows. If it has 17, one is missing. In the wide table you would see a gap. Good for checking: go wide, look, go back.'
    }
  ],
  exercises: [
    {
      id: 'wide-long-1',
      title: 'Turn it around',
      instructions: `<p><code>scores</code> has a row for each tomato variety and a column for each taster.</p>
<ol><li><code>long</code>: one row per variety and taster, with the columns <code>variety</code>, <code>taster</code>, <code>points</code>.</li><li><code>best</code>: the average points per variety, highest first.</li><li><code>strict</code>: the name of the taster who gives the fewest points on average.</li><li><code>feeds</code>: from the table <code>tomatoes</code>: the mean <code>yield_kg</code> with the varieties as rows and <code>feed_g</code> as columns, with <code>pivot_table</code>.</li></ol>`,
      kind: 'nb',
      data: ['tomatoes'],
      setup: `import pandas as _p
scores = _p.DataFrame({"variety": ["Roma", "Sungold", "Gardener", "Black Prince"], "Ada": [6, 9, 7, 8], "Milo": [4, 7, 5, 7], "Rosa": [7, 10, 6, 9], "Omar": [6, 8, 8, None]})`,
      cells: [`import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
scores`, ``],
      goals: [
      { t: 'One row per variety and taster', py: `assert list(long.columns) == ["variety", "taster", "points"] and len(long) in (15, 16), "<code>scores.melt(id_vars=\\"variety\\", var_name=\\"taster\\", value_name=\\"points\\")</code>"` },
      { t: 'The best variety', py: `assert best.index[0] == "Sungold" and near(best.values, scores.set_index("variety").mean(axis=1).sort_values(ascending=False).values), "Group the long table by variety. The gap is skipped."` },
      { t: 'The strictest taster', py: `assert strict == "Milo", "Group by taster, then <code>idxmin()</code>."` },
      { t: 'Yields by variety and feed', py: `T = pd.read_csv("data/tomatoes.csv").pivot_table(index="variety", columns="feed_g", values="yield_kg", aggfunc="mean")
assert feeds.shape == (3, 4) and near(feeds.values, T.values), "Say it openly: <code>aggfunc=\\"mean\\"</code>."` }
    ],
      hint: '<code>long.groupby("taster")["points"].mean().idxmin()</code>',
      solution: `# %%
import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
# %%
long = scores.melt(id_vars="variety", var_name="taster", value_name="points")
best = long.groupby("variety")["points"].mean().sort_values(ascending=False)
strict = long.groupby("taster")["points"].mean().idxmin()
feeds = tomatoes.pivot_table(index="variety", columns="feed_g", values="yield_kg", aggfunc="mean")
display(long.head(), feeds.round(2))
best, strict`
    },
    {
      id: 'wide-long-2',
      title: 'Wide or long?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Long', 'Wide'],
      items: [
      { text: 'The input for groupby', bucket: 'Long', why: 'The groups are values in a column.' },
      { text: 'A line chart with one line for each product', bucket: 'Long', why: 'seaborn takes the column <code>product</code> as colour.' },
      { text: 'A new month arrives every month', bucket: 'Long', why: 'New rows, not new columns.' },
      { text: 'A table for the printed report', bucket: 'Wide', why: 'People compare from left to right.' },
      { text: 'The input for a model, one column per property', bucket: 'Wide', why: 'One row per case, one column per property.' },
      { text: 'The correlation between shops', bucket: 'Wide', why: 'Each shop is a column.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>melt</code> do?', options: ['It turns columns into rows: from wide to long', 'It turns rows into columns', 'It deletes gaps', 'It sorts'], answer: 0, explain: '<code>pivot</code> goes the other way.' },
    { q: '<code>pivot</code> stops with "Index contains duplicate entries". What does this tell you?', options: ['The table is too large', 'For at least one cell there are several values', 'A column is missing', 'The months are in the wrong order'], answer: 1, explain: 'Find out why before you reach for <code>pivot_table</code>.' },
    { q: 'You leave out <code>aggfunc</code> in <code>pivot_table</code>. What do you get?', options: ['The sum', 'The number', 'The mean', 'An error'], answer: 2, explain: 'Anybody who expects sums is badly misled.' }
  ],
  project:
  {
    id: 'wide-long-p',
    title: 'The spreadsheet from the office',
    instructions: `<p>The office sends a wide table every month: for each shop a column with the target and one with the result. The names of the columns hold two pieces of information, such as <code>Harbour Street target</code>.</p>
<ol><li><code>long</code>: one row per month and shop, with the columns <code>month</code>, <code>shop</code>, <code>target</code>, <code>result</code>.</li><li><code>reached</code>: a new column in <code>long</code>: result divided by target.</li><li><code>grid</code>: a wide table with the shops as rows, the months in the <b>right order</b> as columns, and <code>reached</code> inside.</li><li><code>failed</code>: how many of the 12 combinations missed their target?</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
office = _p.DataFrame({"month": ["April", "May", "June"], "Harbour Street target": [6000, 6200, 5800], "Harbour Street result": [6410, 6050, 5930], "Mill Lane target": [4100, 4300, 4200], "Mill Lane result": [4050, 4620, 4240], "Station Road target": [3000, 3000, 3100], "Station Road result": [1690, 2210, 3260], "Online target": [4500, 4700, 4900], "Online result": [4980, 5120, 5230]})`,
    cells: [`import pandas as pd
office`, ``],
    goals: [
    { t: 'One row per month and shop', py: `assert list(long.columns)[:4] == ["month", "shop", "target", "result"] and len(long) == 12, "Melt first. Then split the name of the column: <code>str.rsplit(\\" \\", n=1, expand=True)</code> cuts at the last space. Then <code>pivot</code> target and result back into two columns."
assert long["target"].sum() == 53800 and long["result"].sum() == 53790, "Some values are in the wrong place."` },
    { t: 'How much was reached', py: `assert near(long["reached"], long["result"] / long["target"]), "Result divided by target."` },
    { t: 'A grid with the months in order', py: `assert [str(c) for c in grid.columns] == ["April", "May", "June"] and grid.shape == (4, 3), "<code>grid[[\\"April\\", \\"May\\", \\"June\\"]]</code>, or an ordered category."` },
    { t: 'The missed targets', py: `assert failed == 4, "How often is <code>reached</code> under 1?"` }
  ],
    hint: 'After the split: <code>m.pivot(index=["month", "shop"], columns="kind", values="value").reset_index()</code>',
    solution: `# %%
import pandas as pd
m = office.melt(id_vars="month", var_name="name", value_name="value")
m[["shop", "kind"]] = m["name"].str.rsplit(" ", n=1, expand=True)
long = m.pivot(index=["month", "shop"], columns="kind", values="value").reset_index()[["month", "shop", "target", "result"]]
long["reached"] = long["result"] / long["target"]
# %%
grid = long.pivot(index="shop", columns="month", values="reached")[["April", "May", "June"]]
failed = (long["reached"] < 1).sum()
display(grid.round(2))
failed`
  }
});
