window.LESSONS.push({
  id: 'changing-provider',
  title: 'Changing provider',
  summary: 'A thin layer of your own, and what never matches exactly.',
  sections: [
    {
      heading: 'A socket, not a wall',
      html: `
<p>Prices fall, new models appear every few weeks, and now and then a service is down for an afternoon. So you want to be able to change. For that, your agent shouldn't know which model it's talking to. It knows only <b>your own</b> <code>ask(rules, messages, tools)</code>, and behind it sits a small adapter for each provider.</p>
<p>An adapter does two things: it translates your messages into theirs, and their reply back into yours. Usually that's 40 to 80 lines.</p>
`
    },
    {
      heading: 'What an adapter can\'t level out',
      html: `
<ul><li><b>Behaviour.</b> The same rules, another model, other habits. One asks more, another acts sooner</li><li><b>Its own tools.</b> Web search or a sandbox at the provider exist only there</li><li><b>Thinking.</b> Notes from one model are usually worthless to another</li><li><b>Limits.</b> Length of the context, requests per minute, size of a schema</li></ul>
<p>So changing the <i>code</i> takes an hour. Changing the <i>model</i> takes a round of tests. Whoever has tests (Chapter 16) can change in a day. Whoever has none can't change at all, whatever the adapter looks like.</p>
`
    },
    {
      heading: 'Libraries for it',
      html: `
<p>There are ready-made layers that speak to many providers, and the frameworks of Chapter 25 bring their own. That's handy, but newest features arrive there later, and some don't know a new model yet when you'd like to try it. A thin layer of your own keeps you free, and you know what's in it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'changing-provider-1',
      title: 'Write an adapter',
      instructions: `<p>A made-up provider, "Nord", wants its messages differently: a list of <code>{"from": "human" | "bot" | "tool", "text": ...}</code>, and the rules as the first entry with <code>"from": "boss"</code>. Its reply is a dictionary like <code>{"say": "...", "wants": [{"what": "repair_status", "with": {"customer": "C-1"}}]}</code>.</p>
<p>Write <code>to_nord(rules, messages)</code> and <code>from_nord(answer)</code>. The second gives back <code>(text, calls)</code>, where calls is a list of <code>(name, input)</code>. If <code>wants</code> is missing, the list is empty.</p>`,
      starter: `def to_nord(rules, messages):
    return []

def from_nord(answer):
    return "", []

print(to_nord("You are Pip.", [{"role": "user", "content": "Ready?"}]))
print(from_nord({"say": "One moment.", "wants": [{"what": "repair_status", "with": {"customer": "C-1"}}]}))
`,
      hint: 'A dictionary translates the roles: <code>{"user": "human", "assistant": "bot", "tool": "tool"}</code>. For the reply, <code>answer.get("wants", [])</code>.',
      solution: `NAMES = {"user": "human", "assistant": "bot", "tool": "tool"}

def to_nord(rules, messages):
    return [{"from": "boss", "text": rules}] + [{"from": NAMES[m["role"]], "text": m["content"]} for m in messages]

def from_nord(answer):
    return answer.get("say", ""), [(w["what"], w["with"]) for w in answer.get("wants", [])]

print(to_nord("You are Pip.", [{"role": "user", "content": "Ready?"}]))
print(from_nord({"say": "One moment.", "wants": [{"what": "repair_status", "with": {"customer": "C-1"}}]}))
`,
      tests: `test("The rules come first", lambda: assert_equal(to_nord("R", [])[0], {"from": "boss", "text": "R"}))
test("All three roles are translated", lambda: assert_equal([m["from"] for m in to_nord("R", [{"role": "user", "content": "a"}, {"role": "assistant", "content": "b"}, {"role": "tool", "content": "c"}])], ["boss", "human", "bot", "tool"]))
test("Wishes come back in our form", lambda: assert_equal(from_nord({"say": "ok", "wants": [{"what": "x", "with": {"a": 1}}]}), ("ok", [("x", {"a": 1})])))
test("A reply without wishes", lambda: assert_equal(from_nord({"say": "Bye"}), ("Bye", [])))
`
    }
  ],
  quiz: [
    { q: 'What does an adapter do?', options: ['It makes sure that all the models give equally good answers to the same question', 'It translates your messages for a provider, and the reply back', 'It stores the conversation'], answer: 1, explain: 'It levels out the form, not the behaviour.' },
    { q: 'What takes longest when you change the model?', options: ['Checking whether the agent still behaves as it should', 'Writing the adapter', 'Signing the contract with the new provider and entering the new key everywhere'], answer: 0, explain: 'That\'s why tests are worth more than any layer in between.' },
    { q: 'Your agent uses the provider\'s own web search. What does that mean for changing?', options: ['Nothing at all', 'You can never change again', 'That part has to be replaced or rebuilt'], answer: 2, explain: 'Write such parts down, so that they don\'t surprise you.' }
  ],
  project:
  {
    id: 'changing-provider-p',
    title: 'If one is down, take the other',
    instructions: `<p>Write a class <code>Fallback</code> that behaves like a model. It gets a list of models. <code>ask(...)</code> tries them in order: if one raises an error, the next one is asked. If all of them fail, it raises <code>RuntimeError("no model answers")</code>. In <code>used</code>, it notes the position of the model that answered, for every request.</p>`,
    starter: `from spoke import Script, Shop, Agent

class Fallback:
    def __init__(self, models):
        self.models = models
        self.used = []

    def ask(self, rules="", messages=(), tools=()):
        return self.models[0].ask(rules=rules, messages=messages, tools=tools)

down = Script([ConnectionError("down"), ConnectionError("down")])
well = Script([{"name": "repair_status", "input": {"customer": "C-1"}}, "Ready. $85."])
model = Fallback([down, well])
print(Agent(model, tools=Shop()).run("Is it ready? I am C-1.").text, model.used)
`,
    hint: '<code>for i, m in enumerate(self.models): try: ... except Exception: continue</code>. <code>Script</code> is a model that says exactly what you wrote. An exception in its list is raised.',
    solution: `from spoke import Script, Shop, Agent

class Fallback:
    def __init__(self, models):
        self.models = models
        self.used = []

    def ask(self, rules="", messages=(), tools=()):
        for i, model in enumerate(self.models):
            try:
                reply = model.ask(rules=rules, messages=messages, tools=tools)
            except Exception:
                continue
            self.used.append(i)
            return reply
        raise RuntimeError("no model answers")

down = Script([ConnectionError("down"), ConnectionError("down")])
well = Script([{"name": "repair_status", "input": {"customer": "C-1"}}, "Ready. $85."])
model = Fallback([down, well])
print(Agent(model, tools=Shop()).run("Is it ready? I am C-1.").text, model.used)
`,
    tests: `def first():
    m = Fallback([Script(["a"]), Script(["b"])]); assert_equal((m.ask().text, m.used), ("a", [0]))
test("If the first one answers, the second isn't asked", first)
def second():
    m = Fallback([Script([OSError("x"), "back again"]), Script(["b"])]); m.ask(); assert_equal((m.ask().text, m.used), ("back again", [1, 0]))
test("The next request begins with the first one again", second)
test("If nobody answers, there's an error", lambda: assert_raises(RuntimeError, Fallback([Script([OSError("x")])]).ask))
`
  }
});
