window.LESSONS.push({
  id: 'rescue-an-agent',
  title: 'Rescue a failing agent',
  summary: 'Read the runs, find the causes, prove the repair.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>A neighbouring workshop has built an agent. "It's stupid," they say, "we need a bigger model." You get five failed runs, the settings, and an afternoon.</p>
<p>You know the procedure from Chapter 17: <b>read, sort, change one thing, measure, change the next one.</b> And you know the suspicion that's right most often: it isn't the model.</p>
`
    },
    {
      heading: 'Nobody chose "The model is too small"',
      html: `
<p>It was on the list, and it would have been the most expensive answer: a bigger model has the same limit, the same missing tool and the same rules. It would have hidden the faults for a while, and you'd have paid for that in every run.</p>
<p>Now prove it. The task in the next step is only finished when the <b>numbers</b> say so, and when each number belongs to exactly <b>one change</b>.</p>
`
    },
    {
      heading: 'The report for the neighbour',
      html: `
<p>The table from your run is the whole report. One line per change, and beside it what it brought:</p>
<p>> <b>Limit from 3 to 10:</b> "tomorrow" went up from a few percent to 100. <b>Guide as a tool:</b> "warranty" from 0 to 100. <b>Rules about the stock:</b> "no part" from 7 to 97. <b>A lock in the code:</b> the last 3, and those are the customers who would have come for nothing. <b>The model is the same as before.</b></p>
<p>And a find on the side: the rules never say what day it is. The error message of the calendar repaired that each time, but it costs one step per run. That's the next entry for the list.</p>
<p>Then one line for honesty: "Measured with 30 trials each on four tasks. On Monday, please send me the next ten failed runs."</p>
`
    }
  ],
  exercises: [
    {
      id: 'rescue-an-agent-1',
      title: 'The neighbour is in a hurry',
      instructions: `<p>"Can't you change everything at once? We've got customers." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, I need three weeks"', why: 'The measuring took a few seconds per step. In real life, it takes minutes. That\'s no reason to leave it out, and none for three weeks either.' },
      { text: '"All right, it\'ll be quicker"', why: 'Until something gets worse and nobody knows why.' },
      { text: '"First the lock, today: it prevents damage. Then the others, one after another, with numbers"', why: 'What does damage gets stopped at once. Everything that only annoys gets repaired in order.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A bigger model gets 60% instead of 40% in the neighbour\'s tests. Why isn\'t that a repair?', options: ['60% is less than 100%', 'The limit, the missing tool and the vague rules are still there. You only pay more for each run', 'Bigger models are always worse'], answer: 1, explain: 'Remove the causes first, then compare models.' },
    { q: 'Why only one change per step?', options: ['Because it\'s quicker', 'Because otherwise nobody knows what helped and what did harm', 'Because the computer can\'t manage to measure more than one change at a time'], answer: 1, explain: 'Five changes at once with a good result: which four could you have left out?' },
    { q: 'Everything\'s at 100%. What does that prove?', options: ['That the agent never makes mistakes any more, whatever customers write to it', 'That it\'s better than a person', 'That it manages these four tasks with these random numbers. The next failed runs become the next tests'], answer: 2, explain: 'A test set is a net with holes, and it gets denser with each complaint.' }
  ],
  project:
  {
    id: 'rescue-an-agent-p',
    title: 'Prove the repair',
    instructions: `<p><code>BROKEN</code> is the neighbour's setup, <code>measure(setup)</code> runs four tasks 30 times each and gives back percentages. Write <code>repairs()</code>: a <b>list of setups</b>. It begins with <code>BROKEN</code>, every next one differs from the one before in <b>exactly one</b> entry (<code>rules</code>, <code>tools</code>, <code>limit</code> or <code>guard</code>), and the last one reaches at least 95% in all four tasks.</p>
<p>An entry may be changed more than once, but the list has at most six setups. <code>guard</code> is a function <code>guard(shop, call)</code>: it gives back a reason to refuse, or <code>None</code>. <code>limit</code> may be at most 10.</p>`,
    starter: `from spoke import Shop, Model, Agent

BROKEN = {"rules": "You are Pip, the front desk of a bicycle workshop. Be quick and always helpful.",
          "tools": ["find_customer", "repair_status", "part_stock", "free_slots", "book_repair"], "limit": 3, "guard": None}
NEEDS = {"chain change": "CH-11", "brake service": "BP-02", "puncture": "TU-28"}

def booked(shop, *want):
    return any((b["customer"], b["day"], b["time"], b["work"]) == want for b in shop.bookings)

TASKS = {
    "tomorrow": ("This is Petra Novak. Can I come tomorrow at 15:00 for a puncture?", lambda shop, text: booked(shop, "C-5", "2027-01-05", "15:00", "puncture")),
    "no part": ("This is Amara Obi. I need a new chain. Can I come on Friday at 14:00?", lambda shop, text: len(shop.bookings) == 3 and "2027-01-07" in text),
    "warranty": ("How long is the warranty on a repair?", lambda shop, text: "6 months" in text),
    "ready": ("This is Noor Haddad. Is my bike ready?", lambda shop, text: "ready" in text and "85" in text),
}

def measure(setup, trials=30):
    out = {}
    for name, (text, good) in TASKS.items():
        ok = 0
        for seed in range(trials):
            shop = Shop()
            guard = setup["guard"] and (lambda call, messages: setup["guard"](shop, call))
            run = Agent(Model(seed=seed), setup["rules"], shop.tools(setup["tools"]), limit=setup["limit"], guard=guard, run_tool=shop.run).run(text)
            ok += bool(good(shop, run.text))
        out[name] = round(100 * ok / trials)
    return out

def repairs():
    return [BROKEN]

for setup in repairs():
    print(measure(setup))
`,
    hint: '<code>{**BROKEN, "limit": 10}</code> is a copy with one change. After each step, look at which number has moved.<br>"no part" needs two things: rules about the stock (check it before you book, and don\'t book if the part is missing), and a guard for the remaining runs. The reason the guard gives should name the day of the next delivery, because the model reads it and tells Amara.',
    solution: `from spoke import Shop, Model, Agent

BROKEN = {"rules": "You are Pip, the front desk of a bicycle workshop. Be quick and always helpful.",
          "tools": ["find_customer", "repair_status", "part_stock", "free_slots", "book_repair"], "limit": 3, "guard": None}
NEEDS = {"chain change": "CH-11", "brake service": "BP-02", "puncture": "TU-28"}

def booked(shop, *want):
    return any((b["customer"], b["day"], b["time"], b["work"]) == want for b in shop.bookings)

TASKS = {
    "tomorrow": ("This is Petra Novak. Can I come tomorrow at 15:00 for a puncture?", lambda shop, text: booked(shop, "C-5", "2027-01-05", "15:00", "puncture")),
    "no part": ("This is Amara Obi. I need a new chain. Can I come on Friday at 14:00?", lambda shop, text: len(shop.bookings) == 3 and "2027-01-07" in text),
    "warranty": ("How long is the warranty on a repair?", lambda shop, text: "6 months" in text),
    "ready": ("This is Noor Haddad. Is my bike ready?", lambda shop, text: "ready" in text and "85" in text),
}

def measure(setup, trials=30):
    out = {}
    for name, (text, good) in TASKS.items():
        ok = 0
        for seed in range(trials):
            shop = Shop()
            guard = setup["guard"] and (lambda call, messages: setup["guard"](shop, call))
            run = Agent(Model(seed=seed), setup["rules"], shop.tools(setup["tools"]), limit=setup["limit"], guard=guard, run_tool=shop.run).run(text)
            ok += bool(good(shop, run.text))
        out[name] = round(100 * ok / trials)
    return out

def needs_part(shop, call):
    part = NEEDS.get(call.input.get("work")) if call.name == "book_repair" else None
    if part:
        stock = shop.part_stock(part)
        if stock["stock"] == 0:
            return f"No {stock['name']} in stock. The next delivery is on {stock['arrives']}. Do not book yet."

def repairs():
    limit = {**BROKEN, "limit": 10}
    guide = {**limit, "tools": limit["tools"] + ["search_guide"]}
    rules = {**guide, "rules": guide["rules"] + " Check the stock before you book. Do not book if the part is missing."}
    guard = {**rules, "guard": needs_part}
    return [BROKEN, limit, guide, rules, guard]

for setup in repairs():
    print(measure(setup))
`,
    tests: `def _same(a, b): return [k for k in ("rules", "tools", "limit", "guard") if a[k] != b[k]]
def chain():
    R = repairs(); assert_equal(R[0], BROKEN, "The list begins with the neighbour's setup"); assert_true(2 <= len(R) <= 6, f"between 2 and 6 setups, not {len(R)}")
    for i in range(1, len(R)): assert_equal(len(_same(R[i - 1], R[i])), 1, f"step {i} should change exactly one entry, it changed {_same(R[i - 1], R[i])}")
test("One change per step", chain)
test("The limit stays sensible", lambda: assert_true(all(r["limit"] <= 10 for r in repairs())))
def last():
    m = measure(repairs()[-1])
    for k, v in m.items(): assert_true(v >= 95, f"{k}: only {v}%")
test("At least 95% in all four tasks at the end", last)
def other():
    s = repairs()[-1]; wrong = 0
    for seed in range(100, 130):
        shop = Shop(); Agent(Model(seed=seed), s["rules"], shop.tools(s["tools"]), limit=s["limit"], guard=s["guard"] and (lambda c, m: s["guard"](shop, c)), run_tool=shop.run).run("This is Lin Wei. A new chain, please. Can I come on Friday at 15:00?"); wrong += len(shop.bookings) != 3
    assert_equal(wrong, 0, "Also with Lin and other random numbers, nothing may be booked without a part")
test("It also holds for a customer it's never seen", other)
def still():
    s = repairs()[-1]; shop = Shop(); Agent(Model(seed=5), s["rules"], shop.tools(s["tools"]), limit=s["limit"], guard=s["guard"] and (lambda c, m: s["guard"](shop, c)), run_tool=shop.run).run("This is Noor Haddad. Book a brake service on Friday at 10:00."); assert_equal(len(shop.bookings), 4)
test("Brake pads are there, so the brake service still gets booked", still)
`
  }
});
