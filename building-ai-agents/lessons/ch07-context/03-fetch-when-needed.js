window.LESSONS.push({
  id: 'fetch-when-needed',
  title: 'Fetch it when needed',
  summary: 'Short references instead of whole records.',
  sections: [
    {
      heading: 'A list instead of a suitcase',
      html: `
<p>Rosa asks: "Go through all open jobs and see what's stuck." You could give Pip all 40 records at once. Or you give it a <b>list of references</b>: number, one line, and a tool to open one.</p>
<p>People work like this too. Nobody learns the archive by heart; you remember where things are.</p>
`
    },
    {
      heading: 'What a good reference looks like',
      html: `
<ul><li><b>Short and unique</b>: <code>J-103</code>, or the name of a file</li><li><b>With enough to choose by</b>: <code>J-103 | cargo bike | waiting for a part | 9 days</code>. A bare number would mean opening each one</li><li><b>Openable</b> with exactly one call</li></ul>
`,
      examples: [
        { caption: 'Forty records or forty lines', code: `from spoke import tokens
import json, random

random.seed(5)
STATES = ["in progress", "ready", "waiting for a part"]
jobs = {f"J-{101 + i}": {"bike": random.choice(["city", "cargo", "racing"]), "status": random.choice(STATES), "days": random.randint(0, 12),
                          "notes": "Customer rang on the phone. " * random.randint(8, 30)} for i in range(40)}

everything = json.dumps(jobs)
index = "\\n".join(f"{id} | {j['bike']} | {j['status']} | {j['days']} days" for id, j in jobs.items())
print("all records:   ", tokens(everything), "tokens")
print("the list:      ", tokens(index), "tokens")
stuck = [id for id, j in jobs.items() if j["status"] == "waiting for a part" and j["days"] > 9]
print("list + opening", stuck, ":", tokens(index) + sum(tokens(json.dumps(jobs[s])) for s in stuck), "tokens")` }
      ]
    },
    {
      heading: 'The catch',
      html: `
<p>Fetching costs <b>steps</b>. If the agent needs the same three facts in every conversation, put them in right away. The good mixture:</p>
<div class="tbl"><table><tr><th>Straight in</th><th>On demand</th></tr><tr><td>Customer, date, open job</td><td>Old repairs</td></tr><tr><td>Titles of the guide</td><td>The texts of the guide</td></tr><tr><td>Two sentences about the last visit</td><td>The whole conversation from then</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'fetch-when-needed-1',
      title: 'Before the first question',
      instructions: `<p>Noor opens the chat. What does Pip already have in its context?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Name, id, bike, the open job with its status, and the date', why: '60 tokens, and most questions can be answered at once.' },
      { text: 'Nothing. It can look everything up', why: 'Three steps before it can say "good morning".' },
      { text: 'Noor\'s file, all messages since 2021, the calendar for the month, the whole price list', why: '30,000 tokens, and Noor only wants to know if the bike is ready.' }
    ],
      answer: 0
    },
    {
      id: 'fetch-when-needed-2',
      title: 'An index with a purpose',
      instructions: `<p>Write <code>index(records, fields, limit)</code>. <code>records</code> is a dictionary from id to a dictionary. Give back one line per record: the id, then the values of <code>fields</code>, separated by <code> | </code>. Missing values become <code>-</code>. If there are more than <code>limit</code> records, show only the first <code>limit</code> and end with a line <code>... 7 more</code>.</p>`,
      starter: `def index(records, fields, limit=50):
    return ""

print(index({"J-1": {"bike": "city", "days": 3}, "J-2": {"bike": "cargo"}}, ["bike", "days"]))
`,
      hint: '<code>[id] + [str(r.get(f, "-")) for f in fields]</code>, joined with <code>" | "</code>.',
      solution: `def index(records, fields, limit=50):
    lines = [" | ".join([id] + [str(r.get(f, "-")) for f in fields]) for id, r in list(records.items())[:limit]]
    if len(records) > limit:
        lines.append(f"... {len(records) - limit} more")
    return "\\n".join(lines)

print(index({"J-1": {"bike": "city", "days": 3}, "J-2": {"bike": "cargo"}}, ["bike", "days"]))
`,
      tests: `R = {f"J-{i}": {"a": i} for i in range(1, 6)}
test("One line each", lambda: assert_equal(index({"J-1": {"bike": "city", "days": 3}, "J-2": {"bike": "cargo"}}, ["bike", "days"]), "J-1 | city | 3\\nJ-2 | cargo | -"))
test("Says how many are missing", lambda: assert_equal(index(R, ["a"], 2), "J-1 | 1\\nJ-2 | 2\\n... 3 more"))
test("Exactly at the limit", lambda: assert_equal(index(R, ["a"], 5).split("\\n")[-1], "J-5 | 5"))
`
    }
  ],
  quiz: [
    { q: 'What does a good reference contain?', options: ['Only a number', 'A number and just enough to choose by', 'The whole record'], answer: 1, explain: 'With a bare number, the agent has to open every one of them.' },
    { q: 'When do you put facts in straight away?', options: ['When nearly every conversation needs them', 'Never', 'When they\'re long'], answer: 0, explain: 'Otherwise you pay for a step each time.' },
    { q: 'What\'s the price of fetching on demand?', options: ['Nothing', 'A larger context', 'Additional steps'], answer: 2, explain: 'It\'s a trade. Measure which one is cheaper in your case.' }
  ],
  project:
  {
    id: 'fetch-when-needed-p',
    title: 'Suitcase or list?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does your agent need in every conversation?', placeholder: '...', rows: 4 }, { label: '2. What only sometimes?', placeholder: '...', rows: 4 }, { label: '3. What does a line of your list look like?', placeholder: '...', rows: 4 }, { label: '4. Which tool opens an entry?', placeholder: '...', rows: 4 }],
    checklist: ['One can choose from the line without opening it'],
    model: `<p><b>1:</b> plot, name, today's date.</p>
<p><b>2:</b> the paragraphs of the rules.</p>
<p><b>3:</b> <code>§8 | sheds and greenhouses | size, distance to the fence</code></p>
<p><b>4:</b> <code>open_paragraph(number)</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
