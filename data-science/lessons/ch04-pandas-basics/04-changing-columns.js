window.LESSONS.push({
  id: 'changing-columns',
  title: 'Adding and changing columns',
  summary: 'assign, pd.col, where, and why old chained assignment no longer works.',
  sections: [
    {
      heading: 'A new column',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>With the square brackets you change the table you have. <code>assign</code> leaves it alone and gives back a new one, which is why it fits into a chain (Lesson 5.7). The <code>lambda d:</code> means "the table as it is at this moment".</p>
<p>Since pandas 3 there is a shorter form, <code>pd.col</code>:</p>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'Two ways that do the same', kind: 'cell', lang: 'python', code: `import pandas as pd
products = pd.read_csv("data/products.csv")
products["profit"] = products["price"] - products["cost"]              # changes the table

better = products.assign(margin=lambda d: d["profit"] / d["price"])    # makes a new table
better[["product", "profit", "margin"]].head(3)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>profit</th><th>margin</th></tr></thead><tbody><tr><th>0</th><td>Monstera</td><td>12.5</td><td>0.520833</td></tr><tr><th>1</th><td>Snake plant</td><td>10.2</td><td>0.566667</td></tr><tr><th>2</th><td>Peace lily</td><td>8.1</td><td>0.540000</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] },
        { caption: 'pd.col, new in pandas 3', kind: 'cell', lang: 'python', code: `products.assign(margin=pd.col("profit") / pd.col("price")).nlargest(3, "margin")[["product", "margin"]]`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>margin</th></tr></thead><tbody><tr><th>22</th><td>Sunflower seeds</td><td>0.791667</td></tr><tr><th>21</th><td>Basil seeds</td><td>0.772727</td></tr><tr><th>23</th><td>Pumpkin seeds</td><td>0.769231</td></tr></tbody></table><small>3 rows × 2 columns</small>"}] }
      ]
    },
    {
      heading: 'Changing only some rows',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>loc</code> with a condition <b>and</b> a column, in one step. This is the only right way.</p>
`,
      examples: [
        { caption: 'Raise the price of the pots by 5%', kind: 'cell', lang: 'python', code: `products.loc[products["category"] == "Pots", "price"] *= 1.05
products.loc[products["category"] == "Pots", ["product", "price"]].head(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>price</th></tr></thead><tbody><tr><th>24</th><td>Clay pot, small</td><td>4.2</td></tr><tr><th>25</th><td>Clay pot, large</td><td>14.7</td></tr></tbody></table><small>2 rows × 2 columns</small>"}] }
      ]
    },
    {
      heading: 'The trap that pandas 3 closed',
      html: `
<p>Many old notebooks do it in two steps. They choose some rows, then a column, then write into it:</p>
<div class="ds-slot" data-i="0"></div>
<p>Nothing has changed, and pandas warns you. Many old notebooks hide such warnings. The first pair of brackets makes a new table, and the 0 is written into that. Nobody ever sees it again. In old versions it sometimes worked and sometimes didn't. Since pandas 3 the rule is simple: <b>every selection behaves like a copy.</b> Whoever changes a selection never changes the original.</p>
`,
      examples: [
        { caption: 'Two pairs of brackets one after the other', kind: 'cell', lang: 'python', code: `products[products["category"] == "Tools"]["price"] = 0
print(products.loc[products["category"] == "Tools", "price"].head(2))`, out: [{"k":"warn","v":"<cell 4>:1: ChainedAssignmentError: A value is being set on a copy of a DataFrame or Series through chained assignment.\nSuch chained assignment never works to update the original DataFrame or Series, because the intermediate object on which we are setting values always behaves as a copy (due to Copy-on-Write).\n\nTry using '.loc[row_indexer, col_indexer] = value' instead, to perform the assignment in a single step.\n\nSee the documentation for a more detailed explanation: https://pandas.pydata.org/pandas-docs/stable/user_guide/copy_on_write.html#chained-assignment\n  products[products[\"category\"] == \"Tools\"][\"price\"] = 0\n"},{"k":"text","v":"29     8.5\n30    17.0\nName: price, dtype: float64\n"}] }
      ]
    },
    {
      heading: 'if and else for a whole column',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>np.select</code> goes from top to bottom and takes the first condition that is true. <code>where</code> <b>keeps</b> the values where the condition is true, and replaces the others. <code>mask</code> does it the other way round.</p>
`,
      examples: [
        { caption: 'Bands and choices', kind: 'cell', lang: 'python', code: `import numpy as np
products["size"] = np.where(products["price"] >= 20, "large", "small")
products["band"] = np.select(
    [products["price"] < 5, products["price"] < 15],
    ["under 5", "5 to 15"], default="15 and more")
products["price_floor"] = products["price"].where(products["price"] >= 3, 3)     # keep where true, else 3
products[["product", "price", "size", "band", "price_floor"]].iloc[[0, 9, 20]]`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product</th><th>price</th><th>size</th><th>band</th><th>price_floor</th></tr></thead><tbody><tr><th>0</th><td>Monstera</td><td>24.0</td><td>large</td><td>15 and more</td><td>24.0</td></tr><tr><th>9</th><td>Olive tree</td><td>48.0</td><td>large</td><td>15 and more</td><td>48.0</td></tr><tr><th>20</th><td>Wildflower mix</td><td>3.5</td><td>small</td><td>under 5</td><td>3.5</td></tr></tbody></table><small>3 rows × 5 columns</small>"}] }
      ],
      tip: 'Keep the raw columns as they are, and put corrections into new ones: <code>price_clean</code>, not <code>price</code>. Then you can always see what you have changed.'
    }
  ],
  exercises: [
    {
      id: 'changing-columns-1',
      title: 'Columns for Tess',
      instructions: `<p>Tess wants to see the products by their margin.</p>
<ol><li>A column <code>margin</code>: price minus cost, divided by the price.</li><li>A column <code>level</code>: <code>low</code> under 0.55, <code>middle</code> under 0.62, otherwise <code>high</code>.</li><li>A column <code>new_price</code>: 4% more for all products of the level <code>low</code>, all others unchanged.</li><li>The column <code>price</code> itself must stay as it was.</li></ol>`,
      kind: 'nb',
      data: ['products'],
      cells: [`import pandas as pd
import numpy as np
products = pd.read_csv("data/products.csv")`, ``],
      goals: [
      { t: 'The margin', py: `T = pd.read_csv("data/products.csv"); assert near(products["margin"], (T.price - T.cost) / T.price), "Profit divided by the <b>price</b>, not by the cost."` },
      { t: 'Three levels', py: `T = pd.read_csv("data/products.csv"); m = (T.price - T.cost) / T.price
assert list(products["level"]) == list(np.select([m < .55, m < .62], ["low", "middle"], "high")), "<code>np.select</code> with two conditions and a default."` },
      { t: 'The new price', py: `T = pd.read_csv("data/products.csv"); m = (T.price - T.cost) / T.price
assert near(products["new_price"], T.price.where(m >= .55, T.price * 1.04)), "Only for the level <code>low</code>: 4% more."` },
      { t: 'The old price is untouched', py: `assert "new_price" in products, "First the new column."
assert same(products["price"], pd.read_csv("data/products.csv")["price"]), "Write into a new column."` }
    ],
      hint: '<code>products["price"].where(products["level"] != "low", products["price"] * 1.04)</code>',
      solution: `# %%
import pandas as pd
import numpy as np
products = pd.read_csv("data/products.csv")
# %%
products["margin"] = (products["price"] - products["cost"]) / products["price"]
products["level"] = np.select([products["margin"] < 0.55, products["margin"] < 0.62], ["low", "middle"], default="high")
products["new_price"] = products["price"].where(products["level"] != "low", products["price"] * 1.04)
products.groupby("level")["margin"].agg(["size", "mean"])`
    },
    {
      id: 'changing-columns-2',
      title: 'An old notebook',
      instructions: `<p>You find <code>df[df.price &gt; 100]["price"] = 100</code> in a notebook from 2021, "cap the prices". What does it do today?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It caps the prices at 100.', why: 'That was the plan.' },
      { text: 'Nothing. It changes a copy that is thrown away at once.', why: 'Yes. The right way: <code>df.loc[df.price &gt; 100, "price"] = 100</code>, or <code>df["price"].clip(upper=100)</code>.' },
      { text: 'It deletes the rows above 100.', why: 'Selecting never deletes.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How do you set the price to 3 for all products under 3?', options: ['<code>df[df.price &lt; 3]["price"] = 3</code>', '<code>df.loc[df.price &lt; 3, "price"] = 3</code>', '<code>df.price = 3 if df.price &lt; 3</code>', '<code>df.query("price &lt; 3") = 3</code>'], answer: 1, explain: 'Rows and column in a single step.' },
    { q: 'What does <code>s.where(s &gt; 0, 0)</code> do?', options: ['It keeps all rows above 0 and deletes the others', 'It keeps values above 0 and turns the others into 0', 'It turns positive values into 0', 'It gives the places of the positive values'], answer: 1, explain: '<code>where</code> keeps what is true. <code>mask</code> replaces what is true.' },
    { q: 'What is special about <code>assign</code>?', options: ['It is faster', 'It changes the table itself', 'It gives back a new table and leaves the old one alone', 'It only works with numbers'], answer: 2, explain: 'That is why several steps can follow one another in a chain.' }
  ],
  project:
  {
    id: 'changing-columns-p',
    title: 'Repair the old notebook',
    instructions: `<p>This notebook was written years ago, and today half of it does nothing. Repair it so that all four steps really work.</p>
<ol><li>All negative stock counts become 0.</li><li>The product <code>Watering can</code> is now called <code>Watering can 5 l</code>.</li><li>A new column <code>value</code>: units times cost.</li><li>A new column <code>order_now</code>: <code>True</code> where fewer than 15 units are left <b>and</b> the product costs less than 10 dollars to buy.</li></ol>`,
    kind: 'nb',
    data: ['products'],
    setup: `import pandas as _p
_t = _p.read_csv("data/products.csv")[["product", "cost"]]
_t["units"] = [(i * 17) % 60 - 4 for i in range(len(_t))]
_t.to_csv("stock_now.csv", index=False)`,
    cells: [`import pandas as pd
stock = pd.read_csv("stock_now.csv")

stock[stock["units"] < 0]["units"] = 0
stock[stock["product"] == "Watering can"]["product"] = "Watering can 5 l"
stock["value"] = stock["units"] + stock["cost"]
stock["order_now"] = stock["units"] < 15 | stock["cost"] < 10
stock.head()`],
    goals: [
    { t: 'No negative counts', py: `T = pd.read_csv("stock_now.csv"); assert near(stock["units"], T.units.clip(lower=0)), "<code>stock.loc[stock[\\"units\\"] < 0, \\"units\\"] = 0</code>"` },
    { t: 'The new name', py: `assert "Watering can 5 l" in set(stock["product"]) and "Watering can" not in set(stock["product"]) and len(stock) == 37, "Rows and column in one <code>loc</code>."` },
    { t: 'The value of the stock', py: `T = pd.read_csv("stock_now.csv"); assert near(stock["value"], T.units.clip(lower=0) * T.cost), "Units <b>times</b> cost."` },
    { t: 'What to order', py: `T = pd.read_csv("stock_now.csv"); assert list(stock["order_now"]) == list((T.units < 15) & (T.cost < 10)), "Both conditions have to be true, and each one needs brackets."` }
  ],
    hint: 'Four lines, four different mistakes. The first two are the closed trap.',
    solution: `# %%
import pandas as pd
stock = pd.read_csv("stock_now.csv")

stock.loc[stock["units"] < 0, "units"] = 0
stock.loc[stock["product"] == "Watering can", "product"] = "Watering can 5 l"
stock["value"] = stock["units"] * stock["cost"]
stock["order_now"] = (stock["units"] < 15) & (stock["cost"] < 10)
stock.head()`
  }
});
