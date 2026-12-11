window.LESSONS.push({
  id: 'data-pipelines',
  title: 'Data Pipelines',
  summary: 'Process data in clear stages: read rows lazily with csv, clean and validate messy values, transform and enrich, then aggregate with Counter and defaultdict. Generators keep memory flat however big the file.',
  sections: [
    {
      heading: 'Read, clean, transform, aggregate',
      html: `
        <p>Almost every data job has the same four stages. Writing each stage as its own small function makes the job easy to test and change:</p>
        <ol>
          <li><b>Read</b>: turn a file or API into Python records (dicts or dataclasses).</li>
          <li><b>Clean</b>: fix types, trim spaces, drop or flag bad rows.</li>
          <li><b>Transform</b>: compute new fields, filter, join with other data.</li>
          <li><b>Aggregate</b>: count, sum, group, rank.</li>
        </ol>
        <p>If each stage is a <b>generator</b> that takes rows in and yields rows out, the stages snap together like pipes, and only one row is in memory at a time. Step through it below.</p>`,
      examples: [
        {
          code: py`import csv
from collections import Counter

def read(path):
    with open(path, newline="", encoding="utf-8") as f:
        yield from csv.DictReader(f)

def clean(rows):
    for row in rows:
        yield {"city": row["city"].strip().title(), "amount": float(row["amount"])}

def big_orders(rows, minimum):
    return (r for r in rows if r["amount"] >= minimum)

totals = Counter()
for r in big_orders(clean(read("orders.csv")), 20):
    totals[r["city"]] += r["amount"]
print(totals.most_common())`,
          files: { 'orders.csv': 'city,amount\n paris ,25.5\nLONDON,12\nparis,40\nlondon , 30\nRome,8\n' }
        }
      ]
    },
    {
      heading: 'Cleaning messy values',
      html: `
        <p>Real data is messy: numbers with commas or currency signs, blanks, <code>"N/A"</code>, dates in three formats, names in random case. Write one small <b>parser</b> per field that either returns a clean value or raises <code>ValueError</code>. Then the pipeline decides what to do with a bad row: skip it, fix it, or collect it in an <b>error report</b>. Never let bad rows vanish silently.</p>`,
      examples: [
        {
          code: py`from datetime import date, datetime

def parse_money(text):
    t = text.strip().replace(",", "").removeprefix("$")
    if t.upper() in ("", "N/A", "NULL", "-"):
        raise ValueError("missing amount")
    return round(float(t), 2)

def parse_date(text):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%b %d %Y"):
        try:
            return datetime.strptime(text.strip(), fmt).date()
        except ValueError:
            pass
    raise ValueError(f"unknown date {text!r}")

rows = [("$1,250.50", "2025-03-01"), ("N/A", "01/03/2025"), ("99", "Mar 02 2025"), ("12", "yesterday")]
good, errors = [], []
for line, (money, day) in enumerate(rows, start=1):
    try:
        good.append((parse_money(money), parse_date(day)))
    except ValueError as e:
        errors.append((line, str(e)))
print(good)
print(errors)`
        }
      ]
    },
    {
      heading: 'Transforming and joining',
      html: `
        <p>The transform stage adds what the raw rows lack. A common step is a <b>lookup join</b>: load the small table (products, exchange rates, user names) into a dict once, then enrich each row of the big stream with a fast dict lookup. Decide up front what happens when a key is missing.</p>`,
      examples: [
        {
          code: py`products = {"P1": ("Keyboard", 45.0), "P2": ("Mouse", 20.0), "P3": ("Monitor", 180.0)}

sales = [{"sku": "P1", "qty": 2}, {"sku": "P3", "qty": 1}, {"sku": "P9", "qty": 4}, {"sku": "P2", "qty": 3}]

def enrich(rows, catalog):
    for r in rows:
        if r["sku"] not in catalog:
            print("  unknown product:", r["sku"])
            continue
        name, price = catalog[r["sku"]]
        yield {**r, "name": name, "total": price * r["qty"]}

for row in enrich(sales, products):
    print(row)`
        }
      ]
    },
    {
      heading: 'Aggregating: Counter, defaultdict and groupby',
      html: `
        <p>Pick the aggregation tool by the shape of the answer:</p>
        <ul>
          <li>How many / how much per key: <code>Counter</code> (it adds numbers too, not only counts).</li>
          <li>A list or set per key: <code>defaultdict(list)</code> or <code>defaultdict(set)</code>.</li>
          <li>Several numbers per key (count, total, max): a <code>defaultdict</code> of small dicts, or of a dataclass.</li>
        </ul>`,
      examples: [
        {
          code: py`from collections import Counter, defaultdict

visits = [("ana", "/home", 1.2), ("bo", "/shop", 3.1), ("ana", "/shop", 2.0),
          ("cy", "/home", 0.4), ("ana", "/home", 0.9), ("bo", "/home", 1.5)]

per_page = Counter(page for _, page, _ in visits)
seconds_per_user = Counter()
pages_per_user = defaultdict(set)
stats = defaultdict(lambda: {"n": 0, "total": 0.0, "max": 0.0})

for user, page, secs in visits:
    seconds_per_user[user] += secs
    pages_per_user[user].add(page)
    s = stats[page]
    s["n"] += 1
    s["total"] += secs
    s["max"] = max(s["max"], secs)

print(per_page.most_common(1))
print({u: round(t, 1) for u, t in seconds_per_user.items()})
print({u: sorted(p) for u, p in pages_per_user.items()})
print({p: {**s, "avg": round(s["total"] / s["n"], 2)} for p, s in stats.items()})`
        }
      ]
    },
    {
      heading: 'Writing the results',
      html: `
        <p>Finish the pipeline by writing results somewhere useful: <code>csv.DictWriter</code> for spreadsheets, <code>json.dump</code> for other programs. Write to a temporary name and rename at the end, so a crash never leaves a half-written report that looks complete.</p>`,
      examples: [
        {
          code: py`import csv, os

report = [{"city": "Paris", "orders": 2, "revenue": 65.5}, {"city": "London", "orders": 1, "revenue": 30.0}]

tmp = "report.csv.tmp"
with open(tmp, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["city", "orders", "revenue"])
    w.writeheader()
    w.writerows(report)
os.replace(tmp, "report.csv")        # atomic: the old file or the new one, never half

print(open("report.csv", encoding="utf-8").read())`
        }
      ]
    }
  ],
  mistakes: [
    'Reading a whole huge file with <code>readlines()</code> or <code>list()</code> when a generator would stream it.',
    'Silently skipping bad rows. Count them and report why.',
    'Mixing reading, cleaning and maths in one giant loop that cannot be tested.',
    'Forgetting that a generator can only be used once: the second loop sees nothing.',
    'Opening CSV files without <code>newline=""</code>, which can produce blank lines on Windows.'
  ],
  recap: [
    'Pipelines: read, clean, transform, aggregate, write.',
    'Generator stages keep memory flat and snap together.',
    'One parser per field; collect errors instead of hiding them.',
    'Join with a dict lookup; decide what a missing key means.',
    '<code>Counter</code>, <code>defaultdict</code> and small dicts cover most aggregations.'
  ],
  exercises: [
    {
      id: 'pipe-parse',
      title: 'Parse a messy number',
      instructions: `<p>Write <code>parse_amount(text)</code> that returns a float rounded to 2 decimals, or raises <code>ValueError</code>. It must handle: spaces around, a leading <code>$</code> or <code>€</code>, thousands commas (<code>"1,250.5"</code>), a trailing <code>%</code> meaning divide by 100 (<code>"50%"</code> is <code>0.5</code>; round after dividing), and negative numbers in brackets (<code>"(40)"</code> is <code>-40.0</code>). Blank, <code>"N/A"</code> or anything else must raise <code>ValueError</code>.</p>`,
      starter: py`def parse_amount(text):
    return float(text)`,
      hint: 't = text.strip(); negative = t.startswith("(") and t.endswith(")"); then strip the brackets, the currency sign and commas; handle % last. float() raises ValueError for anything left over.',
      solution: py`def parse_amount(text):
    t = text.strip()
    negative = t.startswith("(") and t.endswith(")")
    if negative:
        t = t[1:-1].strip()
    t = t.lstrip("$€").replace(",", "")
    percent = t.endswith("%")
    if percent:
        t = t[:-1]
    value = float(t)
    if percent:
        value /= 100
    if negative:
        value = -value
    return round(value, 2)`,
      tests: py`
test('plain', lambda: assert_equal(parse_amount(" 42 "), 42.0))
test('currency and commas', lambda: assert_equal((parse_amount("$1,250.5"), parse_amount("€99")), (1250.5, 99.0)))
test('percent', lambda: assert_equal((parse_amount("50%"), parse_amount("12.5%")), (0.5, 0.12)))
test('brackets are negative', lambda: assert_equal((parse_amount("(40)"), parse_amount("($1,000)")), (-40.0, -1000.0)))
test('blank fails', lambda: assert_raises(ValueError, lambda: parse_amount("  ")))
test('N/A fails', lambda: assert_raises(ValueError, lambda: parse_amount("N/A")))
`
    },
    {
      id: 'pipe-chain',
      title: 'Chain generator stages',
      instructions: `<p>Log lines look like <code>"2025-03-01 12:00:01 ERROR db timeout"</code> (date, time, level, then a message). Write three generator functions and one pipeline:</p>
        <ul>
          <li><code>parse(lines)</code> yields dicts <code>{"level": ..., "source": ..., "message": ...}</code> where <code>source</code> is the first word after the level, and <code>message</code> the rest. Skip blank lines and lines with fewer than 4 parts.</li>
          <li><code>only(records, levels)</code> yields records whose level is in <code>levels</code>.</li>
          <li><code>count_by_source(records)</code> returns a <code>Counter</code> of sources (this one is not a generator).</li>
          <li><code>errors_by_source(lines)</code> connects them for levels <code>{"ERROR", "CRITICAL"}</code>.</li>
        </ul>`,
      starter: py`from collections import Counter

def parse(lines):
    pass

def only(records, levels):
    pass

def count_by_source(records):
    pass

def errors_by_source(lines):
    pass`,
      hint: 'parts = line.split(maxsplit=4) gives date, time, level, source, message (the message may be missing: use "" then).',
      solution: py`from collections import Counter

def parse(lines):
    for line in lines:
        parts = line.split(maxsplit=4)
        if len(parts) < 4:
            continue
        yield {"level": parts[2], "source": parts[3], "message": parts[4] if len(parts) > 4 else ""}

def only(records, levels):
    for r in records:
        if r["level"] in levels:
            yield r

def count_by_source(records):
    return Counter(r["source"] for r in records)

def errors_by_source(lines):
    return count_by_source(only(parse(lines), {"ERROR", "CRITICAL"}))`,
      tests: py`
import inspect
LOG = ["2025-03-01 12:00:01 ERROR db timeout after 5s", "", "2025-03-01 12:00:02 INFO web started",
       "garbage", "2025-03-01 12:00:03 CRITICAL db down", "2025-03-01 12:00:04 ERROR auth bad token",
       "2025-03-01 12:00:05 ERROR db"]
test('parse', lambda: assert_equal(list(parse(LOG))[0], {"level": "ERROR", "source": "db", "message": "timeout after 5s"}))
test('skips junk', lambda: assert_equal(len(list(parse(LOG))), 5))
test('no message', lambda: assert_equal(list(parse(LOG))[-1]["message"], ""))
test('pipeline', lambda: assert_equal(errors_by_source(LOG), {"db": 3, "auth": 1}))
test('stages are generators', lambda: assert_true(inspect.isgeneratorfunction(parse) and inspect.isgeneratorfunction(only), "parse and only should use yield."))
test('works on a stream', lambda: assert_equal(errors_by_source(iter(LOG)), {"db": 3, "auth": 1}))
`
    }
  ],
  quiz: [
    { q: 'Why make each pipeline stage a generator?', options: ['Generators are always faster', 'Only one row needs to be in memory at a time', 'It sorts the data', 'It is required by csv'], answer: 1, explain: 'Rows flow through the stages one at a time.' },
    { q: 'What happens if you loop over the same generator twice?', options: ['It restarts', 'The second loop sees nothing', 'It raises an error', 'It loops backwards'], answer: 1, explain: 'A generator is used up after one pass.' },
    { q: 'What should a pipeline do with a row it cannot parse?', options: ['Ignore it silently', 'Crash the whole job always', 'Skip or fix it, and record why in an error report', 'Guess a value'], answer: 2, explain: 'Bad data must be visible.' },
    { q: 'Which tool fits "a list of orders per customer"?', options: ['Counter', 'defaultdict(list)', 'set', 'tuple'], answer: 1, explain: 'defaultdict(list) creates the list the first time a key appears.' },
    { q: 'Why write to a temp file and then <code>os.replace</code> it?', options: ['It is faster', 'A crash never leaves a half-written file under the real name', 'CSV requires it', 'To compress the file'], answer: 1, explain: 'The rename is atomic.' }
  ],
  project: {
    id: 'pipe-project',
    title: 'Project: A sales pipeline',
    instructions: `<p>The file <code>sales.csv</code> has columns <code>date,store,sku,qty,price</code>, and <code>stores.csv</code> has <code>store,region</code>. Values are messy: spaces around, store codes in any case, prices like <code>"$12.50"</code>. Write <code>run(sales_path, stores_path)</code> that returns a dict:</p>
      <ul>
        <li><code>"by_region"</code>: revenue (qty × price) per region, rounded to 2 decimals, as a dict sorted by revenue, highest first.</li>
        <li><code>"top_sku"</code>: the SKU with the most units sold (ties: alphabetically first).</li>
        <li><code>"errors"</code>: a list of <code>(line_number, reason)</code> for rows that could not be used, where line 2 is the first data row. Reasons: <code>"bad qty"</code> if qty is not a whole number of at least 1, <code>"bad price"</code> if the price cannot be parsed, <code>"unknown store"</code> if the store is not in <code>stores.csv</code>. Check in that order and report only the first problem.</li>
      </ul>
      <p>Read the files with <code>csv.DictReader</code> and structure the code as separate stages.</p>`,
    starter: py`import csv
from collections import Counter

def run(sales_path, stores_path):
    return {}`,
    hint: 'Load stores into {code.strip().upper(): region}. For each row (enumerate(reader, start=2)): try int(qty) (and >= 1), then float(price.strip().lstrip("$")), then look up the store. Collect errors; add good rows to two Counters.',
    solution: py`import csv
from collections import Counter

def load_regions(path):
    with open(path, newline="", encoding="utf-8") as f:
        return {r["store"].strip().upper(): r["region"].strip() for r in csv.DictReader(f)}

def read_rows(path):
    with open(path, newline="", encoding="utf-8") as f:
        yield from enumerate(csv.DictReader(f), start=2)

def clean(numbered_rows, regions, errors):
    for line, r in numbered_rows:
        try:
            qty = int(r["qty"].strip())
            if qty < 1:
                raise ValueError
        except ValueError:
            errors.append((line, "bad qty"))
            continue
        try:
            price = float(r["price"].strip().lstrip("$"))
        except ValueError:
            errors.append((line, "bad price"))
            continue
        store = r["store"].strip().upper()
        if store not in regions:
            errors.append((line, "unknown store"))
            continue
        yield {"region": regions[store], "sku": r["sku"].strip(), "qty": qty, "revenue": qty * price}

def run(sales_path, stores_path):
    errors = []
    revenue, units = Counter(), Counter()
    for row in clean(read_rows(sales_path), load_regions(stores_path), errors):
        revenue[row["region"]] += row["revenue"]
        units[row["sku"]] += row["qty"]
    top = min(units, key=lambda s: (-units[s], s)) if units else None
    by_region = {k: round(v, 2) for k, v in sorted(revenue.items(), key=lambda kv: -kv[1])}
    return {"by_region": by_region, "top_sku": top, "errors": errors}`,
    files: {
      'sales.csv': 'date,store,sku,qty,price\n2025-03-01, s1 ,A100,2,$12.50\n2025-03-01,S2,B200,1,99\n2025-03-02,s3,A100,x,5\n2025-03-02,S1,C300,3,$4\n2025-03-03,S9,A100,1,10\n2025-03-03,s2,A100,2,free\n2025-03-04,S3,B200,4,$20.25\n2025-03-04,S1,B200,0,10\n',
      'stores.csv': 'store,region\nS1,North\nS2,South\ns3 ,North\n'
    },
    tests: py`
r = run("sales.csv", "stores.csv")
test('by region', lambda: assert_equal(r["by_region"], {"North": 118.0, "South": 99.0}))
test('sorted by revenue', lambda: assert_equal(list(r["by_region"]), ["North", "South"]))
test('top sku', lambda: assert_equal(r["top_sku"], "B200"))
test('errors', lambda: assert_equal(r["errors"], [(4, "bad qty"), (6, "unknown store"), (7, "bad price"), (9, "bad qty")]))
test('uses csv', lambda: assert_true(calls("DictReader"), "Read the files with csv.DictReader."))
`
  }
});
