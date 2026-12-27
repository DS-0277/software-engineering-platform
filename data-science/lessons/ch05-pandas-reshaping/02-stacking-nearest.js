window.LESSONS.push({
  id: 'stacking-nearest',
  title: 'Stacking and nearest matches',
  summary: 'concat, merge_asof for sensor times.',
  sections: [
    {
      heading: 'One below the other',
      html: `
<p><code>merge</code> puts tables side by side. <code>concat</code> stacks them:</p>
<div class="ds-slot" data-i="0"></div>
<p>A column that is missing in one table becomes gaps. With <code>keys</code> each row knows where it came from. Without <code>ignore_index=True</code> the old row labels stay, and then there are two rows with the label 0.</p>
`,
      examples: [
        { caption: 'Two months in one table', kind: 'cell', lang: 'python', code: `import pandas as pd
may = pd.DataFrame({"product": ["fern", "rose"], "sold": [40, 12]})
june = pd.DataFrame({"product": ["fern", "basil"], "sold": [35, 60], "online": [5, 22]})
pd.concat([may, june], keys=["May", "June"], names=["month", "row"]).reset_index("month")`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>month</th><th>product</th><th>sold</th><th>online</th></tr><tr><th>row</th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>0</th><td>May</td><td>fern</td><td>40</td><td>NaN</td></tr><tr><th>1</th><td>May</td><td>rose</td><td>12</td><td>NaN</td></tr><tr><th>0</th><td>June</td><td>fern</td><td>35</td><td>5.0</td></tr><tr><th>1</th><td>June</td><td>basil</td><td>60</td><td>22.0</td></tr></tbody></table><small>4 rows × 4 columns</small>"}] }
      ],
      tip: 'Never stack in a loop with <code>df = pd.concat([df, new])</code>. Each time everything is copied. Collect the parts in a list and stack them once at the end.'
    },
    {
      heading: 'When the times don\'t quite match',
      html: `
<p>The thermometer writes at 14:00, 15:00, 16:00. Somebody waters at 14:37. What temperature was it then? A normal merge finds no partner, because no time is exactly the same. <code>merge_asof</code> takes the <b>last one before it</b>:</p>
<div class="ds-slot" data-i="0"></div>
<p>Three rules:</p>
<ul><li>Both tables have to be <b>sorted by time</b>.</li><li><code>by</code> gives a second key that has to match exactly, here the bed.</li><li><code>tolerance</code> sets how old the partner may be. If there is nothing in that time, you get a gap. Without a tolerance, a reading from last winter would do as well.</li></ul>
<p><code>direction="nearest"</code> takes the closest one, also from the future. Careful: if you want to <b>predict</b> something later, the future must not come in.</p>
`,
      examples: [
        { caption: 'The temperature at the moment of watering', kind: 'cell', lang: 'python', code: `waterings = pd.read_csv("data/waterings.csv", parse_dates=["time"])
sensors = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
m = pd.merge_asof(waterings.sort_values("time"), sensors[["time", "bed", "temp_c"]].sort_values("time"),
                  on="time", by="bed", tolerance=pd.Timedelta("1h"))
m.head(4)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>time</th><th>bed</th><th>litres</th><th>temp_c</th></tr></thead><tbody><tr><th>0</th><td>2026-04-01 07:01:00</td><td>D</td><td>15.8</td><td>13.4</td></tr><tr><th>1</th><td>2026-04-01 07:26:00</td><td>A</td><td>15.6</td><td>12.2</td></tr><tr><th>2</th><td>2026-04-01 07:32:00</td><td>C</td><td>15.0</td><td>14.5</td></tr><tr><th>3</th><td>2026-04-01 07:44:00</td><td>B</td><td>14.0</td><td>13.0</td></tr></tbody></table><small>4 rows × 4 columns</small>"}] }
      ]
    }
  ],
  exercises: [
    {
      id: 'stacking-nearest-1',
      title: 'Which price was valid?',
      instructions: `<p>The price of the climbing rose changed several times. <code>prices</code> says from when each price was valid. <code>sales</code> has the time of each sale.</p>
<ol><li><code>all_sales</code>: the tables <code>april</code> and <code>may</code> stacked, with a fresh index.</li><li><code>t</code>: <code>all_sales</code> with the price that was valid <b>at that moment</b>.</li><li><code>revenue</code>: the sum of quantity times price.</li><li><code>no_price</code>: how many sales have no price, because they happened before the first price?</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p, numpy as _n
_r = _n.random.default_rng(44)
prices = _p.DataFrame({"valid_from": _p.to_datetime(["2026-05-10 09:00", "2026-04-02 09:00", "2026-04-20 12:00"]), "price": [21.0, 17.0, 19.0]}); prices["valid_from"] = prices["valid_from"].astype("datetime64[us]")
def _s(a, b, n): return _p.DataFrame({"sold_at": _p.Series(_p.Timestamp(a) + _p.to_timedelta(_r.uniform(0, b, n), "h")).dt.floor("min").astype("datetime64[us]"), "quantity": _r.integers(1, 5, n)})
april, may = _s("2026-04-01 09:00", 29*24, 40), _s("2026-05-01 09:00", 30*24, 45)`,
      cells: [`import pandas as pd
prices`, ``],
      goals: [
      { t: 'April and May in one table', py: `assert len(all_sales) == 85 and list(all_sales.index) == list(range(85)), "<code>pd.concat([april, may], ignore_index=True)</code>"` },
      { t: 'The price of that moment', py: `a = pd.concat([april, may]).sort_values("sold_at"); k = pd.merge_asof(a, prices.sort_values("valid_from"), left_on="sold_at", right_on="valid_from")
assert len(t) == 85 and near(t.sort_values("sold_at")["price"].values, k["price"].values), "Sort both by time, then <code>pd.merge_asof(..., left_on=\\"sold_at\\", right_on=\\"valid_from\\")</code>."` },
      { t: 'The revenue', py: `a = pd.concat([april, may]).sort_values("sold_at"); k = pd.merge_asof(a, prices.sort_values("valid_from"), left_on="sold_at", right_on="valid_from")
assert near(revenue, (k.price * k.quantity).sum()), "Quantity times price, then the sum."` },
      { t: 'Sales without a price', py: `a = pd.concat([april, may]).sort_values("sold_at"); k = pd.merge_asof(a, prices.sort_values("valid_from"), left_on="sold_at", right_on="valid_from")
assert no_price == k.price.isna().sum(), "Count the gaps in <code>price</code>."` }
    ],
      hint: 'The list of prices isn\'t sorted. <code>merge_asof</code> complains about that.',
      solution: `# %%
import pandas as pd
# %%
all_sales = pd.concat([april, may], ignore_index=True)
t = pd.merge_asof(all_sales.sort_values("sold_at"), prices.sort_values("valid_from"), left_on="sold_at", right_on="valid_from")
revenue = (t["quantity"] * t["price"]).sum()
no_price = t["price"].isna().sum()
revenue, no_price`
    },
    {
      id: 'stacking-nearest-2',
      title: 'Which direction?',
      instructions: `<p>You build a table to predict whether a customer will order tomorrow. For each day you attach the newest rating of the customer with <code>merge_asof</code>. Which direction?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'backward, the default: only ratings from before that day.', why: 'Right. This keeps the future out.' },
      { text: 'forward.', why: 'That takes only the future.' },
      { text: 'nearest, because the closest rating is the best one.', why: 'It may be from the future. Then your model knows things it can\'t know in real life.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does <code>merge_asof</code> find for a watering at 14:37?', options: ['Only a reading at exactly 14:37', 'The last reading before 14:37', 'The mean of the whole day', 'The first reading after 14:37'], answer: 1, explain: 'With <code>direction</code> you can change that.' },
    { q: 'What does the <code>tolerance</code> protect you from?', options: ['Rows that are doubled', 'A partner that is far too old', 'Wrong types', 'Missing beds'], answer: 1, explain: 'Without a border, a reading from months ago would be used.' },
    { q: 'What is the better way to stack 100 files?', options: ['100 times <code>df = pd.concat([df, new])</code>', 'Collect them in a list, then one <code>pd.concat</code>', '100 merges', 'By hand'], answer: 1, explain: 'Each <code>concat</code> copies everything. A hundred copies are slow.' }
  ],
  project:
  {
    id: 'stacking-nearest-p',
    title: 'Twelve files, one table',
    instructions: `<p>Every bed and every month has a file of its own: <code>log_A_04.csv</code>, <code>log_B_05.csv</code> and so on. Put them together.</p>
<ol><li><code>logs</code>: all files in one table. Each row also knows its <code>bed</code> and its <code>month</code> (as whole number), which stand only in the file name.</li><li><code>counts</code>: the number of rows for each combination of bed and month, beds as rows, months as columns.</li><li><code>missing_file</code>: one combination has no file. Give it as a text such as <code>"A_04"</code>.</li><li><code>doubles</code>: one file was exported twice into the same file, so its rows appear doubled. How many rows are too many?</li><li><code>clean</code>: <code>logs</code> without those doubles.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p, os as _o
_r = _n.random.default_rng(50); _o.makedirs("logs", exist_ok=True)
for _f in _o.listdir("logs"): _o.remove("logs/" + _f)
for _b in "ABCD":
    for _m in (4, 5, 6):
        if (_b, _m) == ("C", 5): continue
        _k = int(_r.integers(20, 40)); _d = _p.DataFrame({"time": (_p.Timestamp(2026, _m, 1) + _p.to_timedelta(_n.sort(_r.choice(29*24*60, _k, replace=False)), "min")).strftime("%Y-%m-%d %H:%M"), "litres": _r.normal(14, 3, _k).round(1)})
        if (_b, _m) == ("B", 6): _d = _p.concat([_d, _d])
        _d.to_csv("logs/log_%s_%02d.csv" % (_b, _m), index=False)`,
    cells: [`import pandas as pd
from pathlib import Path
files = sorted(Path("logs").glob("*.csv"))
print(len(files), files[0].name, files[0].stem.split("_"))`, ``],
    goals: [
    { t: 'All files in one table', py: `n = sum(len(pd.read_csv(f)) for f in Path("logs").glob("*.csv"))
assert len(logs) == n and set(logs["bed"]) == set("ABCD") and set(int(x) for x in logs["month"]) == {4, 5, 6}, "For each file: read it, add <code>bed</code> and <code>month</code> from the name, collect it in a list. Then stack once."` },
    { t: 'Rows per bed and month', py: `assert counts.shape == (4, 3) and counts.fillna(0).values.sum() == len(logs), "<code>pd.crosstab(logs[\\"bed\\"], logs[\\"month\\"])</code>"` },
    { t: 'The missing file', py: `assert missing_file == "C_05", "In which place of <code>counts</code> is there a 0?"` },
    { t: 'The rows that are too many', py: `assert doubles == logs.duplicated().sum() and doubles > 10, "<code>logs.duplicated().sum()</code> counts the repetitions."` },
    { t: 'Without doubles', py: `assert len(clean) == len(logs) - doubles and clean.duplicated().sum() == 0, "<code>drop_duplicates()</code>"` }
  ],
    hint: '<code>pd.read_csv(f).assign(bed=..., month=...)</code> inside a list, and <code>pd.concat</code> around it.',
    solution: `# %%
import pandas as pd
from pathlib import Path
files = sorted(Path("logs").glob("*.csv"))
# %%
parts = []
for f in files:
    _, bed, month = f.stem.split("_")
    parts.append(pd.read_csv(f).assign(bed=bed, month=int(month)))
logs = pd.concat(parts, ignore_index=True)
counts = pd.crosstab(logs["bed"], logs["month"])
missing_file = "C_05"
doubles = logs.duplicated().sum()
clean = logs.drop_duplicates()
counts, doubles`
  }
});
