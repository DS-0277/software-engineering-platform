window.LESSONS.push({
  id: 'plain-parts',
  title: 'Test the plain parts first',
  summary: 'Tools, limits and rules without a model.',
  sections: [
    {
      heading: 'Most of an agent is ordinary code',
      html: `
<p>"You can't test agents, they answer differently every time." That's half true. The <b>model</b> answers differently. But around it there's a lot of code that has to do the same thing every time: tools, the gate, the limits, the outbox, the memory. All of that can be tested like any other program: at once, for nothing, with a clear yes or no.</p>
<p>And in practice, that's where many of the mistakes are. A model that books the wrong day isn't always confused: sometimes <code>free_slots</code> has a mistake with Sundays.</p>
`
    },
    {
      heading: 'And the loop?',
      html: `
<p>You can test that without a real model too: with a <b>script</b> that says exactly what you want it to say. In this way, you check what your harness does when the model does something silly:</p>
<p>Four of the worst things a model can do, tested in a thousandth of a second. You could never have triggered them on purpose with a real one.</p>
`,
      examples: [
        { caption: 'A silly model on purpose', code: `from spoke import Script, Shop, Agent

CALL = lambda name, **i: {"name": name, "input": i}
CASES = {
    "calls a tool that doesn't exist": [CALL("fly_to_moon"), "Sorry."],
    "forgets an input": [CALL("book_repair", customer="C-1"), "Sorry."],
    "never stops": [CALL("part_stock", part="chain")] * 99,
    "wants to order 500": [CALL("order_part", part="CH-11", quantity=500), "All right."],
}
gate = lambda call, _: "At most 10." if call.name == "order_part" and call.input["quantity"] > 10 else None

for name, script in CASES.items():
    shop = Shop()
    run = Agent(Script(script), "", shop, limit=5, guard=gate).run("go")
    errors = [m["content"][:58] for m in run.messages if m.get("error")]
    print(f"{name:32} {run.end:7} {errors[:1]}")` }
      ]
    },
    {
      heading: 'What to test without a model',
      html: `
<ul><li>Every tool: a normal case, an edge, an error, and what the error message says</li><li>The gate: allowed, forbidden, exactly on the limit</li><li>The loop: unknown tool, missing input, endless loop, tool fails</li><li>Building the context: is the right customer in there, nothing of anybody else?</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'plain-parts-1',
      title: 'Tests for a tool',
      instructions: `<p><code>free_minutes(bookings, day_minutes=480)</code> is supposed to give back how many minutes are left on a day. Three versions are in circulation, two of them faulty. Write <code>check(fn)</code>: it gives back <code>True</code> if <code>fn</code> is right, <code>False</code> if not (also if it raises an exception). <code>bookings</code> is a list of minutes. Rules: the minutes are added up, the result is never below 0, and an empty list means the whole day.</p>`,
      starter: `def check(fn):
    return fn([60]) == 420

good = lambda b, d=480: max(0, d - sum(b))
below_zero = lambda b, d=480: d - sum(b)
only_first = lambda b, d=480: max(0, d - b[0])
print(check(good), check(below_zero), check(only_first))
`,
      hint: 'You need at least four cases: one booking, several, none, too many. And also a different length of day.',
      solution: `def check(fn):
    try:
        return (fn([60]) == 420 and fn([60, 90]) == 330 and fn([]) == 480
                and fn([300, 300]) == 0 and fn([10], 100) == 90)
    except Exception:
        return False

good = lambda b, d=480: max(0, d - sum(b))
below_zero = lambda b, d=480: d - sum(b)
only_first = lambda b, d=480: max(0, d - b[0])
print(check(good), check(below_zero), check(only_first))
`,
      tests: `test("The right one passes", lambda: assert_equal(check(lambda b, d=480: max(0, d - sum(b))), True))
test("Below zero is noticed", lambda: assert_equal(check(lambda b, d=480: d - sum(b)), False))
test("Only the first booking counts", lambda: assert_equal(check(lambda b, d=480: max(0, d - b[0]) if b else d), False))
test("Crashes with an empty list", lambda: assert_equal(check(lambda b, d=480: max(0, d - sum(b)) if b[0] else 0), False))
test("Ignores the length of the day", lambda: assert_equal(check(lambda b, d=480: max(0, 480 - sum(b))), False))
`
    }
  ],
  quiz: [
    { q: 'What do you test first?', options: ['Everything that\'s ordinary code: tools, gate, limits, loop', 'The tone', 'The most expensive model, because the others will do no better than that one'], answer: 0, explain: 'Fast, free, and a clear yes or no.' },
    { q: 'What\'s a scripted model good for in tests?', options: ['For saving on answers to customers when there\'s a lot to do in the workshop', 'You can produce any silly behaviour on purpose', 'It\'s friendlier'], answer: 1, explain: 'And it does the same thing every time.' },
    { q: 'What do you check in a tool\'s error case?', options: ['That it doesn\'t happen', 'Only the colour', 'That it\'s noticed, and that the message helps the model along'], answer: 2, explain: 'The message is part of the tool.' }
  ],
  project:
  {
    id: 'plain-parts-p',
    title: 'Your list without a model',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three parts of your agent that are ordinary code', placeholder: '...', rows: 4 }, { label: '2. For each: a normal case, an edge, an error', placeholder: '...', rows: 4 }, { label: '3. Something silly the model might do, and what the harness should answer', placeholder: '...', rows: 4 }],
    checklist: ['None of these tests needs a key or costs money'],
    model: `<p><b>1:</b> <code>water_days</code>, the gate for mails, the outbox.</p>
<p><b>2:</b> <code>water_days</code>: July; the change from September to October; month 13.</p>
<p><b>3:</b> it calls <code>send_mail</code> with 60 addresses. Answer: "One recipient at a time."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
