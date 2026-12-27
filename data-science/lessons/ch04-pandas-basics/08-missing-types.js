window.LESSONS.push({
  id: 'missing-types',
  title: 'Missing values and types',
  summary: 'NaN, pd.NA, nullable types, the new text type.',
  sections: [
    {
      heading: 'A gap is not zero',
      html: `
<p>A thermometer failed. A customer gave no age. In the table this is a gap, and different functions treat it differently:</p>
<div class="ds-slot" data-i="0"></div>
<p>Sums and means skip gaps. Calculations row by row keep them. And replacing by zero is an <b>opinion</b>: it says that the thermometer measured zero degrees.</p>
<p>A special case that surprises many:</p>
<div class="ds-slot" data-i="1"></div>
<p>The sum of only gaps is <b>0</b>. In a table with monthly sales this looks as if the shop had sold nothing, although only the report is missing. <code>min_count=1</code> asks for at least one real value.</p>
`,
      examples: [
        { caption: 'What happens to a gap?', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
s = pd.Series([10, np.nan, 20, 30])
print("sum", s.sum(), "| mean", s.mean(), "| count", s.count(), "| size", s.size)
print("mean if a gap counts as zero:", s.fillna(0).mean())
print((s + 5).tolist(), s.cumsum().tolist())`, out: [{"k":"text","v":"sum 60.0 | mean 20.0 | count 3 | size 4\nmean if a gap counts as zero: 15.0\n[15.0, nan, 25.0, 35.0] [10.0, nan, 30.0, 60.0]\n"}] },
        { caption: 'The sum of nothing', kind: 'cell', lang: 'python', code: `empty = pd.Series([np.nan, np.nan])
print(empty.sum(), empty.mean(), empty.sum(min_count=1))`, out: [{"k":"text","v":"0.0 nan nan\n"}] }
      ]
    },
    {
      heading: 'Finding and filling',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Give <code>dropna</code> the columns it should look at. Without <code>subset</code>, one gap in an unimportant column throws away the whole row. How to fill honestly comes in Lesson 7.3.</p>
`,
      examples: [
        { caption: 'Three tools for gaps', kind: 'cell', lang: 'python', code: `t = pd.DataFrame({"bed": ["A", "A", "B", "B"], "temp": [18.0, np.nan, np.nan, 21.0]})
print(t["temp"].isna().sum(), "gaps")
print(t.dropna(subset=["temp"]))
print(t["temp"].fillna(t.groupby("bed")["temp"].transform("mean")).tolist())`, out: [{"k":"text","v":"2 gaps\n  bed  temp\n0   A  18.0\n3   B  21.0\n[18.0, 18.0, 21.0, 21.0]\n"}] }
      ]
    },
    {
      heading: 'Types that can hold a gap',
      html: `
<div class="tbl"><table><tr><th>Written</th><th>Holds</th><th>Gap</th></tr><tr><td><code>int64</code></td><td>whole numbers</td><td>not possible, becomes <code>float64</code></td></tr><tr><td><code>Int64</code></td><td>whole numbers</td><td><code>&lt;NA&gt;</code></td></tr><tr><td><code>boolean</code></td><td>true and false</td><td><code>&lt;NA&gt;</code></td></tr><tr><td><code>str</code></td><td>text (since pandas 3)</td><td><code>NaN</code></td></tr><tr><td><code>category</code></td><td>a few fixed values</td><td><code>NaN</code></td></tr><tr><td><code>datetime64</code></td><td>dates</td><td><code>NaT</code></td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p><code>errors="coerce"</code> is handy and dangerous: it swallows everything it can't read. Always count afterwards how many gaps are <b>new</b>.</p>
`,
      examples: [
        { caption: 'Whole numbers with a gap', kind: 'cell', lang: 'python', code: `raw = pd.Series(["12", "7", "n/a", "31"])
numbers = pd.to_numeric(raw, errors="coerce")       # what isn't a number becomes a gap
print(numbers.tolist(), numbers.dtype)
print(numbers.astype("Int64").tolist())`, out: [{"k":"text","v":"[12.0, 7.0, nan, 31.0] float64\n[12, 7, <NA>, 31]\n"}] }
      ],
      tip: '<code>pd.NA</code> says "I don\'t know" even in comparisons: <code>pd.NA &gt; 5</code> is <code>&lt;NA&gt;</code>. As a condition for rows, <code>&lt;NA&gt;</code> counts as false.'
    }
  ],
  exercises: [
    {
      id: 'missing-types-1',
      title: 'Gaps with care',
      instructions: `<p><code>d</code> is a delivery list that came as text.</p>
<ol><li><code>amount</code>: a new column in which <code>amount_raw</code> is a number. What can't be read becomes a gap.</li><li><code>lost</code>: how many values became gaps <b>because</b> they couldn't be read? (Those that were empty before don't count.)</li><li><code>unread</code>: a list of those texts.</li><li><code>per_supplier</code>: the sum of <code>amount</code> per supplier. A supplier without a single readable amount must get a gap, not 0.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
d = _p.DataFrame({"supplier": ["Greenway"]*4 + ["Fernhill"]*4 + ["Lindqvist"]*2, "amount_raw": ["12", "7", None, "31", "4", "ca. 20", "18", "x", "unknown", None]})`,
      cells: [`import pandas as pd
d`, ``],
      goals: [
      { t: 'A column of numbers', py: `assert near(d["amount"], pd.to_numeric(d["amount_raw"], errors="coerce")), "<code>pd.to_numeric(..., errors=\\"coerce\\")</code>"` },
      { t: 'How many were unreadable', py: `assert lost == 3, "Gaps afterwards minus gaps before."` },
      { t: 'Which ones', py: `assert sorted(unread) == ["ca. 20", "unknown", "x"], "Rows where <code>amount</code> is missing but <code>amount_raw</code> is not."` },
      { t: 'The sums, and an honest gap', py: `assert near(per_supplier.sort_index().values, [22, 50, np.nan]), "<code>.sum(min_count=1)</code>"` }
    ],
      done: '"ca. 20" could be saved by hand. You only know because you looked.',
      hint: '<code>d.loc[d["amount"].isna() &amp; d["amount_raw"].notna(), "amount_raw"]</code>',
      solution: `# %%
import pandas as pd
d["amount"] = pd.to_numeric(d["amount_raw"], errors="coerce")
bad = d["amount"].isna() & d["amount_raw"].notna()
lost = bad.sum()
unread = d.loc[bad, "amount_raw"].tolist()
per_supplier = d.groupby("supplier")["amount"].sum(min_count=1)
print(lost, unread)
per_supplier`
    },
    {
      id: 'missing-types-2',
      title: 'Fill or leave?',
      instructions: `<p>A survey asks: "How many plants did you throw away last year?" 30% left it empty. Somebody fills in 0. What happens?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The average becomes too large.', why: 'Zeros pull it down.' },
      { text: 'Nothing bad, an empty field probably means none.', why: 'Perhaps for some. Others didn\'t want to admit it.' },
      { text: 'The average becomes too small, and nobody can see any more that a third didn\'t answer.', why: 'Yes. Report the average of those who answered, and the 30% beside it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the mean of [10, gap, 20] in pandas?', options: ['10', '15', 'A gap', 'An error'], answer: 1, explain: 'pandas skips the gap and divides by 2, not by 3.' },
    { q: 'What is the sum of a column with only gaps?', options: ['A gap', '0', 'An error', '1'], answer: 1, explain: 'With <code>min_count=1</code> you get a gap instead, which is usually more honest.' },
    { q: 'What should you always do after <code>errors="coerce"</code>?', options: ['Fill all gaps with 0', 'Sort the table', 'Count how many gaps are new, and look at them', 'Convert back to text'], answer: 2, explain: 'It swallows everything it can\'t read, without a message.' }
  ],
  project:
  {
    id: 'missing-types-p',
    title: 'The right type for each column',
    instructions: `<p>A table with 200,000 rows takes up too much memory, and its types are wrong. Tidy it up.</p>
<p><code>big</code> has the columns <code>order_id</code>, <code>customer_id</code>, <code>status</code>, <code>shipped</code>, <code>delivered</code>, <code>note</code>.</p>
<ol><li>Make a new table <code>slim</code> in which <code>customer_id</code> is <code>Int64</code>, <code>status</code> a <code>category</code>, <code>shipped</code> is <code>boolean</code> and <code>delivered</code> a real date. The number of rows and columns stays the same.</li><li><code>before</code> and <code>after</code>: the memory of both tables in megabytes. Use <code>memory_usage(deep=True).sum()</code>.</li><li><code>gaps</code>: the number of gaps in each column of <code>slim</code>. They must be the same as in <code>big</code>.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2); _k = 200_000
_c = _r.integers(1, 5000, _k).astype(float); _c[_r.random(_k) < .1] = _n.nan
_y = _r.choice([1.0, 0.0], _k); _y[_r.random(_k) < .03] = _n.nan
_dd = _p.Series(_p.Timestamp("2026-01-01") + _p.to_timedelta(_r.integers(0, 180, _k), "D")).dt.strftime("%Y-%m-%d"); _dd[_r.random(_k) < .2] = _n.nan
big = _p.DataFrame({"order_id": _n.arange(_k), "customer_id": _c, "status": _r.choice(["complete", "cancelled", "returned"], _k, p=[.9, .06, .04]), "shipped": _y, "delivered": _dd, "note": ""})`,
    cells: [`import pandas as pd
big.info(memory_usage="deep")`, ``],
    goals: [
    { t: 'The four types', py: `t = slim.dtypes.astype(str); assert t["customer_id"] == "Int64" and t["status"] == "category" and t["shipped"] == "boolean" and t["delivered"].startswith("datetime64"), "<code>big.astype({\\"customer_id\\": \\"Int64\\", \\"status\\": \\"category\\", \\"shipped\\": \\"boolean\\"})</code>, and <code>pd.to_datetime</code> for the date."` },
    { t: 'Nothing lost', py: `assert slim.shape == big.shape and near(gaps.values, big.isna().sum().values), "Same shape, same gaps."` },
    { t: 'Less memory', py: `assert near(before, big.memory_usage(deep=True).sum() / 1e6, 1.5) and near(after, slim.memory_usage(deep=True).sum() / 1e6, 1.5) and after < before, "Divide the bytes by 1,000,000."` }
  ],
    hint: '<code>big.astype({...}).assign(delivered=lambda d: pd.to_datetime(d["delivered"]))</code>',
    solution: `# %%
import pandas as pd
slim = big.astype({"customer_id": "Int64", "status": "category", "shipped": "boolean"})
slim["delivered"] = pd.to_datetime(slim["delivered"])
before = big.memory_usage(deep=True).sum() / 1e6
after = slim.memory_usage(deep=True).sum() / 1e6
gaps = slim.isna().sum()
print(f"{before:.1f} MB before, {after:.1f} MB after")
gaps`
  }
});
