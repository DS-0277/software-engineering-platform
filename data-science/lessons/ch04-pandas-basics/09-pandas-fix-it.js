window.LESSONS.push({
  id: 'pandas-fix-it',
  title: 'Fix-it set: five wrong answers',
  summary: 'Five notebooks that run but give wrong answers.',
  sections: [
    {
      heading: 'No red text anywhere',
      html: `
<p>The five notebooks of this lesson run through without an error, and each one gives a wrong answer. Before you repair one, work out what the right number should <b>roughly</b> be. That is how you find such mistakes in real life, too.</p>
<p>Four questions that find most of them:</p>
<ol><li>How many rows did I expect, and how many are there?</li><li>What does one row stand for: an order, a line, a customer?</li><li>Where have the missing ones gone?</li><li>Do the parts add up to the whole?</li></ol>
`,
      tip: 'Read each notebook aloud: "for each order line, take the …". The mistake is usually in the place where you hesitate.'
    }
  ],
  exercises: [
    {
      id: 'pandas-fix-it-1',
      title: 'Ticket 1: the average order',
      instructions: `<p>"The average order is worth $14." Tess doesn't believe it, the tills say more than that.</p>
<p>Repair the notebook so that <code>average</code> is the average value of one <b>order</b>.</p>`,
      kind: 'nb',
      data: ['orders'],
      setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv"); _l = _p.read_csv("data/order_lines.csv")
m = _l.merge(_o[_o.status == "complete"], on="order_id"); m["money"] = (m.quantity * m.unit_price * (1 - m.discount)).round(2); m = m[["order_id", "order_date", "product_id", "quantity", "money"]]`,
      cells: [`import pandas as pd
m.head()`, `average = m["money"].mean()
average`],
      goals: [
      { t: 'The value of an average order', py: `assert near(average, m.groupby("order_id")["money"].sum().mean(), .01), "One row in <code>m</code> is one <b>line</b>. First add up each order, then take the mean."` }
    ],
      hint: '<code>m.groupby("order_id")["money"].sum()</code> has one row per order.',
      solution: `# %%
import pandas as pd
m.head()
# %%
average = m.groupby("order_id")["money"].sum().mean()
average`
    },
    {
      id: 'pandas-fix-it-2',
      title: 'Ticket 2: the growing shop',
      instructions: `<p>"Every shop grew by the same percentage." Omar finds this odd, and it is.</p>
<p>Repair <code>growth</code>: revenue of the first half of 2026 compared with the first half of 2025, in percent, for each shop.</p>`,
      kind: 'nb',
      data: ['orders'],
      setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv"); _l = _p.read_csv("data/order_lines.csv"); _s = _p.read_csv("data/shops.csv")
_m = _l.merge(_o[_o.status == "complete"], on="order_id").merge(_s, on="shop_id"); _m["money"] = _m.quantity * _m.unit_price * (1 - _m.discount); _m["half"] = _m.order_date.str[:4] + _m.order_date.str[5:7].astype(int).gt(6).map({True: " H2", False: " H1"})
h = _m.groupby(["shop", "half"], as_index=False)["money"].sum().round(0)`,
      cells: [`import pandas as pd
h.head()`, `old = h[h["half"] == "2025 H1"]["money"].sum()
new = h[h["half"] == "2026 H1"]["money"].sum()
growth = pd.Series(100 * (new / old - 1), index=h["shop"].unique())
growth.round(1)`],
      goals: [
      { t: 'Growth for each shop', py: `a = h[h.half == "2025 H1"].set_index("shop").money; b = h[h.half == "2026 H1"].set_index("shop").money; t = 100 * (b / a - 1)
assert len(growth) == 4 and near(growth.sort_index().values, t.sort_index().values, .05), "Don't add up the shops first. Give both Series the shop as index and divide them."` }
    ],
      hint: '<code>h[h["half"] == "2025 H1"].set_index("shop")["money"]</code>',
      solution: `# %%
import pandas as pd
# %%
old = h[h["half"] == "2025 H1"].set_index("shop")["money"]
new = h[h["half"] == "2026 H1"].set_index("shop")["money"]
growth = 100 * (new / old - 1)
growth.round(1)`
    },
    {
      id: 'pandas-fix-it-3',
      title: 'Ticket 3: the coldest bed',
      instructions: `<p>"Bed A has an average of 6 degrees." The tomatoes there are doing well.</p>
<p>Repair <code>by_bed</code>, the average temperature per bed.</p>`,
      kind: 'nb',
      data: ['sensors'],
      cells: [`import pandas as pd
s = pd.read_csv("data/sensors.csv")
by_bed = s.groupby("bed")["temp_c"].mean()
by_bed`],
      goals: [
      { t: 'Believable averages', py: `T = pd.read_csv("data/sensors.csv"); T = T[T.temp_c > -900].groupby("bed").temp_c.mean()
assert near(by_bed.sort_index().values, T.sort_index().values, .01), "Look at <code>s[\\"temp_c\\"].min()</code>."` }
    ],
      hint: '<code>na_values=[-999]</code> while reading, and the mean skips the gaps.',
      solution: `# %%
import pandas as pd
s = pd.read_csv("data/sensors.csv", na_values={"temp_c": [-999]})
by_bed = s.groupby("bed")["temp_c"].mean()
by_bed`
    },
    {
      id: 'pandas-fix-it-4',
      title: 'Ticket 4: the best price',
      instructions: `<p>"The cheapest product costs $11.00, the dearest $9.50." Read that again.</p>
<p>Repair <code>cheapest</code> and <code>dearest</code>, two product names.</p>`,
      kind: 'nb',
      data: ['products'],
      setup: `import pandas as _p
_t = _p.read_csv("data/products.csv")[["product", "price"]]; _t["price"] = ["$%.2f" % x for x in _t.price]; _t.to_csv("price_list.csv", index=False)`,
      cells: [`import pandas as pd
p = pd.read_csv("price_list.csv")
p = p.sort_values("price")
cheapest, dearest = p["product"].iloc[0], p["product"].iloc[-1]
print(p["price"].iloc[0], p["price"].iloc[-1])
cheapest, dearest`],
      goals: [
      { t: 'The right two names', py: `T = pd.read_csv("data/products.csv"); assert cheapest == T.loc[T.price.idxmin(), "product"] and dearest == T.loc[T.price.idxmax(), "product"], "The prices are texts and are sorted like words: \\"$11\\" comes before \\"$2\\". Make numbers of them first."` }
    ],
      hint: '<code>p["price"].str.replace("$", "").astype(float)</code>',
      solution: `# %%
import pandas as pd
p = pd.read_csv("price_list.csv")
p["price"] = p["price"].str.replace("$", "").astype(float)
p = p.sort_values("price")
cheapest, dearest = p["product"].iloc[0], p["product"].iloc[-1]
cheapest, dearest`
    }
  ],
  quiz: [
    { q: 'A table has one row per order line. What does <code>mean()</code> of the amounts give you?', options: ['The average order', 'The average line', 'The average customer', 'The average day'], answer: 1, explain: 'First bring the table to one row per order.' },
    { q: 'Text sorts "$9.90" after "$24.00". Why?', options: ['9 is larger than 24', 'Text is compared character by character, and 9 comes after 2', 'pandas has a mistake', 'The dollar sign is ignored'], answer: 1, explain: 'The same happens with "10" and "9". Turn it into numbers first.' },
    { q: 'What is the best first step when a number looks odd?', options: ['Change the code until it looks better', 'Ask for a larger computer', 'Work out roughly what it should be, and count the rows', 'Round it'], answer: 2, explain: 'An expectation shows you the mistake. Without one, every number looks fine.' }
  ],
  project:
  {
    id: 'pandas-fix-it-p',
    title: 'Ticket 5: the loyal customers',
    instructions: `<p>"92% of our orders come from customers who have ordered before." Ida wants to put this on a poster.</p>
<p><code>share</code> should be: of <b>all</b> complete orders, the share that comes from a customer who had already ordered before. Orders without a customer number count as "not known to be loyal", but they do count as orders.</p>
<p>There are <b>two</b> mistakes in the notebook. Also write in <code>reason</code>, in a sentence or two, what was wrong.</p>`,
    kind: 'nb',
    data: ['orders'],
    cells: [`import pandas as pd
orders = pd.read_csv("data/orders.csv")
orders = orders[orders["status"] == "complete"]`, `n = orders.groupby("customer_id")["order_id"].transform("size")
share = (n > 1).sum() / n.count()
print(f"{share:.0%}")`, `reason = ""`],
    goals: [
    { t: 'The first order of a customer isn\'t loyal yet', py: `T = pd.read_csv("data/orders.csv"); T = T[T.status == "complete"].sort_values(["order_date", "order_id"]); k = T.dropna(subset=["customer_id"]); r = (k.groupby("customer_id").cumcount() > 0)
assert not near(share, r.mean(), .0005), "The loyal ones are right now. But what do you divide by? Orders without a customer number are orders, too."
assert near(share, r.sum() / len(T), .0005), "<code>n > 1</code> also counts the very first order of somebody who came back later. Number the orders of each customer with <code>cumcount()</code>, and divide by all complete orders."` },
    { t: 'What was wrong', py: `assert len(str(reason)) > 60, "Explain both mistakes, in your own words."` }
  ],
    done: 'The poster would have been wrong by many points. Such a number spreads quickly, and it is hard to catch it again.',
    hint: 'Sort by date first, then <code>groupby("customer_id").cumcount() &gt; 0</code>.',
    solution: `# %%
import pandas as pd
orders = pd.read_csv("data/orders.csv")
orders = orders[orders["status"] == "complete"]
# %%
known = orders.dropna(subset=["customer_id"]).sort_values(["order_date", "order_id"])
again = known.groupby("customer_id").cumcount() > 0
share = again.sum() / len(orders)
print(f"{share:.0%}")
# %%
reason = "The first order of a returning customer was counted as loyal, and orders without a customer number were left out of the total."`
  }
});
