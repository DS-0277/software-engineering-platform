window.LESSONS.push({
  id: 'question-to-query',
  title: 'From question to query',
  summary: 'Read-only access and known tables.',
  sections: [
    {
      heading: '"How many punctures did we have in December?"',
      html: `
<p>Rosa knows that the answer is somewhere in the workshop's database. What Rosa doesn't know is SQL. An agent that turns questions into queries is one of the most useful there is, and one of the easiest to get wrong: a wrong query gives a <b>number</b>, too. It looks exactly like a right one.</p>
<p>What the agent needs:</p>
<ol><li><b>A map of the tables</b>: names, columns, what they mean, and three example rows</li><li><b>A tool that can only read</b></li><li><b>The peculiarities in words</b>: "<code>status = 'ready'</code> means finished but not collected", "prices are in cents", "test bookings have the customer C-0"</li></ol>
`
    },
    {
      heading: 'Read-only means read-only',
      html: `
<p>A rule saying "only SELECT, please" isn't a lock. This is:</p>
<ul><li><b>A database account that can only read.</b> The database itself then refuses everything else. That's the most important line in this lesson</li><li><b>Only the tables it needs.</b> Not the one with the wages, not the one with the passwords</li><li><b>A time limit and a row limit</b>: at most 5 seconds, at most 200 rows</li><li><b>A copy, not the original</b>, if there's a lot going on. Otherwise a clumsy query brings the till to a standstill</li></ul>
`,
      examples: [
        { caption: 'A second fence in code', code: `import re

TABLES = {"bookings", "jobs", "parts"}

def fence(sql):
    """Not the only protection: the account itself can only read. This gives the model a helpful message."""
    text = re.sub(r"'[^']*'", "''", sql).strip().rstrip(";")                # what's inside quotes doesn't count
    if ";" in text:
        return "One query at a time."
    if not re.match(r"(?i)(select|with)\\b", text):
        return "Only SELECT."
    used = {t.lower() for t in re.findall(r"(?i)\\b(?:from|join)\\s+([a-z_]+)", text)}
    if used - TABLES:
        return f"No access to {sorted(used - TABLES)}. You have: {sorted(TABLES)}"
    return "ok" if re.search(r"(?i)\\blimit\\s+\\d+$", text) else "ok, with LIMIT 200 added"

for sql in ("SELECT count(*) FROM jobs WHERE work = 'puncture' LIMIT 1", "SELECT * FROM wages", "SELECT 1; DROP TABLE jobs", "SELECT note FROM jobs WHERE note = 'delete; now'", "update parts set stock = 0"):
    print(f"{fence(sql):60} | {sql[:48]}")` }
      ]
    },
    {
      heading: 'Fixed questions are better still',
      html: `
<p>If the same ten questions keep coming, give the agent not SQL but ten ready-made tools: <code>count_jobs(work, from, to)</code>. Somebody has checked these once, and they always count the same way. Free queries only for the rest.</p>
`
    }
  ],
  exercises: [
    {
      id: 'question-to-query-1',
      title: 'A tool instead of SQL',
      instructions: `<p>Write <code>ask(rows, where={}, group=None, count=False, total=None, limit=200)</code>. <code>rows</code> is a list of dictionaries. <code>where</code> contains conditions (all have to match): <code>{"work": "puncture"}</code> means equal, <code>{"day": ("2026-12-01", "2026-12-31")}</code> (a tuple) from and to, both included. Then:</p>
<ul><li><code>count=True</code>: the number of rows; with <code>group</code> a dictionary from group to number</li><li><code>total="price"</code>: the sum of the column; with <code>group</code> a dictionary from group to sum</li><li>otherwise the rows, at most <code>limit</code></li></ul>
<p>An unknown column (in <code>where</code>, <code>group</code> or <code>total</code>; known are the columns of the first row) raises a <code>ValueError</code> whose text contains the known columns.</p>`,
      starter: `def ask(rows, where={}, group=None, count=False, total=None, limit=200):
    return rows[:limit]

JOBS = [{"work": "puncture", "day": "2026-12-03", "price": 15}, {"work": "chain", "day": "2026-12-10", "price": 48}]
print(ask(JOBS, where={"work": "puncture"}, count=True))
`,
      hint: 'Counting is adding up ones: <code>value = lambda r: 1 if count else r[total]</code>.',
      solution: `def ask(rows, where={}, group=None, count=False, total=None, limit=200):
    known = list(rows[0]) if rows else []
    for column in [*where, *(c for c in (group, total) if c)]:
        if column not in known:
            raise ValueError(f"No column {column}. There are: {', '.join(known)}")

    def fits(row):
        return all(v[0] <= row[c] <= v[1] if isinstance(v, tuple) else row[c] == v for c, v in where.items())

    found = [r for r in rows if fits(r)]
    if not count and not total:
        return found[:limit]
    value = lambda r: 1 if count else r[total]
    if not group:
        return sum(value(r) for r in found)
    out = {}
    for r in found:
        out[r[group]] = out.get(r[group], 0) + value(r)
    return out

JOBS = [{"work": "puncture", "day": "2026-12-03", "price": 15}, {"work": "chain", "day": "2026-12-10", "price": 48}]
print(ask(JOBS, where={"work": "puncture"}, count=True))
`,
      tests: `J = [{"work": w, "day": d, "price": p} for w, d, p in (("puncture", "2026-11-30", 15), ("puncture", "2026-12-01", 15), ("chain", "2026-12-31", 48), ("puncture", "2026-12-15", 18))]
DEC = {"day": ("2026-12-01", "2026-12-31")}
test("Count with two conditions", lambda: assert_equal(ask(J, {**DEC, "work": "puncture"}, count=True), 2))
test("Sum per group", lambda: assert_equal(ask(J, DEC, group="work", total="price"), {"puncture": 33, "chain": 48}))
test("Rows with a limit", lambda: assert_equal(len(ask(J, limit=3)), 3))
def unknown():
    try: ask(J, {"colour": "red"}); assert_true(False)
    except ValueError as e: assert_true("work" in str(e) and "price" in str(e))
test("An unknown column is explained", unknown)
`
    }
  ],
  quiz: [
    { q: 'What really prevents an agent from deleting data?', options: ['The rule "Only use SELECT, never DELETE", written in the instructions twice', 'A database account that can only read', 'A friendly tone'], answer: 1, explain: 'The rule helps, the account decides.' },
    { q: 'Why is a wrong query so dangerous?', options: ['It gives a number that looks just like a right one', 'It breaks the database', 'It\'s expensive'], answer: 0, explain: 'There\'s no error message.' },
    { q: 'Ten questions come again and again. What\'s the best tool?', options: ['Free SQL', 'A bigger model that can work out the query afresh each time without a mistake', 'Ready-made, checked queries for these ten'], answer: 2, explain: 'Then they always count in the same way.' }
  ],
  project:
  {
    id: 'question-to-query-p',
    title: 'A map of your data',
    instructions: `<p>Take a table that you know (also a spreadsheet).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three columns, and what they really mean', placeholder: '...', rows: 4 }, { label: '2. A peculiarity that nobody can guess', placeholder: '...', rows: 4 }, { label: '3. Three questions people keep asking', placeholder: '...', rows: 4 }, { label: '4. Which columns must the agent never see?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who doesn\'t know the table could begin with it'],
    model: `<p><b>1:</b> <code>plot</code> (1 to 60), <code>since</code> (when the contract began), <code>water</code> (litres, estimated).</p>
<p><b>2:</b> plot 13 doesn't exist, and plot 61 is the shared shed.</p>
<p><b>3:</b> how many are free, who's been waiting longest, how much water in July.</p>
<p><b>4:</b> telephone, bank details.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
