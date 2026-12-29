window.LESSONS.push({
  id: 'lead-and-helpers',
  title: 'A lead and helpers',
  summary: 'Splitting work that can run side by side.',
  sections: [
    {
      heading: 'The shape that has proved itself',
      html: `
<p>One agent, the <b>lead</b>, talks to the person, makes the plan and has the last word. For single pieces, it gets <b>helpers</b>. Each helper has its own empty desk (its own context), gets one task, works, and sends back <b>one</b> report. Then it's gone. Helpers don't talk to each other.</p>
<p>Technically, that's surprisingly little: a helper is just a <b>tool</b>. <code>ask_helper(task)</code> starts a second agent loop inside and gives back its last answer.</p>
<p>The lead is a script here so that you can see the shape. Look at the last line: what the helpers read never lands on the lead's desk. That's the real gain.</p>
`,
      examples: [
        { caption: 'A helper is a tool', code: `from spoke import Shop, Model, Script, Agent, tool

shop, reports = Shop(), []

@tool
def ask_helper(task: str):
    """Give one closed task to a helper. It sees nothing but this text.
    task: Everything it needs to know, in full sentences"""
    helper = Agent(Model(seed=len(reports)), "Answer in one sentence.", shop.tools(["part_stock", "price_of", "search_guide"]), run_tool=shop.run, limit=5)
    run = helper.run(task)
    reports.append(run)
    return run.text

lead = Script([
    [{"name": "ask_helper", "input": {"task": "Are brake pads in stock?"}},
     {"name": "ask_helper", "input": {"task": "What does a full service cost?"}},
     {"name": "ask_helper", "input": {"task": "Do we have loan bikes?"}}],
    "Done. I've put the three answers together for Rosa."])
run = Agent(lead, "You are the lead.", [ask_helper]).run("Prepare Rosa's three answers.")

for m in run.messages:
    if m["role"] == "tool":
        print("report:", m["content"])
print("read by the helpers:", sum(r.tokens for r in reports), "tokens, on the lead's desk:", sum(len(r.text) // 4 for r in reports))` }
      ]
    },
    {
      heading: 'Rules that have proved themselves',
      html: `
<ul><li><b>3 to 5 helpers</b>, not 30. And one agent is enough for a simple question. Write this into the lead's rules, or it'll get ten helpers for the opening hours</li><li><b>Reading in parallel, writing alone.</b> Four who search don't get in each other's way. Four who write one text produce four styles, and nobody knows what the others have assumed</li><li><b>Helpers have no helpers.</b> One level is enough. Otherwise nobody can follow it any more</li><li><b>Fewer rights.</b> A helper that searches doesn't need <code>order_part</code></li><li><b>One may fail.</b> Then the lead gets "helper 3 didn't finish", and goes on with what's there</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'lead-and-helpers-1',
      title: 'Side by side, with a failure',
      instructions: `<p>Write <code>gather(tasks, helper, most=3)</code>. <code>helper(task)</code> gives back a text or raises an exception. Give back a dictionary with <code>"reports"</code> (from task to text) and <code>"failed"</code> (list of the tasks that failed). No task twice: the same text only once. More than <code>most</code> different tasks: raise a <code>ValueError</code> <b>before</b> any helper starts.</p>`,
      starter: `def gather(tasks, helper, most=3):
    return {"reports": {}, "failed": []}

print(gather(["price", "stock"], lambda t: t.upper()))
`,
      hint: '<code>list(dict.fromkeys(tasks))</code> removes doubles and keeps the order.',
      solution: `def gather(tasks, helper, most=3):
    different = list(dict.fromkeys(tasks))
    if len(different) > most:
        raise ValueError(f"{len(different)} tasks, at most {most} helpers")
    out = {"reports": {}, "failed": []}
    for task in different:
        try:
            out["reports"][task] = helper(task)
        except Exception:
            out["failed"].append(task)
    return out

print(gather(["price", "stock"], lambda t: t.upper()))
`,
      tests: `def h(t):
    if t == "bad": raise TimeoutError()
    return t.upper()
test("Two reports", lambda: assert_equal(gather(["a", "b"], h), {"reports": {"a": "A", "b": "B"}, "failed": []}))
test("One fails, the others count", lambda: assert_equal(gather(["a", "bad", "b"], h), {"reports": {"a": "A", "b": "B"}, "failed": ["bad"]}))
def many():
    n = []; assert_raises(ValueError, lambda: gather(list("abcd"), n.append)); assert_equal(n, [])
test("Too many: nobody starts", many)
def once():
    n = []; gather(["a", "a", "a", "a"], n.append); assert_equal(n, ["a"])
test("No double work", once)
`
    }
  ],
  quiz: [
    { q: 'What is a helper, technically?', options: ['A tool that starts a second agent loop inside', 'A second computer on which another program is waiting for its orders', 'A person'], answer: 0, explain: 'In goes a task, out comes a report.' },
    { q: 'What\'s the greatest gain from helpers that read a lot?', options: ['They write more friendly reports than a lead that\'s under pressure', 'What they read doesn\'t fill the lead\'s context', 'They\'re free'], answer: 1, explain: 'Only the report lands on its desk.' },
    { q: 'What should several agents not do at the same time?', options: ['Search the web, because the same page would be loaded several times', 'Read', 'Write on the same text'], answer: 2, explain: 'Reading in parallel, writing alone.' }
  ],
  project:
  {
    id: 'lead-and-helpers-p',
    title: 'A lead for your agent',
    instructions: `<p>Pick a task in which something can run side by side (or invent one).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does the lead do itself?', placeholder: '...', rows: 4 }, { label: '2. Up to four tasks for helpers', placeholder: '...', rows: 4 }, { label: '3. Which tools does a helper get, which not?', placeholder: '...', rows: 4 }, { label: '4. What happens if one doesn\'t finish?', placeholder: '...', rows: 4 }],
    checklist: ['No helper needs the result of another'],
    model: `<p><b>1:</b> talks to Karin, puts together the table, writes the recommendation.</p>
<p><b>2:</b> "What do three garden centres charge for 100 metres of hose? Price, delivery time, source." One for each garden centre.</p>
<p><b>3:</b> search and read pages. No mail, no order.</p>
<p><b>4:</b> the table has a gap, marked "no answer".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
