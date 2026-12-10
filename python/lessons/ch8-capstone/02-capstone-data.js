window.LESSONS.push({
  id: 'capstone-data',
  title: 'Capstone 2: Sales Data Report',
  summary: 'A real data task from start to finish: load a messy CSV, clean and validate it, compute statistics with collections and statistics, and produce a neatly formatted text report and a JSON summary.',
  sections: [
    {
      heading: 'The task',
      html: `
        <p>A shop exports its sales as a CSV file every month. The data is <b>messy</b>: blank lines, missing values, prices written as <code>"$1,200.50"</code>, inconsistent capitalisation. Your job is to turn it into a clear report for the manager:</p>
        <ul>
          <li>total revenue and number of valid orders,</li>
          <li>revenue per region and per product,</li>
          <li>the best day, the average order value and the median,</li>
          <li>a list of rows that had to be skipped, and why.</li>
        </ul>
        <p>Real data work is mostly this: <b>load, clean, analyse, present</b>. Build it as a pipeline of small functions, one step each.</p>`,
      examples: [
        {
          code: py`import csv, io

raw = """date,region,product,qty,price
2026-11-01,North,Laptop,1,"$1,200.50"
2026-11-01,south,mouse,3,$25
,North,Laptop,1,$1200
2026-11-02,NORTH,Monitor,two,$300
"""
for row in csv.DictReader(io.StringIO(raw)):
    print(row)`
        }
      ]
    },
    {
      heading: 'Step 1: Clean one value at a time',
      html: `
        <p>Write a small, tested function for each kind of value. Each one either returns a clean value or raises <code>ValueError</code> with a helpful message. Then the row-level code can simply try them all and record what went wrong.</p>`,
      examples: [
        {
          code: py`def parse_money(text):
    cleaned = text.strip().replace("$", "").replace(",", "")
    if not cleaned:
        raise ValueError("missing price")
    return round(float(cleaned), 2)

def parse_qty(text):
    if not text.strip().isdigit() or int(text) < 1:
        raise ValueError(f"bad quantity {text!r}")
    return int(text)

def clean_name(text):
    return text.strip().title()

print(parse_money("$1,200.50"), parse_money(" 25 "))
print(parse_qty("3"), clean_name("  south "))
for bad in ["two", "0"]:
    try:
        parse_qty(bad)
    except ValueError as e:
        print("ValueError:", e)`
        }
      ]
    },
    {
      heading: 'Step 2: Analyse with the right tools',
      html: `
        <p>Once rows are clean, the standard library does the heavy lifting: <code>collections.Counter</code> or <code>defaultdict</code> for totals per group, <code>statistics.mean</code> and <code>median</code> for averages, <code>max(..., key=...)</code> for the best item.</p>`,
      examples: [
        {
          code: py`from collections import defaultdict
import statistics

orders = [
    {"date": "2026-11-01", "region": "North", "amount": 1200.5},
    {"date": "2026-11-01", "region": "South", "amount": 75.0},
    {"date": "2026-11-02", "region": "North", "amount": 300.0},
    {"date": "2026-11-03", "region": "East", "amount": 89.9},
]
by_region = defaultdict(float)
by_day = defaultdict(float)
for o in orders:
    by_region[o["region"]] += o["amount"]
    by_day[o["date"]] += o["amount"]

amounts = [o["amount"] for o in orders]
print(dict(by_region))
print("best day:", max(by_day.items(), key=lambda kv: kv[1]))
print("mean:", round(statistics.mean(amounts), 2), "median:", statistics.median(amounts))`
        }
      ]
    },
    {
      heading: 'Step 3: Present it clearly',
      html: `
        <p>A report is only useful if it is easy to read. f-string alignment (<code>:&lt;12</code>, <code>:&gt;10,.2f</code>) builds neat tables; a simple text bar chart (<code>"█" * n</code>) shows proportions at a glance. Also produce a machine-readable JSON summary so other programs can use the results.</p>`,
      examples: [
        {
          code: py`totals = {"North": 1500.5, "South": 75.0, "East": 89.9}
grand = sum(totals.values())
width = 30

print(f"{'Region':<8}{'Revenue':>12}{'Share':>8}")
print("-" * 28)
for region, amount in sorted(totals.items(), key=lambda kv: -kv[1]):
    share = amount / grand
    bar = "█" * round(share * width)
    print(f"{region:<8}{amount:>12,.2f}{share:>8.0%}  {bar}")
print("-" * 28)
print(f"{'Total':<8}{grand:>12,.2f}")`
        }
      ],
      tip: 'Keep analysis and presentation apart: <code>analyse()</code> returns plain numbers in a dict, and <code>render()</code> turns that dict into text. Then you can test the numbers without caring about spacing, and change the layout without touching the maths.'
    }
  ],
  mistakes: [
    'Trusting input data: always expect missing, malformed and inconsistent values.',
    'Silently dropping bad rows; record what was skipped and why.',
    'Mixing cleaning, calculation and printing in one big loop.',
    'Comparing text without normalising case and spaces ("north" vs "North ").',
    'Summing money as floats and printing many decimals; round when presenting.'
  ],
  recap: [
    'Load, clean, analyse, present: a pipeline of small functions.',
    'One parsing function per kind of value, raising ValueError on bad input.',
    'Collect skipped rows with reasons.',
    'Group with defaultdict/Counter; summarise with statistics.',
    'Separate analyse() (numbers) from render() (text).'
  ],
  exercises: [
    {
      id: 'cap2-clean',
      title: 'Part 1: Clean a row',
      instructions: `<p>Write <code>clean_row(row)</code> that takes a raw CSV dict with keys <code>date, region, product, qty, price</code> and returns a clean dict <code>{"date", "region", "product", "qty", "price", "amount"}</code> where region and product are stripped and title-cased, qty is a positive int, price a float rounded to 2 (accepting <code>$</code> and thousands commas), and amount = qty &times; price rounded to 2. Raise <code>ValueError</code> with these messages: <code>"missing date"</code>, <code>"bad quantity"</code>, <code>"bad price"</code>.</p>`,
      starter: py`def clean_row(row):
    pass

print(clean_row({"date": "2026-11-01", "region": " north", "product": "LAPTOP", "qty": "2", "price": "$1,200.50"}))`,
      hint: 'For the price: text = row["price"].replace("$", "").replace(",", "").strip(); then try: float(text) except ValueError: raise ValueError("bad price").',
      solution: py`def clean_row(row):
    date = row["date"].strip()
    if not date:
        raise ValueError("missing date")
    qty_text = row["qty"].strip()
    if not qty_text.isdigit() or int(qty_text) < 1:
        raise ValueError("bad quantity")
    qty = int(qty_text)
    price_text = row["price"].replace("$", "").replace(",", "").strip()
    try:
        price = round(float(price_text), 2)
    except ValueError:
        raise ValueError("bad price") from None
    return {"date": date, "region": row["region"].strip().title(), "product": row["product"].strip().title(),
            "qty": qty, "price": price, "amount": round(qty * price, 2)}

print(clean_row({"date": "2026-11-01", "region": " north", "product": "LAPTOP", "qty": "2", "price": "$1,200.50"}))`,
      tests: py`
r = {"date": "2026-11-01", "region": " north", "product": "LAPTOP", "qty": "2", "price": "$1,200.50"}
test('clean', lambda: assert_equal(clean_row(r), {"date": "2026-11-01", "region": "North", "product": "Laptop", "qty": 2, "price": 1200.5, "amount": 2401.0}))
test('missing date', lambda: assert_raises(ValueError, clean_row, {**r, "date": " "}, match="missing date"))
test('bad qty', lambda: (assert_raises(ValueError, clean_row, {**r, "qty": "two"}, match="bad quantity"), assert_raises(ValueError, clean_row, {**r, "qty": "0"}, match="bad quantity")))
test('bad price', lambda: assert_raises(ValueError, clean_row, {**r, "price": "free"}, match="bad price"))
`
    },
    {
      id: 'cap2-load',
      title: 'Part 2: Load the file',
      instructions: `<p>Write <code>load(path)</code> returning <code>(rows, skipped)</code>: <code>rows</code> is the list of cleaned rows, and <code>skipped</code> a list of <code>(line_number, reason)</code> for rows that failed, where line 1 is the header (so the first data row is line 2). Skip completely blank rows silently. A <code>clean_row</code> is given and the file <code>sales.csv</code> is ready.</p>`,
      files: { 'sales.csv': 'date,region,product,qty,price\n2026-11-01,North,Laptop,1,"$1,200.50"\n2026-11-01,south,mouse,3,$25\n,North,Laptop,1,$1200\n,,,,\n2026-11-02,NORTH,Monitor,two,$300\n2026-11-02,East,Mouse,2,$25\n2026-11-03,south,Laptop,1,abc\n2026-11-03,West,Monitor,1,$310.00\n' },
      starter: py`import csv

def clean_row(row):
    date = row["date"].strip()
    if not date:
        raise ValueError("missing date")
    qty_text = row["qty"].strip()
    if not qty_text.isdigit() or int(qty_text) < 1:
        raise ValueError("bad quantity")
    price_text = row["price"].replace("$", "").replace(",", "").strip()
    try:
        price = round(float(price_text), 2)
    except ValueError:
        raise ValueError("bad price") from None
    qty = int(qty_text)
    return {"date": date, "region": row["region"].strip().title(), "product": row["product"].strip().title(),
            "qty": qty, "price": price, "amount": round(qty * price, 2)}

def load(path):
    pass

rows, skipped = load("sales.csv")
print(len(rows), skipped)`,
      hint: 'for line_no, row in enumerate(csv.DictReader(f), start=2): if not any(v.strip() for v in row.values()): continue. try: rows.append(clean_row(row)) except ValueError as e: skipped.append((line_no, str(e)))',
      solution: py`import csv

def clean_row(row):
    date = row["date"].strip()
    if not date:
        raise ValueError("missing date")
    qty_text = row["qty"].strip()
    if not qty_text.isdigit() or int(qty_text) < 1:
        raise ValueError("bad quantity")
    price_text = row["price"].replace("$", "").replace(",", "").strip()
    try:
        price = round(float(price_text), 2)
    except ValueError:
        raise ValueError("bad price") from None
    qty = int(qty_text)
    return {"date": date, "region": row["region"].strip().title(), "product": row["product"].strip().title(),
            "qty": qty, "price": price, "amount": round(qty * price, 2)}

def load(path):
    rows, skipped = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for line_no, row in enumerate(csv.DictReader(f), start=2):
            if not any((v or "").strip() for v in row.values()):
                continue
            try:
                rows.append(clean_row(row))
            except ValueError as e:
                skipped.append((line_no, str(e)))
    return rows, skipped

rows, skipped = load("sales.csv")
print(len(rows), skipped)`,
      tests: py`
rows, skipped = load("sales.csv")
test('4 good rows', lambda: assert_equal(len(rows), 4))
test('skipped with reasons', lambda: assert_equal(skipped, [(4, "missing date"), (6, "bad quantity"), (8, "bad price")]))
test('regions normalised', lambda: assert_equal(sorted({r["region"] for r in rows}), ["East", "North", "South", "West"]))
`
    },
    {
      id: 'cap2-analyse',
      title: 'Part 3: Analyse',
      instructions: `<p>Write <code>analyse(rows)</code> returning a dict with:</p>
        <ul>
          <li><code>"orders"</code>: number of rows; <code>"revenue"</code>: total amount rounded to 2;</li>
          <li><code>"by_region"</code> and <code>"by_product"</code>: dicts of name to revenue (rounded to 2), sorted by revenue, highest first;</li>
          <li><code>"best_day"</code>: <code>(date, revenue)</code> of the best day;</li>
          <li><code>"mean"</code> and <code>"median"</code> order amounts, rounded to 2.</li>
        </ul>
        <p>For an empty list return <code>{"orders": 0, "revenue": 0}</code>.</p>`,
      starter: py`from collections import defaultdict
import statistics

def analyse(rows):
    pass`,
      hint: 'A helper totals(key) that builds a defaultdict(float) and returns dict(sorted(..., key=lambda kv: -kv[1])) with rounded values.',
      solution: py`from collections import defaultdict
import statistics

def analyse(rows):
    if not rows:
        return {"orders": 0, "revenue": 0}

    def totals(key):
        t = defaultdict(float)
        for r in rows:
            t[r[key]] += r["amount"]
        return {k: round(v, 2) for k, v in sorted(t.items(), key=lambda kv: -kv[1])}

    amounts = [r["amount"] for r in rows]
    by_day = totals("date")
    best = next(iter(by_day.items()))
    return {
        "orders": len(rows),
        "revenue": round(sum(amounts), 2),
        "by_region": totals("region"),
        "by_product": totals("product"),
        "best_day": best,
        "mean": round(statistics.mean(amounts), 2),
        "median": round(statistics.median(amounts), 2),
    }`,
      tests: py`
rows = [
    {"date": "2026-11-01", "region": "North", "product": "Laptop", "amount": 1200.5},
    {"date": "2026-11-01", "region": "South", "product": "Mouse", "amount": 75.0},
    {"date": "2026-11-02", "region": "East", "product": "Mouse", "amount": 50.0},
    {"date": "2026-11-03", "region": "West", "product": "Monitor", "amount": 310.0},
]
a = analyse(rows)
test('totals', lambda: (assert_equal(a["orders"], 4), assert_equal(a["revenue"], 1635.5)))
test('by region (sorted)', lambda: assert_equal(list(a["by_region"].items()), [("North", 1200.5), ("West", 310.0), ("South", 75.0), ("East", 50.0)]))
test('by product', lambda: assert_equal(a["by_product"], {"Laptop": 1200.5, "Monitor": 310.0, "Mouse": 125.0}))
test('best day', lambda: assert_equal(a["best_day"], ("2026-11-01", 1275.5)))
test('mean and median', lambda: (assert_equal(a["mean"], 408.88), assert_equal(a["median"], 192.5)))
test('empty', lambda: assert_equal(analyse([]), {"orders": 0, "revenue": 0}))
`
    }
  ],
  quiz: [
    { q: 'What are the four stages of a typical data task?', options: ['Plan, code, test, ship', 'Load, clean, analyse, present', 'Read, write, print, exit', 'Sort, filter, map, reduce'], answer: 1, explain: 'Each stage is its own small function.' },
    { q: 'What should happen to a row with a bad value?', options: ['Crash the program', 'Silently ignore it', 'Skip it and record why', 'Guess a value'], answer: 2, explain: 'Report skipped rows so data problems can be fixed at the source.' },
    { q: 'How do you turn "$1,200.50" into 1200.5?', options: ['float("$1,200.50")', 'Remove "$" and "," then float()', 'int()', 'eval()'], answer: 1, explain: 'Clean the text first, then convert.' },
    { q: 'Why separate analyse() and render()?', options: ['Speed', 'Numbers can be tested without caring about layout, and vice versa', 'Python requires it', 'To use more memory'], answer: 1, explain: 'Separation of concerns makes both easier to test and change.' },
    { q: 'Which gives the middle value of a list of amounts?', options: ['statistics.mean', 'statistics.median', 'max', 'sum / 2'], answer: 1, explain: 'The median is less affected by a few huge orders.' }
  ],
  project: {
    id: 'cap2-report',
    title: 'Capstone: The monthly report',
    instructions: `<p>Put it all together. Write <code>render(summary, skipped)</code> and <code>run(csv_path, json_path)</code>.</p>
      <p><code>render</code> returns the report as a list of lines. For the data in <code>sales.csv</code> it must give exactly:</p>
      <pre>SALES REPORT
Orders: 5   Revenue: 1,985.50
Mean order: 397.10   Median: 310.00
Best day: 2026-11-01 (1,275.50)

Region         Revenue  Share
North         1,200.50    60%  ############
West            660.00    33%  #######
South            75.00     4%  #
East             50.00     3%  #

Skipped rows: 3
  line 4: missing date
  line 6: bad quantity
  line 8: bad price</pre>
      <p>Rules:</p>
      <ul>
        <li>Money uses <code>:,.2f</code>. The region table header is <code>f"{'Region':<10}{'Revenue':>12}{'Share':>7}"</code>; each row is <code>f"{name:<10}{amount:>12,.2f}{share:>7.0%}  " + "#" * round(share * 20)</code>, in the order of <code>by_region</code>.</li>
        <li>After the table, a blank line, then <code>Skipped rows: N</code> and one line per skipped row: <code>"  line L: REASON"</code>.</li>
      </ul>
      <p><code>run</code> loads the CSV, analyses it, writes the summary as JSON (with <code>indent=2</code>; tuples become lists), and returns the rendered lines. <code>clean_row</code>, <code>load</code> and <code>analyse</code> from Parts 1 to 3 are included.</p>`,
    files: { 'sales.csv': 'date,region,product,qty,price\n2026-11-01,North,Laptop,1,"$1,200.50"\n2026-11-01,south,mouse,3,$25\n,North,Laptop,1,$1200\n,,,,\n2026-11-02,NORTH,Monitor,two,$300\n2026-11-02,East,Mouse,2,$25\n2026-11-03,south,Laptop,1,abc\n2026-11-03,West,Monitor,1,$310.00\n2026-11-04,West,Mouse,14,$25.00\n' },
    starter: py`import csv, json, statistics
from collections import defaultdict

def clean_row(row):
    date = row["date"].strip()
    if not date:
        raise ValueError("missing date")
    qty_text = row["qty"].strip()
    if not qty_text.isdigit() or int(qty_text) < 1:
        raise ValueError("bad quantity")
    price_text = row["price"].replace("$", "").replace(",", "").strip()
    try:
        price = round(float(price_text), 2)
    except ValueError:
        raise ValueError("bad price") from None
    qty = int(qty_text)
    return {"date": date, "region": row["region"].strip().title(), "product": row["product"].strip().title(),
            "qty": qty, "price": price, "amount": round(qty * price, 2)}

def load(path):
    rows, skipped = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for line_no, row in enumerate(csv.DictReader(f), start=2):
            if not any((v or "").strip() for v in row.values()):
                continue
            try:
                rows.append(clean_row(row))
            except ValueError as e:
                skipped.append((line_no, str(e)))
    return rows, skipped

def analyse(rows):
    if not rows:
        return {"orders": 0, "revenue": 0}
    def totals(key):
        t = defaultdict(float)
        for r in rows:
            t[r[key]] += r["amount"]
        return {k: round(v, 2) for k, v in sorted(t.items(), key=lambda kv: -kv[1])}
    amounts = [r["amount"] for r in rows]
    by_day = totals("date")
    return {"orders": len(rows), "revenue": round(sum(amounts), 2), "by_region": totals("region"),
            "by_product": totals("product"), "best_day": next(iter(by_day.items())),
            "mean": round(statistics.mean(amounts), 2), "median": round(statistics.median(amounts), 2)}

def render(summary, skipped):
    pass

def run(csv_path, json_path):
    pass

for line in run("sales.csv", "summary.json"):
    print(line)`,
    hint: 'Build a list called lines and append each line in order. share = amount / summary["revenue"].',
    solution: py`import csv, json, statistics
from collections import defaultdict

def clean_row(row):
    date = row["date"].strip()
    if not date:
        raise ValueError("missing date")
    qty_text = row["qty"].strip()
    if not qty_text.isdigit() or int(qty_text) < 1:
        raise ValueError("bad quantity")
    price_text = row["price"].replace("$", "").replace(",", "").strip()
    try:
        price = round(float(price_text), 2)
    except ValueError:
        raise ValueError("bad price") from None
    qty = int(qty_text)
    return {"date": date, "region": row["region"].strip().title(), "product": row["product"].strip().title(),
            "qty": qty, "price": price, "amount": round(qty * price, 2)}

def load(path):
    rows, skipped = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for line_no, row in enumerate(csv.DictReader(f), start=2):
            if not any((v or "").strip() for v in row.values()):
                continue
            try:
                rows.append(clean_row(row))
            except ValueError as e:
                skipped.append((line_no, str(e)))
    return rows, skipped

def analyse(rows):
    if not rows:
        return {"orders": 0, "revenue": 0}
    def totals(key):
        t = defaultdict(float)
        for r in rows:
            t[r[key]] += r["amount"]
        return {k: round(v, 2) for k, v in sorted(t.items(), key=lambda kv: -kv[1])}
    amounts = [r["amount"] for r in rows]
    by_day = totals("date")
    return {"orders": len(rows), "revenue": round(sum(amounts), 2), "by_region": totals("region"),
            "by_product": totals("product"), "best_day": next(iter(by_day.items())),
            "mean": round(statistics.mean(amounts), 2), "median": round(statistics.median(amounts), 2)}

def render(summary, skipped):
    day, day_total = summary["best_day"]
    lines = [
        "SALES REPORT",
        f"Orders: {summary['orders']}   Revenue: {summary['revenue']:,.2f}",
        f"Mean order: {summary['mean']:,.2f}   Median: {summary['median']:,.2f}",
        f"Best day: {day} ({day_total:,.2f})",
        "",
        f"{'Region':<10}{'Revenue':>12}{'Share':>7}",
    ]
    for name, amount in summary["by_region"].items():
        share = amount / summary["revenue"]
        lines.append(f"{name:<10}{amount:>12,.2f}{share:>7.0%}  " + "#" * round(share * 20))
    lines.append("")
    lines.append(f"Skipped rows: {len(skipped)}")
    lines.extend(f"  line {n}: {reason}" for n, reason in skipped)
    return lines

def run(csv_path, json_path):
    rows, skipped = load(csv_path)
    summary = analyse(rows)
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    return render(summary, skipped)

for line in run("sales.csv", "summary.json"):
    print(line)`,
    tests: py`
lines = run("sales.csv", "summary.json")
test('header lines', lambda: assert_equal(lines[:5], ["SALES REPORT", "Orders: 5   Revenue: 1,985.50", "Mean order: 397.10   Median: 310.00", "Best day: 2026-11-01 (1,275.50)", ""]))
test('table', lambda: assert_equal(lines[5:10], ["Region         Revenue  Share", "North         1,200.50    60%  ############", "West            660.00    33%  #######", "South            75.00     4%  #", "East             50.00     3%  #"]))
test('skipped', lambda: assert_equal(lines[-4:], ["Skipped rows: 3", "  line 4: missing date", "  line 6: bad quantity", "  line 8: bad price"]))
test('json written', lambda: assert_equal(json.loads(__import__("pathlib").Path("summary.json").read_text())["best_day"], ["2026-11-01", 1275.5]))
`,
    stretch: ['Add a per-product table and a "top 3 products" line.', 'Compare two months and show the change in percent.', 'Write the report to a Markdown file with a table.']
  }
});
