window.LESSONS.push({
  id: 'run-is-a-record',
  title: 'A run is a record',
  summary: 'States, steps and history in a database.',
  sections: [
    {
      heading: 'Where does an agent live?',
      html: `
<p>So far, a run has lived in the memory of a program. If the program ends, everything's gone: the conversation, the half-finished order, the promise to Amara. That's fine for an answer that takes five seconds. For a job that takes until Thursday, it isn't.</p>
<p>The idea that solves almost everything in this chapter is simple: <b>a run isn't a program that keeps going, but an entry in a database.</b> It consists of</p>
<ul><li>a <b>number</b>: run 4471</li><li>a <b>state</b>: running, waiting, done, failed, stopped</li><li>a <b>history</b>: the list of messages and steps so far</li><li><b>what it's waiting for</b>, if it's waiting</li></ul>
<p>The program picks up the entry, takes a step, writes it back, and may die at any time. Another one goes on.</p>
<p>Note the last line. As soon as runs are in a table, you can ask questions about them: Which are waiting? Which have been running for more than an hour? Which failed yesterday?</p>
`,
      examples: [
        { caption: 'A run in a table', code: `import json

TABLE = {}                                                       # stands for a table in a real database, such as SQLite

def save(run_id, state, messages, waits_for=None):
    TABLE[run_id] = json.dumps({"state": state, "waits_for": waits_for, "messages": messages})

def load(run_id):
    return json.loads(TABLE[run_id])

messages = [{"role": "user", "content": "Tell me when my chain is here. I am Amara Obi."}]
save(4471, "running", messages)
messages.append({"role": "assistant", "content": "I will write to you on Thursday."})
save(4471, "waiting", messages, "delivery CH-11")
save(4472, "done", [{"role": "user", "content": "When do you open?"}, {"role": "assistant", "content": "At 9:00."}])

del messages                                                     # the program ends, everything in its memory is gone
run = load(4471)
print(run["state"], "for", run["waits_for"], "with", len(run["messages"]), "messages")
print("all that are waiting:", [n for n in TABLE if load(n)["state"] == "waiting"])` }
      ]
    },
    {
      heading: 'Allowed and forbidden changes',
      html: `
<p>Not every state may follow every other. A run that's done never starts running again. If somebody wants something else, that's a new run. Write the allowed changes down as a table, and refuse the rest. That way you'll notice right away if two programs get in each other's way.</p>
`
    }
  ],
  exercises: [
    {
      id: 'run-is-a-record-1',
      title: 'Only allowed steps',
      instructions: `<p>Write <code>change(run, new)</code>. <code>run</code> is a dictionary with <code>state</code> and <code>history</code> (a list). Allowed changes:</p>
<ul><li><code>new</code> to <code>running</code> or <code>stopped</code></li><li><code>running</code> to <code>waiting</code>, <code>done</code>, <code>failed</code> or <code>stopped</code></li><li><code>waiting</code> to <code>running</code> or <code>stopped</code></li><li><code>failed</code> to <code>running</code> (another attempt)</li><li><code>done</code> and <code>stopped</code> to nothing</li></ul>
<p>If it's allowed, change <code>state</code>, add the pair <code>(old, new)</code> to <code>history</code>, and give back the run. Otherwise raise a <code>ValueError("done -&gt; running is not allowed")</code> with the two states, and change nothing.</p>`,
      starter: `ALLOWED = {}

def change(run, new):
    run["state"] = new
    return run

r = {"state": "new", "history": []}
print(change(change(r, "running"), "waiting"))
`,
      hint: 'A dictionary from state to a set of states: <code>{"new": {"running", "stopped"}, ...}</code>.',
      solution: `ALLOWED = {
    "new": {"running", "stopped"},
    "running": {"waiting", "done", "failed", "stopped"},
    "waiting": {"running", "stopped"},
    "failed": {"running"},
    "done": set(), "stopped": set(),
}

def change(run, new):
    old = run["state"]
    if new not in ALLOWED[old]:
        raise ValueError(f"{old} -> {new} is not allowed")
    run["state"] = new
    run["history"].append((old, new))
    return run

r = {"state": "new", "history": []}
print(change(change(r, "running"), "waiting"))
`,
      tests: `def walk(*states):
    r = {"state": "new", "history": []}
    for s in states: change(r, s)
    return r
test("The normal way", lambda: assert_equal(walk("running", "waiting", "running", "done")["history"], [("new", "running"), ("running", "waiting"), ("waiting", "running"), ("running", "done")]))
test("Done stays done", lambda: assert_raises(ValueError, lambda: walk("running", "done", "running")))
test("Another attempt after a failure", lambda: assert_equal(walk("running", "failed", "running")["state"], "running"))
def same():
    r = walk("running", "done")
    try: change(r, "running")
    except ValueError as e: assert_equal(str(e), "done -> running is not allowed")
    assert_equal((r["state"], len(r["history"])), ("done", 2))
test("A refused change leaves nothing behind", same)
`
    }
  ],
  quiz: [
    { q: 'What\'s a run, best thought of?', options: ['A program that must never end, because otherwise everything that it knows would be lost', 'An entry in a database that a program picks up and works on', 'A long text'], answer: 1, explain: 'Then it doesn\'t matter if the program ends in between.' },
    { q: 'A run is done. The customer wants something else. What do you do?', options: ['Start a new run', 'Set the old one back to running', 'Delete the old one'], answer: 0, explain: 'Otherwise the history no longer means anything.' },
    { q: 'What do you gain when all runs are in one table?', options: ['They get faster', 'Nothing', 'You can ask: which are waiting, which are stuck, which have failed?'], answer: 2, explain: 'That\'s the beginning of the view from Chapter 17.' }
  ],
  project:
  {
    id: 'run-is-a-record-p',
    title: 'Your run as an entry',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A job of your agent that lasts longer than a day', placeholder: '...', rows: 4 }, { label: '2. Its states', placeholder: '...', rows: 4 }, { label: '3. What does it wait for?', placeholder: '...', rows: 4 }, { label: '4. What has to be in the entry so that somebody else could go on?', placeholder: '...', rows: 4 }, { label: '5. Two questions you\'d ask the table every morning', placeholder: '...', rows: 4 }],
    checklist: ['The program may end at any time without losing anything'],
    model: `<p><b>1:</b> finding somebody to look after the plants during the holidays.</p>
<p><b>2:</b> new, asked, waiting for an answer, found, nobody found, called off.</p>
<p><b>3:</b> the answer of a neighbour, two days at most.</p>
<p><b>4:</b> plot, dates, who's been asked, who said no.</p>
<p><b>5:</b> Who has been waiting for more than two days? Which holidays begin this week without a helper?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
