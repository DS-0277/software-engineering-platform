window.LESSONS.push({
  id: 'dates-times',
  title: 'Dates and times',
  summary: 'Parsing, time zones, periods, resample.',
  sections: [
    {
      heading: 'Text becomes time',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Everything that belongs to a date hides behind <code>.dt</code>. If pandas says "Can only use .dt accessor with datetimelike values", then the column is still text.</p>
<div class="ds-slot" data-i="1"></div>
<p>A <code>Timedelta</code> is a fixed length of time. A <code>DateOffset</code> follows the calendar: one month after the 31st of January is the last day of February, however many days that takes.</p>
`,
      examples: [
        { caption: 'The parts of a date', kind: 'cell', lang: 'python', code: `import pandas as pd
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
d["weekday"] = d["date"].dt.day_name()
d["month"] = d["date"].dt.to_period("M")
print(d[["date", "weekday", "month", "orders"]].head(3))
print(d.groupby("weekday")["orders"].mean().round(0).sort_values(ascending=False).head(3))`, out: [{"k":"text","v":"        date  weekday    month  orders\n0 2023-01-01   Sunday  2023-01      20\n1 2023-01-02   Monday  2023-01      99\n2 2023-01-03  Tuesday  2023-01      64\nweekday\nSaturday    214.0\nFriday      179.0\nSunday      161.0\nName: orders, dtype: float64\n"}] },
        { caption: 'Calculating with time', kind: 'cell', lang: 'python', code: `print(pd.Timestamp("2026-06-30") - pd.Timestamp("2026-02-14"))
start = pd.Timestamp("2026-01-31")
print(start + pd.Timedelta(days=30), "|", start + pd.DateOffset(months=1))`, out: [{"k":"text","v":"136 days 00:00:00\n2026-03-02 00:00:00 | 2026-02-28 00:00:00\n"}] }
      ]
    },
    {
      heading: 'resample: a groupby for time',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>"D"</code> day, <code>"W"</code> week, <code>"MS"</code> month labelled by its first day, <code>"QS"</code> quarter, <code>"h"</code> hour. And look at <code>count</code>: it tells you whether the period is <b>complete</b>. A month with 14 days always looks like a bad month.</p>
<div class="ds-slot" data-i="1"></div>
<p>The last week carries the date 5 July, although the data stops on 30 June. It has only two days. Leave such a rest out, or say so in the chart.</p>
`,
      examples: [
        { caption: 'From days to months', kind: 'cell', lang: 'python', code: `s = d.set_index("date")["orders"]
s.resample("MS").agg(["sum", "count"]).tail(3)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>sum</th><th>count</th></tr><tr><th>date</th><th></th><th></th></tr></thead><tbody><tr><th>2026-04-01</th><td>6756</td><td>30</td></tr><tr><th>2026-05-01</th><td>7582</td><td>31</td></tr><tr><th>2026-06-01</th><td>6055</td><td>30</td></tr></tbody></table><small>3 rows × 2 columns</small>"}] },
        { caption: 'Weeks end on Sunday, unless you say otherwise', kind: 'cell', lang: 'python', code: `s.resample("W").sum().tail(2)`, out: [{"k":"text","v":"date\n2026-06-28    1307\n2026-07-05     327\nFreq: W-SUN, Name: orders, dtype: int64\n"}] }
      ]
    },
    {
      heading: 'Time zones',
      html: `
<p>A time without a zone is only a wish. The website writes in UTC, the shop's clock shows local time:</p>
<div class="ds-slot" data-i="0"></div>
<p><code>tz_localize</code> says which zone was meant. <code>tz_convert</code> shows the same moment on another clock. In winter the difference is one hour, in summer two, and both orders belong to the <b>next day</b> in Berlin. Whoever counts by UTC days gets other daily figures than the shop.</p>
`,
      examples: [
        { caption: 'The same moment on two clocks', kind: 'cell', lang: 'python', code: `t = pd.Series(pd.to_datetime(["2026-01-07 23:30", "2026-07-07 23:30"]))
utc = t.dt.tz_localize("UTC")
print(utc.dt.tz_convert("Europe/Berlin").tolist())`, out: [{"k":"text","v":"[Timestamp('2026-01-08 00:30:00+0100', tz='Europe/Berlin'), Timestamp('2026-07-08 01:30:00+0200', tz='Europe/Berlin')]\n"}] }
      ],
      tip: 'Store times in UTC, convert them at the very end for people to read. And write the zone into the name of the column: <code>ordered_at_utc</code>.'
    }
  ],
  exercises: [
    {
      id: 'dates-times-1',
      title: 'Weeks and months',
      instructions: `<ol><li><code>monthly</code>: the sum of orders per month, labelled by the first day of the month.</li><li><code>best_day</code>: the English name of the weekday with the highest average.</li><li><code>june</code>: only the rows from June 2026.</li><li><code>change</code>: orders in June 2026 compared with June 2025, in percent.</li></ol>`,
      kind: 'nb',
      data: ['daily_orders'],
      cells: [`import pandas as pd
d = pd.read_csv("data/daily_orders.csv")
d.head(3)`, ``],
      goals: [
      { t: 'The sum of each month', py: `T = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")["orders"].resample("MS").sum()
assert len(monthly) == 42 and near(monthly.values, T.values), "Make real dates first, set them as the index, then <code>resample(\\"MS\\").sum()</code>."` },
      { t: 'The best weekday', py: `assert best_day == "Saturday", "<code>.dt.day_name()</code>, then group and take the mean."` },
      { t: 'June 2026', py: `assert len(june) == 30, "<code>d[d[\\"date\\"] >= \\"2026-06-01\\"]</code>"` },
      { t: 'Compared with last June', py: `T = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")["orders"].resample("MS").sum()
assert near(change, 100 * (T["2026-06-01"] / T["2025-06-01"] - 1), .01), "New divided by old, minus 1, times 100."` }
    ],
      hint: '<code>monthly.loc["2026-06-01"]</code>',
      solution: `# %%
import pandas as pd
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
# %%
monthly = d.set_index("date")["orders"].resample("MS").sum()
best_day = d.groupby(d["date"].dt.day_name())["orders"].mean().idxmax()
june = d[d["date"] >= "2026-06-01"]
change = 100 * (monthly.loc["2026-06-01"] / monthly.loc["2025-06-01"] - 1)
best_day, len(june), change`
    },
    {
      id: 'dates-times-2',
      title: 'The slump at the end',
      instructions: `<p>The weekly chart falls steeply at the right edge, every Monday morning. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Warn the shops.', why: 'They will soon stop listening to you.' },
      { text: 'Check how many days the last week has, and leave out weeks that aren\'t complete.', why: 'Yes. The count beside the sum shows it.' },
      { text: 'Smooth the curve.', why: 'Then the false slump is only wider.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>tz_localize</code> and <code>tz_convert</code>?', options: ['The first says which zone was meant, the second shows the moment in another zone', 'They are the same', 'The first is for dates, the second for times', 'The second changes the moment'], answer: 0, explain: 'Only after the first can the second work.' },
    { q: 'Why look at the <code>count</code> beside the <code>sum</code> after <code>resample</code>?', options: ['It is quicker', 'It shows whether the period is complete', 'It sorts the months', 'It finds text'], answer: 1, explain: 'Half a month is no bad month.' },
    { q: 'What does <code>resample("D")</code> do that <code>groupby</code> by date doesn\'t?', options: ['It is more exact', 'It works with text', 'It also gives days without any rows', 'It sorts backwards'], answer: 2, explain: 'Days with zero orders are easily forgotten, and then the average is too high.' }
  ],
  project:
  {
    id: 'dates-times-p',
    title: 'The night orders',
    instructions: `<p>The website stores times in UTC. The shop is in Berlin. Which hours are really busy?</p>
<ol><li>A column <code>local</code>: the time in the zone <code>Europe/Berlin</code>.</li><li><code>by_hour</code>: the number of orders for each local hour (0 to 23), sorted by hour.</li><li><code>peak</code>: the busiest local hour.</li><li><code>moved</code>: how many orders fall on another <b>date</b> in Berlin than in UTC?</li><li><code>per_day</code>: orders per local day, <b>including</b> days without any order.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(77); _h = _n.concatenate([_r.normal(20.5, 2.2, 900), _r.normal(12.2, 1.6, 500)]) % 24
_day = _r.choice([x for x in range(90) if x not in (30, 31, 61)], len(_h)); _t = _p.Timestamp("2026-03-01") + _p.to_timedelta(_day*24 + _h, "h")
web = _p.DataFrame({"order": range(1, len(_h)+1), "ordered_at_utc": _p.Series(_t).dt.tz_localize("Europe/Berlin", nonexistent="shift_forward", ambiguous=True).dt.tz_convert("UTC").dt.tz_localize(None).dt.floor("s").dt.strftime("%Y-%m-%d %H:%M:%S")}).sort_values("ordered_at_utc", ignore_index=True)`,
    cells: [`import pandas as pd
web.head(3)`, ``],
    goals: [
    { t: 'The time in Berlin', py: `u = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC").dt.tz_convert("Europe/Berlin")
assert str(web["local"].dt.tz) == "Europe/Berlin" and (web["local"] == u).all(), "First <code>pd.to_datetime</code>, then <code>tz_localize(\\"UTC\\")</code>, then <code>tz_convert(\\"Europe/Berlin\\")</code>."` },
    { t: 'Orders for each hour', py: `u = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC").dt.tz_convert("Europe/Berlin"); k = u.dt.hour.value_counts().sort_index()
assert near(by_hour.values, k.values), "<code>web[\\"local\\"].dt.hour.value_counts().sort_index()</code>"` },
    { t: 'The busiest hour', py: `u = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC").dt.tz_convert("Europe/Berlin")
assert peak == u.dt.hour.value_counts().idxmax(), "<code>by_hour.idxmax()</code>"` },
    { t: 'Orders that change the date', py: `v = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC"); u = v.dt.tz_convert("Europe/Berlin")
assert moved == (v.dt.date != u.dt.date).sum(), "Compare <code>.dt.date</code> of both columns."` },
    { t: 'Every day, also the empty ones', py: `u = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC").dt.tz_convert("Europe/Berlin"); k = pd.Series(1, index=u).resample("D").sum()
assert len(per_day) == len(k) and (per_day == 0).sum() >= 2, "<code>groupby</code> forgets empty days. <code>resample(\\"D\\").size()</code> keeps them."` }
  ],
    hint: '<code>web.set_index("local").resample("D").size()</code>',
    solution: `# %%
import pandas as pd
utc = pd.to_datetime(web["ordered_at_utc"]).dt.tz_localize("UTC")
web["local"] = utc.dt.tz_convert("Europe/Berlin")
by_hour = web["local"].dt.hour.value_counts().sort_index()
peak = by_hour.idxmax()
moved = (utc.dt.date != web["local"].dt.date).sum()
per_day = web.set_index("local").resample("D").size()
peak, moved, (per_day == 0).sum()`
  }
});
