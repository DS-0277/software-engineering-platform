window.LESSONS.push({
  id: 'load-less',
  title: 'Files that load only what you need',
  summary: 'Parquet, chosen columns, chunks.',
  sections: [
    {
      heading: 'Sacks and drawers',
      html: `
<p>A CSV file is a sack. To find the prices, you have to empty the whole sack, line after line. <b>Parquet</b> is a chest of drawers: every column lies in its own drawer, neatly packed, with a label that says what is in it.</p>
<div class="ds-slot" data-i="0"></div>
<p>What you win: the file is smaller, only the needed columns are read, and the <b>types stay</b>. Dates remain dates, categories remain categories. A CSV forgets them every time.</p>
<div class="home-box"><b>Try it on your own computer</b><p>The notebooks in this page have no Parquet library, because it is very large. On your computer you install it like this:</p><pre>pip install pyarrow</pre><p>Then take any large CSV, save it with <code>to_parquet</code>, and compare the size of both files. A tenth to a third is usual.</p></div>
`,
      examples: [
        { caption: 'Writing and reading Parquet', kind: 'cell', lang: 'python', code: `orders.to_parquet("orders.parquet")

prices = pd.read_parquet(
    "orders.parquet",
    columns=["order_id", "price"],              # open only these drawers
    filters=[("year", "==", 2026)],             # skip whole blocks by their label
)` }
      ]
    },
    {
      heading: 'And if it has to be a CSV?',
      html: `
<p>Then at least take only what you need:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Only two columns, with small types', kind: 'cell', lang: 'python', code: `import pandas as pd
all_of_it = pd.read_csv("data/sensors.csv")
part = pd.read_csv("data/sensors.csv", usecols=["bed", "temp_c"], dtype={"bed": "category", "temp_c": "float32"})
for name, d in [("everything", all_of_it), ("two columns", part)]:
    print(f"{name:12} {d.memory_usage(deep=True).sum() / 1e6:.2f} MB")`, out: [{"k":"text","v":"everything   0.81 MB\ntwo columns  0.04 MB\n"}] }
      ]
    },
    {
      heading: 'Piece by piece',
      html: `
<p>A file with 40 GB doesn't fit into the memory. But for a sum you never need all of it at once. With <code>chunksize</code> you get one portion after the other:</p>
<div class="ds-slot" data-i="0"></div>
<p>Why not take the mean of each portion and then the mean of the means? Because the portions hold different numbers of rows. <b>Sums and counts can be added up, means can't.</b> The median doesn't work this way at all.</p>
`,
      examples: [
        { caption: 'Sum and number per portion, division at the end', kind: 'cell', lang: 'python', code: `total, n = {}, {}
for piece in pd.read_csv("data/sensors.csv", usecols=["bed", "temp_c"], na_values=[-999], chunksize=2000):
    g = piece.groupby("bed")["temp_c"].agg(["sum", "count"])
    for bed, row in g.iterrows():
        total[bed] = total.get(bed, 0) + row["sum"]
        n[bed] = n.get(bed, 0) + row["count"]
print({bed: round(float(total[bed] / n[bed]), 2) for bed in total})`, out: [{"k":"text","v":"{'A': 19.58, 'B': 19.8, 'C': 21.12, 'D': 19.46}\n"}] }
      ],
      tip: 'Test new code on the first 10,000 rows: <code>pd.read_csv(file, nrows=10_000)</code>. Only when it runs, let it loose on everything.'
    }
  ],
  exercises: [
    {
      id: 'load-less-1',
      title: 'One portion after the other',
      instructions: `<p><code>visits.csv</code> is far too large for the memory. (Here it is small, so that you don't have to wait. Please act as if.) Read it with <code>chunksize=5000</code> and never hold more than one portion.</p>
<ol><li><code>rows</code>: the number of rows in the whole file.</li><li><code>mean_minutes</code>: the mean of the column <code>minutes</code>.</li><li><code>per_page</code>: the number of visits per <code>page</code> in the whole file, as a Series, highest first.</li><li><code>longest</code>: the longest visit in minutes.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(6); _k = 42_317
_p.DataFrame({"visit": range(1, _k+1), "page": _r.choice(["home", "ferns", "roses", "pots", "help"], _k, p=[.4, .2, .18, .15, .07]), "minutes": _r.exponential(2.4, _k).round(2)}).to_csv("visits.csv", index=False)`,
      cells: [`import pandas as pd
pd.read_csv("visits.csv", nrows=3)`, ``],
      goals: [
      { t: 'The number of rows', py: `assert rows == 42317, "Add up <code>len(piece)</code>."` },
      { t: 'The mean over all portions', py: `assert near(mean_minutes, pd.read_csv("visits.csv")["minutes"].mean(), 1e-6), "Collect the sum and the number, and divide at the very end."` },
      { t: 'Visits per page', py: `assert near(per_page.values, pd.read_csv("visits.csv")["page"].value_counts().values), "Collect the counts of each portion in a list, stack them, then add up by page."` },
      { t: 'The longest visit', py: `assert near(longest, pd.read_csv("visits.csv")["minutes"].max()), "The maximum of the maxima. This one may be put together."` },
      { t: 'Piece by piece', py: `assert used("chunksize"), "<code>for piece in pd.read_csv(\\"visits.csv\\", chunksize=5000):</code>"` }
    ],
      hint: '<code>pd.concat(parts).groupby(level=0).sum()</code> adds up counts with the same label.',
      solution: `# %%
import pandas as pd
rows, total, longest, parts = 0, 0.0, 0.0, []
for piece in pd.read_csv("visits.csv", chunksize=5000):
    rows += len(piece)
    total += piece["minutes"].sum()
    longest = max(longest, piece["minutes"].max())
    parts.append(piece["page"].value_counts())
mean_minutes = total / rows
per_page = pd.concat(parts).groupby(level=0).sum().sort_values(ascending=False)
rows, mean_minutes, longest, per_page`
    },
    {
      id: 'load-less-2',
      title: 'Can you put it together from portions?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, simply', 'Yes, with two numbers', 'Not simply'],
      items: [
      { text: 'Sum', bucket: 'Yes, simply', why: 'Add up the sums.' },
      { text: 'Maximum', bucket: 'Yes, simply', why: 'The maximum of the maxima.' },
      { text: 'Number of rows', bucket: 'Yes, simply', why: 'Add up the counts.' },
      { text: 'Mean', bucket: 'Yes, with two numbers', why: 'Sum and count, divided at the end.' },
      { text: 'Median', bucket: 'Not simply', why: 'You would need all values, or an estimate.' },
      { text: 'Number of different customers', bucket: 'Not simply', why: 'The same customer may be in several portions. You have to remember all numbers seen so far.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is reading two columns from Parquet so much quicker than from CSV?', options: ['Parquet has fewer rows', 'Each column is stored on its own, so the others aren\'t touched', 'Parquet is text', 'The computer guesses the rest'], answer: 1, explain: 'In a CSV every line has to be read completely.' },
    { q: 'You calculate the mean of each portion and then the mean of the means. What is wrong?', options: ['Nothing', 'The last, shorter portion counts as much as the others', 'It is too slow', 'Means can\'t be stored'], answer: 1, explain: 'Keep sums and counts, and divide at the end.' },
    { q: 'What else does Parquet keep that a CSV loses?', options: ['The colours', 'The formulas', 'The type of each column', 'The file name'], answer: 2, explain: 'No more reading dates again and again.' }
  ],
  project:
  {
    id: 'load-less-p',
    title: 'The nightly export',
    instructions: `<p>Every night a file with all orders of the last years arrives. For the report you need little of it.</p>
<ol><li>Write <code>load(path, since)</code>: reads the file in portions of 4,000 rows, keeps only <code>order_id</code>, <code>order_date</code>, <code>shop_id</code> and <code>status</code>, and of these only complete orders from the date <code>since</code> on (a text such as <code>"2026-01-01"</code>). It gives back <b>one</b> table with real dates and a fresh index.</li><li><code>new</code>: <code>load("data/orders.csv", "2026-01-01")</code>.</li><li><code>share</code>: which share of the rows in the file did you have to keep?</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import pandas as pd

def load(path, since):
    ...`, ``],
    goals: [
    { t: 'The right rows', py: `O = pd.read_csv("data/orders.csv"); k = O[(O.status == "complete") & (O.order_date >= "2026-01-01")]
assert len(new) == len(k) and near(new["order_id"], k["order_id"]), "Filter each portion, put the rest into a list, stack once at the end."` },
    { t: 'Four columns, real dates, fresh index', py: `assert set(new.columns) == {"order_id", "order_date", "shop_id", "status"} and str(new["order_date"].dtype).startswith("datetime64") and list(new.index[:2]) == [0, 1], "<code>usecols</code>, <code>parse_dates</code> and <code>ignore_index=True</code>."` },
    { t: 'It works for another date', py: `O = pd.read_csv("data/orders.csv"); k = O[(O.status == "complete") & (O.order_date >= "2025-06-01")]
assert len(load("data/orders.csv", "2025-06-01")) == len(k), "The date must come from <code>since</code>."` },
    { t: 'In portions', py: `assert used("chunksize"), "Read with <code>chunksize=4000</code>."` },
    { t: 'The share', py: `assert near(share, len(new) / 16699, 1e-4), "Rows kept divided by all rows of the file."` }
  ],
    hint: 'Dates written as year-month-day can be compared as text, too.',
    solution: `# %%
import pandas as pd

def load(path, since):
    """Complete orders from the day \`since\` on, read in portions."""
    parts, load.seen = [], 0
    for piece in pd.read_csv(path, usecols=["order_id", "order_date", "shop_id", "status"], parse_dates=["order_date"], chunksize=4000):
        load.seen += len(piece)
        parts.append(piece[(piece["status"] == "complete") & (piece["order_date"] >= since)])
    return pd.concat(parts, ignore_index=True)
# %%
new = load("data/orders.csv", "2026-01-01")
share = len(new) / load.seen
len(new), share`
  }
});
