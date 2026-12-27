window.LESSONS.push({
  id: 'reshape-fix-it',
  title: 'Fix-it set: merges, shapes and dates',
  summary: 'Five broken merges, reshapes and dates.',
  sections: [
    {
      heading: 'Nothing is red, everything is wrong',
      html: `
<p>Again five tickets. This time the mistakes hide in the way tables are put together. The questions from Lesson 4.9 still help, and there are two new ones:</p>
<ol><li>Did the merge change the number of rows, or the total?</li><li>Is the last period complete, and are the periods in the right order?</li></ol>
`,
      tip: 'For each ticket, first find the <b>place</b> where the numbers become wrong. Print the row count and one total after every step.'
    }
  ],
  exercises: [
    {
      id: 'reshape-fix-it-1',
      title: 'Ticket 1: too much money',
      instructions: `<p>"June brought $16,000 more than the tills say." The notebook joins the sales with a list of shop managers.</p>
<p>Repair <code>total</code>, without changing the two tables themselves. Every sale counts once.</p>`,
      kind: 'nb',
      setup: `import pandas as _p, numpy as _n
_r = _n.random.default_rng(9)
sales = _p.DataFrame({"sale": range(1, 401), "shop": _r.choice(["Harbour Street", "Mill Lane", "Station Road"], 400), "amount": _r.gamma(3, 45, 400).round(2)})
managers = _p.DataFrame({"shop": ["Harbour Street", "Mill Lane", "Mill Lane", "Station Road"], "manager": ["Milo", "Ada", "Ben", "Cleo"], "until": [None, "2026-05-31", None, None]})`,
      cells: [`import pandas as pd
managers`, `t = sales.merge(managers, on="shop")
total = t["amount"].sum()
by_manager = t.groupby("manager")["amount"].sum()
total, by_manager`],
      goals: [
      { t: 'Every sale counts once', py: `assert near(total, sales["amount"].sum()), "Mill Lane has two managers in the list, an old one and a new one. Only one is valid now."` },
      { t: 'The sums per manager', py: `k = sales.merge(managers[managers.until.isna()], on="shop").groupby("manager").amount.sum()
assert len(by_manager) == 3 and near(by_manager.sort_index().values, k.values), "Keep only managers without an end date."` },
      { t: 'A safety belt', py: `assert used("validate"), "Add <code>validate=\\"many_to_one\\"</code>, so that it can't happen again."` }
    ],
      hint: '<code>managers[managers["until"].isna()]</code>',
      solution: `# %%
import pandas as pd
# %%
now = managers[managers["until"].isna()]
t = sales.merge(now, on="shop", validate="many_to_one")
total = t["amount"].sum()
by_manager = t.groupby("manager")["amount"].sum()
total, by_manager`
    },
    {
      id: 'reshape-fix-it-2',
      title: 'Ticket 2: the empty join',
      instructions: `<p>"There are no customers with a card." There are, only the merge doesn't find them.</p>
<p>Repair it so that <code>found</code> is the number of customers with a card.</p>`,
      kind: 'nb',
      setup: `import pandas as _p
people = _p.DataFrame({"customer": [101, 102, 103, 104, 105, 106], "name": ["Ada", "Ben", "Cleo", "Dan", "Eve", "Finn"]})
cards = _p.DataFrame({"customer": ["C-0101", "C-0104", "c-0105 ", "C-0999"], "points": [120, 560, 40, 10]})`,
      cells: [`import pandas as pd
display(people, cards)`, `t = people.merge(cards.astype({"customer": "str"}), left_on=people["customer"].astype(str), right_on="customer", how="left", suffixes=("", "_card"))
found = t["points"].notna().sum()
found`],
      goals: [
      { t: 'Three customers with a card', py: `assert found == 3, "Make the same kind of key on both sides: from <code>\\"C-0101\\"</code> take the digits and turn them into the number 101. Watch out for the space and the small c."` }
    ],
      hint: '<code>cards["customer"].str.extract(r"(\\d+)")[0].astype(int)</code>',
      solution: `# %%
import pandas as pd
# %%
cards["number"] = cards["customer"].str.extract(r"(\\d+)")[0].astype(int)
t = people.merge(cards[["number", "points"]], left_on="customer", right_on="number", how="left", validate="one_to_one")
found = t["points"].notna().sum()
found`
    },
    {
      id: 'reshape-fix-it-3',
      title: 'Ticket 3: December comes first',
      instructions: `<p>"In the chart, sales jump up and down wildly." The months are in the wrong order, and the last month isn't over.</p>
<p><code>monthly</code> should have one value per month, in the order of time, and only <b>complete</b> months.</p>`,
      kind: 'nb',
      data: ['daily_orders'],
      setup: `import pandas as _p
_d = _p.read_csv("data/daily_orders.csv", parse_dates=["date"]); days = _d[(_d.date >= "2025-07-01") & (_d.date <= "2026-06-14")][["date", "orders"]].reset_index(drop=True)`,
      cells: [`import pandas as pd
monthly = days.groupby(days["date"].dt.strftime("%b"))["orders"].sum()
monthly.plot(marker="o");`],
      goals: [
      { t: 'Eleven complete months, in order', py: `k = days.set_index("date")["orders"].resample("MS").sum().iloc[:-1]
assert len(monthly) == 11 and near(monthly.values, k.values), "Resample by <code>\\"MS\\"</code> instead of grouping by a word. June 2026 only has 14 days, so it goes."` },
      { t: 'A chart', py: `assert axes and axes[0].lines and len(axes[0].lines[0].get_ydata()) == 11, "Draw <code>monthly</code> again."` }
    ],
      hint: '<code>days.set_index("date")["orders"].resample("MS").sum().iloc[:-1]</code>',
      solution: `# %%
import pandas as pd
monthly = days.set_index("date")["orders"].resample("MS").sum().iloc[:-1]
monthly.plot(marker="o");`
    },
    {
      id: 'reshape-fix-it-4',
      title: 'Ticket 4: the doubled dates',
      instructions: `<p>"In March we had deliveries on the 4th of December." The file writes the day first.</p>
<p>Repair the column <code>day</code> so that all dates are right, and <code>march</code>, the number of deliveries in March 2026.</p>`,
      kind: 'nb',
      setup: `import pandas as _p
_a = _p.date_range("2026-02-20", "2026-04-12", freq="2D"); _p.DataFrame({"delivery": range(1, len(_a)+1), "day": _a.strftime("%d/%m/%Y")}).to_csv("deliveries_eu.csv", index=False)`,
      cells: [`import pandas as pd
v = pd.read_csv("deliveries_eu.csv")
v["day"] = pd.to_datetime(v["day"], format="mixed")
march = ((v["day"] >= "2026-03-01") & (v["day"] < "2026-04-01")).sum()
v["day"].min(), v["day"].max(), march`],
      goals: [
      { t: 'The right dates', py: `assert str(v["day"].min())[:10] == "2026-02-20" and v["day"].is_monotonic_increasing, "<code>format=\\"%d/%m/%Y\\"</code> leaves no room for guessing."` },
      { t: 'Deliveries in March', py: `assert march == 15, "Count again with the right dates."` }
    ],
      hint: 'With <code>mixed</code>, pandas decides for each row on its own. 20/02 can only be the day first, 04/03 is read as April.',
      solution: `# %%
import pandas as pd
v = pd.read_csv("deliveries_eu.csv")
v["day"] = pd.to_datetime(v["day"], format="%d/%m/%Y")
march = ((v["day"] >= "2026-03-01") & (v["day"] < "2026-04-01")).sum()
v["day"].min(), v["day"].max(), march`
    }
  ],
  quiz: [
    { q: 'After a merge there are more rows, and the total has grown. What is the usual cause?', options: ['Gaps in the key', 'A key that stands more than once in the other table', 'A wrong type of the key', 'Too many columns'], answer: 1, explain: '<code>validate</code> finds it before you do.' },
    { q: 'After a left join, all new columns are empty. What do you check?', options: ['Whether the keys look the same on both sides: type, spaces, capitals, additions', 'Whether the table is sorted', 'Whether there are enough rows', 'Whether pandas is up to date'], answer: 0, explain: '101 and "C-0101" are the same customer to you, but not to pandas.' },
    { q: 'Months appear as Apr, Aug, Dec. Why?', options: ['The data is damaged', 'pandas sorts by sales', 'They are words, sorted by the alphabet', 'The year is missing'], answer: 2, explain: 'Group by a real date or by <code>2026-04</code>.' }
  ],
  project:
  {
    id: 'reshape-fix-it-p',
    title: 'Ticket 5: the report that doesn\'t add up',
    instructions: `<p>Tess: "The table per shop and month gives $14 a month for a whole shop. That can't be." It should show the <b>revenue</b>. And beside it the change from the month before.</p>
<p>There are three mistakes. Repair <code>table</code> (shops as rows, the six months of 2026 as columns, revenue inside) and <code>change</code> (the same shape, change from the previous month in percent, empty for January).</p>`,
    kind: 'nb',
    data: ['orders'],
    setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv", parse_dates=["order_date"]); _l = _p.read_csv("data/order_lines.csv"); _s = _p.read_csv("data/shops.csv")
m = _l.merge(_o[(_o.status == "complete") & (_o.order_date >= "2026-01-01")], on="order_id").merge(_s[["shop_id", "shop"]], on="shop_id"); m["money"] = (m.quantity * m.unit_price * (1 - m.discount)).round(2); m = m[["order_id", "order_date", "shop", "money"]]`,
    cells: [`import pandas as pd
m["month"] = m["order_date"].dt.strftime("%b")
table = m.pivot_table(index="shop", columns="month", values="money")
change = table.pct_change() * 100
display(table.round(0), change.round(1))`],
    goals: [
    { t: 'Revenue, not averages', py: `k = m.assign(q=m.order_date.dt.month).pivot_table(index="shop", columns="q", values="money", aggfunc="sum")
assert near(sorted(table.values.ravel()), sorted(k.values.ravel())), "Without <code>aggfunc</code>, pandas takes the mean of all lines."` },
    { t: 'The months in order', py: `k = m.assign(q=m.order_date.dt.month).pivot_table(index="shop", columns="q", values="money", aggfunc="sum")
assert near(table.sort_index().values, k.sort_index().values), "April stands before February. Use the number of the month, <code>%Y-%m</code>, or an ordered category."` },
    { t: 'The change from month to month', py: `k = m.assign(q=m.order_date.dt.month).pivot_table(index="shop", columns="q", values="money", aggfunc="sum")
assert near(change.sort_index().values, (k.pct_change(axis=1) * 100).sort_index().values), "<code>pct_change()</code> goes down the rows, from shop to shop. The months lie side by side: <code>axis=1</code>."` }
  ],
    hint: 'The third mistake compares Mill Lane with Harbour Street.',
    solution: `# %%
import pandas as pd
m["month"] = m["order_date"].dt.strftime("%Y-%m")
table = m.pivot_table(index="shop", columns="month", values="money", aggfunc="sum")
change = table.pct_change(axis=1) * 100
display(table.round(0), change.round(1))`
  }
});
