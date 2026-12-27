window.LESSONS.push({
  id: 'rerun',
  title: 'A project others can rerun',
  summary: 'From one long notebook to a project that runs again next year.',
  sections: [
    {
      heading: 'The test: a new computer, a year later',
      html: `
<p>Lesson 2.5 showed folders, environments and Git. Now a real project gets large. The test remains the same: somebody else gets your folder and types <b>one</b> command. Do the same numbers come out?</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A project that can be understood', kind: 'cell', lang: 'text', code: `churn/
  README.md           what, for whom, how to run it, who to ask
  requirements.txt    exact versions
  config.toml         dates, thresholds, paths: everything you may change
  data/raw/           never changed by hand, not in Git
  data/README.md      where it comes from, date, number of rows, fingerprint
  src/churn/          functions: load, clean, features, train, report
  tests/              small tests for them
  notebooks/          looking and explaining, numbered
  run.py              one command, from the raw data to the report` }
      ]
    },
    {
      heading: 'Notebook or script?',
      html: `
<p>A notebook is a sketchbook: try, look, explain. As soon as a cell is used for the second time, it becomes a <b>function</b> in <code>src/</code>. The notebook then imports it. Rule of thumb: the notebook tells, the module calculates.</p>
`
    },
    {
      heading: 'Four things that must not be hidden',
      html: `
<ol><li><b>Settings</b> in one place, not spread over the code: <code>config["cut_date"]</code>.</li><li><b>Chance:</b> pass on a seed, best as <code>rng = np.random.default_rng(config["seed"])</code>.</li><li><b>"Today":</b> <code>datetime.now()</code> in the code gives other results tomorrow. The date is a setting.</li><li><b>The version of the data.</b> A file can change without its name changing. A <b>fingerprint</b> (hash) notices.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>One cent, and the fingerprint is completely different. Write it into the report: then you will know in a year which data the numbers came from.</p>
`,
      examples: [
        { caption: 'A fingerprint for a file', kind: 'cell', lang: 'python', code: `import hashlib, pandas as pd
def fingerprint(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]
p = pd.read_csv("data/products.csv"); p.to_csv("copy.csv", index=False)
a = fingerprint("copy.csv")
p.loc[0, "price"] += 0.01; p.to_csv("copy.csv", index=False)
print(a, "->", fingerprint("copy.csv"))`, out: [{"k":"text","v":"964ff6ae8b23 -> a1e5590c1c3a\n"}] }
      ]
    },
    {
      heading: 'For large projects',
      html: `
<p>Tools such as <b>DVC</b> store versions of large files next to Git. <b>MLflow</b> and similar ones write a diary of all attempts: settings, data version, results, model file. You don't need this for your first project. But a simple table <code>runs.csv</code> with one row per attempt helps from day one.</p>
`,
      tip: 'Once a week: "Restart, run all". What only works in your head\'s order doesn\'t work.'
    }
  ],
  exercises: [
    {
      id: 'rerun-1',
      title: 'Tidy the project',
      instructions: `<p>In the first cell is an old "analysis". It works, but nobody can rerun it: numbers in the middle of the code, chance without a seed, the date of today. Turn it into a small project.</p>
<ol><li><code>CONFIG</code>: a dictionary with <code>today</code> (<code>"2026-06-30"</code>), <code>days</code> (90), <code>seed</code> (5), <code>n_boot</code> (500).</li><li><code>active(orders, today, days)</code>: the number of orders per <code>customer_id</code> (without gaps) in the last <code>days</code> days up to and including <code>today</code>: a Series.</li><li><code>interval(x, n_boot, rng)</code>: a bootstrap interval (2.5% and 97.5%) for the mean of <code>x</code>, as a tuple of two numbers.</li><li><code>run(config)</code>: loads <code>data/orders.csv</code>, returns a dictionary: <code>config</code>, <code>data</code> (fingerprint, first 12 characters of the SHA-256), <code>customers</code> (number), <code>mean</code>, <code>low</code>, <code>high</code>.</li><li><code>log</code>: a DataFrame with the results of <code>run</code> for <code>days</code> = 30, 90 and 180 (one row each, with a column <code>days</code>).</li></ol>`,
      kind: 'nb',
      data: ['orders'],
      cells: [`import hashlib
import numpy as np, pandas as pd
o = pd.read_csv("data/orders.csv")
o = o[pd.to_datetime(o["order_date"]) > pd.Timestamp("2026-06-30") - pd.Timedelta(days=90)]
c = o["customer_id"].dropna().value_counts()
b = [np.random.choice(c, len(c)).mean() for _ in range(500)]
print(len(c), round(c.mean(), 3), np.quantile(b, [0.025, 0.975]).round(3))`, ``],
      goals: [
      { t: 'Settings in one place', py: `assert {"today", "days", "seed", "n_boot"} <= set(CONFIG) and CONFIG["today"] == "2026-06-30", "A dictionary with all four"` },
      { t: 'A function for the customers', py: `z_ = pd.read_csv("data/orders.csv"); d_ = pd.to_datetime(z_.order_date); w_ = z_[(d_ > "2026-05-31") & (d_ <= "2026-06-30")].customer_id.dropna().value_counts(); a_ = active(z_, "2026-06-30", 30); assert len(a_) == len(w_) and a_.sum() == w_.sum() and len(active(z_, "2025-06-30", 30)) != len(w_) and active(z_, "2025-06-30", 30).sum() == z_[(d_ > "2025-05-31") & (d_ <= "2025-06-30")].customer_id.count(), "Both limits: later than today − days, and not after today"` },
      { t: 'Twice the same', py: `r1_, r2_ = run(CONFIG), run(CONFIG); assert r1_["low"] == r2_["low"] and r1_["low"] < r1_["mean"] < r1_["high"] and r1_["data"] == hashlib.sha256(open("data/orders.csv", "rb").read()).hexdigest()[:12], "Create the generator inside <code>run</code> from the seed"` },
      { t: 'A diary', py: `assert len(log) == 3 and log["days"].tolist() == [30, 90, 180] and log["mean"].is_monotonic_increasing, "<code>run({**CONFIG, \\"days\\": d})</code>"` }
    ],
      hint: '<code>{**CONFIG, "days": 30}</code> creates a copy with one changed setting.',
      solution: `# %%
import hashlib
import numpy as np, pandas as pd
# %%
CONFIG = {"today": "2026-06-30", "days": 90, "seed": 5, "n_boot": 500}

def active(orders, today, days):
    date, today = pd.to_datetime(orders["order_date"]), pd.Timestamp(today)
    recent = orders[(date > today - pd.Timedelta(days=days)) & (date <= today)]
    return recent["customer_id"].dropna().value_counts()

def interval(x, n_boot, rng):
    x = np.asarray(x)
    means = rng.choice(x, (n_boot, len(x))).mean(axis=1)
    low, high = np.quantile(means, [0.025, 0.975])
    return float(low), float(high)

def run(config, path="data/orders.csv"):
    x = active(pd.read_csv(path), config["today"], config["days"])
    low, high = interval(x, config["n_boot"], np.random.default_rng(config["seed"]))
    data = hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]
    return {"config": config, "data": data, "customers": len(x), "mean": x.mean(), "low": low, "high": high}

log = pd.DataFrame([{"days": d, **run({**CONFIG, "days": d})} for d in [30, 90, 180]])
log.drop(columns="config").round(3)`
    },
    {
      id: 'rerun-2',
      title: 'Numbers have changed',
      instructions: `<p>A year later, your report shows 412 customers instead of 415. The code is unchanged. What do you compare first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The computer', why: 'Rarely the reason, and hard to compare.' },
      { text: 'The fingerprint of the data, then the versions of the packages', why: 'Yes. Data are corrected afterwards, for example by cancellations.' },
      { text: 'Nothing, 3 people don\'t matter', why: 'Next time it may be 300.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does <code>datetime.now()</code> not belong in the middle of an analysis?', options: ['It is slow', 'The result changes every day, and nobody can rerun yesterday\'s', 'It is forbidden', 'Because of time zones only'], answer: 1, explain: 'The date is a setting.' },
    { q: 'What does a fingerprint (hash) of a data file tell you?', options: ['Whether the data are correct', 'Whether the file is exactly the same as before', 'How large it is', 'Who changed it'], answer: 1, explain: 'One changed character, another fingerprint.' },
    { q: 'When does a cell become a function in a module?', options: ['Never', 'As soon as you need it for the second time', 'After 100 lines', 'Only when engineers ask'], answer: 1, explain: 'Copied cells drift apart.' }
  ],
  project:
  {
    id: 'rerun-p',
    title: 'From notebook to module',
    instructions: `<p>Build a real small package in the page: files, import, one command.</p>
<ol><li>Write a file <code>shopstats.py</code> with <code>Path("shopstats.py").write_text("""...""")</code>. It contains two functions with a docstring: <code>clean(orders)</code> (only <code>status</code> "complete", <code>order_date</code> as a date) and <code>monthly(orders)</code> (a Series: number of orders per month, index as text like <code>2026-06</code>).</li><li>Import it (<code>import importlib, shopstats; importlib.reload(shopstats)</code>) and create <code>m = shopstats.monthly(shopstats.clean(orders))</code>.</li><li>Write <code>run.py</code>: it reads <code>data/orders.csv</code>, uses <code>shopstats</code> and writes <code>report.csv</code> (two columns: <code>month</code>, <code>orders</code>). Run it with <code>runpy.run_path("run.py")</code>.</li><li><code>again</code>: <code>report.csv</code> read back in. Is it equal to <code>m</code>?</li><li><code>readme</code>: a text of at least 5 lines: what it is, how to run it, what comes in, what comes out, whom to ask. Write it to <code>README.md</code>.</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import importlib, runpy
from pathlib import Path
import pandas as pd
orders = pd.read_csv("data/orders.csv")`, ``],
    goals: [
    { t: 'A module', py: `import shopstats as s_
assert Path("shopstats.py").exists() and s_.clean.__doc__ and s_.monthly.__doc__ and len(s_.clean(orders)) == (orders.status == "complete").sum(), "Two functions, each with a docstring"` },
    { t: 'It works', py: `w_ = orders[orders.status == "complete"].order_date.str[:7].value_counts().sort_index(); assert near(m.tolist(), w_.tolist()) and list(m.index) == list(w_.index), "<code>orders[\\"order_date\\"].dt.strftime(\\"%Y-%m\\")</code>"` },
    { t: 'One command', py: `assert Path("run.py").exists() and "shopstats" in Path("run.py").read_text() and list(again.columns) == ["month", "orders"] and near(again["orders"].tolist(), m.tolist()), "<code>to_csv(\\"report.csv\\", index=False)</code> with both columns"` },
    { t: 'For the next person', py: `assert Path("README.md").exists() and len(readme.strip().splitlines()) >= 5 and "run.py" in readme, "Name the command as well"` }
  ],
    hint: 'In a file text with <code>"""</code> outside, use <code>\'...\'</code> docstrings inside.',
    solution: `# %%
import importlib, runpy
from pathlib import Path
import pandas as pd
orders = pd.read_csv("data/orders.csv")
# %%
Path("shopstats.py").write_text("""import pandas as pd

def clean(orders):
    'Keep complete orders and turn order_date into a date.'
    return orders[orders["status"] == "complete"].assign(order_date=lambda d: pd.to_datetime(d["order_date"]))

def monthly(orders):
    'Number of orders per month, index like 2026-06.'
    return orders["order_date"].dt.strftime("%Y-%m").value_counts().sort_index()
""")
import shopstats
importlib.reload(shopstats)
m = shopstats.monthly(shopstats.clean(orders))
Path("run.py").write_text("""import pandas as pd
import shopstats

m = shopstats.monthly(shopstats.clean(pd.read_csv("data/orders.csv")))
m.rename_axis("month").rename("orders").reset_index().to_csv("report.csv", index=False)
""")
runpy.run_path("run.py")
again = pd.read_csv("report.csv")
readme = """# Orders per month
Counts the complete orders of Fern & Field per month.
Run: python run.py
In: data/orders.csv (from the shop system, every first Monday)
Out: report.csv with month and orders
Questions: ask Juno"""
Path("README.md").write_text(readme)
again.tail(3)`
  }
});
