window.LESSONS.push({
  id: 'one-change',
  title: 'One change at a time',
  summary: 'Knowing which change helped.',
  sections: [
    {
      heading: 'Three improvements, and it\'s worse',
      html: `
<p>On Friday evening, you change three things: a new rule, a better tool message, a smaller model to save money. The result: 78% instead of 80%. Did none of it help? Or did two of them help a lot and the third did a lot of damage? You can't know.</p>
<p>The rule is as old as science: <b>change one thing, measure, keep or undo.</b> Then the next.</p>
<p>One sentence does more than a bigger model here, and the friendly tone does nothing at all. (Our practice model is built that way. With a real one, the numbers are different, and that's why you measure.)</p>
`,
      examples: [
        { caption: 'One after the other', code: `from spoke import Shop, Model, Agent

BASE = {"rules": "You are Pip. Today is 2027-01-04.", "size": "small"}
CHANGES = {
    "base": {},
    "+ rule: check the stock": {"rules": BASE["rules"] + " Check the stock. If a part is missing, do not book."},
    "+ friendlier tone": {"rules": BASE["rules"] + " Be very friendly and helpful."},
    "+ middle model": {"size": "mid"},
}
WHO = ("Lin Wei", "Noor Haddad", "Petra Novak")

def rate(setup, n=150):
    good = 0
    for seed in range(n):
        shop = Shop()
        Agent(Model(seed=seed, size=setup["size"]), setup["rules"], shop).run(f"Can I come on Friday for a new chain? I am {WHO[seed % 3]}.")
        good += len(shop.bookings) == 3
    return good / n

for name, change in CHANGES.items():
    print(f"{name:26} {rate({**BASE, **change}):4.0%}")` }
      ]
    },
    {
      heading: 'Keep a log',
      html: `
<p>A small table, one line for each attempt, also for the failed ones:</p>
<div class="tbl"><table><tr><th>Date</th><th>Idea</th><th>Before</th><th>After</th><th>Decision</th></tr><tr><td>11 Jan</td><td>Rule "check the stock"</td><td>15%</td><td>74%</td><td>keep</td></tr><tr><td>11 Jan</td><td>"Be very friendly"</td><td>74%</td><td>73%</td><td>out, no effect</td></tr><tr><td>12 Jan</td><td>Message "time must look like 14:00"</td><td>74%</td><td>81%</td><td>keep</td></tr></table></div>
<p>In three months, someone will suggest the friendly sentence again.</p>
`,
      tip: 'Don\'t fiddle about with the tests until they\'re green, either. Keep a part of the tasks aside and never look at them while repairing. If your rate rises on the known tasks but not on the ones set aside, you\'ve learned the answers by heart instead of getting better.'
    }
  ],
  exercises: [
    {
      id: 'one-change-1',
      title: 'Keep or undo',
      instructions: `<p>Write <code>improve(base, changes, score, margin)</code>. <code>base</code> is a dictionary with settings, <code>changes</code> a list of pairs <code>(name, dictionary)</code>. Try them in order: put the change on top of the best state so far, measure with <code>score(settings)</code>. If the new rate is <b>more than</b> <code>margin</code> higher than the best so far, keep it. Otherwise undo it. Give back a pair: the final settings, and the log as a list of <code>(name, rate, "keep" or "undo")</code>. <code>score</code> should be called exactly once per state.</p>`,
      starter: `def improve(base, changes, score, margin):
    return base, []

score = lambda s: 0.5 + 0.2 * s.get("rule", 0) + 0.01 * s.get("tone", 0)
print(improve({}, [("tone", {"tone": 1}), ("rule", {"rule": 1})], score, 0.05))
`,
      hint: 'Remember the best rate: <code>best = score(base)</code>. In the loop, measure once and compare.',
      solution: `def improve(base, changes, score, margin):
    state, best, log = dict(base), score(base), []
    for name, change in changes:
        trial = {**state, **change}
        rate = score(trial)
        keep = rate > best + margin
        log.append((name, rate, "keep" if keep else "undo"))
        if keep:
            state, best = trial, rate
    return state, log

score = lambda s: 0.5 + 0.2 * s.get("rule", 0) + 0.01 * s.get("tone", 0)
print(improve({}, [("tone", {"tone": 1}), ("rule", {"rule": 1})], score, 0.05))
`,
      tests: `sc = lambda s: 50 + 20 * s.get("rule", 0) + s.get("tone", 0) - 30 * s.get("cheap", 0)
C = [("tone", {"tone": 1}), ("rule", {"rule": 1}), ("cheap", {"cheap": 1})]
test("Only the rule stays", lambda: assert_equal(improve({}, C, sc, 5), ({"rule": 1}, [("tone", 51, "undo"), ("rule", 70, "keep"), ("cheap", 40, "undo")])))
def count():
    n = []; improve({}, C, lambda s: n.append(1) or sc(s), 5); assert_equal(len(n), 4)
test("Measuring costs money: once per state", count)
def base():
    b = {"tone": 0}; improve(b, C, sc, 0); assert_equal(b, {"tone": 0})
test("The base stays unchanged", base)
test("Exactly the margin isn't enough", lambda: assert_equal(improve({}, [("rule", {"rule": 1})], sc, 20)[1][0][2], "undo"))
`
    }
  ],
  quiz: [
    { q: 'You change three things at once, and the rate rises. What do you know?', options: ['That the three together helped. Not which one', 'That all three changes are good, since none of them has pushed the rate down', 'That the first one was the best'], answer: 0, explain: 'Perhaps one of them even does damage.' },
    { q: 'A change has no measurable effect. What happens to it?', options: ['It stays, you never know', 'It comes out again, and gets a line in the log', 'It\'s made longer'], answer: 1, explain: 'Rules without effect take up room and can get in the way later.' },
    { q: 'Why set some tasks aside?', options: ['To have fewer of them, so that a run of the tests doesn\'t take so long', 'For the holidays', 'To notice whether you\'ve really got better or only learned the tests by heart'], answer: 2, explain: 'They must not be used for repairing.' }
  ],
  project:
  {
    id: 'one-change-p',
    title: 'Your log',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three changes you\'d like to try, in order', placeholder: '...', rows: 4 }, { label: '2. Which measurement decides?', placeholder: '...', rows: 4 }, { label: '3. From which difference on do you keep it?', placeholder: '...', rows: 4 }, { label: '4. Which tasks do you set aside?', placeholder: '...', rows: 4 }],
    checklist: ['In each line, only one thing changes'],
    model: `<p><b>1:</b> filter by date; example with a dated answer; the smaller model.</p>
<p><b>2:</b> 20 tasks, 20 trials each.</p>
<p><b>3:</b> ten points. For the smaller model: at most five worse, because it saves 70%.</p>
<p><b>4:</b> five of the 25, chosen by lot.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
