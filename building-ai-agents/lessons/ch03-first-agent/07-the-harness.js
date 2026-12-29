window.LESSONS.push({
  id: 'the-harness',
  title: 'Tidying it into a harness',
  summary: 'Separate model, tools, rules, limits and records.',
  sections: [
    {
      heading: 'What\'s the thing around the loop called?',
      html: `
<p>Everything around the model is called the <b>harness</b>: the loop, the tools, the limits, the records. Good models with a poor harness do poor work. And while models are exchanged every few months, your harness stays.</p>
<p>A tidy one has six rooms with doors between them:</p>
<div class="tbl"><table><tr><th>Room</th><th>Its question</th></tr><tr><td><b>Model</b></td><td>Who does the thinking?</td></tr><tr><td><b>Tools</b></td><td>What can it do?</td></tr><tr><td><b>Rules</b></td><td>What holds always?</td></tr><tr><td><b>Context</b></td><td>What does it see this time?</td></tr><tr><td><b>Limits</b></td><td>What must never happen?</td></tr><tr><td><b>Record</b></td><td>What happened?</td></tr></table></div>
`
    },
    {
      heading: 'Small, separate parts',
      html: `
<p>You'll notice whether it's tidy by one question: <b>can you exchange a part without touching the others?</b> Another model for a test. Another set of tools for a second workshop. A record that goes into a file and not to the screen.</p>
<p>Rules are a function here, because the date changes. Limits are a list, so you can add one without touching the loop. And whoever wants to record writes their own <code>on_event</code>.</p>
`,
      examples: [
        { caption: 'A harness with exchangeable parts', code: `from spoke import Shop, Model, Script

class Harness:
    def __init__(self, model, rules, tools, limits=(), on_event=print):
        self.model, self.rules, self.tools = model, rules, tools
        self.limits, self.on_event = limits, on_event

    def run(self, task):
        messages, state = [{"role": "user", "content": task}], {"steps": 0, "cost": 0.0}
        while True:
            for limit in self.limits:                              # what must never happen
                if reason := limit(state):
                    self.on_event({"type": "stopped", "reason": reason})
                    return None
            reply = self.model.ask(rules=self.rules(), messages=messages, tools=self.tools.tools())
            state["steps"] += 1
            state["cost"] += reply.cost
            messages.append(reply.message())
            if not reply.calls:
                self.on_event({"type": "answer", "text": reply.text})
                return reply.text
            for call in reply.calls:
                result = self.tools.run(call.name, call.input)
                self.on_event({"type": "tool", "name": call.name})
                messages.append({"role": "tool", "id": call.id, "content": result})

def max_steps(n):
    return lambda state: f"{n} steps" if state["steps"] >= n else None

def max_cost(dollars):
    return lambda state: f"\${dollars}" if state["cost"] >= dollars else None

shop = Shop()
pip = Harness(Model(seed=1), lambda: f"You are Pip. Today is {shop.today}.", shop, [max_steps(8), max_cost(0.05)])
pip.run("Do you have brake pads?")

print("\\nThe same harness with a tiny budget:")
Harness(Model(seed=1), lambda: "You are Pip.", shop, [max_cost(0.001)]).run("Do you have brake pads?")` }
      ]
    },
    {
      heading: 'Do I have to build this myself?',
      html: `
<p>No. In Chapter 25, frameworks will do it for you. But then you'll know what they do, where to look when something's stuck, and what you can do without. Many teams stay with a loop of their own: it's a page of code, and nobody changes it behind their back.</p>
`
    }
  ],
  exercises: [
    {
      id: 'the-harness-1',
      title: 'From the question to the answer',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The harness builds the request from rules, tools and messages', 'The model replies with a wish for a tool', 'The limits are checked', 'The tool runs, and its result is written into the messages', 'The record gets an event', 'The model replies without a wish, and the answer goes out']
    }
  ],
  quiz: [
    { q: 'What is a harness?', options: ['A special model that has been trained to run tools for other models', 'Everything around the model: loop, tools, rules, context, limits, record', 'A test program'], answer: 1, explain: 'Models come and go. The harness is what you own.' },
    { q: 'How do you notice that a harness is tidy?', options: ['It has many files', 'It uses a well-known framework, and all of its files have the names from the manual', 'One part can be exchanged without touching the others'], answer: 2, explain: 'That also makes it testable: for a test, you put a script in the place of the model.' },
    { q: 'Why are the limits checked in code and not only written into the rules?', options: ['A model follows rules most of the time, code every time', 'It\'s shorter', 'Models can\'t read numbers'], answer: 0, explain: 'Rules guide. Code guarantees.' }
  ],
  project:
  {
    id: 'the-harness-p',
    title: 'Your own harness',
    instructions: `<p>Build <code>Harness(model, rules, tools, limit=8)</code> with a method <code>run(task)</code>. It gives back a dictionary with <code>text</code>, <code>end</code> (<code>"answer"</code>, <code>"limit"</code> or <code>"loop"</code>), <code>steps</code> and <code>events</code>. It has to:</p>
<ul><li>run all calls of a reply</li><li>turn a <code>ToolError</code> into a result with <code>"error": True</code>, and go on</li><li>end with <code>"loop"</code> as soon as the same call (name and input) comes for the third time in a row. The third one isn't run any more</li><li>collect an event for every call: <code>{"type": "tool", "name": ..., "ok": True or False}</code></li></ul>`,
    starter: `from spoke import Shop, Model, Script, ToolError

class Harness:
    def __init__(self, model, rules, tools, limit=8):
        self.model, self.rules, self.tools, self.limit = model, rules, tools, limit

    def run(self, task):
        return {"text": "", "end": "answer", "steps": 0, "events": []}

print(Harness(Model(seed=3), "You are Pip.", Shop()).run("Can I come tomorrow for a puncture? I am Petra Novak."))
`,
    hint: 'Begin with your loop from Lesson 3.1. Then add a list <code>recent</code> with <code>(call.name, call.input)</code>, and compare the last three before you run a call.',
    solution: `from spoke import Shop, Model, Script, ToolError

class Harness:
    def __init__(self, model, rules, tools, limit=8):
        self.model, self.rules, self.tools, self.limit = model, rules, tools, limit

    def run(self, task):
        messages, events, recent = [{"role": "user", "content": task}], [], []

        def done(text, end, step):
            return {"text": text, "end": end, "steps": step, "events": events}

        for step in range(1, self.limit + 1):
            reply = self.model.ask(rules=self.rules, messages=messages, tools=self.tools.tools())
            messages.append(reply.message())
            if not reply.calls:
                return done(reply.text, "answer", step)
            for call in reply.calls:
                recent.append((call.name, call.input))
                if len(recent) >= 3 and recent[-1] == recent[-2] == recent[-3]:
                    return done("", "loop", step)
                message = {"role": "tool", "id": call.id}
                try:
                    message["content"] = self.tools.run(call.name, call.input)
                except ToolError as error:
                    message.update(content=str(error), error=True)
                events.append({"type": "tool", "name": call.name, "ok": "error" not in message})
                messages.append(message)
        return done("", "limit", self.limit)

print(Harness(Model(seed=3), "You are Pip.", Shop()).run("Can I come tomorrow for a puncture? I am Petra Novak."))
`,
    tests: `S = lambda day: {"name": "free_slots", "input": {"day": day}}
test("An answer", lambda: assert_equal(Harness(Script(["Hi"]), "", Shop()).run("x"), {"text": "Hi", "end": "answer", "steps": 1, "events": []}))
def err():
    m = Script([S("Friday"), "Sorry."]); r = Harness(m, "", Shop()).run("x")
    assert_equal((r["end"], r["events"]), ("answer", [{"type": "tool", "name": "free_slots", "ok": False}])); assert_equal(m.seen[1]["messages"][-1].get("error"), True)
test("An error goes back to the model, and it goes on", err)
def loop():
    s = Shop(); r = Harness(Script([S("2027-01-08")] * 6), "", s).run("x"); assert_equal((r["end"], len(s.calls)), ("loop", 2))
test("The third equal call is no longer run", loop)
test("Different calls aren't a loop", lambda: assert_equal(Harness(Script([S("2027-01-08"), S("2027-01-09"), S("2027-01-08"), S("2027-01-09"), "ok"]), "", Shop()).run("x")["end"], "answer"))
test("The limit holds", lambda: assert_equal(Harness(Script([S("2027-01-08"), S("2027-01-09")] * 5), "", Shop(), limit=4).run("x")["end"], "limit"))
def two():
    s = Shop(); Harness(Script([[S("2027-01-08"), S("2027-01-09")], "ok"]), "", s).run("x"); assert_equal(len(s.calls), 2)
test("Two calls in one reply", two)
`
  }
});
