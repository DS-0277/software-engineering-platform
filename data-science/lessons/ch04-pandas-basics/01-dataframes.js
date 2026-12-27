window.LESSONS.push({
  id: 'dataframes',
  title: 'Series and DataFrames',
  summary: 'Columns, rows, the index and column types.',
  sections: [
    {
      heading: 'A table made of labelled columns',
      html: `
<p>A <b>DataFrame</b> is a table. Each of its columns is a <b>Series</b>: an array with a name and with a label for every row. The row labels together are called the <b>index</b>.</p>
<div class="ds-slot" data-i="0"></div>
<div class="ds-slot" data-i="1"></div>
<p>On the left you see the index, here simply 0, 1, 2. You can choose something better, such as the name of the product:</p>
<div class="ds-slot" data-i="2"></div>
`,
      examples: [
        { caption: 'Load a table and look at its parts', kind: 'cell', lang: 'python', code: `import pandas as pd
products = pd.read_csv("data/products.csv")
print(products.shape)
products.head(3)`, out: [{"k":"text","v":"(37, 6)\n"},{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>product_id</th><th>product</th><th>category</th><th>supplier</th><th>price</th><th>cost</th></tr></thead><tbody><tr><th>0</th><td>1</td><td>Monstera</td><td>Houseplants</td><td>Greenway</td><td>24.0</td><td>11.5</td></tr><tr><th>1</th><td>2</td><td>Snake plant</td><td>Houseplants</td><td>Greenway</td><td>18.0</td><td>7.8</td></tr><tr><th>2</th><td>3</td><td>Peace lily</td><td>Houseplants</td><td>Greenway</td><td>15.0</td><td>6.9</td></tr></tbody></table><small>3 rows × 6 columns</small>"}] },
        { caption: 'One column is a Series', kind: 'cell', lang: 'python', code: `price = products["price"]
print(type(price).__name__, price.name, price.dtype)
print(price.head(3))`, out: [{"k":"text","v":"Series price float64\n0    24.0\n1    18.0\n2    15.0\nName: price, dtype: float64\n"}] },
        { caption: 'The index is what you look things up by', kind: 'cell', lang: 'python', code: `by_name = products.set_index("product")["price"]
print(by_name["Monstera"], by_name["Lavender"])`, out: [{"k":"text","v":"24.0 6.5\n"}] }
      ]
    },
    {
      heading: 'Labels decide, not places',
      html: `
<p>This is what makes pandas different from Excel and from NumPy. When you calculate with two Series, pandas puts together the rows <b>with the same label</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>Fern and basil fit together, although they stand in different places. Rose and cactus appear in only one list, so the sum is missing: <code>NaN</code>. With <code>monday.add(tuesday, fill_value=0)</code> a missing partner counts as zero.</p>
`,
      examples: [
        { caption: 'Two lists in a different order', kind: 'cell', lang: 'python', code: `monday = pd.Series({"fern": 5, "rose": 2, "basil": 7})
tuesday = pd.Series({"basil": 1, "fern": 4, "cactus": 3})
print(monday + tuesday)`, out: [{"k":"text","v":"basil     8.0\ncactus    NaN\nfern      9.0\nrose      NaN\ndtype: float64\n"}] }
      ]
    },
    {
      heading: 'The type of each column',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>str</code> is text, <code>float64</code> a decimal number, <code>int64</code> a whole number. Always check this first. A price of type <code>str</code> means that something in the file isn't a number. (Up to pandas 2, text columns were called <code>object</code>. You will still see this in older books and answers.)</p>
`,
      examples: [
        { caption: 'Six questions in one answer', kind: 'cell', lang: 'python', code: `products.info()`, out: [{"k":"text","v":"<class 'pandas.DataFrame'>\nRangeIndex: 37 entries, 0 to 36\nData columns (total 6 columns):\n #   Column      Non-Null Count  Dtype  \n---  ------      --------------  -----  \n 0   product_id  37 non-null     int64  \n 1   product     37 non-null     str    \n 2   category    37 non-null     str    \n 3   supplier    37 non-null     str    \n 4   price       37 non-null     float64\n 5   cost        37 non-null     float64\ndtypes: float64(2), int64(1), str(3)\nmemory usage: 1.4 KB\n"}] }
      ],
      tip: 'Four lines for every new table: <code>df.shape</code>, <code>df.head()</code>, <code>df.info()</code>, <code>df.describe()</code>. They take ten seconds and find half of all surprises.'
    }
  ],
  exercises: [
    {
      id: 'dataframes-1',
      title: 'Meet the products',
      instructions: `<ol><li><code>rows</code>: how many products are there?</li><li><code>dearest</code>: the highest price.</li><li><code>cost_of</code>: a Series with the cost, and the product name as its index.</li><li><code>fern_cost</code>: the cost of the <code>Boston fern</code>, looked up in <code>cost_of</code>.</li></ol>`,
      kind: 'nb',
      data: ['products'],
      cells: [`import pandas as pd
products = pd.read_csv("data/products.csv")
products.head()`, ``],
      goals: [
      { t: 'The number of rows', py: `assert rows == 37, "<code>len(products)</code> or <code>products.shape[0]</code>"` },
      { t: 'The highest price', py: `assert dearest == pd.read_csv("data/products.csv")["price"].max(), "<code>products[\\"price\\"].max()</code>"` },
      { t: 'Cost, labelled by product', py: `assert isinstance(cost_of, pd.Series) and cost_of.index[0] == "Monstera" and cost_of.name == "cost", "First <code>set_index(\\"product\\")</code>, then choose the column <code>cost</code>."` },
      { t: 'The cost of a Boston fern', py: `assert near(fern_cost, 5.2), "<code>cost_of[\\"Boston fern\\"]</code>"` }
    ],
      hint: '<code>products.set_index("product")["cost"]</code>',
      solution: `# %%
import pandas as pd
products = pd.read_csv("data/products.csv")
products.head()
# %%
rows = len(products)
dearest = products["price"].max()
cost_of = products.set_index("product")["cost"]
fern_cost = cost_of["Boston fern"]
rows, dearest, fern_cost`
    },
    {
      id: 'dataframes-2',
      title: 'Where do the gaps come from?',
      instructions: `<p>You divide this year's sales by last year's, two Series with the product as index. A few results are <code>NaN</code>. What is the most likely reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'These products are in only one of the two lists.', why: 'Yes. New or dropped products have no partner.' },
      { text: 'The lists are sorted differently.', why: 'The order doesn\'t matter, the labels do.' },
      { text: 'pandas can\'t divide such numbers.', why: 'It can.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is a Series?', options: ['A table with several columns', 'A column with a name and a label for each row', 'A list of tables', 'A chart'], answer: 1, explain: 'Several Series with the same index make a DataFrame.' },
    { q: 'You add two Series. By what does pandas put the values together?', options: ['By their place', 'By their size', 'By their label in the index', 'By chance'], answer: 2, explain: 'Labels without a partner give <code>NaN</code>.' },
    { q: 'A column with prices has the type <code>str</code>. What does this tell you?', options: ['At least one entry isn\'t a plain number', 'The prices are all right', 'The file is empty', 'pandas always reads prices as text'], answer: 0, explain: 'A currency sign or a word is enough to turn the whole column into text.' }
  ],
  project:
  {
    id: 'dataframes-p',
    title: 'The first ten seconds',
    instructions: `<p>A file nobody has described: <code>orders.csv</code>. Get to know it.</p>
<ol><li><code>shape</code>: rows and columns.</li><li><code>text_columns</code>: a list with the names of the columns that hold text.</li><li><code>gaps</code>: a Series with the number of missing values in each column.</li><li><code>odd_type</code>: the name of the column that should be a whole number but was read as a decimal number. Why? (Look at <code>gaps</code>.)</li><li><code>first_day</code> and <code>last_day</code> of the orders.</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import pandas as pd
orders = pd.read_csv("data/orders.csv")`, ``],
    goals: [
    { t: 'Rows and columns', py: `assert tuple(shape) == (16699, 7), "<code>orders.shape</code>"` },
    { t: 'The text columns', py: `assert set(text_columns) == {"order_date", "status", "delivered"}, "Look at the types with <code>orders.dtypes</code>, or use <code>orders.select_dtypes(\\"str\\").columns</code>."` },
    { t: 'The gaps in each column', py: `assert same(gaps, pd.read_csv("data/orders.csv").isna().sum()), "<code>orders.isna().sum()</code>"` },
    { t: 'The column with the odd type', py: `assert odd_type == "customer_id", "Customers have whole numbers. Which such column says <code>float64</code>?"` },
    { t: 'The first and the last day', py: `assert str(first_day)[:10] == "2024-01-01" and str(last_day)[:10] == "2026-06-30", "Smallest and largest <code>order_date</code>."` }
  ],
    hint: 'A column of whole numbers with gaps becomes <code>float64</code>, because <code>NaN</code> is a decimal number. Lesson 4.8 has the cure.',
    solution: `# %%
import pandas as pd
orders = pd.read_csv("data/orders.csv")
# %%
shape = orders.shape
orders.info()
# %%
text_columns = list(orders.select_dtypes("str").columns)
gaps = orders.isna().sum()
odd_type = "customer_id"
first_day, last_day = orders["order_date"].min(), orders["order_date"].max()
gaps`
  }
});
