window.LESSONS.push({
  id: 'json-csv',
  title: 'JSON and CSV Data',
  summary: 'Turn Python data into JSON and back, save program state to a file, and read and write spreadsheet-style CSV files with the csv module.',
  sections: [
    {
      heading: 'What JSON is',
      html: `
        <p><b>JSON</b> (JavaScript Object Notation) is the most common text format for data: web APIs send it, config files use it, and almost every language can read it. It looks a lot like Python dicts and lists:</p>
        <table class="tbl">
          <tr><th>JSON</th><th>Python</th></tr>
          <tr><td>object <code>{"a": 1}</code></td><td>dict</td></tr>
          <tr><td>array <code>[1, 2]</code></td><td>list</td></tr>
          <tr><td>string <code>"hi"</code> (double quotes only)</td><td>str</td></tr>
          <tr><td>number</td><td>int / float</td></tr>
          <tr><td><code>true</code> / <code>false</code> / <code>null</code></td><td><code>True</code> / <code>False</code> / <code>None</code></td></tr>
        </table>
        <p>The <code>json</code> module converts both ways: <code>json.dumps(obj)</code> makes a string ("dump to string"), <code>json.loads(text)</code> reads one ("load from string").</p>`,
      examples: [
        {
          code: py`import json

user = {"name": "Ada", "age": 36, "admin": True, "tags": ["math", "code"], "boss": None}

text = json.dumps(user)
print(text)
print(type(text))

pretty = json.dumps(user, indent=2, sort_keys=True)
print(pretty)

back = json.loads(text)
print(back["tags"][1], back == user)`
        }
      ],
      tip: 'JSON keys are always strings. <code>json.loads(json.dumps({1: "a"}))</code> gives <code>{"1": "a"}</code>, and tuples come back as lists.'
    },
    {
      heading: 'Saving and loading JSON files',
      html: `
        <p><code>json.dump(obj, f)</code> and <code>json.load(f)</code> (no "s") work directly with an open file. This is the easiest way to make a program <b>remember</b> things between runs.</p>`,
      examples: [
        {
          code: py`import json

def load_settings(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"theme": "light", "volume": 5}

def save_settings(path, settings):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(settings, f, indent=2)

s = load_settings("settings.json")
print("loaded:", s)
s["volume"] = 8
save_settings("settings.json", s)
with open("settings.json", encoding="utf-8") as f:
    print("on disk:", f.read())
print("reloaded:", load_settings("settings.json"))`
        },
        {
          caption: 'Bad JSON raises json.JSONDecodeError, a kind of ValueError.',
          code: py`import json
for text in ['{"ok": true}', "{'single': 'quotes'}", '[1, 2,]']:
    try:
        print(json.loads(text))
    except json.JSONDecodeError as e:
        print("bad JSON:", e.msg, "at position", e.pos)`
        }
      ]
    },
    {
      heading: 'Nested data from an API',
      html: `
        <p>Real JSON is often deeply nested. Walk into it one step at a time, and use <code>.get()</code> for keys that may be missing.</p>`,
      examples: [
        {
          code: py`import json

response = '''{
  "city": "Lisbon",
  "days": [
    {"date": "2026-06-01", "temp": {"min": 17, "max": 26}, "rain": false},
    {"date": "2026-06-02", "temp": {"min": 18, "max": 29}, "rain": false},
    {"date": "2026-06-03", "temp": {"min": 16, "max": 21}, "rain": true}
  ]
}'''

data = json.loads(response)
print("Forecast for", data["city"])
for day in data["days"]:
    t = day["temp"]
    umbrella = "☔" if day.get("rain") else ""
    print(f"  {day['date']}: {t['min']}-{t['max']}°C {umbrella}")

hottest = max(data["days"], key=lambda d: d["temp"]["max"])
print("Hottest:", hottest["date"])`
        }
      ]
    },
    {
      heading: 'CSV files',
      html: `
        <p><b>CSV</b> (comma-separated values) is how spreadsheets export tables: one row per line, values separated by commas, usually with a header row. Do not split CSV lines by hand: values can contain commas inside quotes, like <code>"Smith, John"</code>. The <code>csv</code> module handles all of that.</p>
        <ul>
          <li><code>csv.reader(f)</code> gives each row as a list of strings.</li>
          <li><code>csv.DictReader(f)</code> uses the header row and gives each row as a dict. Usually the nicest choice.</li>
        </ul>
        <p>Everything comes in as <b>text</b>: convert numbers yourself with <code>int()</code> or <code>float()</code>. Open CSV files with <code>newline=""</code>, as the csv docs recommend.</p>`,
      examples: [
        {
          code: py`import csv

with open("sales.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

print(rows[0])
total = sum(float(r["price"]) * int(r["qty"]) for r in rows)
print(f"{len(rows)} sales, total {total:.2f}")

by_customer = {}
for r in rows:
    by_customer[r["customer"]] = by_customer.get(r["customer"], 0) + int(r["qty"])
print(by_customer)`,
          files: { 'sales.csv': 'customer,product,price,qty\n"Smith, John",pen,1.50,4\nAda,notebook,3.25,2\n"Smith, John",ink,7.00,1\n' }
        }
      ]
    },
    {
      heading: 'Writing CSV',
      html: `
        <p><code>csv.writer</code> writes lists; <code>csv.DictWriter</code> writes dicts, given the column names. Both quote values that need it.</p>`,
      examples: [
        {
          code: py`import csv

people = [
    {"name": "Grace", "city": "New York", "score": 95},
    {"name": "Lin, Mei", "city": "Taipei", "score": 88},
]

with open("out.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "city", "score"])
    writer.writeheader()
    writer.writerows(people)

with open("out.csv", encoding="utf-8") as f:
    print(f.read())`
        }
      ]
    }
  ],
  mistakes: [
    'Mixing up <code>dumps</code>/<code>loads</code> (strings) with <code>dump</code>/<code>load</code> (files).',
    'Writing JSON by hand with single quotes: JSON needs double quotes.',
    'Forgetting that CSV values are all strings: <code>"3" + "4"</code> is <code>"34"</code>.',
    'Splitting CSV lines with <code>.split(",")</code>, which breaks on quoted commas.',
    'Expecting tuples, sets or non-string keys to survive a JSON round trip.'
  ],
  recap: [
    '<code>json.dumps</code>/<code>json.loads</code> convert to/from strings; <code>json.dump</code>/<code>json.load</code> use files.',
    '<code>indent=2</code> makes JSON readable; bad JSON raises <code>JSONDecodeError</code>.',
    'Navigate nested JSON step by step; use <code>.get()</code> for optional keys.',
    '<code>csv.DictReader</code> turns rows into dicts; convert numbers yourself.',
    '<code>csv.DictWriter</code> + <code>writeheader()</code> + <code>writerows()</code> to save tables.'
  ],
  exercises: [
    {
      id: 'json-round',
      title: 'JSON round trip',
      instructions: `<p>Write <code>to_json(data)</code> that returns pretty JSON text with <code>indent=2</code> and sorted keys, and <code>from_json(text)</code> that turns JSON text back into Python data.</p>`,
      starter: py`import json

def to_json(data):
    pass

def from_json(text):
    pass`,
      hint: 'json.dumps(data, indent=2, sort_keys=True) and json.loads(text).',
      solution: py`import json

def to_json(data):
    return json.dumps(data, indent=2, sort_keys=True)

def from_json(text):
    return json.loads(text)`,
      tests: py`
test('pretty', lambda: assert_equal(to_json({"b": 1, "a": [True, None]}), '{\n  "a": [\n    true,\n    null\n  ],\n  "b": 1\n}'))
test('back again', lambda: assert_equal(from_json('{"x": [1, 2.5, false]}'), {"x": [1, 2.5, False]}))
test('round trip', lambda: assert_equal(from_json(to_json({"k": "v"})), {"k": "v"}))
`
    },
    {
      id: 'json-api',
      title: 'Read an API response',
      instructions: `<p>The variable <code>response</code> holds JSON text from a (pretend) book API. Write <code>titles_by(response, author)</code> that returns a list of the titles written by that author, sorted by year (oldest first).</p>`,
      starter: py`import json

response = '{"results": [{"title": "Emma", "author": "Austen", "year": 1815}, {"title": "Persuasion", "author": "Austen", "year": 1817}, {"title": "Dracula", "author": "Stoker", "year": 1897}, {"title": "Pride and Prejudice", "author": "Austen", "year": 1813}]}'

def titles_by(response, author):
    pass

print(titles_by(response, "Austen"))`,
      hint: 'books = json.loads(response)["results"], filter by author, sort with key=lambda b: b["year"].',
      solution: py`import json

response = '{"results": [{"title": "Emma", "author": "Austen", "year": 1815}, {"title": "Persuasion", "author": "Austen", "year": 1817}, {"title": "Dracula", "author": "Stoker", "year": 1897}, {"title": "Pride and Prejudice", "author": "Austen", "year": 1813}]}'

def titles_by(response, author):
    books = json.loads(response)["results"]
    mine = sorted((b for b in books if b["author"] == author), key=lambda b: b["year"])
    return [b["title"] for b in mine]

print(titles_by(response, "Austen"))`,
      tests: py`
test('Austen', lambda: assert_equal(titles_by(response, "Austen"), ["Pride and Prejudice", "Emma", "Persuasion"]))
test('Stoker', lambda: assert_equal(titles_by(response, "Stoker"), ["Dracula"]))
test('nobody', lambda: assert_equal(titles_by(response, "Woolf"), []))
`
    },
    {
      id: 'csv-grades',
      title: 'Average from a CSV',
      instructions: `<p>The file <code>grades.csv</code> has the columns <code>student,subject,score</code>. Write <code>averages(path)</code> that returns a dict of student to their average score, rounded to 1 decimal place. Use <code>csv.DictReader</code>.</p>`,
      files: { 'grades.csv': 'student,subject,score\nAmir,math,90\nBea,math,72\nAmir,art,85\nBea,art,91\nAmir,music,70\n' },
      starter: py`import csv

def averages(path):
    pass

print(averages("grades.csv"))`,
      hint: 'Collect scores in a dict of lists: scores.setdefault(row["student"], []).append(int(row["score"])). Then average each list.',
      solution: py`import csv

def averages(path):
    scores = {}
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            scores.setdefault(row["student"], []).append(int(row["score"]))
    return {name: round(sum(s) / len(s), 1) for name, s in scores.items()}

print(averages("grades.csv"))`,
      tests: py`
test('grades', lambda: assert_equal(averages("grades.csv"), {"Amir": 81.7, "Bea": 81.5}))
test('uses DictReader', lambda: assert_true("DictReader" in source, "Use csv.DictReader."))
`
    },
    {
      id: 'csv-write',
      title: 'Export a report',
      instructions: `<p>Write <code>export(path, totals)</code>: <code>totals</code> is a dict like <code>{"pens": 12, "ink, blue": 3}</code>. Write a CSV with a header <code>item,count</code> and one row per item, sorted by count, largest first. Use the <code>csv</code> module (so the comma in "ink, blue" is quoted).</p>`,
      starter: py`import csv

def export(path, totals):
    pass`,
      hint: 'writer = csv.writer(f); writer.writerow(["item", "count"]); then writerow for each (item, count) in sorted(totals.items(), key=lambda kv: kv[1], reverse=True).',
      solution: py`import csv

def export(path, totals):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["item", "count"])
        for item, count in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
            writer.writerow([item, count])`,
      tests: py`
import csv as _csv
def check():
    export("r.csv", {"pens": 12, "ink, blue": 3, "paper": 40})
    with open("r.csv", newline="", encoding="utf-8") as f:
        rows = list(_csv.reader(f))
    assert_equal(rows, [["item", "count"], ["paper", "40"], ["pens", "12"], ["ink, blue", "3"]])
test('rows read back', check)
test('comma is quoted', lambda: assert_true('"ink, blue"' in __import__("pathlib").Path("r.csv").read_text(encoding="utf-8"), "Let the csv module quote values with commas."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>json.dumps({"ok": True})</code> return?', options: ['{"ok": True}', 'The string \'{"ok": true}\'', 'A file', 'None'], answer: 1, explain: 'dumps returns a str, and True becomes true.' },
    { q: 'Which reads JSON from an open file?', options: ['json.loads(f)', 'json.load(f)', 'json.read(f)', 'f.json()'], answer: 1, explain: 'load / dump work with files; loads / dumps with strings.' },
    { q: 'What is JSON <code>null</code> in Python?', options: ['0', '""', 'None', 'False'], answer: 2, explain: 'null maps to None.' },
    { q: 'After <code>json.loads(json.dumps((1, 2)))</code> you get...', options: ['(1, 2)', '[1, 2]', '"(1, 2)"', 'an error'], answer: 1, explain: 'JSON has no tuples; arrays come back as lists.' },
    { q: 'Why not split CSV lines with <code>.split(",")</code>?', options: ['It is slow', 'Values can contain quoted commas', 'CSV uses tabs', 'split does not work on files'], answer: 1, explain: 'The csv module understands quoting like "Smith, John".' },
    { q: 'What type are values from <code>csv.DictReader</code>?', options: ['They are converted automatically', 'Always str', 'int or str', 'bytes'], answer: 1, explain: 'Every value is text; convert numbers yourself.' }
  ],
  project: {
    id: 'json-contacts',
    title: 'Project: Contact book with import and export',
    instructions: `<p>Build a contact book that is saved as JSON and can import from CSV.</p>
      <ul>
        <li><code>load(path)</code>: the list of contacts from the JSON file, or <code>[]</code> if it does not exist.</li>
        <li><code>save(path, contacts)</code>: write the list as JSON with <code>indent=2</code>.</li>
        <li><code>add(path, name, email, phone="")</code>: load, append <code>{"name", "email", "phone"}</code>, save. Raise <code>ValueError</code> if the email has no <code>"@"</code>, or if a contact with the same email (ignoring case) exists.</li>
        <li><code>import_csv(json_path, csv_path)</code>: add every row of a CSV with columns <code>name,email,phone</code>, <b>skipping</b> rows that <code>add</code> rejects. Return <code>(added, skipped)</code> counts.</li>
      </ul>
      <p>A file <code>people.csv</code> is ready for you to try.</p>`,
    files: { 'people.csv': 'name,email,phone\nAda Lovelace,ada@example.com,555-0101\nAlan Turing,alan@example.com,\nBad Row,not-an-email,555-0000\nAda Again,ADA@example.com,555-0102\n' },
    starter: py`import json, csv

def load(path):
    pass

def save(path, contacts):
    pass

def add(path, name, email, phone=""):
    pass

def import_csv(json_path, csv_path):
    pass`,
    hint: 'In import_csv, wrap add(...) in try/except ValueError and count.',
    solution: py`import json, csv

def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return []

def save(path, contacts):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(contacts, f, indent=2)

def add(path, name, email, phone=""):
    if "@" not in email:
        raise ValueError(f"invalid email: {email}")
    contacts = load(path)
    if any(c["email"].lower() == email.lower() for c in contacts):
        raise ValueError(f"duplicate email: {email}")
    contacts.append({"name": name, "email": email, "phone": phone})
    save(path, contacts)

def import_csv(json_path, csv_path):
    added = skipped = 0
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            try:
                add(json_path, row["name"], row["email"], row["phone"])
                added += 1
            except ValueError:
                skipped += 1
    return added, skipped`,
    tests: py`
test('empty book', lambda: assert_equal(load("book.json"), []))
def adding():
    add("book.json", "Grace", "grace@navy.mil", "555-1")
    assert_equal(load("book.json"), [{"name": "Grace", "email": "grace@navy.mil", "phone": "555-1"}])
test('add and load', adding)
test('bad email', lambda: assert_raises(ValueError, add, "book.json", "X", "nope"))
test('duplicate email', lambda: assert_raises(ValueError, add, "book.json", "G2", "GRACE@navy.mil"))
test('import counts', lambda: assert_equal(import_csv("book.json", "people.csv"), (2, 2)))
test('saved as JSON', lambda: assert_equal([c["name"] for c in json.loads(__import__("pathlib").Path("book.json").read_text())], ["Grace", "Ada Lovelace", "Alan Turing"]))
`,
    stretch: ['Add <code>export_csv(json_path, csv_path)</code>.', 'Add a <code>search(path, text)</code> that matches name or email.']
  }
});
