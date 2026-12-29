window.LESSONS.push({
  id: 'numbers-you-can-check',
  title: 'Numbers you can check',
  summary: 'Showing the query and testing totals.',
  sections: [
    {
      heading: '41 or 26?',
      html: `
<p>"How much did we take in December?" The agent answers: $4,310. In fact, it was $2,890. The query ran without an error. What happened?</p>
<p>The jobs were joined with their parts. A job with three parts appears <b>three times</b> in the result, and its price is added up three times. The most frequent of all the mistakes in such queries, among people as well.</p>
`
    },
    {
      heading: 'How do you notice?',
      html: `
<ul><li><b>Always show the query along with it</b>, plus one sentence in plain words: "Counted: all jobs collected from 1 to 31 December, each one once"</li><li><b>Work out a control number</b> in a second way: how many rows before the join, how many after?</li><li><b>Compare with something known</b>: is it in the range of last year? Does the sum of the weeks fit the month?</li><li><b>Ask when in doubt</b>: "taken" may mean: invoiced or paid? With tax or without?</li></ul>
`,
      examples: [
        { caption: 'Two ways, one number', code: `JOBS = [("J-1", 85), ("J-2", 49), ("J-3", 48)]
PARTS = [("J-1", "CH-11"), ("J-1", "BP-02"), ("J-1", "CB-01"), ("J-2", "BP-02"), ("J-3", "CH-11")]

joined = [(job, price, part) for job, price in JOBS for j, part in PARTS if j == job]
wrong = sum(price for _, price, _ in joined)
right = sum(price for _, price in JOBS)
print("rows before:", len(JOBS), "after the join:", len(joined))
print("sum over the joined rows:", wrong, "| sum over the jobs:", right)

def control(rows, key):
    """If the key appears more than once, a sum over these rows counts double."""
    keys = [key(r) for r in rows]
    return "ok" if len(keys) == len(set(keys)) else f"careful: {len(keys)} rows, but only {len(set(keys))} different ones"

print("control:", control(joined, key=lambda r: r[0]))` }
      ]
    },
    {
      heading: 'What an answer looks like',
      html: `
<p>> <b>$2,890</b> in December. > Counted: 47 jobs with the status "collected", 1 to 31 December, each one once. Without 3 that are still waiting for payment ($210). > For comparison: November $2,610, last December $2,740. > <i>Show query</i></p>
<p>Four lines, and Rosa can see whether that's what was meant.</p>
`
    }
  ],
  exercises: [
    {
      id: 'numbers-you-can-check-1',
      title: 'An answer that checks itself',
      instructions: `<p>Write <code>checked_sum(rows, key, value, compare=None)</code>. <code>rows</code> is a list of dictionaries, <code>key</code> the name of the column that identifies a job, <code>value</code> the column to be added up. Count each job <b>once</b> (the first row with this key). Give back a dictionary:</p>
<ul><li><code>"total"</code>: the sum</li><li><code>"counted"</code>: number of different jobs</li><li><code>"warnings"</code>: a list with, in this order: <code>"N rows were double"</code> if there were double ones; <code>"different values for KEY"</code> for each key whose rows contain different values (sorted by key); <code>"X times last period"</code> if <code>compare</code> is given, not 0, and the total is more than twice or less than half as much (X rounded to one decimal place)</li></ul>`,
      starter: `def checked_sum(rows, key, value, compare=None):
    return {"total": sum(r[value] for r in rows), "counted": len(rows), "warnings": []}

print(checked_sum([{"job": 1, "price": 85}, {"job": 1, "price": 85}, {"job": 2, "price": 49}], "job", "price"))
`,
      hint: 'Collect first: <code>seen = {}</code> from key to a list of the values.',
      solution: `def checked_sum(rows, key, value, compare=None):
    seen = {}
    for r in rows:
        seen.setdefault(r[key], []).append(r[value])
    total = sum(values[0] for values in seen.values())
    warnings = []
    if len(rows) > len(seen):
        warnings.append(f"{len(rows) - len(seen)} rows were double")
    warnings += [f"different values for {k}" for k in sorted(seen) if len(set(seen[k])) > 1]
    if compare and not 0.5 <= total / compare <= 2:
        warnings.append(f"{round(total / compare, 1)} times last period")
    return {"total": total, "counted": len(seen), "warnings": warnings}

print(checked_sum([{"job": 1, "price": 85}, {"job": 1, "price": 85}, {"job": 2, "price": 49}], "job", "price"))
`,
      tests: `R = lambda *x: [{"job": j, "price": p} for j, p in x]
test("Clean", lambda: assert_equal(checked_sum(R(("a", 85), ("b", 49)), "job", "price", 130), {"total": 134, "counted": 2, "warnings": []}))
test("The join made doubles", lambda: assert_equal(checked_sum(R(("a", 85), ("a", 85), ("a", 85), ("b", 49)), "job", "price"), {"total": 134, "counted": 2, "warnings": ["2 rows were double"]}))
test("Something contradicts itself", lambda: assert_equal(checked_sum(R(("a", 85), ("a", 80)), "job", "price")["warnings"], ["1 rows were double", "different values for a"]))
test("Far too much compared with before", lambda: assert_equal(checked_sum(R(("a", 500)), "job", "price", 100)["warnings"], ["5.0 times last period"]))
`
    }
  ],
  quiz: [
    { q: 'Why is the sum too high after a join?', options: ['A job with three parts appears three times, and its price is added up three times', 'Joins round every single price up to a whole number before adding them', 'Because of tax'], answer: 0, explain: 'First add up the jobs, then join.' },
    { q: 'What does an answer to a number question need, besides the number?', options: ['An exclamation mark', 'What was counted and what not, a comparison, and the query to look at', 'A long explanation of the SQL, so that the owner can learn it as well'], answer: 1, explain: 'Then Rosa notices if something else was meant.' },
    { q: '"How much did we take?" What does the agent do if invoiced and paid are different?', options: ['Take the higher one', 'Take the average of the two, because the truth is mostly in the middle', 'Name both, or ask which one is meant'], answer: 2, explain: 'Many wrong numbers are right answers to another question.' }
  ],
  project:
  {
    id: 'numbers-you-can-check-p',
    title: 'An answer in four lines',
    instructions: `<p>Write an answer to one of your three questions from the last lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The number', placeholder: '...', rows: 4 }, { label: '2. What was counted, what not?', placeholder: '...', rows: 4 }, { label: '3. A comparison', placeholder: '...', rows: 4 }, { label: '4. How would you check it in a second way?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who was thinking of something else would notice it'],
    model: `<p><b>1:</b> 3 plots are free.</p>
<p><b>2:</b> plots without a contract on 4 January. Without plot 61, the shed.</p>
<p><b>3:</b> last January: 5.</p>
<p><b>4:</b> 60 minus 1 (there's no 13) minus 56 contracts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
