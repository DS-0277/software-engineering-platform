window.LESSONS.push({
  id: 'frame-it',
  title: 'What a prediction is for',
  summary: 'The target, the moment of prediction, the action.',
  sections: [
    {
      heading: 'No prediction without an action',
      html: `
<p>"Predict which customers will leave." A model for this is built in an hour. Whether it is worth anything depends on four questions that come <b>before</b> it:</p>
<div class="tbl"><table><tr><th>question</th><th>example</th></tr><tr><td><b>Who acts, and how?</b></td><td>Ida phones, at most 50 people a week</td></tr><tr><td><b>What exactly is the target?</b></td><td>cancels within the next 30 days (not: "is unhappy")</td></tr><tr><td><b>When is the prediction made?</b></td><td>Monday, 8 o'clock</td></tr><tr><td><b>What is known at that moment?</b></td><td>everything up to Sunday evening, nothing after it</td></tr></table></div>
<p>The third one is the most important. Every column has to answer: "Did I know this on Monday at 8?"</p>
`
    },
    {
      heading: 'One row = one prediction',
      html: `
<p>Decide early what a row is. "One customer" is too little: the same customer has a different risk in March than in June. The row is <b>one customer on one Monday</b>. The columns look back from there, the target looks forward.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Looking back and looking forward from one day', kind: 'cell', lang: 'python', code: `import pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
o = o[(o["status"] == "complete") & o["customer_id"].notna()]
def snapshot(day, back=90, ahead=30):
    day = pd.Timestamp(day)
    past = o[(o["order_date"] < day) & (o["order_date"] >= day - pd.Timedelta(days=back))]
    future = o[(o["order_date"] >= day) & (o["order_date"] < day + pd.Timedelta(days=ahead))]
    t = past.groupby("customer_id").agg(orders=("order_id", "size"), last=("order_date", "max"))
    t["days_since"] = (day - t.pop("last")).dt.days
    t["buys_again"] = t.index.isin(future["customer_id"]).astype(int)      # the target
    return t.assign(day=day)
s = snapshot("2026-03-02")
print(len(s), "customers,", f"{s['buys_again'].mean():.0%} buy again within 30 days")
print(s.head(3).to_string())`, out: [{"k":"text","v":"796 customers, 19% buy again within 30 days\n             orders  days_since  buys_again        day\ncustomer_id                                           \n1.0               3          50           1 2026-03-02\n6.0               1           2           1 2026-03-02\n17.0              1          50           0 2026-03-02\n"}] }
      ],
      tip: 'Write the action down first: "If the number is high, ... does ...". If you can\'t finish this sentence, don\'t build a model.'
    }
  ],
  exercises: [
    {
      id: 'frame-it-1',
      title: 'Two Mondays',
      instructions: `<p>The function <code>snapshot</code> from the lesson is ready in the notebook, but <b>with a mistake</b>: <code>past</code> also contains the orders of the day itself and later ones.</p>
<ol><li>Repair <code>snapshot</code>.</li><li><code>a</code>: the table for 2 March 2026, <code>b</code>: for 1 June 2026.</li><li><code>both</code>: the two tables one below the other (<code>pd.concat</code>). <code>twice</code>: how many customers appear in both?</li><li><code>rate</code>: the share that buys again, for each day (Series, index = day).</li><li><code>by_recency</code>: for <code>both</code>, the share that buys again by <code>days_since</code>, cut at 0, 7, 30, 60, 90.</li></ol>`,
      kind: 'nb',
      data: ['orders'],
      cells: [`import pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
o = o[(o["status"] == "complete") & o["customer_id"].notna()]`, `def snapshot(day, back=90, ahead=30):
    day = pd.Timestamp(day)
    past = o[o["order_date"] >= day - pd.Timedelta(days=back)]
    future = o[(o["order_date"] >= day) & (o["order_date"] < day + pd.Timedelta(days=ahead))]
    t = past.groupby("customer_id").agg(orders=("order_id", "size"), last=("order_date", "max"))
    t["days_since"] = (day - t.pop("last")).dt.days
    t["buys_again"] = t.index.isin(future["customer_id"]).astype(int)
    return t.assign(day=day)

snapshot("2026-03-02").head(3)`, ``],
      goals: [
      { t: 'No look into the future', py: `q = snapshot("2026-03-02"); assert q["days_since"].min() >= 1 and q["days_since"].max() <= 90, "Add <code>o[\\"order_date\\"] &lt; day</code>."` },
      { t: 'Two days, one table', py: `assert len(both) == len(a) + len(b) and a["day"].iloc[0] == pd.Timestamp("2026-03-02") and b["day"].iloc[0] == pd.Timestamp("2026-06-01"), "<code>pd.concat([a, b])</code>"
assert twice == len(set(a.index) & set(b.index)), "<code>len(a.index.intersection(b.index))</code>"` },
      { t: 'Buying again', py: `assert near(list(rate), both.groupby("day")["buys_again"].mean().tolist()) and len(rate) == 2, "<code>both.groupby(\\"day\\")[\\"buys_again\\"].mean()</code>"` },
      { t: 'The more recent, the more likely', py: `q = both.groupby(pd.cut(both["days_since"], [0, 7, 30, 60, 90]), observed=True)["buys_again"].mean(); assert near(list(by_recency), q.tolist()), "<code>pd.cut(both[\\"days_since\\"], [0, 7, 30, 60, 90])</code>"` }
    ],
      hint: 'Two conditions, joined with <code>&amp;</code>, each in brackets',
      solution: `# %%
import pandas as pd
o = pd.read_csv("data/orders.csv", parse_dates=["order_date"])
o = o[(o["status"] == "complete") & o["customer_id"].notna()]
# %%
def snapshot(day, back=90, ahead=30):
    day = pd.Timestamp(day)
    past = o[(o["order_date"] < day) & (o["order_date"] >= day - pd.Timedelta(days=back))]
    future = o[(o["order_date"] >= day) & (o["order_date"] < day + pd.Timedelta(days=ahead))]
    t = past.groupby("customer_id").agg(orders=("order_id", "size"), last=("order_date", "max"))
    t["days_since"] = (day - t.pop("last")).dt.days
    t["buys_again"] = t.index.isin(future["customer_id"]).astype(int)
    return t.assign(day=day)

a, b = snapshot("2026-03-02"), snapshot("2026-06-01")
both = pd.concat([a, b])
twice = len(a.index.intersection(b.index))
rate = both.groupby("day")["buys_again"].mean()
by_recency = both.groupby(pd.cut(both["days_since"], [0, 7, 30, 60, 90]), observed=True)["buys_again"].mean()
print(twice, rate.round(3).tolist())
by_recency.round(2)`
    }
  ],
  quiz: [
    { q: 'What is decided first?', options: ['The model', 'The programming language', 'What somebody will do with the prediction', 'The number of columns'], answer: 2, explain: 'Without an action, a prediction is only a number.' },
    { q: 'The prediction is made on Monday at 8. Which column is forbidden?', options: ['Orders in the last 90 days', 'Number of complaints this week', 'Age of the subscription', 'Price of the plan'], answer: 1, explain: '"This week" lies in the future.' },
    { q: 'Why are "one customer" rows often too coarse?', options: ['Too few rows', 'The risk changes over time, and columns need a day from which they look back', 'Customers have names', 'Models need dates'], answer: 1, explain: 'One customer on one day.' }
  ],
  project:
  {
    id: 'frame-it-p',
    title: 'A frame for the delivery van',
    instructions: `<p>Milo says: "It would be great if AI told us which deliveries will be late." Turn this into a precise task.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who does what with the prediction?', placeholder: 'If the chance is high, ...', rows: 4 }, { label: 'One row is ...', placeholder: 'one delivery at ...', rows: 4 }, { label: 'The target, exactly', placeholder: 'late means ...', rows: 4 }, { label: 'The moment of the prediction', placeholder: 'At ... o\'clock', rows: 4 }, { label: 'Three columns that are known then', placeholder: 'distance, ...', rows: 4 }, { label: 'Two columns that look useful but are only known later', placeholder: '...', rows: 4 }, { label: 'A simple rule that the model has to beat', placeholder: 'For example: all routes over 30 km', rows: 4 }],
    checklist: ['The action is possible in time.', 'The target can be read from the data without anyone\'s opinion.'],
    model: `<p><b>Action:</b> at 7 o'clock, Milo moves up to five deliveries to the second van or phones the customer.</p>
<p><b>One row:</b> one delivery on the morning of its day.</p>
<p><b>Target:</b> arrives more than 60 minutes after the promised time (yes or no), from the delivery log.</p>
<p><b>Moment:</b> 7:00, before the van leaves.</p>
<p><b>Known:</b> distance, weekday, weather forecast (not the weather!), number of stops before it, weight.</p>
<p><b>Only known later:</b> the actual rain of the day, the driver's break, the real departure time.</p>
<p><b>Simple rule:</b> "Everything over 30 km on a day with rain in the forecast." If the model isn't clearly better, we use the rule.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
