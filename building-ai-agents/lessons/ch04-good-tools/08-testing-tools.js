window.LESSONS.push({
  id: 'testing-tools',
  title: 'Testing a tool',
  summary: 'Watching an agent use it, then rewriting the description.',
  sections: [
    {
      heading: 'Two tests, not one',
      html: `
<p>Of course you test the function: right input, wrong input, empty result. But a tool has a second side, and that can't be tested with <code>assert</code>: <b>does the agent use it properly?</b> Does it take it when it should? Leave it when it shouldn't? Fill in the inputs correctly?</p>
<p>For that you need three small things:</p>
<ol><li><b>Questions with an expected call</b>: "What does a puncture cost?" expects <code>price_of</code></li><li><b>Questions where nothing should be called</b>: "Thank you, bye!"</li><li><b>Several tries each</b>, because models vary</li></ol>
<p>The scores belong to the practice model. The method belongs to you: replace <code>Model</code> with a real one, and the table stays the same.</p>
`,
      examples: [
        { caption: 'A test table for descriptions', code: `from spoke import Shop, Model, table

CASES = [("What does a brake service cost?", "price_of"), ("Do you have inner tubes?", "part_stock"), ("How long is the warranty?", "search_guide"), ("Is my bike ready? I am C-1.", "repair_status")]

def score(tools, tries=40):
    rows = []
    for question, want in CASES:
        first = []
        for seed in range(tries):
            calls = Model(seed=seed, size="small").ask(rules="You are Pip.", messages=[{"role": "user", "content": question}], tools=tools).calls
            first.append(calls[0].name if calls else "nothing")
        right = first.count(want)
        wrong = max(set(first) - {want}, key=first.count, default="")
        rows.append([question, want, f"{100 * right // tries}%", wrong])
    return rows

good = Shop().tools(["price_of", "part_stock", "search_guide", "repair_status"])
vague = [dict(t, name=n, description=d) for t, (n, d) in zip(good, [("lookup", "Looks something up."), ("get", "Gets data."), ("info", "Information."), ("status", "Status.")])]
print("With good descriptions")
table(["Question", "Expected", "Right", "Otherwise"], score(good))
names = dict(zip(["price_of", "part_stock", "search_guide", "repair_status"], ["lookup", "get", "info", "status"]))
CASES = [(q, names[w]) for q, w in CASES]
print("With vague ones")
table(["Question", "Expected", "Right", "Otherwise"], score(vague))` }
      ]
    },
    {
      heading: 'Let an agent help you',
      html: `
<p>Give the runs that went wrong to a strong model and ask: "Why did you take the wrong tool here? How should the description read?" It's surprisingly good at that. But <b>you</b> decide, and after that the table runs again. Otherwise you only have a nice text and don't know whether it helps.</p>
<p>And keep a few questions back that you don't look at while rewriting. Otherwise you write a description that fits exactly your eight test questions, and nothing else.</p>
`
    }
  ],
  exercises: [
    {
      id: 'testing-tools-1',
      title: 'Score a description',
      instructions: `<p>Write <code>score(choose, cases, tries)</code>. <code>choose(question, i)</code> gives back the name of the tool that was chosen in try number <code>i</code> (or <code>None</code>). <code>cases</code> is a list of <code>(question, expected)</code>. Give back a dictionary from question to a pair: the share of right choices (0 to 1), and the most frequent <b>wrong</b> choice, or <code>None</code> if there was none.</p>`,
      starter: `def score(choose, cases, tries=10):
    return {}

always = lambda question, i: "price_of"
print(score(always, [("What does it cost?", "price_of"), ("Thank you!", None)]))
`,
      hint: 'Collect all choices in a list. For the most frequent wrong one, <code>max(set(wrong), key=wrong.count)</code> helps, if <code>wrong</code> isn\'t empty. <code>None</code> can be a wrong choice too: call it <code>"nothing"</code>.',
      solution: `def score(choose, cases, tries=10):
    out = {}
    for question, expected in cases:
        got = [choose(question, i) for i in range(tries)]
        wrong = [g or "nothing" for g in got if g != expected]
        out[question] = (got.count(expected) / tries, max(sorted(set(wrong)), key=wrong.count) if wrong else None)
    return out

always = lambda question, i: "price_of"
print(score(always, [("What does it cost?", "price_of"), ("Thank you!", None)]))
`,
      tests: `test("All right", lambda: assert_equal(score(lambda q, i: "a", [("x", "a")]), {"x": (1.0, None)}))
test("Half of them wrong", lambda: assert_equal(score(lambda q, i: "a" if i % 2 else "b", [("x", "a")]), {"x": (0.5, "b")}))
test("Calling nothing can be right", lambda: assert_equal(score(lambda q, i: None, [("Bye!", None)]), {"Bye!": (1.0, None)}))
test("Calling nothing can be wrong", lambda: assert_equal(score(lambda q, i: None, [("x", "a")]), {"x": (0.0, "nothing")}))
`
    }
  ],
  quiz: [
    { q: 'What does an ordinary function test not tell you about a tool?', options: ['Whether it gives the right result for unusual inputs, such as an empty text', 'Whether the agent takes it at the right moment and fills it in correctly', 'Whether it\'s fast'], answer: 1, explain: 'That\'s what you need questions with an expected call for.' },
    { q: 'Why do you ask each question several times?', options: ['The model doesn\'t always choose the same', 'To warm it up: the first answers of a model are usually worse than the later ones', 'Because it\'s cheap'], answer: 0, explain: 'One good try proves little.' },
    { q: '"ALWAYS USE THIS TOOL FIRST!!!" What does that lead to?', options: ['Better results', 'Nothing', 'It\'s called even where it doesn\'t fit'], answer: 2, explain: 'Say when it fits, and when it doesn\'t.' }
  ],
  project:
  {
    id: 'testing-tools-p',
    title: 'Review a tool change',
    instructions: `<p>A colleague has "improved" <code>part_stock</code> and wants to put it live today. Read the change and mark what mustn't go in.</p>`,
    kind: 'diff',
    brief: 'Aim of the change: "Pip should also be able to answer what a part costs."',
files: { 'tools/part_stock.py': ` @tool
-def part_stock(part: str):
-    """How many of a part are in stock, its price, and when more arrive.
-    part: Name or number of the part, like chain or CH-11"""
+def get(q: str): ##! The name and the input say nothing :: "get" and "q": the model chooses by exactly these words. part_stock(part) said what it's about.
+    """Gets part data. ALWAYS USE THIS TOOL FIRST!!!""" ##! It shouts instead of explaining :: Now it's called for opening hours too. Say when it fits, not that it's important.
     row = db.find(q)
-    if row is None:
-        raise ToolError(f'No part called "{part}". Known parts: {names()}.')
+    if row is None:
+        return None ##! Nothing found looks like broken :: The model can't tell "unknown part" from "the stock is empty" or "the database is down".
-    return {"part": row.number, "name": row.name, "price": row.price, "stock": row.stock}
+    return row.__dict__ ##! The whole row goes out :: That includes the buying price and the supplier's discount. The customer may read this one day.
+    # price is in dollars ##? A comment for people. Harmless, though the model never sees it.` },
    done: 'The aim was already reached, by the way: the price was there from the beginning.'
  }
});
