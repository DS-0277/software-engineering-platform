window.LESSONS.push({
  id: 'save-points',
  title: 'Save points',
  summary: 'Starting again after a crash.',
  sections: [
    {
      heading: 'The power goes off',
      html: `
<p>The spring rush, 14 steps, 40 minutes. In step 11, the computer restarts for an update. What now?</p>
<p>Without save points: start over. 40 minutes, and everything that had an effect happens a second time. With a save point after each step: load the entry, look at how far it got, go on with step 11.</p>
`
    },
    {
      heading: 'What has to be saved',
      html: `
<p>For an agent, surprisingly little: <b>the messages</b>. The model has no memory of its own, everything it knows is in there. So whoever has the messages can go on. On top of that: used tokens and money (otherwise the budget starts again from zero), and the to-do list.</p>
<p><b>When</b> do you save? After every message that's been added, and <b>before</b> something with an effect happens. Why before, you'll see in the next lesson.</p>
`,
      examples: [
        { caption: 'Crash, load, go on', code: `from spoke import Shop, Model
import json

RULES = "You are Pip. Today is 2027-01-04. Check the stock before you book."
DISK = {}                                                                 # stands for the database
shop, model = Shop(), Model(seed=1)

def work(run_id, crash_after=None):
    messages = json.loads(DISK[run_id])
    print(f"  go on with {len(messages)} saved messages")
    for step in range(1, 11):
        reply = model.ask(rules=RULES, messages=messages, tools=shop.tools())
        messages.append(reply.message())
        for call in reply.calls:
            messages.append({"role": "tool", "id": call.id, "content": shop.run(call.name, call.input)})
            print("  ", call.name)
        DISK[run_id] = json.dumps(messages)                                # the save point
        if not reply.calls:
            return reply.text
        if step == crash_after:
            raise SystemError("the power is gone")

DISK["4471"] = json.dumps([{"role": "user", "content": "Can I come on Friday for a puncture? I am Petra Novak."}])
try:
    work("4471", crash_after=2)
except SystemError as e:
    print("CRASH:", e)
print(work("4471"))
print("bookings for Petra:", len([b for b in shop.bookings if b["customer"] == "C-5" and b["work"] == "puncture"]))` }
      ]
    },
    {
      heading: 'Nobody may work on it twice',
      html: `
<p>If two programs pick up the same run, both go on with it. So a program <b>reserves</b> the run first: "taken by worker 3, until 14:05". If it's finished earlier, it lets go. If it dies, the reservation runs out, and another one may take over.</p>
`
    }
  ],
  exercises: [
    {
      id: 'save-points-1',
      title: 'Reserve a run',
      instructions: `<p>Write <code>take(run, worker, now, minutes=5)</code>. <code>run</code> is a dictionary, perhaps with <code>"by"</code> and <code>"until"</code> (minutes as a number). Give back <code>True</code> and enter <code>by</code> and <code>until = now + minutes</code> if</p>
<ul><li>the state is <code>"running"</code>, and</li><li>nobody has it, <b>or</b> the reservation has run out (<code>until &lt;= now</code>), <b>or</b> it's the same worker (then the time is extended)</li></ul>
<p>Otherwise give back <code>False</code> and change nothing.</p>`,
      starter: `def take(run, worker, now, minutes=5):
    return True

r = {"state": "running"}
print(take(r, "w1", 100), take(r, "w2", 102), take(r, "w2", 105), r)
`,
      hint: '<code>free = run.get("by") in (None, worker) or run["until"] &lt;= now</code>',
      solution: `def take(run, worker, now, minutes=5):
    free = run.get("by") in (None, worker) or run["until"] <= now
    if run["state"] != "running" or not free:
        return False
    run["by"], run["until"] = worker, now + minutes
    return True

r = {"state": "running"}
print(take(r, "w1", 100), take(r, "w2", 102), take(r, "w2", 105), r)
`,
      tests: `def two():
    r = {"state": "running"}; assert_equal((take(r, "w1", 100), take(r, "w2", 102), r["by"]), (True, False, "w1"))
test("Two workers, one run", two)
def dead():
    r = {"state": "running"}; take(r, "w1", 100); assert_equal((take(r, "w2", 105), r), (True, {"state": "running", "by": "w2", "until": 110}))
test("The first one has died", dead)
def longer():
    r = {"state": "running"}; take(r, "w1", 100); take(r, "w1", 104); assert_equal((r["until"], take(r, "w2", 106)), (109, False))
test("Extending", longer)
test("A finished run isn't taken", lambda: assert_equal(take({"state": "done"}, "w1", 1), False))
`
    }
  ],
  quiz: [
    { q: 'What do you have to save at the very least so that an agent can go on?', options: ['The whole memory of the computer', 'The messages so far', 'Only the last answer'], answer: 1, explain: 'The model knows nothing beyond them.' },
    { q: 'What else, so that the budget stays right?', options: ['The tokens and dollars used so far', 'The time of day', 'The name of the model, so that the same one is asked again after waking up'], answer: 0, explain: 'Otherwise a run that crashes five times gets five budgets.' },
    { q: 'Why does a program reserve the run?', options: ['So that it\'s faster', 'Because of data protection: only one program may see the customer\'s name', 'So that two of them don\'t go on with it at the same time'], answer: 2, explain: 'And with a time limit, in case it dies.' }
  ],
  project:
  {
    id: 'save-points-p',
    title: 'Where would yours be after a power cut?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which steps does a run of your agent have?', placeholder: '...', rows: 4 }, { label: '2. After which ones is saving especially important?', placeholder: '...', rows: 4 }, { label: '3. What\'s saved besides the messages?', placeholder: '...', rows: 4 }, { label: '4. How do you test it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'d really pull the plug once'],
    model: `<p><b>1:</b> read the question, search the rules, look at the plot, write an answer, send it.</p>
<p><b>2:</b> before and after sending.</p>
<p><b>3:</b> the plot, the cost so far, who was asked.</p>
<p><b>4:</b> end the program in the middle of a run, start it again, and see whether exactly one mail arrives.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
