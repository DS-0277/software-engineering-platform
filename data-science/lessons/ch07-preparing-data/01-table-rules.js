window.LESSONS.push({
  id: 'table-rules',
  title: 'Rules for a table',
  summary: 'Checks that stop a notebook when data breaks them.',
  sections: [
    {
      heading: 'Trust needs a guard at the gate',
      html: `
<p>You have looked at the data, cleaned it, and everything is right. Next month a new file arrives. Who looks this time? Nobody. So write down what you have checked <b>as code</b>. If a rule is broken, the notebook stops, before a wrong number gets into a report.</p>
<div class="ds-slot" data-i="0"></div>
<p>The text after the comma is for the person who gets the message at seven in the morning. "impossible temperature" helps more than "AssertionError".</p>
`,
      examples: [
        { caption: 'Six kinds of rules', kind: 'cell', lang: 'python', code: `import pandas as pd
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})

assert list(s.columns) == ["time", "bed", "temp_c", "humidity", "light"], "columns"            # 1 shape
assert not s.duplicated(["time", "bed"]).any(), "two readings for the same hour"               # 2 one row per ...
assert s["bed"].isin(list("ABCD")).all(), "unknown bed"                                         # 3 allowed values
assert s["temp_c"].dropna().between(-15, 50).all(), "impossible temperature"                   # 4 borders
assert s["temp_c"].isna().mean() < 0.03, "too many gaps"                                        # 5 share of gaps
assert s["time"].max() >= pd.Timestamp("2026-06-29"), "the data is old"                         # 6 up to date
print("all rules hold for", len(s), "rows")`, out: [{"k":"text","v":"all rules hold for 8640 rows\n"}] }
      ]
    },
    {
      heading: 'The rules between columns',
      html: `
<p>The best rules know something about the garden:</p>
<div class="ds-slot" data-i="0"></div>
<p>A parcel can't be delivered before it was ordered. The parts add up to the whole. A discount lies between 0 and 1. A thermometer never shows the same number for five days.</p>
`,
      examples: [
        { caption: 'Things that can\'t be', kind: 'cell', lang: 'python', code: `night = s["time"].dt.hour.isin([0, 1, 2, 3])
print("light at night:", (s.loc[night, "light"] > 0).sum())
per_day = s.groupby(["bed", s["time"].dt.date]).size()
print("days without 24 readings:", (per_day != 24).sum())
print("spread of each bed:", s.groupby("bed")["temp_c"].std().round(1).to_dict())`, out: [{"k":"text","v":"light at night: 0\ndays without 24 readings: 0\nspread of each bed: {'A': 4.7, 'B': 4.7, 'C': 4.7, 'D': 4.6}\n"}] }
      ]
    },
    {
      heading: 'Stop or warn?',
      html: `
<p>Not every broken rule is a reason to stop. If the number of customers is negative, stop. If today has 30% fewer orders than usual, that may be true. Collect such things and <b>report</b> them.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A small report instead of the first error', kind: 'cell', lang: 'python', code: `def check(d):
    """Gives back a list of broken rules. An empty list is good news."""
    rules = {
        "two readings for the same hour": d.duplicated(["time", "bed"]).sum(),
        "impossible temperature": (~d["temp_c"].dropna().between(-15, 50)).sum(),
        "missing humidity": d["humidity"].isna().sum(),
    }
    return [f"{n} x {text}" for text, n in rules.items() if n > 0]
check(s)`, out: [{"k":"text","v":"['175 x missing humidity']\n"}] }
      ],
      tip: 'There are libraries for this, such as Pandera and Great Expectations. They are good for large teams. Ten lines of <code>assert</code> already save you from most trouble.'
    }
  ],
  exercises: [
    {
      id: 'table-rules-1',
      title: 'Guard the gate',
      instructions: `<p>A new file with deliveries comes every week. Write the guard.</p>
<p><code>check(d)</code> gets a table with the columns <code>delivery</code>, <code>ordered</code>, <code>delivered</code>, <code>kg</code> and gives back a <b>list of texts</b>, one for each broken rule. If all is well, the list is empty. The rules:</p>
<ol><li><code>delivery</code> is unique. Text: <code>"doubled numbers"</code></li><li><code>kg</code> is above 0 and at most 60. Gaps are not allowed. Text: <code>"impossible weight"</code></li><li><code>delivered</code> is never before <code>ordered</code>. A missing <code>delivered</code> is all right. Text: <code>"delivered too early"</code></li><li>At least 100 rows. Text: <code>"too few rows"</code></li></ol>
<p><code>good</code> and <code>bad</code> are two example files. Store <code>check(bad)</code> as <code>report</code>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(4); _k = 240
good = _p.DataFrame({"delivery": range(1, _k+1), "ordered": _p.Timestamp("2026-06-01") + _p.to_timedelta(_r.integers(0, 28, _k), "D")}); good["delivered"] = good.ordered + _p.to_timedelta(_r.integers(0, 6, _k), "D"); good["kg"] = _r.gamma(2, 2.2, _k).round(1) + .1; good.loc[3, "delivered"] = _p.NaT
bad = good.copy(); bad.loc[7, "kg"] = _n.nan; bad.loc[20, "delivery"] = 20; bad.loc[33, "kg"] = 640`,
      cells: [`import pandas as pd

def check(d):
    broken = []

    return broken

report = check(bad)
report`],
      goals: [
      { t: 'A good file passes', py: `assert check(good) == [] and check(bad) != [], "The good file must give an empty list, the bad one mustn't."` },
      { t: 'The bad file', py: `assert set(report) == {"doubled numbers", "impossible weight"}, "A missing weight is broken as well: <code>between</code> gives false for a gap."` },
      { t: 'Each rule on its own', py: `g = good.copy(); g.loc[0, "delivered"] = g.loc[0, "ordered"] - pd.Timedelta("1D"); assert check(g) == ["delivered too early"], "Rule 3: <code>(d[\\"delivered\\"] &lt; d[\\"ordered\\"]).any()</code>. A gap compares as false, and that fits here."
assert check(good.head(50)) == ["too few rows"], "Rule 4: fewer than 100 rows."
g = good.copy(); g.loc[0, "kg"] = 0; assert check(g) == ["impossible weight"], "A weight of 0 is not allowed either."` },
      { t: 'The files stay as they were', py: `assert check(good) == [] and check(bad) and good["kg"].notna().all() and len(good) == 240, "First the function has to work. And it should only look, not change anything."` }
    ],
      hint: '<code>if not d["kg"].between(0, 60, inclusive="right").all(): broken.append("impossible weight")</code>',
      solution: `# %%
import pandas as pd

def check(d):
    """Texts for all broken rules. An empty list means: all is well."""
    broken = []
    if d["delivery"].duplicated().any():
        broken.append("doubled numbers")
    if not d["kg"].between(0, 60, inclusive="right").all():
        broken.append("impossible weight")
    if (d["delivered"] < d["ordered"]).any():
        broken.append("delivered too early")
    if len(d) < 100:
        broken.append("too few rows")
    return broken

report = check(bad)
report`
    },
    {
      id: 'table-rules-2',
      title: 'Stop or warn?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Stop', 'Warn'],
      items: [
      { text: 'The key of the table appears twice', bucket: 'Stop', why: 'Every merge would now double rows.' },
      { text: 'A column has disappeared', bucket: 'Stop', why: 'The rest of the notebook can\'t run anyway.' },
      { text: 'All dates are from last month\'s file', bucket: 'Stop', why: 'You would report old numbers as new ones.' },
      { text: '25% fewer orders than last Tuesday', bucket: 'Warn', why: 'Possible. Somebody should look at it.' },
      { text: 'One town that was never there before', bucket: 'Warn', why: 'Perhaps new customers, perhaps a typing mistake.' },
      { text: '2% missing humidity instead of 1.5%', bucket: 'Warn', why: 'Not good, but no reason to stop.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why write a check as code if you have already looked at the data?', options: ['Code is prettier', 'Because the next file will be different, and nobody will look then', 'Because pandas demands it', 'To save memory'], answer: 1, explain: 'The check looks every time, also on holidays.' },
    { q: 'What belongs into the text of an <code>assert</code>?', options: ['The name of the author', 'What is wrong, in words that help the person who has to repair it', 'The date', 'Nothing'], answer: 1, explain: '"impossible temperature" is better than an empty error.' },
    { q: 'Which rule finds a thermometer that has got stuck?', options: ['The temperature lies between −15 and 50', 'There are no gaps', 'The value changes at least once within a day', 'The type is a decimal number'], answer: 2, explain: 'Every single value looks fine. Only the row of them doesn\'t.' }
  ],
  project:
  {
    id: 'table-rules-p',
    title: 'Rules that know the garden',
    instructions: `<p>Find rules between columns, and let them search the sensor data.</p>
<ol><li><code>twice</code>: the number of rows whose combination of <code>time</code> and <code>bed</code> appears more than once.</li><li><code>night_light</code>: the number of readings with light above 0 between 0 and 4 o'clock (hours 0 to 3).</li><li><code>flat</code>: a list of <code>(bed, date)</code> pairs, or a table, in which the temperature of a bed did not change <b>the whole day</b> (24 readings, one single value).</li><li><code>report</code>: a Series with at least five rules of your own: the name of the rule as index, the number of broken rows as value.</li></ol>`,
    kind: 'nb',
    data: ['sensors'],
    cells: [`import pandas as pd
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
s["day"] = s["time"].dt.date`, ``],
    goals: [
    { t: 'No hour twice', py: `assert twice == 0 and used("duplicated"), "<code>s.duplicated([\\"time\\", \\"bed\\"], keep=False).sum()</code>"` },
    { t: 'Light at night', py: `assert night_light == ((s.time.dt.hour < 4) & (s.light > 0)).sum(), "Hours 0 to 3 and light above 0."` },
    { t: 'Days without any change', py: `assert len(flat) == 5, "<code>groupby([\\"bed\\", \\"day\\"])[\\"temp_c\\"].agg([\\"nunique\\", \\"count\\"])</code>: one different value, 24 readings. There are five such days."` },
    { t: 'Five rules in a report', py: `assert isinstance(report, pd.Series) and len(report) >= 5 and pd.api.types.is_numeric_dtype(report), "<code>pd.Series({\\"humidity above 100\\": (s[\\"humidity\\"] > 100).sum(), ...})</code>"` }
  ],
    hint: 'The five days all belong to bed D.',
    solution: `# %%
import pandas as pd
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
s["day"] = s["time"].dt.date
# %%
twice = s.duplicated(["time", "bed"], keep=False).sum()
night_light = ((s["time"].dt.hour < 4) & (s["light"] > 0)).sum()
g = s.groupby(["bed", "day"])["temp_c"].agg(["nunique", "count"])
flat = g[(g["nunique"] == 1) & (g["count"] >= 20)]
report = pd.Series({
    "same hour twice": twice, "light at night": night_light,
    "humidity outside 0 to 100": (~s["humidity"].dropna().between(0, 100)).sum(),
    "temperature missing": s["temp_c"].isna().sum(),
    "hours on a flat day": g.loc[flat.index, "count"].sum(),
})
display(flat)
report`
  }
});
