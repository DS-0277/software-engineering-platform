window.LESSONS.push({
  id: 'fresh-run',
  title: 'Handing over to a fresh run',
  summary: 'Progress notes that a new context can use.',
  sections: [
    {
      heading: 'The shift changes',
      html: `
<p>On long jobs, the context gets full, no matter how well you tidy it (Chapter 7). At some point it's better to begin <b>a new run with an empty context</b>. That works well if the old one leaves something behind that the new one can work with. Like in a workshop when the shift changes: you don't tell everything that happened, you say how things stand.</p>
<p>What has proved itself:</p>
<ul><li><b>A list of all the parts of the job</b>, each with "open" or "done, and checked". Best as a file with a fixed form, so that nobody rewrites it as prose</li><li><b>A progress note</b>: what was done last, what was decided and why, what's half finished</li><li><b>The result itself</b> in a place where everybody finds it: files, bookings, orders</li></ul>
<p>The first run sets this up. Every later one begins with the same three steps: <b>read the note, look at the state, choose one open part</b>. And it ends with: <b>check, save, write the note.</b></p>
`
    },
    {
      heading: 'Three typical mistakes',
      html: `
<ul><li><b>"Everything done!"</b> The new run sees a lot of results, and thinks the job's finished. The list with "open" prevents that</li><li><b>Half finished and not said.</b> The new run finds a file and doesn't know whether it's right. So: finish one part, or write down clearly that it's half finished</li><li><b>The note becomes a diary.</b> Ten runs, ten pages. Overwrite it, don't add to it</li></ul>
`,
      examples: [
        { caption: 'Three runs, one job', code: `import json

PARTS = ["numbers", "prices", "hours", "proposal", "text"]
DISK = {}

def fresh_run(name, strength):
    """One run with an empty context. It only knows what's on the disk."""
    if "list" not in DISK:
        DISK["list"] = json.dumps({p: "open" for p in PARTS})              # the first run sets up the list
    todo = json.loads(DISK["list"])
    print(f"{name}: note says {DISK.get('note', 'nothing yet')!r}")
    for part in [p for p, s in todo.items() if s == "open"][:strength]:
        todo[part] = "done"
    left = [p for p, s in todo.items() if s == "open"]
    DISK["list"] = json.dumps(todo)
    DISK["note"] = f"next: {left[0]}" if left else "finished"
    return not left

n = 1
while not fresh_run(f"run {n}", strength=2):
    n += 1
print("runs needed:", n, DISK["list"])` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fresh-run-1',
      title: 'Is that a useful note?',
      instructions: `<p>Write <code>check_note(note, parts)</code>. <code>note</code> is a dictionary with <code>done</code> (list), <code>open</code> (list), <code>next</code> (text). <code>parts</code> is the list of all parts of the job. Give back a list of faults, in this order:</p>
<ul><li><code>"missing: x"</code> for each part that's neither in <code>done</code> nor in <code>open</code></li><li><code>"both: x"</code> for each that's in both</li><li><code>"no next step"</code> if something's open and <code>next</code> is empty</li><li><code>"next is not open"</code> if something's open and <code>next</code> doesn't contain the name of any open part</li><li><code>"too long"</code> if <code>next</code> has more than 30 words</li></ul>`,
      starter: `def check_note(note, parts):
    return []

print(check_note({"done": ["numbers"], "open": [], "next": ""}, ["numbers", "prices"]))
`,
      hint: 'Five short blocks, one below the other. The third and fourth exclude each other: <code>if ... elif</code>.',
      solution: `def check_note(note, parts):
    done, left, nxt = note["done"], note["open"], note["next"].strip()
    faults = [f"missing: {p}" for p in parts if p not in done and p not in left]
    faults += [f"both: {p}" for p in parts if p in done and p in left]
    if left and not nxt:
        faults.append("no next step")
    elif left and not any(p in nxt for p in left):
        faults.append("next is not open")
    if len(nxt.split()) > 30:
        faults.append("too long")
    return faults

print(check_note({"done": ["numbers"], "open": [], "next": ""}, ["numbers", "prices"]))
`,
      tests: `N = lambda done, open, next: {"done": done, "open": open, "next": next}
P = ["numbers", "prices", "text"]
test("A good note", lambda: assert_equal(check_note(N(["numbers"], ["prices", "text"], "Compare prices of three suppliers"), P), []))
test("Something has been forgotten", lambda: assert_equal(check_note(N(["numbers"], ["prices"], "prices next"), P), ["missing: text"]))
test("Done and open at once", lambda: assert_equal(check_note(N(["numbers", "prices"], ["prices", "text"], "the text"), P), ["both: prices"]))
test("What now?", lambda: assert_equal(check_note(N(["numbers", "prices"], ["text"], " "), P), ["no next step"]))
test("The next step is long done", lambda: assert_equal(check_note(N(["numbers", "prices"], ["text"], "Collect the numbers"), P), ["next is not open"]))
test("Finished", lambda: assert_equal(check_note(N(P, [], ""), P), []))
`
    }
  ],
  quiz: [
    { q: 'When\'s a fresh run better than going on?', options: ['Never, because the old one has seen everything itself and so always knows more', 'When the context is getting full and there\'s a good note', 'Every five minutes'], answer: 1, explain: 'The empty context works more precisely, if it knows how things stand.' },
    { q: 'What prevents a fresh run from calling the job finished too early?', options: ['A list of all parts with "open" and "done, and checked"', 'A strict tone', 'A bigger model'], answer: 0, explain: 'Then "finished" is visible, not felt.' },
    { q: 'What do you do with the note after ten runs?', options: ['Always add to it, so that later you can read what happened in which run', 'Delete it', 'Overwrite it: how things stand now'], answer: 2, explain: 'The next one doesn\'t want to read a diary.' }
  ],
  project:
  {
    id: 'fresh-run-p',
    title: 'Hand it over',
    instructions: `<p>Take something you're in the middle of. Write the note so that a friend could go on tomorrow.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Done, and checked', placeholder: '...', rows: 4 }, { label: '2. Decided, and why', placeholder: '...', rows: 4 }, { label: '3. Open', placeholder: '...', rows: 4 }, { label: '4. The next step, one', placeholder: '...', rows: 4 }, { label: '5. Careful with', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve left out everything that nobody needs any more'],
    model: `<p><b>1:</b> the shed has been measured (2.40 by 3 m), the rule read (up to 10 m² without a request).</p>
<p><b>2:</b> larch, not spruce, because the wall faces the weather side.</p>
<p><b>3:</b> wood isn't ordered. The neighbour hasn't been asked about the distance.</p>
<p><b>4:</b> ask the neighbour, plot 15, on Saturday.</p>
<p><b>5:</b> don't order before that. If 60 cm aren't enough, the size changes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
