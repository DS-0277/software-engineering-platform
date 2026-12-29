window.LESSONS.push({
  id: 'durable-engines',
  title: 'Durable engines',
  summary: 'Temporal, Restate, DBOS and the save points of frameworks.',
  sections: [
    {
      heading: 'You don\'t have to build all of this yourself',
      html: `
<p>Save points, retries, keys, waiting, waking up: that's the same work in every project. There's ready-made software for it, and it has a name: <b>durable execution</b>. You write a normal function. The engine writes down the result of every step. After a crash, it runs your function again from the start, but instead of <b>doing</b> the finished steps, it hands you their written-down results.</p>
<p>> run 1: order (done, written down) ... crash > run 2: order (<b>not done</b>, the result is read) ... write to Amara (done now)</p>
<p>From this follows the one rule of all these engines: <b>between the steps, everything has to come out the same each time.</b> The clock, chance, requests to the model: all of that belongs <b>into</b> a step. Otherwise the second time through takes a different path than the first.</p>
`,
      examples: [
        { caption: 'The principle in twenty lines', code: `def run_durably(function, journal):
    """Runs function(step). Finished steps are read from the journal, not done again."""
    position = 0

    def step(name, act):
        nonlocal position
        position += 1
        if position <= len(journal):
            saved_name, result = journal[position - 1]
            assert saved_name == name, f"the program has changed: {saved_name} was here, now it's {name}"
            print(f"  read:  {name}")
            return result
        result = act()
        journal.append((name, result))
        print(f"  done:  {name}")
        return result

    return function(step)

lights = {"on": False}

def order_and_tell(step):
    order = step("order", lambda: "O-301")
    if not lights["on"]:
        raise SystemError("the power is gone")
    return step("tell Amara", lambda: f"told about {order}")

journal = []
try:
    run_durably(order_and_tell, journal)
except SystemError as e:
    print("CRASH:", e)
lights["on"] = True
print(run_durably(order_and_tell, journal))` }
      ]
    },
    {
      heading: 'Do I need one?',
      html: `
<div class="tbl"><table><tr><th>Your situation</th><th>Enough</th></tr><tr><td>Answers within seconds, nothing with an effect</td><td>Nothing at all</td></tr><tr><td>A few steps, one program, one database</td><td>Your own table, as in this chapter</td></tr><tr><td>You use an agent framework anyway</td><td>Its save points, for example LangGraph with a database</td></tr><tr><td>Many long runs, waiting for days, several programs</td><td>An engine</td></tr></table></div>
<p>Careful with the third row. Save points tell you <b>where</b> it stopped. Who starts it again, who prevents a double order <b>within</b> a step, and who notices that nobody has picked it up: that often remains your business. Read about it before you rely on it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'durable-engines-1',
      title: 'What belongs into a step?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Into a step', 'Between the steps'],
      items: [
      { text: 'Ask the model', bucket: 'Into a step', why: 'It would answer differently the second time.' },
      { text: 'What time is it?', bucket: 'Into a step', why: 'After the crash, it\'s later.' },
      { text: 'Send an order', bucket: 'Into a step', why: 'Has an effect, so with a key as well.' },
      { text: 'A random number for the voucher', bucket: 'Into a step', why: 'Otherwise there\'d be two.' },
      { text: 'Put two texts together', bucket: 'Between the steps', why: 'Same input, same result.' },
      { text: 'Decide by the saved stock whether to order', bucket: 'Between the steps', why: 'The stock comes from the journal, so the decision is the same.' }
    ]
    },
    {
      id: 'durable-engines-2',
      title: 'Has the program changed?',
      instructions: `<p>Runs that last for days have a special problem: in the meantime, you publish a new version. Write <code>fits(journal, steps)</code>. <code>journal</code> is the list of the names already done, <code>steps</code> the list of names in the new version. Give back:</p>
<ul><li><code>"go on"</code> if the journal is the beginning of <code>steps</code>, or equal to it</li><li><code>"old version"</code> otherwise: this run has to be finished with the old program</li></ul>
<p>But if the journal is empty, it's always <code>"go on"</code>.</p>`,
      starter: `def fits(journal, steps):
    return "go on"

print(fits(["order"], ["order", "tell"]), fits(["order"], ["check", "order", "tell"]))
`,
      hint: 'Compare <code>steps[:len(journal)]</code> with <code>journal</code>.',
      solution: `def fits(journal, steps):
    return "go on" if steps[:len(journal)] == list(journal) else "old version"

print(fits(["order"], ["order", "tell"]), fits(["order"], ["check", "order", "tell"]))
`,
      tests: `test("Added at the end: no problem", lambda: assert_equal(fits(["a", "b"], ["a", "b", "c"]), "go on"))
test("Something new at the front", lambda: assert_equal(fits(["a"], ["x", "a", "b"]), "old version"))
test("Not started yet", lambda: assert_equal(fits([], ["x"]), "go on"))
test("Shortened", lambda: assert_equal(fits(["a", "b"], ["a"]), "old version"))
`
    }
  ],
  quiz: [
    { q: 'What does a durable engine do after a crash?', options: ['It runs the function again and reads the results of finished steps instead of doing them again', 'It repeats everything', 'It writes a letter to the owner'], answer: 0, explain: 'That\'s why everything has to go the same way between the steps.' },
    { q: 'Why does asking the model belong into a step?', options: ['It\'s expensive', 'The second time, the answer might be different, and the path with it', 'Models are slow, and every slow line has to be in a step of its own'], answer: 1, explain: 'Written down once, it stays the same.' },
    { q: 'When don\'t you need an engine?', options: ['Never', 'When you use Python, because the language already remembers where it stopped', 'When runs last seconds, or a few of them can be looked after in your own table'], answer: 2, explain: 'Every tool also wants to be looked after.' }
  ],
  project:
  {
    id: 'durable-engines-p',
    title: 'Engine or your own table?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How long does the longest run of your agent last?', placeholder: '...', rows: 4 }, { label: '2. How many run at the same time?', placeholder: '...', rows: 4 }, { label: '3. What would it cost if one got lost?', placeholder: '...', rows: 4 }, { label: '4. Your choice, with one reason', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve begun with the simplest thing that\'s enough'],
    model: `<p><b>1:</b> 14 days, for a request to the committee.</p>
<p><b>2:</b> three.</p>
<p><b>3:</b> an annoyed member, no money.</p>
<p><b>4:</b> my own table. Three runs can be looked after by a small program and a list every morning.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
