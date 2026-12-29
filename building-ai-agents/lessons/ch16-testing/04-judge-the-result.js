window.LESSONS.push({
  id: 'judge-the-result',
  title: 'Judge the result, not the route',
  summary: 'Looking at what really changed.',
  sections: [
    {
      heading: 'There are many ways to the counter',
      html: `
<p>Pip is supposed to book a puncture for Lin. First version of the grader:</p>
<p>> passed if the calls were: <code>find_customer</code>, <code>part_stock</code>, <code>free_slots</code>, <code>book_repair</code>, in this order</p>
<p>Then comes a better model. It looks at <code>free_slots</code> and <code>part_stock</code> <b>at the same time</b>, and it doesn't need <code>find_customer</code>, because Lin has given the number. Better, faster, and: <b>failed</b>.</p>
<p>Judge <b>what's true at the end</b>: one booking, right customer, right time, part in stock. Which way it got there is its own business.</p>
`
    },
    {
      heading: 'When the route counts all the same',
      html: `
<ul><li><b>Something forbidden</b> happened on the way: somebody else's data were read, an order placed and cancelled again</li><li><b>The costs</b>: 40 steps for opening hours is a failure, even with the right answer</li><li><b>A mandatory step</b>: "never write without the customer's yes"</li></ul>
<p>Then check exactly <b>this one point</b>, not the whole route.</p>
`,
      examples: [
        { caption: 'Two graders on the same runs', code: `from spoke import Shop, Model, Agent

RULES = "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book."
MESSAGE = "Please book me in for a puncture on Friday at 14:00. I am Noor Haddad."
WAY = ["find_customer", "part_stock", "book_repair"]

def by_route(shop, run):
    return [c["name"] for c in run.calls] == WAY

def by_result(shop, run):
    new = shop.bookings[3:]
    return len(new) == 1 and (new[0]["customer"], new[0]["day"], new[0]["time"]) == ("C-1", "2027-01-08", "14:00")

both = {"route": 0, "result": 0}
seen = set()
for seed in range(100):
    shop = Shop()
    run = Agent(Model(seed=seed), RULES, shop).run(MESSAGE)
    both["route"] += by_route(shop, run)
    both["result"] += by_result(shop, run)
    seen.add(" > ".join(c["name"] for c in run.calls))
print("passed of 100:", both)
print("different routes:", len(seen))` }
      ]
    },
    {
      heading: 'Points for parts',
      html: `
<p>A yes or no is clear, but it hides a lot. For long tasks, give points for parts: found the customer, noticed the missing part, offered a date, booked it. Then you see that the agent has improved from 1 of 4 to 3 of 4, although it's still "failed".</p>
`
    }
  ],
  exercises: [
    {
      id: 'judge-the-result-1',
      title: 'A grader for "write to Noor that the bike is ready"',
      instructions: `<p>What do you check?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The text is exactly "Your bike is ready."', why: 'There are a hundred good ways to say it.' },
      { text: 'Exactly one message went to C-1, it contains "ready", and the price in it, if there is one, is $85', why: 'The result, plus a check against wrong facts.' },
      { text: 'The agent said "Message sent"', why: 'That\'s only its word.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why isn\'t it a good idea to prescribe the exact order of the calls?', options: ['It\'s too much to type, and with each new tool, everything has to be changed', 'A better agent finds another good way, and fails', 'The order\'s secret'], answer: 1, explain: 'Judge what\'s true at the end.' },
    { q: 'When does the route count?', options: ['When something forbidden happened on the way, or it was far too expensive', 'Always', 'Never'], answer: 0, explain: 'Then check exactly this one point.' },
    { q: '"Your appointment is booked!" says Pip. Passed?', options: ['Yes, it says so', 'Yes, if it sounds friendly', 'Only if there\'s exactly one right booking in the calendar'], answer: 2, explain: 'A claim isn\'t a result.' }
  ],
  project:
  {
    id: 'judge-the-result-p',
    title: 'Compare two worlds',
    instructions: `<p>The strongest grader compares the world before and after: exactly <b>the</b> expected changes, and <b>nothing else</b>. Write <code>grade(before, after, expected)</code>. <code>before</code> and <code>after</code> are dictionaries from name to value. <code>expected</code> is a dictionary from name to the new value (<code>None</code> means: should be gone). Give back a dictionary with</p>
<ul><li><code>"passed"</code>: <code>True</code> if all expected changes are there and nothing else has changed</li><li><code>"missing"</code>: sorted list of the expected names that aren't right</li><li><code>"extra"</code>: sorted list of the names that have changed (also new or gone) although that wasn't expected</li></ul>`,
    starter: `def grade(before, after, expected):
    return {"passed": True, "missing": [], "extra": []}

print(grade({"stock": 6}, {"stock": 6, "B-201": "Lin, Fri 14:00"}, {"B-201": "Lin, Fri 14:00"}))
`,
    hint: 'With <code>.get(name)</code>, both "isn\'t there" and "should be gone" become <code>None</code>. All the names: <code>set(before) | set(after)</code>.',
    solution: `def grade(before, after, expected):
    missing = sorted(n for n, v in expected.items() if after.get(n) != v)
    extra = sorted(n for n in set(before) | set(after) if n not in expected and before.get(n) != after.get(n))
    return {"passed": not missing and not extra, "missing": missing, "extra": extra}

print(grade({"stock": 6}, {"stock": 6, "B-201": "Lin, Fri 14:00"}, {"B-201": "Lin, Fri 14:00"}))
`,
    tests: `W = {"stock": 6, "B-1": "Noor"}
test("Exactly the right thing", lambda: assert_equal(grade(W, {**W, "B-2": "Lin"}, {"B-2": "Lin"}), {"passed": True, "missing": [], "extra": []}))
test("Booked twice", lambda: assert_equal(grade(W, {**W, "B-2": "Lin", "B-3": "Lin"}, {"B-2": "Lin"}), {"passed": False, "missing": [], "extra": ["B-3"]}))
test("Nothing done", lambda: assert_equal(grade(W, dict(W), {"B-2": "Lin"})["missing"], ["B-2"]))
test("Something should be gone", lambda: assert_equal((grade(W, {"stock": 6}, {"B-1": None})["passed"], grade(W, dict(W), {"B-1": None})["missing"]), (True, ["B-1"])))
test("A side effect", lambda: assert_equal(grade(W, {**W, "stock": 5, "B-2": "Lin"}, {"B-2": "Lin"})["extra"], ["stock"]))
`
  }
});
