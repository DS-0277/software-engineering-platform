window.LESSONS.push({
  id: 'checking-own-work',
  title: 'Checking its own work',
  summary: 'Real checks beat asking "are you sure?"',
  sections: [
    {
      heading: 'Two kinds of checking',
      html: `
<p>Ask a model "Are you sure?", and you get one of two answers: "Yes, absolutely", or a polite apology and a different result. Neither tells you which one is right. It's the same model with the same knowledge and the same mistake.</p>
<p>A check is worth something when it brings in <b>something new</b>:</p>
<div class="tbl"><table><tr><th>Check</th><th>What's new about it?</th><th>How good?</th></tr><tr><td>"Are you sure?"</td><td>nothing</td><td>hardly helps</td></tr><tr><td>A second model reads it over</td><td>another view</td><td>helps with text and gaps</td></tr><tr><td>Look at the <b>state</b>: is the booking in the calendar?</td><td>the truth</td><td>very good</td></tr><tr><td>A <b>test</b> that a program carries out</td><td>a fixed yardstick</td><td>very good</td></tr></table></div>
`,
      examples: [
        { caption: 'Look at the state', code: `from spoke import Shop, Model, Agent

RULES = "You are Pip. Today is 2027-01-04."
TASK = "Please book me in for a puncture on Friday at 14:00. I am Noor Haddad."

def check_booking(shop, customer, day, time, work):
    """Compares what should be there with what is there. Gives a list of what is wrong."""
    found = [b for b in shop.bookings if b["customer"] == customer and b["day"] == day and b["work"] == work]
    if not found:
        return ["There is no such booking"]
    out = [] if len(found) == 1 else [f"{len(found)} bookings instead of one"]
    if found[0]["time"] != time:
        out.append(f"booked at {found[0]['time']}, wanted {time}")
    part = {"puncture": "inner tube", "chain change": "chain"}[work]
    if shop.part_stock(part)["stock"] == 0:
        out.append(f"no {part} in stock")
    return out

shop = Shop()
run = Agent(Model(seed=4), RULES, shop).run(TASK)
print(run.text)
print("Check:", check_booking(shop, "C-1", "2027-01-08", "14:00", "puncture") or "all fine")

shop.bookings[-1]["time"] = "10:00"                    # somebody has changed it
print("Check:", check_booking(shop, "C-1", "2027-01-08", "14:00", "puncture"))` }
      ]
    },
    {
      heading: 'Check, repair, check again',
      html: `
<p>Build the check into the loop: before the answer goes out, the code runs it. If something's wrong, the finding goes back to the model as a message. <b>Two rounds</b>, not more. If it doesn't work after that, a person takes over.</p>
<p>If you do use a model as a checker, then</p>
<ul><li>a <b>fresh one</b>, without the conversation. Otherwise it believes its own excuses</li><li>with a <b>list of precise questions</b>, not "is this good?"</li><li>and with the instruction to <b>name the place</b> where something's wrong</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'checking-own-work-1',
      title: 'Answer, check, repair',
      instructions: `<p>Write <code>with_check(work, check, rounds=2)</code>. <code>work(feedback)</code> does the job and gives back a result; the first time, <code>feedback</code> is <code>None</code>. <code>check(result)</code> gives back a list of faults. Give back <code>(result, "ok")</code> as soon as the list is empty. After <code>rounds</code> repairs, if there are still faults: <code>(result, "person")</code>. The faults go to <code>work</code> as <b>one</b> text, joined with <code>"; "</code>.</p>`,
      starter: `def with_check(work, check, rounds=2):
    return work(None), "ok"

answers = iter(["Friday 25:00", "Friday 14:00"])
print(with_check(lambda feedback: next(answers), lambda r: [] if "14:00" in r else ["25:00 is not a time"]))
`,
      hint: 'A loop over <code>range(rounds + 1)</code>: work, check, done? If it isn\'t, the list becomes the next feedback.',
      solution: `def with_check(work, check, rounds=2):
    feedback = None
    for _ in range(rounds + 1):
        result = work(feedback)
        faults = check(result)
        if not faults:
            return result, "ok"
        feedback = "; ".join(faults)
    return result, "person"

answers = iter(["Friday 25:00", "Friday 14:00"])
print(with_check(lambda feedback: next(answers), lambda r: [] if "14:00" in r else ["25:00 is not a time"]))
`,
      tests: `def rec(results, faults):
    seen, it = [], iter(results)
    def work(f): seen.append(f); return next(it)
    return with_check(work, lambda r: faults.get(r, [])), seen
test("Right the first time", lambda: assert_equal(rec(["a"], {}), (("a", "ok"), [None])))
test("Repaired after a hint", lambda: assert_equal(rec(["b", "a"], {"b": ["x", "y"]}), (("a", "ok"), [None, "x; y"])))
test("After two repairs, a person", lambda: assert_equal(rec(["b", "b", "b", "a"], {"b": ["x"]}), (("b", "person"), [None, "x", "x"])))
`
    }
  ],
  quiz: [
    { q: 'Why does "are you sure?" hardly help?', options: ['The same model looks at the same thing with the same knowledge', 'It\'s impolite', 'Models are always sure'], answer: 0, explain: 'A check has to bring in something new.' },
    { q: 'What\'s the strongest check for a booking?', options: ['A second, larger model reads the answer and says how confident it is that it\'s right', 'The customer says thank you', 'A look into the calendar: one booking, right time, part in stock'], answer: 2, explain: 'The state doesn\'t lie.' },
    { q: 'A model is supposed to check a text. What helps it?', options: ['The whole conversation, so that it understands everything', 'A fresh start, precise questions, and the task of naming the place', 'The question "is this good?"'], answer: 1, explain: 'With the conversation, it\'d believe the excuses, too.' }
  ],
  project:
  {
    id: 'checking-own-work-p',
    title: 'A check for your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A result of your agent', placeholder: '...', rows: 4 }, { label: '2. What could a program check about it?', placeholder: '...', rows: 4 }, { label: '3. What can only a reader judge? Three precise questions', placeholder: '...', rows: 4 }, { label: '4. What happens after the second failed repair?', placeholder: '...', rows: 4 }],
    checklist: ['At least one check looks at the state, not at the text'],
    model: `<p><b>1:</b> an answer about the rules, with a paragraph.</p>
<p><b>2:</b> does the paragraph exist? Is the quoted sentence in it, word for word? Is it shorter than 100 words?</p>
<p><b>3:</b> Does it answer the question that was asked? Does it name an exception if there is one? Would Karin sign it?</p>
<p><b>4:</b> "I'm not sure about this. I've passed your question on to the committee."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
