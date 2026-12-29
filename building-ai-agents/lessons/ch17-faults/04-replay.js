window.LESSONS.push({
  id: 'replay',
  title: 'Playing a run again',
  summary: 'Repeating it with recorded answers.',
  sections: [
    {
      heading: '"I can\'t reproduce it"',
      html: `
<p>Yesterday at 16:12, Pip booked twice. Today you try the same message: everything's fine. Of course: the calendar's different, the model answers differently, the supplier isn't down any more.</p>
<p>But you have the record of the run (Chapter 11). So you can <b>play it again</b>: instead of asking the model and the tools, the answers come from the recording. The run goes exactly as it did yesterday, as often as you like, in a thousandth of a second, for nothing.</p>
`
    },
    {
      heading: 'Three ways to replay',
      html: `
<div class="tbl"><table><tr><th>What's recorded</th><th>What's live</th><th>What it's for</th></tr><tr><td>Model and tools</td><td>Your code</td><td>Finding faults in the <b>harness</b>: exactly the same input as yesterday</td></tr><tr><td>Tools only</td><td>The model</td><td>"Would the new rule have helped <b>here</b>?" Try it 50 times</td></tr><tr><td>Everything up to step 7</td><td>From step 7</td><td>Beginning right before the fault, without paying for the way there</td></tr></table></div>
`,
      examples: [
        { caption: 'Exactly the same again', code: `from spoke import Shop, Model, Agent, Script

RULES = "You are Pip. Today is 2027-01-04."
MESSAGE = "Can I come on Friday for a new chain? I am Lin Wei."
yesterday = Agent(Model(seed=0), RULES, Shop()).run(MESSAGE)

# 1. A recording: what did the model answer, what did the tools answer?
said = [{"name": c["name"], "input": c["input"]} for c in yesterday.calls] + [yesterday.text]
results = [m["content"] for m in yesterday.messages if m["role"] == "tool"]

# 2. Play it: the script speaks for the model, the list for the tools
def play(rules, model, tools):
    answers = iter(tools)
    return Agent(model, rules, Shop().tools(["find_customer", "part_stock", "free_slots", "book_repair"]),
                 run_tool=lambda name, i: next(answers)).run(MESSAGE)

again = play(RULES, Script(said), results)
print("yesterday:", [c["name"] for c in yesterday.calls], yesterday.text[:44])
print("replay:   ", [c["name"] for c in again.calls], again.text[:44])

# 3. Would the new rule have helped? From the same start, with live models
new = RULES + " Check the stock. If a part is missing, do not book."
for name, rules in (("old rule", RULES), ("new rule", new)):
    booked = 0
    for seed in range(100):
        shop = Shop()
        Agent(Model(seed=seed), rules, shop).run(MESSAGE)
        booked += len(shop.bookings) > 3
    print(f"{name}: booked without a chain in {booked} of 100")` }
      ]
    },
    {
      heading: 'When the replay leaves the track',
      html: `
<p>You've changed the harness, and suddenly it wants to call a tool that isn't next in the recording. Then a good replay <b>stops</b> and says so: "Step 4: expected <code>book_repair</code>, got <code>find_booking</code>". That isn't a fault of the replay. It's the information you were looking for: here, the new version does something different.</p>
<p>So look up recorded answers by <b>tool and input</b>, not just by order. And <b>never</b> let a replay reach through to the real tool because the recording has nothing suitable. Otherwise you'll book Lin in for a third time.</p>
`
    }
  ],
  exercises: [
    {
      id: 'replay-1',
      title: 'Which replay fits?',
      instructions: `<p>A run of 90 steps failed in step 84. You suspect the model there read a table wrongly.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everything recorded', why: 'Then the same mistake comes from the tape every time.' },
      { text: 'Run everything from the beginning, live', why: '83 steps paid for nothing, and you may never get to the same place.' },
      { text: 'Recorded up to step 83, then live, 20 times', why: 'You\'re right in front of the fault, and you see how often it happens.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why can\'t you simply try yesterday\'s fault again?', options: ['It\'s too late', 'The calendar, the tools and the model\'s answers are different today', 'The model remembers the mistake and avoids it when it\'s asked a second time'], answer: 1, explain: 'With a recording, all of that stays as it was.' },
    { q: 'In a replay, your new harness calls a tool that isn\'t on the tape. What should happen?', options: ['Call the real one, so that the run can go on without being interrupted', 'Give back an empty result', 'Stop, and show where the runs part'], answer: 2, explain: 'That\'s exactly what you wanted to know.' },
    { q: 'You want to know whether a new rule would have helped in this case. What\'s live?', options: ['The model, with the tools\' recorded answers, several times', 'Nothing', 'Only the supplier'], answer: 0, explain: 'Several times, because it varies.' }
  ],
  project:
  {
    id: 'replay-p',
    title: 'A cassette recorder for tools',
    instructions: `<p>Write the class <code>Recorder(real=None, tape=None)</code>. With <code>real</code> (a function <code>(name, input)</code>) it records: <code>run(name, input)</code> calls the real one, notes the call in the list <code>tape</code> as <code>{"name", "input", "result"}</code> and gives back the result. With <code>tape</code> it plays back: <code>run</code> looks for the first entry <b>not yet used</b> with the same name and the same input, marks it as used (without changing the tape itself) and gives back its result. If there isn't one, raise a <code>LookupError</code> whose text contains the name of the tool. While playing back, the real tool must never be called.</p>`,
    starter: `class Recorder:
    def __init__(self, real=None, tape=None):
        self.tape = []

    def run(self, name, input):
        return None

r = Recorder(real=lambda n, i: n.upper())
r.run("a", {"x": 1})
print(r.tape, Recorder(tape=r.tape).run("a", {"x": 1}))
`,
    hint: '<code>self.used = set()</code> with the positions already used. If <code>tape</code> isn\'t <code>None</code>, play back.',
    solution: `class Recorder:
    def __init__(self, real=None, tape=None):
        self.real, self.playing = real, tape is not None
        self.tape, self.used = tape if self.playing else [], set()

    def run(self, name, input):
        if not self.playing:
            result = self.real(name, input)
            self.tape.append({"name": name, "input": input, "result": result})
            return result
        for i, entry in enumerate(self.tape):
            if i not in self.used and (entry["name"], entry["input"]) == (name, input):
                self.used.add(i)
                return entry["result"]
        raise LookupError(f"Not on the tape: {name} {input}")

r = Recorder(real=lambda n, i: n.upper())
r.run("a", {"x": 1})
print(r.tape, Recorder(tape=r.tape).run("a", {"x": 1}))
`,
    tests: `def tape():
    n = []; r = Recorder(real=lambda a, i: n.append(1) or f"{a}{len(n)}"); [r.run("stock", {"p": 1}) for _ in range(2)]; r.run("book", {"d": 2}); return r.tape
test("Records", lambda: assert_equal(tape()[0], {"name": "stock", "input": {"p": 1}, "result": "stock1"}))
def play():
    p = Recorder(tape=tape()); assert_equal([p.run("book", {"d": 2}), p.run("stock", {"p": 1}), p.run("stock", {"p": 1})], ["book3", "stock1", "stock2"])
test("The same call twice: first answer, then second", play)
def off():
    calls = []; p = Recorder(real=lambda a, i: calls.append(a), tape=tape())
    try: p.run("book", {"d": 3}); assert_true(False)
    except LookupError as e: assert_true("book" in str(e))
    assert_equal(calls, [])
test("Off the track: stop, never the real tool", off)
def twice():
    t = tape(); Recorder(tape=t).run("book", {"d": 2}); assert_equal(Recorder(tape=t).run("book", {"d": 2}), "book3")
test("The tape can be played again", twice)
`
  }
});
