window.LESSONS.push({
  id: 'readable-pandas',
  title: 'Readable pandas',
  summary: 'Method chains, pipe, small tested functions.',
  sections: [
    {
      heading: 'df2, df3, df_final_new',
      html: `
<p>Many notebooks consist of twenty lines with <code>df2 = df[...]</code>, <code>df3 = df2...</code>. At the end nobody knows what is in <code>df3</code>, and every rerun out of order gives something else. Two habits help: <b>chains</b> and <b>small functions</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>Read from top to bottom, like a recipe: read, join, keep, calculate, group, sort. The round brackets around it allow one step per line. Nothing in between needs a name, and nothing old can be left lying around.</p>
<p>To look inside, put a <code>#</code> in front of the last lines. A chain of more than about eight steps is better cut into two with a good name in between.</p>
`,
      examples: [
        { caption: 'One question, one chain', kind: 'cell', lang: 'python', code: `import pandas as pd
top = (
    pd.read_csv("data/order_lines.csv")
    .merge(pd.read_csv("data/products.csv")[["product_id", "product", "category"]], on="product_id", validate="many_to_one")
    .query("returned == 0")
    .assign(revenue=lambda d: d["quantity"] * d["unit_price"])
    .groupby(["category", "product"], as_index=False).agg(revenue=("revenue", "sum"))
    .sort_values("revenue", ascending=False)
    .head(3)
)
top`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>category</th><th>product</th><th>revenue</th></tr></thead><tbody><tr><th>15</th><td>Houseplants</td><td>Monstera</td><td>28224.0</td></tr><tr><th>21</th><td>Houseplants</td><td>Snake plant</td><td>22050.0</td></tr><tr><th>9</th><td>Garden plants</td><td>Lavender</td><td>20572.5</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] }
      ]
    },
    {
      heading: 'Your own steps: pipe',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Each function does one thing, has a name, and one sentence that says why. And each can be tested on its own.</p>
`,
      examples: [
        { caption: 'A function that takes a table and gives one back', kind: 'cell', lang: 'python', code: `def without_tests(d):
    """Leaves out order numbers used by the staff for testing."""
    return d[d["order_id"] >= 10100]

def add_month(d, column="order_date"):
    """Adds the first day of the month."""
    return d.assign(month=pd.to_datetime(d[column]).dt.strftime("%Y-%m"))

(pd.read_csv("data/orders.csv").pipe(without_tests).pipe(add_month)
   .groupby("month").size().head(3))`, out: [{"k":"text","v":"month\n2024-01    184\n2024-02    370\n2024-03    618\ndtype: int64\n"}] }
      ]
    },
    {
      heading: 'A test with three rows',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Invent a table with two or three rows where you know the answer in advance. Put the difficult cases in: the last day of a month, a gap, a zero.</p>
`,
      examples: [
        { caption: 'Does add_month do what it says?', kind: 'cell', lang: 'python', code: `small = pd.DataFrame({"order_id": [1, 2], "order_date": ["2026-01-31", "2026-02-01"]})
out = add_month(small)
assert out["month"].tolist() == ["2026-01", "2026-02"]
assert "month" not in small.columns, "the input must stay as it was"
print("all right")`, out: [{"k":"text","v":"all right\n"}] }
      ],
      tip: 'Three things a good function never does: change the table it was given, read variables from outside, and do two jobs at once.'
    }
  ],
  exercises: [
    {
      id: 'readable-pandas-1',
      title: 'Write the chain',
      instructions: `<p>Turn the notebook into <b>one</b> chain that ends in <code>result</code>. The numbers must stay the same. There must be no variables <code>d1</code>, <code>d2</code>, <code>d3</code>.</p>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import pandas as pd
d1 = pd.read_csv("data/tomatoes.csv")
d2 = d1[d1["sun_hours"] >= 6].copy()
d2["per_litre"] = d2["yield_kg"] / d2["water_l"]
d3 = d2.groupby("variety")["per_litre"].mean()
d3 = d3.sort_values(ascending=False)
result = d3
result`],
      goals: [
      { t: 'One chain with the same numbers', py: `T = pd.read_csv("data/tomatoes.csv").query("sun_hours >= 6"); k = (T.yield_kg / T.water_l).groupby(T.variety).mean().sort_values(ascending=False)
assert near(pd.Series(result.squeeze() if hasattr(result, "squeeze") else result).values, k.values), "The mean of <code>per_litre</code> for each variety, highest first, only with six hours of sun or more."
assert not used("d1") and not used("d2") and not used("d3") and used(".assign("), "Start with <code>result = (</code> and put one step on each line. New columns in a chain need <code>assign</code>."` }
    ],
      hint: '<code>.assign(per_litre=lambda d: d["yield_kg"] / d["water_l"])</code>',
      solution: `# %%
import pandas as pd
result = (
    pd.read_csv("data/tomatoes.csv")
    .query("sun_hours >= 6")
    .assign(per_litre=lambda d: d["yield_kg"] / d["water_l"])
    .groupby("variety")["per_litre"].mean()
    .sort_values(ascending=False)
)
result`
    },
    {
      id: 'readable-pandas-2',
      title: 'Chain or not?',
      instructions: `<p>A chain has 17 steps, and in the middle a check fails. What is the best repair?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave it. It worked last week.', why: 'Nobody can find the mistake in there, not even you.' },
      { text: 'Cut it into two or three functions with names, and test each with a small table.', why: 'Yes. Then you also know which part is broken.' },
      { text: 'Go back to df1 to df17.', why: 'Then the old trouble is back.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the greatest advantage of a chain?', options: ['It runs faster', 'It needs no brackets', 'It reads like a recipe, and no old intermediate tables lie around', 'It needs no merge'], answer: 2, explain: 'Speed is about the same.' },
    { q: 'What does <code>.pipe(f)</code> do?', options: ['It passes the table to your function <code>f</code> and goes on with the result', 'It saves the table to a file', 'It draws a chart', 'It checks the types'], answer: 0, explain: 'This puts your own steps into a chain.' },
    { q: 'What makes a good test table?', options: ['As many rows as possible', 'Real customer data', 'Two or three rows with difficult cases, and an answer you know in advance', 'Only gaps'], answer: 2, explain: 'You have to know the right answer without the function.' }
  ],
  project:
  {
    id: 'readable-pandas-p',
    title: 'Functions with a safety net',
    instructions: `<p>A cleaning step is needed in five notebooks. Make a function out of it that others can trust.</p>
<ol><li><code>clean_prices(d)</code>: takes a table with a text column <code>price</code> such as <code>"$4.50"</code> or <code>" 12 "</code>, and gives back a <b>new</b> table in which <code>price</code> is a number. Unreadable texts and negative prices become gaps.</li><li>The table that was put in must stay unchanged.</li><li>The function has a docstring.</li><li><code>test_clean_prices()</code>: a function with at least four <code>assert</code>s for: a normal price, a price with spaces, something unreadable, a negative price. It must pass.</li><li>It must also <b>find</b> mistakes: with a broken version of your function, the test has to fail. (This is tried out for you.)</li></ol>`,
    kind: 'nb',
    cells: [`import pandas as pd

def clean_prices(d):
    d["price"] = d["price"].astype(float)
    return d`, `def test_clean_prices():
    pass

test_clean_prices()`],
    goals: [
    { t: 'The function cleans', py: `r = clean_prices(pd.DataFrame({"price": ["$4.50", " 12 ", "call us", "$-3.00", "-3"], "x": [1, 2, 3, 4, 5]}))
assert near(r["price"], [4.5, 12, np.nan, np.nan, np.nan]) and list(r["x"]) == [1, 2, 3, 4, 5], "Take away the $ and the spaces, then <code>pd.to_numeric(..., errors=\\"coerce\\")</code>, then replace negative ones with <code>where</code>. All rows stay."` },
    { t: 'The input stays as it was', py: `q = pd.DataFrame({"price": ["$4.50"]}); clean_prices(q); assert list(q["price"]) == ["$4.50"], "Use <code>assign</code>, or start with <code>d = d.copy()</code>."` },
    { t: 'It says what it does', py: `assert clean_prices.__doc__, "The first line inside the function: a sentence in three quotation marks."` },
    { t: 'The test passes and notices mistakes', py: `import types
test_clean_prices(); g = dict(test_clean_prices.__globals__); base = lambda d: d.assign(price=pd.to_numeric(d["price"].astype(str).str.replace("$", "").str.strip(), errors="coerce"))
def fails(f):
    g["clean_prices"] = f
    try: types.FunctionType(test_clean_prices.__code__, g)(); return False
    except Exception: return True
assert fails(lambda d: d), "Your test also passes if the function does nothing at all. Compare its result with the numbers you expect."
assert fails(base), "Your test doesn't notice when negative prices stay in. Add an <code>assert</code> for that."` }
  ],
    hint: 'In the test: <code>out = clean_prices(pd.DataFrame({"price": ["$4.50", " 12 ", "call us", "-3"]}))["price"]</code>, then <code>assert out[0] == 4.5</code> and <code>assert pd.isna(out[2])</code>.',
    solution: `# %%
import pandas as pd

def clean_prices(d):
    """Prices as numbers. What can't be read, and what is negative, becomes a gap."""
    p = pd.to_numeric(d["price"].astype(str).str.replace("$", "").str.strip(), errors="coerce")
    return d.assign(price=p.where(p >= 0))
# %%
def test_clean_prices():
    out = clean_prices(pd.DataFrame({"price": ["$4.50", " 12 ", "call us", "-3"]}))["price"]
    assert out[0] == 4.5
    assert out[1] == 12
    assert pd.isna(out[2])
    assert pd.isna(out[3])

test_clean_prices()`
  }
});
