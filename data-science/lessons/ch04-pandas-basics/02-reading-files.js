window.LESSONS.push({
  id: 'reading-files',
  title: 'Reading files',
  summary: 'CSV, Excel, JSON and Parquet, types and dates on the way in.',
  sections: [
    {
      heading: 'Most problems are born here',
      html: `
<p>A file has no idea what its characters mean. <code>03/04/26</code> may be March or April, <code>1.250</code> may be a thousand or a bit more than one, <code>-999</code> may be a temperature or a cry for help. Tell pandas while it reads, and the rest of your notebook stays clean.</p>
<div class="ds-slot" data-i="0"></div>
<ul><li><code>usecols</code> reads only these columns. With large files this saves time and memory.</li><li><code>parse_dates</code> makes real dates out of texts.</li><li><code>dtype</code> sets the type. <code>Int64</code> with a capital I can hold whole numbers <b>and</b> gaps.</li></ul>
`,
      examples: [
        { caption: 'Read with a plan', kind: 'cell', lang: 'python', code: `import pandas as pd
orders = pd.read_csv(
    "data/orders.csv",
    usecols=["order_id", "order_date", "customer_id", "status"],
    parse_dates=["order_date"],
    dtype={"customer_id": "Int64", "status": "category"},
)
orders.dtypes`, out: [{"k":"text","v":"order_id                int64\norder_date     datetime64[us]\ncustomer_id             Int64\nstatus               category\ndtype: object\n"}] }
      ]
    },
    {
      heading: 'Files from other countries, and from devices',
      html: `
<p>A German supplier sends a file with semicolons, decimal commas, and <code>k.A.</code> for "not given":</p>
<div class="ds-slot" data-i="0"></div>
<p><code>dtype</code> is needed here because of <code>thousands="."</code>: otherwise pandas would take the dots out of the dates as well and read the number 2042026.</p>
<p>The <code>format</code> is the most important part. Without it, pandas guesses, and it can't know which number is the day. If the guess is wrong for a few rows, the dates are simply false.</p>
`,
      examples: [
        { caption: 'A few settings, and it is a clean table', kind: 'cell', lang: 'python', code: `import io
file = io.StringIO("""Lieferung vom 03.04.2026
Artikel;Menge;Preis;geliefert
Farn;1.200;4,50;02.04.2026
Rose;80;12,95;k.A.
Basilikum;2.450;1,20;03.04.2026""")
d = pd.read_csv(file, sep=";", skiprows=1, decimal=",", thousands=".", na_values=["k.A."], dtype={"geliefert": "str"})
d["geliefert"] = pd.to_datetime(d["geliefert"], format="%d.%m.%Y")
print(d)
print(d.dtypes)`, out: [{"k":"text","v":"     Artikel  Menge  Preis  geliefert\n0       Farn   1200   4.50 2026-04-02\n1       Rose     80  12.95        NaT\n2  Basilikum   2450   1.20 2026-04-03\nArtikel                 str\nMenge                 int64\nPreis               float64\ngeliefert    datetime64[us]\ndtype: object\n"}] }
      ]
    },
    {
      heading: 'Four kinds of files',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Read with</th><th>Good to know</th></tr><tr><td>CSV</td><td><code>read_csv</code></td><td>Everybody can open it. It knows no types.</td></tr><tr><td>Excel</td><td><code>read_excel("file.xlsx", sheet_name="May")</code></td><td>Several sheets. Titles and totals often stand around the table.</td></tr><tr><td>JSON</td><td><code>read_json</code>, <code>pd.json_normalize</code></td><td>From websites. Often has several levels, which have to be flattened.</td></tr><tr><td>Parquet</td><td><code>read_parquet</code></td><td>Knows its types, is small and quick. The best choice for storing your own results.</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Nested data from a web service', kind: 'cell', lang: 'python', code: `answer = [{"id": 1, "customer": {"name": "Ada", "town": "Oakford"}, "items": 3},
          {"id": 2, "customer": {"name": "Ben"}, "items": 1}]
pd.json_normalize(answer)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>id</th><th>items</th><th>customer.name</th><th>customer.town</th></tr></thead><tbody><tr><th>0</th><td>1</td><td>3</td><td>Ada</td><td>Oakford</td></tr><tr><th>1</th><td>2</td><td>1</td><td>Ben</td><td>NaN</td></tr></tbody></table><small>2 rows × 4 columns</small>"}] }
      ],
      tip: 'After loading, compare with the source: the number of rows, one total, the first and the last date. If the delivery note says 412 parcels, there should be 412 rows.'
    }
  ],
  exercises: [
    {
      id: 'reading-files-1',
      title: 'Open the deliveries',
      instructions: `<p>Three suppliers, three files. Each one is a table with the same content: product, amount, date.</p>
<ol><li><code>a</code>: from <code>greenway.csv</code>. The separator is a semicolon, the decimal sign a comma. The dates are written day first.</li><li><code>b</code>: from <code>rosewood.xlsx</code>. The table starts in row 4 of the sheet <code>Delivery</code>, and the last row is a total that has to go.</li><li><code>c</code>: from <code>fernhill.json</code>, a nested list. Flatten it.</li><li><code>total</code>: the sum of <code>amount</code> over all three files.</li><li>All three date columns must hold real dates.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p, json as _j
open("greenway.csv", "w").write("product;amount;price;date\\nFern;40;4,50;02/04/2026\\nMonstera;12;11,50;11/04/2026\\nPeace lily;25;6,90;05/05/2026\\n")
_d = _p.DataFrame([["Rosewood Garden Supplies", None, None], ["Delivery note 4471", None, None], [None, None, None], ["product", "amount", "date"], ["Climbing rose", 30, _p.Timestamp("2026-04-09")], ["Hand trowel", 15, _p.Timestamp("2026-04-09")], ["Pruning shears", 8, _p.Timestamp("2026-05-02")], ["Total", 53, None]])
_d.to_excel("rosewood.xlsx", sheet_name="Delivery", header=False, index=False)
_j.dump([{"product": {"name": "Lavender", "sku": "F-12"}, "amount": 200, "date": "2026-04-01"}, {"product": {"name": "Geranium", "sku": "F-19"}, "amount": 150, "date": "2026-04-22"}], open("fernhill.json", "w"))`,
      cells: [`import pandas as pd, json
print(open("greenway.csv").read())`, `a = pd.read_csv("greenway.csv")
a`, ``],
      goals: [
      { t: 'Greenway: numbers and dates', py: `assert near(a["price"], [4.5, 11.5, 6.9]) and near(a["amount"], [40, 12, 25]), "<code>sep=\\";\\"</code> and <code>decimal=\\",\\"</code>"
assert [str(x)[:10] for x in a["date"]] == ["2026-04-02", "2026-04-11", "2026-05-05"], "These dates start with the day: <code>format=\\"%d/%m/%Y\\"</code>."` },
      { t: 'Rosewood: only the three products', py: `assert list(b.columns) == ["product", "amount", "date"] and list(b["product"]) == ["Climbing rose", "Hand trowel", "Pruning shears"], "<code>pd.read_excel(\\"rosewood.xlsx\\", skiprows=3)</code>, then leave out the last row, for example with <code>.iloc[:-1]</code> or <code>skipfooter=1</code>."` },
      { t: 'Fernhill: flat', py: `assert len(c) == 2 and c.shape[1] >= 4 and near(c["amount"], [200, 150]), "<code>pd.json_normalize(json.load(open(\\"fernhill.json\\")))</code>"` },
      { t: 'The grand total', py: `assert total == 480, "Without the total row of Rosewood: 77 + 53 + 350."` },
      { t: 'Real dates everywhere', py: `assert all(str(x["date"].dtype).startswith("datetime64") for x in (a, b, c)), "<code>pd.to_datetime</code> for each column that is still text."` }
    ],
      done: 'If you had kept the total row, the delivery would have been 53 pieces too large. Totals inside a table are the most common trap in Excel files.',
      hint: '<code>read_excel</code> needs a moment the first time, because another library is loaded.',
      solution: `# %%
import pandas as pd, json
# %%
a = pd.read_csv("greenway.csv", sep=";", decimal=",")
a["date"] = pd.to_datetime(a["date"], format="%d/%m/%Y")
a
# %%
b = pd.read_excel("rosewood.xlsx", sheet_name="Delivery", skiprows=3, skipfooter=1)
b["date"] = pd.to_datetime(b["date"])
c = pd.json_normalize(json.load(open("fernhill.json")))
c["date"] = pd.to_datetime(c["date"])
total = a["amount"].sum() + b["amount"].sum() + c["amount"].sum()
display(b, c)
total`
    },
    {
      id: 'reading-files-2',
      title: 'Which setting repairs it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['While reading (`read_csv`)', 'After reading, with thought'],
      items: [
      { text: 'All columns are stuck together in one', bucket: 'While reading (`read_csv`)', why: '<code>sep</code> was missing.' },
      { text: '12,95 was read as text', bucket: 'While reading (`read_csv`)', why: '<code>decimal=","</code>' },
      { text: '-999 stands for "no reading"', bucket: 'While reading (`read_csv`)', why: '<code>na_values=[-999]</code>' },
      { text: 'Postcodes such as 04109 lose their zero', bucket: 'While reading (`read_csv`)', why: '<code>dtype={"postcode": "str"}</code>' },
      { text: '212 rows appear twice', bucket: 'After reading, with thought', why: 'First find out why, then remove them.' },
      { text: 'Some customers have no town', bucket: 'After reading, with thought', why: 'Is this a gap or a message? The reading can\'t know.' }
    ]
    }
  ],
  quiz: [
    { q: 'The dates in a file look like <code>03/04/2026</code>. What do you do?', options: ['Let pandas guess', 'Find out which number is the day and give the <code>format</code>', 'Leave them as text', 'Delete the rows'], answer: 1, explain: 'Nobody can see it from the date alone. A date such as 25/04 gives the answer away.' },
    { q: 'What can Parquet do that CSV can\'t?', options: ['It opens in every text editor', 'It holds more than a million rows', 'It remembers the type of each column', 'It holds text'], answer: 2, explain: 'And it is smaller and quicker. A CSV forgets all types.' },
    { q: 'Why <code>dtype="Int64"</code> for a customer number with gaps?', options: ['It can hold whole numbers and gaps at once', 'It is faster than all others', 'It turns gaps into zeros', 'It makes text out of the numbers'], answer: 0, explain: 'With the usual <code>int64</code> there is no room for a gap, so pandas would switch to decimals.' }
  ],
  project:
  {
    id: 'reading-files-p',
    title: 'A letter to the future',
    instructions: `<p>You are going to read the sensor file every week. Write one function that does it properly.</p>
<p><code>load_sensors()</code> reads <code>data/sensors.csv</code> and gives back a table in which:</p>
<ol><li><code>time</code> is a real date,</li><li>−999 has become a missing value,</li><li><code>bed</code> is of the type <code>category</code>,</li><li>the rows are sorted by <code>bed</code> and then <code>time</code>, with a fresh index starting at 0.</li></ol>
<p>Then store the result as <code>s</code>, and in <code>missing</code> the share of missing temperatures.</p>`,
    kind: 'nb',
    data: ['sensors'],
    cells: [`import pandas as pd

def load_sensors():
    d = pd.read_csv("data/sensors.csv")
    return d`, ``],
    goals: [
    { t: 'Real times', py: `assert str(load_sensors()["time"].dtype).startswith("datetime64"), "<code>parse_dates=[\\"time\\"]</code>"` },
    { t: 'No −999 left', py: `d = load_sensors(); assert d["temp_c"].min() > -50 and d["temp_c"].isna().sum() > 50, "<code>na_values=[-999]</code>"` },
    { t: 'The bed as a category', py: `assert str(load_sensors()["bed"].dtype) == "category", "<code>dtype={\\"bed\\": \\"category\\"}</code>"` },
    { t: 'Sorted, with a fresh index', py: `d = load_sensors(); assert list(d.index[:3]) == [0, 1, 2] and (d["bed"].iloc[:2160] == "A").all() and d["time"].iloc[:2160].is_monotonic_increasing, "<code>.sort_values([\\"bed\\", \\"time\\"], ignore_index=True)</code>"` },
    { t: 'The share of gaps', py: `assert near(missing, load_sensors()["temp_c"].isna().mean()) and len(s) == 8640, "The mean of <code>isna()</code> is a share."` }
  ],
    hint: '<code>na_values={"temp_c": [-999]}</code> applies the rule to one column only.',
    solution: `# %%
import pandas as pd

def load_sensors():
    """Hourly readings of the four beds. -999 means: no reading."""
    d = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]}, dtype={"bed": "category"})
    return d.sort_values(["bed", "time"], ignore_index=True)
# %%
s = load_sensors()
missing = s["temp_c"].isna().mean()
missing`
  }
});
