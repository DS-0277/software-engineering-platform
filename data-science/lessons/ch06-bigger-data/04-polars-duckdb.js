window.LESSONS.push({
  id: 'polars-duckdb',
  title: 'Polars and DuckDB',
  summary: 'The same task in three tools, and when to switch.',
  sections: [
    {
      heading: 'One question, three languages',
      html: `
<p>pandas is everywhere, and up to a few million rows it is quick enough. Two newer tools take over when it gets tight. Both use all the cores of your computer, and both plan the whole question before they touch a single row.</p>
<div class="ds-slot" data-i="0"></div>
<div class="ds-slot" data-i="1"></div>
<div class="ds-slot" data-i="2"></div>
`,
      examples: [
        { caption: 'Our question in pandas', kind: 'cell', lang: 'python', code: `import pandas as pd
d = pd.read_csv("data/tomatoes.csv")
(d[d["sun_hours"] >= 6]
   .groupby("variety", as_index=False).agg(plants=("plant", "size"), mean=("yield_kg", "mean"))
   .sort_values("mean", ascending=False).round(2))`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>variety</th><th>plants</th><th>mean</th></tr></thead><tbody><tr><th>1</th><td>Roma</td><td>31</td><td>5.07</td></tr><tr><th>0</th><td>Gardener</td><td>37</td><td>4.85</td></tr><tr><th>2</th><td>Sungold</td><td>31</td><td>4.78</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] },
        { caption: 'The same in Polars', kind: 'cell', lang: 'python', code: `import polars as pl

(pl.scan_csv("data/tomatoes.csv")               # scan: only make a plan, read nothing yet
   .filter(pl.col("sun_hours") >= 6)
   .group_by("variety")
   .agg(pl.len().alias("plants"), pl.col("yield_kg").mean().alias("mean"))
   .sort("mean", descending=True)
   .collect())                                   # now carry out the plan` },
        { caption: 'The same in DuckDB', kind: 'cell', lang: 'python', code: `import duckdb

duckdb.sql("""
    SELECT variety, COUNT(*) AS plants, AVG(yield_kg) AS mean
    FROM 'data/tomatoes.csv'                     -- a file as if it were a table
    WHERE sun_hours >= 6
    GROUP BY variety
    ORDER BY mean DESC
""").df()                                        # as a pandas table` }
      ]
    },
    {
      heading: 'What is different',
      html: `
<p><b>Polars</b> has no index. Rows are found by their values, not by labels. Everything is written with <code>pl.col(...)</code>, and that is why <code>pd.col</code> in pandas 3 looks so familiar. With <code>scan_...</code> and <code>collect()</code> it first sees the whole plan: it reads only the columns that are needed and filters while reading.</p>
<p><b>DuckDB</b> is a database in a single file, without a server. It speaks SQL, reads CSV and Parquet directly, and can also query a pandas table that lies in your notebook: <code>duckdb.sql("SELECT ... FROM d")</code>. If the memory is too small, it uses the disk.</p>
<div class="home-box"><b>Try both on your own computer</b><p>Neither of them runs inside this page. On your computer they are installed in a minute:</p><pre>pip install polars duckdb pyarrow</pre><p>Take the examples above, change the path, and run them. Then try a file with a few million rows and measure all three.</p></div>
`
    },
    {
      heading: 'When to switch?',
      html: `
<p>Not because of a comparison on the internet. Switch when <b>you</b> wait or when the memory runs out. And you don't have to switch completely: DuckDB for the heavy question at the start, then pandas for the rest, because charts, statsmodels and scikit-learn all understand pandas.</p>
`,
      tip: 'Before you change the tool, use Lessons 6.1 to 6.3: remove loops, load fewer columns, use better types. This is often enough.'
    }
  ],
  exercises: [
    {
      id: 'polars-duckdb-1',
      title: 'Which tool fits best?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['pandas', 'Polars', 'DuckDB', 'None of these'],
      items: [
      { text: '50,000 rows, then a chart and a regression', bucket: 'pandas', why: 'Everything fits in, and all the libraries understand it.' },
      { text: 'A short analysis that a colleague should be able to read', bucket: 'pandas', why: 'Nearly everybody knows it.' },
      { text: 'A chain of 20 steps with 80 million rows, every night', bucket: 'Polars', why: 'All cores, and one plan for the whole.' },
      { text: '200 Parquet files, one question in SQL', bucket: 'DuckDB', why: '<code>FROM \'folder/*.parquet\'</code>' },
      { text: 'Join two tables that are larger than the memory', bucket: 'DuckDB', why: 'It moves parts to the disk.' },
      { text: '50 terabytes that 200 people use every day', bucket: 'None of these', why: 'That is work for a data warehouse. The Data Engineering course covers it.' }
    ]
    },
    {
      id: 'polars-duckdb-2',
      title: 'The colleague\'s advice',
      instructions: `<p>"pandas is dead, we are switching everything to Polars." Your notebooks run for ten seconds. What is a good answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ten seconds are no problem. We\'ll use Polars for the nightly job that takes 50 minutes.', why: 'Yes. Change where it hurts, and leave the rest.' },
      { text: 'Never, pandas is enough for everything.', why: 'For the nightly job it obviously isn\'t.' },
      { text: 'Agreed, the faster tool is always better.', why: 'Learning, rewriting and testing cost weeks. You win ten seconds.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does <code>scan_csv</code> in Polars do?', options: ['It reads the whole file at once', 'It only makes a plan. The file is read at <code>collect()</code>', 'It checks the file for viruses', 'It copies the file'], answer: 1, explain: 'So Polars can leave out columns and rows that nobody needs.' },
    { q: 'What is DuckDB?', options: ['A faster kind of CSV', 'A server for large companies', 'A database in one file that answers SQL questions, also about CSV, Parquet and pandas tables', 'A chart library'], answer: 2, explain: 'No server, no setup.' },
    { q: 'When is it time to leave pandas?', options: ['As soon as there is something newer', 'When you really wait too long, or the memory isn\'t enough, and the simple cures are used up', 'From 1,000 rows on', 'Never'], answer: 1, explain: 'First measure, load less, choose better types.' }
  ],
  project:
  {
    id: 'polars-duckdb-p',
    title: 'Think in Polars, write in pandas',
    instructions: `<p>You can practise the way Polars thinks in pandas 3. Rewrite the notebook in this style:</p>
<ol><li>One chain, stored in <code>result</code>, without intermediate tables.</li><li><b>Early</b> filters: first the rows and columns that are needed, then the calculation.</li><li>New columns with <code>assign</code> and <code>pd.col(...)</code>, no <code>lambda</code>.</li><li>No index: the variety stays a normal column to the end.</li><li>The same numbers as in <code>old</code>.</li></ol>`,
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import pandas as pd
t = pd.read_csv("data/tomatoes.csv")
t["per_gram"] = 0.0
for i in t.index:
    if t.loc[i, "feed_g"] > 0:
        t.loc[i, "per_gram"] = t.loc[i, "yield_kg"] / t.loc[i, "feed_g"]
t = t[t["feed_g"] > 0]
t = t[t["sun_hours"] >= 6]
old = t.groupby("variety")["per_gram"].mean()
old`, ``],
    goals: [
    { t: 'The same numbers', py: `assert "variety" in result.columns and near(result.set_index("variety")["per_gram"].sort_index().values, old.sort_index().values), "One row per variety, with the columns <code>variety</code> and <code>per_gram</code>. Use <code>as_index=False</code>."` },
    { t: 'pd.col instead of lambda', py: `assert used("pd.col(") and not used("lambda"), "<code>.assign(per_gram=pd.col(\\"yield_kg\\") / pd.col(\\"feed_g\\"))</code>"` },
    { t: 'Early filters', py: `a = src.rfind("pd.col("); b = src.rfind("query("); assert b != -1 and b < a or "usecols" in src, "Put the filter before the calculation, for example with <code>.query(\\"feed_g > 0 and sun_hours >= 6\\")</code>."` }
  ],
    hint: 'Keep the old cell for comparing. Read only the needed columns with <code>usecols</code>.',
    solution: `# %%
import pandas as pd
t = pd.read_csv("data/tomatoes.csv")
t = t[(t["feed_g"] > 0) & (t["sun_hours"] >= 6)]
old = (t["yield_kg"] / t["feed_g"]).groupby(t["variety"]).mean()
# %%
result = (
    pd.read_csv("data/tomatoes.csv", usecols=["variety", "sun_hours", "feed_g", "yield_kg"])
    .query("feed_g > 0 and sun_hours >= 6")
    .assign(per_gram=pd.col("yield_kg") / pd.col("feed_g"))
    .groupby("variety", as_index=False).agg(per_gram=("per_gram", "mean"))
)
result`
  }
});
