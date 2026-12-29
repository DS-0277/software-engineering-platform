window.LESSONS.push({
  id: 'click-type-check',
  title: 'Click, type, check',
  summary: 'Small steps with a look after each.',
  sections: [
    {
      heading: 'You\'re the agent now',
      html: `
<p>On the practice page below, you do by hand exactly what an agent does: <b>look</b>, choose an element by its number, act, look again. Try it. It's harder than you'd think.</p>
`
    },
    {
      heading: 'The rhythm',
      html: `
<p><b>Look, think, act, look again.</b> The second look isn't a waste, it's the most important step. It answers: did what I expected happen?</p>
<ul><li>Did the page change?</li><li>Is the quantity 2, or is it still 1, because the field took "2" and made "12" of it?</li><li>Is there an error message that nobody has read yet?</li></ul>
<p>Agents that leave out this step report "Ordered!" while the page is still saying "The address is missing".</p>
<p>Without the check, 12 pieces would have been ordered, or nothing at all.</p>
`,
      examples: [
        { caption: 'Act and check', code: `PAGE = {"title": "Your basket", "quantity": "1", "message": ""}

def type_into(field, text):
    PAGE[field] = PAGE[field] + text                  # this field doesn't clear itself first!

def press_order():
    if int(PAGE["quantity"]) > 10:
        PAGE["message"] = "At most 10 pieces."
    else:
        PAGE["title"] = "Thank you!"

def act(what, do, check):
    do()
    ok = check()
    print(f"{what:22} {'as expected' if ok else 'NOT as expected: ' + str(PAGE)}")
    return ok

if not act("type 2 into quantity", lambda: type_into("quantity", "2"), lambda: PAGE["quantity"] == "2"):
    act("clear and type again", lambda: PAGE.update(quantity="2"), lambda: PAGE["quantity"] == "2")
act("press order", press_order, lambda: PAGE["title"] == "Thank you!")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'click-type-check-1',
      title: 'Steps with an expectation',
      instructions: `<p>Write <code>perform(steps, page, tries=2)</code>. Each step is a tuple <code>(name, do, expect)</code>: <code>do(page)</code> changes the page (a dictionary), <code>expect(page)</code> gives back <code>True</code> or <code>False</code>. After each <code>do</code>, check. If the expectation isn't met, repeat the step, at most <code>tries</code> attempts in all. If it still doesn't work, stop. Give back a dictionary: <code>"done"</code> (list of the names that worked), <code>"stuck"</code> (name of the step it failed at, or <code>None</code>), <code>"attempts"</code> (number of all the <code>do</code> calls).</p>`,
      starter: `def perform(steps, page, tries=2):
    for name, do, expect in steps:
        do(page)
    return {"done": [s[0] for s in steps], "stuck": None, "attempts": len(steps)}

page = {"n": ""}
print(perform([("type", lambda p: p.update(n="2"), lambda p: p["n"] == "2")], page))
`,
      hint: 'A <code>for</code> loop with <code>else</code>: the <code>else</code> runs if no <code>break</code> came.',
      solution: `def perform(steps, page, tries=2):
    out = {"done": [], "stuck": None, "attempts": 0}
    for name, do, expect in steps:
        for _ in range(tries):
            do(page)
            out["attempts"] += 1
            if expect(page):
                out["done"].append(name)
                break
        else:
            out["stuck"] = name
            return out
    return out

page = {"n": ""}
print(perform([("type", lambda p: p.update(n="2"), lambda p: p["n"] == "2")], page))
`,
      tests: `def flaky(p): p["c"] = p.get("c", 0) + 1
ok = ("ok", lambda p: p.update(x=1), lambda p: p["x"] == 1)
test("Everything works", lambda: assert_equal(perform([ok, ok], {}), {"done": ["ok", "ok"], "stuck": None, "attempts": 2}))
test("Only the second time", lambda: assert_equal(perform([("slow", flaky, lambda p: p["c"] >= 2), ok], {}), {"done": ["slow", "ok"], "stuck": None, "attempts": 3}))
test("Stuck: nothing after it", lambda: assert_equal(perform([ok, ("never", flaky, lambda p: False), ok], {}), {"done": ["ok"], "stuck": "never", "attempts": 3}))
`
    }
  ],
  quiz: [
    { q: 'Which step do hasty agents leave out?', options: ['Clicking on the button, because they think that filling in is enough', 'The look afterwards', 'Typing'], answer: 1, explain: 'Did what I expected happen?' },
    { q: 'You type "2" into the quantity field. What next?', options: ['Straight on to "Order now"', 'Type it again to be on the safe side', 'Look whether it says 2 now'], answer: 2, explain: 'Perhaps it says 12.' },
    { q: 'After "Order now", nothing changes. What does the agent do?', options: ['Look for an order number or a message before it clicks again', 'Click again quickly', 'Report "Ordered!"'], answer: 0, explain: 'This click can\'t be repeated without harm.' }
  ],
  project:
  {
    id: 'click-type-check-p',
    title: 'Your steps, with expectations',
    instructions: `<p>Take the page from the last lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Up to six steps', placeholder: '...', rows: 4 }, { label: '2. After each one: how do you recognise that it\'s worked?', placeholder: '...', rows: 4 }, { label: '3. Which step can\'t be repeated without harm?', placeholder: '...', rows: 4 }],
    checklist: ['Each expectation can be seen on the page'],
    model: `<p><b>1:</b> search "beans", open the first result, quantity 3, into the basket, open the basket, address.</p>
<p><b>2:</b> e.g. after "into the basket": the little number at the top is 3.</p>
<p><b>3:</b> "Order now". Beforehand, look twice, afterwards look for the order number instead of clicking again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
