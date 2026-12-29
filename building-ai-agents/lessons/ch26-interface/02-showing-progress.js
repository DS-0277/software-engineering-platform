window.LESSONS.push({
  id: 'showing-progress',
  title: 'Showing work in progress',
  summary: 'Enough to trust, not a wall of steps.',
  sections: [
    {
      heading: 'What happens in those 40 seconds?',
      html: `
<p>A web page answers in one second. An agent sometimes needs 40, or four minutes. If nothing moves on the screen, after ten seconds people think: broken. They reload, and it begins again from the beginning.</p>
<p>But the opposite is no good either: 60 lines of <code>call: repair_status {"job": "J-101"}</code>. That's for you, not for Noor.</p>
`
    },
    {
      heading: 'Three layers',
      html: `
<ol><li><b>One line, always</b>: what it's doing <b>right now</b>, in the language of the customer: "Looking whether brake pads are there"</li><li><b>The steps, on request</b>: folded together, with ticks</li><li><b>The whole record</b>: only for you and for people who have to check</li></ol>
<p>And: a line for what comes next ("then I'll look for a free time"), if there's a plan (Lesson 8.2).</p>
`
    },
    {
      heading: 'Honest progress',
      html: `
<ul><li><b>No invented percentages.</b> An agent doesn't know whether 40% is done. "Step 3" is honest, "about 40%" is not</li><li><b>Numbers that are true</b>: "12 of 40 invoices read"</li><li><b>Say when somebody has to wait</b>, and that they can go away: "This takes about 5 minutes. I'll write to you, you can close the page"</li><li><b>A button to stop</b>, always visible (Lesson 12.6)</li></ul>
`,
      examples: [
        { caption: 'From call to sentence', code: `from spoke import Shop, Model, Agent

WORDS = {"find_customer": "Looking for your name", "repair_status": "Looking at your job", "part_stock": "Checking whether {part} is there",
         "free_slots": "Looking for free times on {day}", "book_repair": "Entering the appointment"}

def sentence(name, args):
    text = WORDS.get(name)
    if text is None:
        return "Working on it"                                     # never show an internal name
    try:
        return text.format(**args)
    except KeyError:
        return text.split(" {")[0]

shop = Shop()
run = Agent(Model(seed=3), "Today is Monday, 2027-01-04. Check the stock before you book.", shop.tools(["find_customer", "part_stock", "free_slots", "book_repair"]), run_tool=shop.run).run("This is Noor Haddad. Book a brake service on Friday at 10:00.")
for call in run.calls:
    print(f"{sentence(call['name'], call['input']):44} | for you: {call['name']} {call['input']}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'showing-progress-1',
      title: 'The line at the top',
      instructions: `<p>Write <code>status(events)</code>. <code>events</code> is the list of what's happened so far: <code>{"type": "start", "id": 1, "text": "Reading the invoices", "total": 40}</code> (<code>total</code> may be missing), <code>{"type": "tick", "id": 1}</code> (one piece done), <code>{"type": "done", "id": 1}</code>, <code>{"type": "error", "id": 1}</code>, <code>{"type": "waiting", "text": "Is Friday all right?"}</code>, <code>{"type": "answered"}</code>, <code>{"type": "end"}</code>. Give back the one line:</p>
<ul><li>after <code>end</code>: <code>"Done"</code></li><li>if it's waiting for an answer: <code>"Waiting for you: Is Friday all right?"</code></li><li>otherwise the text of the step that was started <b>last</b> and is still running, with <code>" (12 of 40)"</code> if it has a <code>total</code></li><li>if none's running: <code>"Thinking"</code>. If the last event was an <code>error</code>: <code>"Trying another way"</code></li></ul>`,
      starter: `def status(events):
    return "Working..."

print(status([{"type": "start", "id": 1, "text": "Reading the invoices", "total": 40}] + [{"type": "tick", "id": 1}] * 12))
`,
      hint: 'Keep a dictionary of the running steps: <code>running[id] = [text, total, done]</code>. In Python, it remembers the order.',
      solution: `def status(events):
    running, waiting = {}, None
    for e in events:
        kind = e["type"]
        if kind == "end":
            return "Done"
        if kind == "start":
            running[e["id"]] = [e["text"], e.get("total"), 0]
        elif kind == "tick" and e["id"] in running:
            running[e["id"]][2] += 1
        elif kind in ("done", "error"):
            running.pop(e["id"], None)
        elif kind == "waiting":
            waiting = e["text"]
        elif kind == "answered":
            waiting = None
    if waiting:
        return f"Waiting for you: {waiting}"
    if running:
        text, total, done = list(running.values())[-1]
        return text + (f" ({done} of {total})" if total else "")
    return "Trying another way" if events and events[-1]["type"] == "error" else "Thinking"

print(status([{"type": "start", "id": 1, "text": "Reading the invoices", "total": 40}] + [{"type": "tick", "id": 1}] * 12))
`,
      tests: `S = lambda i, t, **k: {"type": "start", "id": i, "text": t, **k}
E = lambda t, i=None: {"type": t, "id": i}
test("Nothing yet", lambda: assert_equal(status([]), "Thinking"))
test("Counting", lambda: assert_equal(status([S(1, "Reading", total=3), E("tick", 1), E("tick", 1)]), "Reading (2 of 3)"))
test("Two at once", lambda: assert_equal([status([S(1, "A"), S(2, "B")]), status([S(1, "A"), S(2, "B"), E("done", 2)])], ["B", "A"]))
test("Waiting comes first", lambda: assert_equal([status([S(1, "A"), {"type": "waiting", "text": "Friday?"}]), status([S(1, "A"), {"type": "waiting", "text": "Friday?"}, {"type": "answered"}])], ["Waiting for you: Friday?", "A"]))
test("Error and end", lambda: assert_equal([status([S(1, "A"), E("error", 1)]), status([S(1, "A"), {"type": "end"}])], ["Trying another way", "Done"]))
`
    }
  ],
  quiz: [
    { q: 'Nothing moves for 30 seconds. What do people do?', options: ['They wait patiently, because they know that a good answer takes time', 'They reload the page or go away', 'They read the source code'], answer: 1, explain: 'One line that changes is enough.' },
    { q: 'What\'s the honest version of a progress bar?', options: ['"12 of 40 invoices read"', '"87%", because it looks good', 'A bar that always creeps on slowly'], answer: 0, explain: 'Only what you really know.' },
    { q: 'Who gets to see <code>call: part_stock {"part": "BP-02"}</code>?', options: ['Every customer, because openness creates trust and nobody has to ask', 'Nobody', 'You, and whoever has to check a run'], answer: 2, explain: 'The customer reads: "Checking whether brake pads are there".' }
  ],
  project:
  {
    id: 'showing-progress-p',
    title: 'Your progress lines',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five tools, and the sentence for each', placeholder: '...', rows: 4 }, { label: '2. Which number do you show, and is it true?', placeholder: '...', rows: 4 }, { label: '3. From how many seconds do you say "you can go"?', placeholder: '...', rows: 4 }, { label: '4. What do you never show?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who doesn\'t know my program understands every line'],
    model: `<p><b>1:</b> "Reading your photo", "Comparing with last month", "Entering it", "Asking Karin", "Writing to you".</p>
<p><b>2:</b> "3 of 60 plots", when all the readings are gathered.</p>
<p><b>3:</b> from 20 seconds.</p>
<p><b>4:</b> internal names, other members' data.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
