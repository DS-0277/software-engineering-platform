window.LESSONS.push({
  id: 'windows',
  title: 'Windows',
  summary: 'rolling, expanding, shift and differences.',
  sections: [
    {
      heading: 'Looking back a few rows',
      html: `
<p>Daily figures jump up and down. Often you want to know something about the <b>last seven days</b>, for every single day. This is a moving window.</p>
<div class="ds-slot" data-i="0"></div>
<p>Seven is no accident. The window then always contains every weekday once, so the weekend no longer shows. With 5 or 10 days it would come back.</p>
<p>The first six rows are empty, because seven days aren't there yet. <code>min_periods=1</code> starts earlier, but these first values are less calm.</p>
`,
      examples: [
        { caption: 'A seven-day mean', kind: 'cell', lang: 'python', code: `import pandas as pd
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")
d["week"] = d["orders"].rolling(7).mean()
d[["orders", "week"]].tail(3).round(1)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>orders</th><th>week</th></tr><tr><th>date</th><th></th><th></th></tr></thead><tbody><tr><th>2026-06-28</th><td>173</td><td>186.7</td></tr><tr><th>2026-06-29</th><td>149</td><td>189.0</td></tr><tr><th>2026-06-30</th><td>178</td><td>188.4</td></tr></tbody></table><small>3 rows × 2 columns</small>"}] }
      ]
    },
    {
      heading: 'shift: yesterday beside today',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>diff(1)</code> is the difference from yesterday, <code>pct_change(7)</code> the change from a week ago. <code>expanding()</code> is a window that starts at the beginning and keeps growing, for example a running record.</p>
`,
      examples: [
        { caption: 'Compared with the day and the week before', kind: 'cell', lang: 'python', code: `d["yesterday"] = d["orders"].shift(1)
d["last_week"] = d["orders"].shift(7)
d["change"] = d["orders"] / d["last_week"] - 1
d[["orders", "yesterday", "last_week", "change"]].tail(3).round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>orders</th><th>yesterday</th><th>last_week</th><th>change</th></tr><tr><th>date</th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>2026-06-28</th><td>173</td><td>245.0</td><td>187.0</td><td>-0.07</td></tr><tr><th>2026-06-29</th><td>149</td><td>173.0</td><td>133.0</td><td>0.12</td></tr><tr><th>2026-06-30</th><td>178</td><td>149.0</td><td>182.0</td><td>-0.02</td></tr></tbody></table><small>3 rows × 4 columns</small>"}] }
      ]
    },
    {
      heading: 'Within each group',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Without <code>groupby</code>, bed B compares its first hour with the last hour of bed A. With several beds, customers or shops, windows always belong <b>into the group</b>.</p>
`,
      examples: [
        { caption: 'The trap when groups lie below each other', kind: 'cell', lang: 'python', code: `s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]}).sort_values(["bed", "time"])
wrong = s["temp_c"].diff()
right = s.groupby("bed")["temp_c"].diff()
first_b = s.index[s["bed"] == "B"][0]
print("first hour of bed B:", wrong.loc[first_b].round(1), "or", right.loc[first_b])`, out: [{"k":"text","v":"first hour of bed B: -7.5 or nan\n"}] }
      ]
    },
    {
      heading: 'The window that knows too much',
      html: `
<p><code>rolling(7).mean()</code> includes today. If you want to use it to <b>predict</b> today, you must not know today yet. Shift it by one day first:</p>
<div class="ds-slot" data-i="0"></div>
<p>This little <code>shift(1)</code> decides whether a forecast is honest. You will meet it again in Chapters 20 and 25.</p>
`,
      examples: [
        { caption: 'Only what was known yesterday evening', kind: 'cell', lang: 'python', code: `d["known"] = d["orders"].shift(1).rolling(7).mean()
print(d[["orders", "week", "known"]].tail(2).round(1))`, out: [{"k":"text","v":"            orders   week  known\ndate                            \n2026-06-29     149  189.0  186.7\n2026-06-30     178  188.4  189.0\n"}] }
      ],
      tip: 'By time instead of by rows: <code>rolling("7D")</code> takes the last seven <b>days</b>, even if some are missing. For that, the index has to be a date.'
    }
  ],
  exercises: [
    {
      id: 'windows-1',
      title: 'Calm the curve',
      instructions: `<ol><li><code>d["mean7"]</code>: the mean of the last seven days, today included.</li><li><code>d["vs_week"]</code>: orders minus the orders of the same weekday one week before.</li><li><code>d["record"]</code>: <code>True</code> on each day with more orders than on <b>any</b> day before.</li><li><code>best_week</code>: the date on which the best seven-day mean ends.</li></ol>`,
      kind: 'nb',
      data: ['daily_orders'],
      cells: [`import pandas as pd
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")`, ``],
      goals: [
      { t: 'The seven-day mean', py: `assert near(d["mean7"], d["orders"].rolling(7).mean()), "<code>d[\\"orders\\"].rolling(7).mean()</code>"` },
      { t: 'Compared with a week ago', py: `assert near(d["vs_week"], d["orders"].diff(7)), "<code>d[\\"orders\\"] - d[\\"orders\\"].shift(7)</code>, or <code>diff(7)</code>"` },
      { t: 'Records', py: `k = d["orders"] > d["orders"].cummax().shift(1)
assert (d["record"].iloc[1:].astype(bool) == k.iloc[1:]).all(), "The highest value so far, without today: <code>d[\\"orders\\"].cummax().shift(1)</code>"` },
      { t: 'The best week', py: `assert pd.Timestamp(best_week) == d["orders"].rolling(7).mean().idxmax(), "<code>idxmax()</code> gives the label, here the date."` }
    ],
      hint: '<code>cummax()</code> is a running maximum. <code>expanding().max()</code> does the same.',
      solution: `# %%
import pandas as pd
d = pd.read_csv("data/daily_orders.csv", parse_dates=["date"]).set_index("date")
# %%
d["mean7"] = d["orders"].rolling(7).mean()
d["vs_week"] = d["orders"] - d["orders"].shift(7)
d["record"] = d["orders"] > d["orders"].cummax().shift(1)
best_week = d["mean7"].idxmax()
d["record"].sum(), best_week`
    },
    {
      id: 'windows-2',
      title: 'Seven or ten?',
      instructions: `<p>Omar smooths daily sales with <code>rolling(10)</code>. The curve still waves up and down. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ten days contain some weekdays once and others twice, so the weekly rhythm stays in.', why: 'Right. Take 7, 14 or 28.' },
      { text: 'rolling only works with odd numbers.', why: 'It works with any.' },
      { text: 'Ten days are too few.', why: 'Thirty waves, too, only a little less.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why a window of seven for daily sales?', options: ['Seven is a lucky number', 'Each window contains every weekday exactly once', 'Shorter windows are not allowed', 'It is the fastest'], answer: 1, explain: 'So the weekend no longer makes waves.' },
    { q: 'You want to predict today with the average of the last days. Which one is allowed?', options: ['<code>rolling(7).mean()</code>', '<code>shift(1).rolling(7).mean()</code>', '<code>shift(-1).rolling(7).mean()</code>', '<code>expanding().mean()</code>'], answer: 1, explain: 'Without the shift, today\'s value is part of its own prediction.' },
    { q: 'What goes wrong with <code>diff()</code> in a table with several shops below each other?', options: ['Nothing', 'It gives an error', 'The first row of each shop is compared with the last row of the shop above', 'It sorts the shops'], answer: 2, explain: '<code>groupby("shop")</code> before it.' }
  ],
  project:
  {
    id: 'windows-p',
    title: 'The stuck thermometer',
    instructions: `<p>A thermometer that fails doesn't always write −999. Sometimes it simply repeats the last value. Find it.</p>
<ol><li><code>s["step"]</code>: the change from the hour before, <b>within each bed</b>.</li><li><code>s["still"]</code>: <code>True</code> if the last 12 steps of the same bed were all zero. (The largest absolute step in a window of 12 is 0.)</li><li><code>bad_bed</code>: the letter of the bed with the stuck thermometer.</li><li><code>from_day</code> and <code>to_day</code>: the first and the last day on which <code>still</code> is true.</li><li><code>lost_hours</code>: how many hours have <code>still</code>?</li></ol>`,
    kind: 'nb',
    data: ['sensors'],
    cells: [`import pandas as pd
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]}).sort_values(["bed", "time"], ignore_index=True)`, ``],
    goals: [
    { t: 'The step within each bed', py: `assert near(s["step"], s.groupby("bed")["temp_c"].diff()), "<code>s.groupby(\\"bed\\")[\\"temp_c\\"].diff()</code>"` },
    { t: 'Twelve hours without any change', py: `k = s.groupby("bed")["temp_c"].diff().abs().groupby(s["bed"]).transform(lambda x: x.rolling(12).max()) == 0
assert (s["still"].fillna(False).astype(bool) == k).all(), "<code>s[\\"step\\"].abs().groupby(s[\\"bed\\"]).transform(lambda x: x.rolling(12).max()) == 0</code>"` },
    { t: 'The bed', py: `assert bad_bed == "D", "In which bed is <code>still</code> ever true?"` },
    { t: 'From when to when', py: `assert str(from_day)[:10] == "2026-05-20" and str(to_day)[:10] == "2026-05-24", "Smallest and largest <code>time</code> among the rows with <code>still</code>."` },
    { t: 'How many hours', py: `assert lost_hours == s["still"].sum() and lost_hours > 90, "The sum of <code>still</code>."` }
  ],
    done: 'No rule for a single value would have found this. 21.7 degrees is completely normal, only not 120 times in a row.',
    hint: 'Take the absolute value first, so that +1 and −1 don\'t cancel each other out.',
    solution: `# %%
import pandas as pd
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]}).sort_values(["bed", "time"], ignore_index=True)
# %%
s["step"] = s.groupby("bed")["temp_c"].diff()
s["still"] = s["step"].abs().groupby(s["bed"]).transform(lambda x: x.rolling(12).max()) == 0
stuck = s[s["still"]]
bad_bed = stuck["bed"].iloc[0]
from_day, to_day = stuck["time"].min(), stuck["time"].max()
lost_hours = s["still"].sum()
bad_bed, from_day, to_day, lost_hours`
  }
});
