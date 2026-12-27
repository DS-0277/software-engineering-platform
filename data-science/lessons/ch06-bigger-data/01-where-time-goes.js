window.LESSONS.push({
  id: 'where-time-goes',
  title: 'Where the time goes',
  summary: 'Timing, memory, types, and loops to avoid.',
  sections: [
    {
      heading: 'Measure before you repair',
      html: `
<p>A notebook takes four minutes. Most people start by rewriting the part they like least. But nearly always <b>one</b> line eats most of the time, and it is seldom the one you suspect. So measure first.</p>
<p>In Jupyter there are three small commands for it:</p>
<ul><li><code>%time</code> in front of a line: how long does this line take, once?</li><li><code>%%time</code> at the top of a cell: the whole cell.</li><li><code>%timeit</code> in front of a line: runs it many times and gives the average. For very quick things.</li></ul>
<p>In the notebooks of this page, you take a stopwatch from Python:</p>
<div class="ds-slot" data-i="0"></div>
<p>The same result, hundreds of times faster. Your times will be different, the ratio will be similar.</p>
`,
      examples: [
        { caption: 'A stopwatch for two versions', kind: 'cell', lang: 'python', code: `import time
import numpy as np, pandas as pd
rng = np.random.default_rng(1)
d = pd.DataFrame({"shop": rng.integers(1, 5, 200_000), "price": rng.uniform(2, 40, 200_000), "n": rng.integers(1, 6, 200_000)})

def ms(f):
    start = time.perf_counter(); f(); return (time.perf_counter() - start) * 1000

print(f"apply, row by row: {ms(lambda: d.head(20_000).apply(lambda r: r['price'] * r['n'], axis=1)) * 10:,.0f} ms (measured on a tenth)")
print(f"whole columns:     {ms(lambda: d['price'] * d['n']):,.1f} ms")`, out: [{"k":"text","v":"apply, row by row: 1,701 ms (measured on a tenth)\nwhole columns:     2.5 ms\n"}], varies: true }
      ]
    },
    {
      heading: 'The usual suspects',
      html: `
<div class="tbl"><table><tr><th>Slow</th><th>Instead</th></tr><tr><td><code>for i, row in df.iterrows()</code></td><td>calculate with whole columns</td></tr><tr><td><code>df.apply(f, axis=1)</code></td><td>columns, <code>np.where</code>, <code>np.select</code></td></tr><tr><td><code>df = pd.concat([df, new])</code> in a loop</td><td>collect in a list, one <code>concat</code></td></tr><tr><td><code>groupby(...).apply(my_function)</code></td><td><code>agg</code> with built-in names, <code>transform</code></td></tr><tr><td><code>x in list</code> for many x</td><td>a <code>set</code>, or <code>isin</code></td></tr></table></div>
`
    },
    {
      heading: 'Memory',
      html: `
<p>pandas holds everything in the main memory, and most steps make a copy. As a rule, you need <b>three to five times</b> the size of the table as free memory.</p>
<div class="ds-slot" data-i="0"></div>
<p>Text with few different values shrinks most as a <code>category</code>. Small number types are worth it only with millions of rows. <code>float32</code> keeps about seven digits: enough for temperatures, too few for sums of money.</p>
`,
      examples: [
        { caption: 'How much space does each column take?', kind: 'cell', lang: 'python', code: `d["town"] = np.array(["Saltmarsh", "Oakford", "Westbury", "Elmhurst"])[rng.integers(0, 4, len(d))]
before = d.memory_usage(deep=True)
small = d.astype({"shop": "int8", "n": "int8", "price": "float32", "town": "category"})
after = small.memory_usage(deep=True)
print((pd.DataFrame({"before": before, "after": after}) / 1e6).round(2))`, out: [{"k":"text","v":"       before  after\nIndex     0.0    0.0\nshop      1.6    0.2\nprice     1.6    0.8\nn         1.6    0.2\ntown      6.6    0.2\n"}] }
      ],
      tip: 'Quick enough is quick enough. If a notebook runs once a month and takes 40 seconds, leave it alone and drink a cup of tea.'
    }
  ],
  exercises: [
    {
      id: 'where-time-goes-1',
      title: 'Remove the brake',
      instructions: `<p>The loop works, but it is slow. Write the same thing without a loop.</p>
<ol><li><code>fee</code>: a Series with the delivery fee of each order: free from 50 dollars on, otherwise 4.90, and 2.00 more if the parcel is heavier than 10 kg. (The 2.00 is always added, also when delivery is free.)</li><li>No <code>for</code>, no <code>iterrows</code>, no <code>apply</code>.</li><li><code>seconds</code>: how long does your version take? Measure it with <code>time.perf_counter()</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(3); parcels = _p.DataFrame({"value": _r.gamma(2, 18, 30000).round(2), "kg": _r.gamma(2, 3, 30000).round(1)})`,
      cells: [`import time
import numpy as np, pandas as pd

fees = []
for i, row in parcels.head(3000).iterrows():      # only a tenth, otherwise you wait too long
    f = 0 if row["value"] >= 50 else 4.90
    if row["kg"] > 10:
        f = f + 2
    fees.append(f)
sum(fees)`, ``],
      goals: [
      { t: 'The fee of all 30,000 parcels', py: `assert near(np.asarray(fee), np.where(parcels.value >= 50, 0, 4.9) + 2 * (parcels.kg > 10)), "<code>np.where(parcels[\\"value\\"] >= 50, 0, 4.90) + 2 * (parcels[\\"kg\\"] > 10)</code>"` },
      { t: 'Without a loop', py: `assert not used("for ") and not used("iterrows") and not used(".apply("), "Delete the old cell when you no longer need it."` },
      { t: 'Measured', py: `assert 0 < seconds < 5 and used("perf_counter"), "Take the time before and after, and subtract."` }
    ],
      hint: 'A comparison is 0 or 1, so you can multiply it by 2.',
      solution: `# %%
import time
import numpy as np, pandas as pd

start = time.perf_counter()
fee = np.where(parcels["value"] >= 50, 0, 4.90) + 2 * (parcels["kg"] > 10)
seconds = time.perf_counter() - start
seconds`
    },
    {
      id: 'where-time-goes-2',
      title: 'Where do you start?',
      instructions: `<p>A notebook takes 200 seconds: 5 for loading, 180 for a <code>groupby(...).apply(...)</code>, 15 for charts. What is the best next step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make the loading twice as fast.', why: 'You save 2.5 seconds.' },
      { text: 'Replace the apply by built-in functions.', why: 'Yes. If this part becomes 10 times faster, 162 seconds are gone.' },
      { text: 'Buy a faster computer.', why: 'The expensive way, and it helps less.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the first step when a notebook is too slow?', options: ['Rewrite everything', 'Measure which line takes the time', 'Use fewer rows', 'Install another library'], answer: 1, explain: 'Nearly always one line takes most of it.' },
    { q: 'Which text column profits most from <code>category</code>?', options: ['Comments of customers', 'Email addresses', 'The name of the shop: four values in a million rows', 'Order numbers'], answer: 2, explain: 'Many repetitions, few different values.' },
    { q: 'What is faster than <code>df.apply(f, axis=1)</code>?', options: ['<code>df.iterrows()</code>', 'A <code>for</code> loop', 'Calculating with whole columns', '<code>df.map(f)</code>'], answer: 2, explain: '<code>apply</code> with <code>axis=1</code> is a hidden loop in Python.' }
  ],
  project:
  {
    id: 'where-time-goes-p',
    title: 'Half the memory, a tenth of the time',
    instructions: `<p>Repair this analysis without changing a single result.</p>
<ol><li><code>slim</code>: the table <code>logs</code> with better types. It must take up less than a third of the memory, and the values must be the same.</li><li><code>result</code>: the same table as <code>slow_result</code>, one row per <code>bed</code> with the columns <code>n</code>, <code>mean_temp</code> and <code>share_hot</code>, but without <code>apply</code> and without a loop over the beds.</li><li><code>ratio</code>: how many times faster is your version? Measure both.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(8); _k = 400_000
logs = _p.DataFrame({"bed": _n.array(["bed A north", "bed B south", "bed C glasshouse", "bed D terrace"])[_r.integers(0, 4, _k)], "sensor": _r.integers(1, 40, _k), "temp": _r.normal(21, 4, _k).round(1), "ok": _r.choice(["yes", "no"], _k)})`,
    cells: [`import time
import pandas as pd

def slow(d):
    rows = []
    for bed in sorted(d["bed"].unique()):
        part = d[d["bed"] == bed]
        rows.append({"bed": bed, "n": len(part), "mean_temp": part["temp"].mean(),
                     "share_hot": part["temp"].apply(lambda t: 1 if t > 25 else 0).mean()})
    return pd.DataFrame(rows).set_index("bed")

slow_result = slow(logs)
slow_result`, ``],
    goals: [
    { t: 'Less than a third of the memory', py: `assert len(slim) == len(logs) and slim.memory_usage(deep=True).sum() < logs.memory_usage(deep=True).sum() / 3, "Text with few values as <code>category</code>, small whole numbers as <code>int8</code>, temperatures as <code>float32</code>."
assert (slim["bed"].astype(str) == logs["bed"]).all() and near(slim["temp"], logs["temp"], 1e-4) and (slim["sensor"] == logs["sensor"]).all(), "The values have to stay the same."` },
    { t: 'The same result', py: `R = result.copy(); R.index = R.index.astype(str)
assert list(R.columns) == ["n", "mean_temp", "share_hot"] and near(R.sort_index().astype(float).values, slow_result.sort_index().astype(float).values, 1e-3), "<code>assign(hot=...)</code> first, then <code>groupby(\\"bed\\").agg(n=..., mean_temp=..., share_hot=(\\"hot\\", \\"mean\\"))</code>"` },
    { t: 'Measured, and faster', py: `assert ratio > 1.5, "Slow time divided by quick time."` }
  ],
    hint: '<code>groupby(..., observed=True)</code> with categories, and compare the condition for the whole column at once.',
    solution: `# %%
import time
import pandas as pd

def slow(d):
    rows = []
    for bed in sorted(d["bed"].unique()):
        part = d[d["bed"] == bed]
        rows.append({"bed": bed, "n": len(part), "mean_temp": part["temp"].mean(),
                     "share_hot": part["temp"].apply(lambda t: 1 if t > 25 else 0).mean()})
    return pd.DataFrame(rows).set_index("bed")

start = time.perf_counter()
slow_result = slow(logs)
t_slow = time.perf_counter() - start
# %%
slim = logs.astype({"bed": "category", "sensor": "int8", "temp": "float32", "ok": "category"})
start = time.perf_counter()
result = slim.assign(hot=slim["temp"] > 25).groupby("bed", observed=True).agg(n=("temp", "size"), mean_temp=("temp", "mean"), share_hot=("hot", "mean"))
ratio = t_slow / (time.perf_counter() - start)
print(f"{ratio:.0f} times faster")
result`
  }
});
