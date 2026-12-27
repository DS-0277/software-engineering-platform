window.LESSONS.push({
  id: 'sort-count-rank',
  title: 'Sorting, counting, ranking',
  summary: 'value_counts, nlargest, rank, quantiles and bands.',
  sections: [
    {
      heading: 'What is there, and how often?',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>normalize=True</code> gives shares. <code>dropna=False</code> shows the missing ones as well. Without it they silently disappear from the count.</p>
<div class="ds-slot" data-i="1"></div>
`,
      examples: [
        { caption: 'Counting comes first', kind: 'cell', lang: 'python', code: `import pandas as pd
customers = pd.read_csv("data/customers.csv")
print(customers["channel"].value_counts())
print(customers["channel"].value_counts(normalize=True, dropna=False).round(3).head(2))`, out: [{"k":"text","v":"channel\nSearch       884\nInstagram    783\nWalk-in      605\nFriend       436\nFlyer        234\nName: count, dtype: int64\nchannel\nSearch       0.300\nInstagram    0.266\nName: proportion, dtype: float64\n"}] },
        { caption: 'Two columns against each other', kind: 'cell', lang: 'python', code: `pd.crosstab(customers["town"], customers["channel"], normalize="index").round(2)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th>channel</th><th>Flyer</th><th>Friend</th><th>Instagram</th><th>Search</th><th>Walk-in</th></tr><tr><th>town</th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody><tr><th>Elmhurst</th><td>0.07</td><td>0.14</td><td>0.35</td><td>0.37</td><td>0.07</td></tr><tr><th>Northcote</th><td>0.07</td><td>0.18</td><td>0.34</td><td>0.31</td><td>0.10</td></tr><tr><th>Oakford</th><td>0.09</td><td>0.14</td><td>0.24</td><td>0.29</td><td>0.23</td></tr><tr><th>Saltmarsh</th><td>0.07</td><td>0.15</td><td>0.26</td><td>0.30</td><td>0.21</td></tr><tr><th>Westbury</th><td>0.08</td><td>0.14</td><td>0.26</td><td>0.30</td><td>0.22</td></tr></tbody></table><small>5 rows × 5 columns</small>"}] }
      ]
    },
    {
      heading: 'Sorting',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>For the largest or smallest few, <code>products.nlargest(3, "price")</code> is shorter. If several rows share the last place, <code>keep="all"</code> takes them all.</p>
`,
      examples: [
        { caption: 'By several columns, in both directions', kind: 'cell', lang: 'python', code: `products = pd.read_csv("data/products.csv")
products.sort_values(["category", "price"], ascending=[True, False])[["category", "product", "price"]].head(4)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>category</th><th>product</th><th>price</th></tr></thead><tbody><tr><th>36</th><td>Care</td><td>Moisture meter</td><td>11.0</td></tr><tr><th>33</th><td>Care</td><td>Potting soil 20 l</td><td>8.0</td></tr><tr><th>34</th><td>Care</td><td>Plant food</td><td>6.8</td></tr><tr><th>35</th><td>Care</td><td>Slug pellets</td><td>5.4</td></tr></tbody></table><small>4 rows × 3 columns</small>"}] }
      ]
    },
    {
      heading: 'Ranks, and what to do with ties',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>min</code> is what sports do: two second places, then the fourth. <code>dense</code> leaves no gap. The average is what many statistical tests use.</p>
`,
      examples: [
        { caption: 'Three ways to rank equals', kind: 'cell', lang: 'python', code: `points = pd.Series([90, 85, 85, 70], index=["Ada", "Ben", "Cleo", "Dan"])
pd.DataFrame({"points": points,
              "average": points.rank(ascending=False),
              "min": points.rank(ascending=False, method="min"),
              "dense": points.rank(ascending=False, method="dense")})`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>points</th><th>average</th><th>min</th><th>dense</th></tr></thead><tbody><tr><th>Ada</th><td>90</td><td>1.0</td><td>1.0</td><td>1.0</td></tr><tr><th>Ben</th><td>85</td><td>2.5</td><td>2.0</td><td>2.0</td></tr><tr><th>Cleo</th><td>85</td><td>2.5</td><td>2.0</td><td>2.0</td></tr><tr><th>Dan</th><td>70</td><td>4.0</td><td>4.0</td><td>3.0</td></tr></tbody></table><small>4 rows × 4 columns</small>"}] }
      ]
    },
    {
      heading: 'Quantiles and bands',
      html: `
<p>A <b>quantile</b> says below which value a certain share lies. The 0.9 quantile of the order values: nine out of ten orders are smaller.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Borders you set, or borders with equal shares', kind: 'cell', lang: 'python', code: `price = products["price"]
print(price.quantile([0.25, 0.5, 0.9]))
print(pd.cut(price, [0, 5, 15, 100], labels=["cheap", "middle", "dear"]).value_counts())   # borders by hand
print(pd.qcut(price, 4, labels=["Q1", "Q2", "Q3", "Q4"]).value_counts())                    # four equal groups`, out: [{"k":"text","v":"0.25     4.9\n0.50    11.0\n0.90    22.8\nName: price, dtype: float64\nprice\nmiddle    14\ndear      13\ncheap     10\nName: count, dtype: int64\nprice\nQ1    10\nQ2    10\nQ4     9\nQ3     8\nName: count, dtype: int64\n"}] }
      ],
      tip: '<code>cut</code> includes the right border: 5 falls into <code>(0, 5]</code>. If a shop says "from 5 dollars", you need <code>right=False</code>.'
    }
  ],
  exercises: [
    {
      id: 'sort-count-rank-1',
      title: 'Top of the garden',
      instructions: `<ol><li><code>by_variety</code>: how many plants of each variety? Use <code>value_counts</code>.</li><li><code>top5</code>: the five plants with the highest <code>yield_kg</code>.</li><li><code>rank</code>: a new column in <code>tomatoes</code> with the rank by yield. The best has rank 1, equals share the better place.</li><li><code>sun_band</code>: a new column with <code>shade</code> (up to 5 hours), <code>half</code> (over 5 up to 7.5) and <code>full</code> (above that).</li><li><code>limit90</code>: the yield below which 90% of the plants lie.</li></ol>`,
      kind: 'nb',
      data: ['tomatoes'],
      cells: [`import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
tomatoes.head()`, ``],
      goals: [
      { t: 'The varieties', py: `assert by_variety.sum() == 180 and len(by_variety) == 3, "<code>tomatoes[\\"variety\\"].value_counts()</code>"` },
      { t: 'The five best plants', py: `T = pd.read_csv("data/tomatoes.csv"); assert set(top5["plant"]) == set(T.nlargest(5, "yield_kg")["plant"]), "<code>tomatoes.nlargest(5, \\"yield_kg\\")</code>"` },
      { t: 'The rank', py: `T = pd.read_csv("data/tomatoes.csv"); assert near(tomatoes.sort_values("plant")["rank"], T.sort_values("plant")["yield_kg"].rank(ascending=False, method="min")), "<code>rank(ascending=False, method=\\"min\\")</code>"` },
      { t: 'Three bands of sun', py: `T = pd.read_csv("data/tomatoes.csv"); assert list(tomatoes.sort_values("plant")["sun_band"].astype(str)) == list(pd.cut(T.sun_hours, [0, 5, 7.5, 24], labels=["shade", "half", "full"]).astype(str)), "<code>pd.cut(tomatoes[\\"sun_hours\\"], [0, 5, 7.5, 24], labels=[...])</code>"` },
      { t: 'The 90% border', py: `T = pd.read_csv("data/tomatoes.csv"); assert near(limit90, T.yield_kg.quantile(.9)), "<code>quantile(0.9)</code>"` }
    ],
      hint: '<code>method="min"</code> gives equals the better place.',
      solution: `# %%
import pandas as pd
tomatoes = pd.read_csv("data/tomatoes.csv")
# %%
by_variety = tomatoes["variety"].value_counts()
top5 = tomatoes.nlargest(5, "yield_kg")
tomatoes["rank"] = tomatoes["yield_kg"].rank(ascending=False, method="min")
tomatoes["sun_band"] = pd.cut(tomatoes["sun_hours"], [0, 5, 7.5, 24], labels=["shade", "half", "full"])
limit90 = tomatoes["yield_kg"].quantile(0.9)
display(top5, by_variety)
limit90`
    },
    {
      id: 'sort-count-rank-2',
      title: 'The missing 8%',
      instructions: `<p>In an old export, <code>value_counts()</code> of the towns adds up to 2,700, but the table has 2,942 customers. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '242 customers have no town, and value_counts leaves gaps out.', why: 'Yes. <code>dropna=False</code> shows them.' },
      { text: 'The table was sorted.', why: 'Sorting changes no counts.' },
      { text: 'Some towns appear twice.', why: 'Then the sum would still be right.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How do you see missing values in <code>value_counts</code>?', options: ['They are always shown', 'With <code>dropna=False</code>', 'With <code>normalize=True</code>', 'With <code>sort=False</code>'], answer: 1, explain: 'Otherwise they vanish without a word.' },
    { q: 'What is the difference between <code>cut</code> and <code>qcut</code>?', options: ['<code>cut</code> uses borders you choose, <code>qcut</code> makes groups of equal size', '<code>cut</code> is for text', '<code>qcut</code> is quicker', '<code>cut</code> always makes four groups'], answer: 0, explain: 'q for quantile: the borders follow the data.' },
    { q: 'Three runners: 10.1 s, 10.4 s, 10.4 s, and a fourth with 10.9 s. Which place has the fourth with <code>method="min"</code>?', options: ['3', '4', '3.5', '2'], answer: 1, explain: 'Two share place 2, and the next one is number 4. With <code>dense</code> it would be 3.' }
  ],
  project:
  {
    id: 'sort-count-rank-p',
    title: 'How few make half?',
    instructions: `<p>Tess has heard that a few customers bring most of the money. Check it.</p>
<ol><li><code>spend</code>: a Series with the money spent per <code>customer_id</code>, sorted from high to low. (The table <code>s</code> already has one row per customer.)</li><li><code>top10</code>: which share of the money comes from the top 10% of customers?</li><li><code>half</code>: how many customers are enough for half of the money? Use <code>cumsum</code>.</li><li><code>level</code>: a Series with four equal groups, <code>qcut</code> with the labels 1 to 4, and 4 for those who spend most.</li><li>Write one sentence for Tess as a Markdown text or with <code>print</code>.</li></ol>`,
    kind: 'nb',
    data: ['orders'],
    setup: `import pandas as _p
_o = _p.read_csv("data/orders.csv"); _l = _p.read_csv("data/order_lines.csv")
_m = _l.merge(_o[_o.status == "complete"], on="order_id"); _m["money"] = _m.quantity * _m.unit_price * (1 - _m.discount)
s = _m.dropna(subset=["customer_id"]).groupby("customer_id", as_index=False)["money"].sum().sample(frac=1, random_state=1)`,
    cells: [`import pandas as pd
s.head()`, ``],
    goals: [
    { t: 'Sorted from high to low', py: `assert isinstance(spend, pd.Series) and near(spend.values, s["money"].sort_values(ascending=False).values) and spend.index.name == "customer_id", "<code>s.set_index(\\"customer_id\\")[\\"money\\"].sort_values(ascending=False)</code>"` },
    { t: 'The share of the top 10%', py: `v = s["money"].sort_values(ascending=False); n = len(v)
assert near(top10, v.head(round(n * .1)).sum() / v.sum(), .004), "The sum of the first 10% of the rows, divided by the total."` },
    { t: 'How many make half', py: `v = s["money"].sort_values(ascending=False).cumsum() / s["money"].sum()
assert abs(half - ((v < .5).sum() + 1)) <= 1, "Where does <code>spend.cumsum() / spend.sum()</code> cross 0.5?"` },
    { t: 'Four equal groups', py: `assert len(level) == len(s) and sorted(set(int(x) for x in level)) == [1, 2, 3, 4] and spend[level[level.astype(int) == 4].index].min() >= spend[level[level.astype(int) == 1].index].max(), "<code>pd.qcut(spend, 4, labels=[1, 2, 3, 4])</code>"` },
    { t: 'A sentence for Tess', py: `assert len(text.strip()) > 40, "Print a sentence with your numbers in it."` }
  ],
    hint: '<code>(spend.cumsum() / spend.sum() &lt; 0.5).sum() + 1</code>',
    solution: `# %%
import pandas as pd
spend = s.set_index("customer_id")["money"].sort_values(ascending=False)
top10 = spend.head(round(len(spend) * 0.1)).sum() / spend.sum()
half = (spend.cumsum() / spend.sum() < 0.5).sum() + 1
level = pd.qcut(spend, 4, labels=[1, 2, 3, 4])
print(f"The top 10% of customers bring {top10:.0%} of the money, and {half} of {len(spend)} are enough for half.")`
  }
});
