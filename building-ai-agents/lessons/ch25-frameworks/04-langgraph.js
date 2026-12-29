window.LESSONS.push({
  id: 'langgraph',
  title: 'LangGraph',
  summary: 'Steps as a graph with save points.',
  sections: [
    {
      heading: 'Draw it, then run it',
      html: `
<p>In LangGraph, you don't describe an agent but a <b>drawing</b>: boxes (nodes) and arrows (edges), with a shared state that every box can read and add to. A box may be a model, a tool or simply a function. An arrow can depend on something: stock there? Then this way.</p>
<p>And after <b>every box, the state is saved</b>. That's the real reason why many choose it: runs that stop for days, go on after a crash, or are wound back to an earlier box.</p>
`
    },
    {
      heading: 'What stands out',
      html: `
<ul><li><b><code>interrupt(...)</code></b> stops in the middle of a box and hands you a question. Days later, <code>Command(resume=...)</code> gives the answer, and it goes on</li><li>When it does, <b>the box starts again from its beginning</b>. So don't put anything before <code>interrupt</code> that mustn't happen twice (Lesson 11.3)</li><li><b><code>thread_id</code></b> is the name of the run. Same name, same save points</li><li><code>InMemorySaver</code> forgets everything when the program ends. For real, there's one for Postgres</li><li>LangGraph works with any model. There's not a single one in this example!</li></ul>
<p>For simple agents, that's a lot of drawing. It pays off when the way itself matters: approvals, loops with conditions, long waits.</p>
<p>"check" ran only once. The second time, it went on where it had stopped.</p>
`,
      examples: [
        { caption: 'The idea in twenty lines', code: `from copy import deepcopy

class Graph:
    def __init__(self, nodes, next_node):
        self.nodes, self.next_node, self.saved = nodes, next_node, {}

    def run(self, thread, state=None):
        name, state = self.saved.get(thread, [("start", state)])[-1]
        history = self.saved.setdefault(thread, [("start", state)])
        while (name := self.next_node(name, state)) != "end":
            change = self.nodes[name](state)
            if change is None:                                    # it's waiting for something
                return f"waits before '{name}'"
            state = {**state, **change}
            history.append((name, deepcopy(state)))              # a save point after each box
            print("  done:", name)
        return state

answer = {}
g = Graph({"check": lambda s: {"stock": 6}, "ask": lambda s: answer.get("rosa") and {"ok": True}, "book": lambda s: {"booking": "B-201"}},
          lambda name, s: {"start": "check", "check": "ask" if s.get("stock") else "end", "ask": "book", "book": "end"}[name])
print(g.run("amara-7", {"part": "BP-02"}))
answer["rosa"] = "yes"                                           # two days later
print(g.run("amara-7"))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'langgraph-1',
      title: 'Back in time',
      instructions: `<p>Write the class <code>Saver</code>. <code>put(thread, step, state)</code> saves a <b>copy</b> of the state. <code>last(thread)</code> gives the last pair <code>(step, state)</code> or <code>None</code>. <code>history(thread)</code> gives a list of the step names. <code>fork(thread, step, new_thread, change)</code> makes a new thread: everything from the old one up to <b>and including</b> the last save point with the name <code>step</code>, with the state at this point changed by <code>change</code> (a dictionary that's laid over it). The old thread stays as it was. If there's no such step: <code>KeyError</code>.</p>`,
      starter: `class Saver:
    def __init__(self):
        self.threads = {}

    def put(self, thread, step, state):
        self.threads.setdefault(thread, []).append((step, state))

    def last(self, thread):
        return self.threads[thread][-1]

    def history(self, thread):
        return []

    def fork(self, thread, step, new_thread, change):
        pass

s = Saver()
s.put("a", "check", {"stock": 0})
s.put("a", "sorry", {"stock": 0, "answer": "none left"})
s.fork("a", "check", "b", {"stock": 6})
print(s.last("a"), s.last("b"))
`,
      hint: 'Find the last index with this name: <code>max(i for i, (name, _) in enumerate(list) if name == step)</code>. An empty <code>max</code> raises <code>ValueError</code>, so check first.',
      solution: `from copy import deepcopy

class Saver:
    def __init__(self):
        self.threads = {}

    def put(self, thread, step, state):
        self.threads.setdefault(thread, []).append((step, deepcopy(state)))

    def last(self, thread):
        points = self.threads.get(thread)
        return deepcopy(points[-1]) if points else None

    def history(self, thread):
        return [step for step, _ in self.threads.get(thread, [])]

    def fork(self, thread, step, new_thread, change):
        points = self.threads.get(thread, [])
        found = [i for i, (name, _) in enumerate(points) if name == step]
        if not found:
            raise KeyError(step)
        copy = deepcopy(points[:found[-1] + 1])
        copy[-1] = (step, {**copy[-1][1], **deepcopy(change)})
        self.threads[new_thread] = copy

s = Saver()
s.put("a", "check", {"stock": 0})
s.put("a", "sorry", {"stock": 0, "answer": "none left"})
s.fork("a", "check", "b", {"stock": 6})
print(s.last("a"), s.last("b"))
`,
      tests: `def base():
    s = Saver(); st = {"n": 1}; s.put("a", "x", st); st["n"] = 9; s.put("a", "y", {"n": 2}); s.put("a", "x", {"n": 3}); s.put("a", "z", {"n": 4}); return s
test("Saved as a copy", lambda: assert_equal((base().threads["a"][0], base().last("a")), (("x", {"n": 1}), ("z", {"n": 4}))))
test("Nothing there yet", lambda: assert_equal((Saver().last("q"), Saver().history("q")), (None, [])))
def fork():
    s = base(); s.fork("a", "x", "b", {"m": 7}); assert_equal((s.last("b"), s.history("b"), s.history("a")), (("x", {"n": 3, "m": 7}), ["x", "y", "x"], ["x", "y", "x", "z"])); s.put("b", "w", {}); assert_equal(len(s.history("a")), 4)
test("A branch from the last x", fork)
test("No such step", lambda: assert_raises(KeyError, lambda: base().fork("a", "nope", "b", {})))
`
    }
  ],
  quiz: [
    { q: 'What\'s the main reason for many to choose LangGraph?', options: ['It\'s short', 'The state is saved after every step, so runs can wait for days and go on', 'It comes with its own model that\'s been trained to plan in graphs'], answer: 1, explain: 'And because you can see the way as a drawing.' },
    { q: 'What happens in a box when it goes on after <code>interrupt</code>?', options: ['The box starts again from its beginning', 'It goes on in exactly the line after <code>interrupt</code>, as if nothing had happened', 'The whole graph starts again'], answer: 0, explain: 'So nothing before it that mustn\'t happen twice.' },
    { q: 'There\'s no language model in the example. Is that allowed?', options: ['No', 'Yes: a box can be any function. A model goes in only where one is needed', 'Only for tests'], answer: 1, explain: 'Much of a good agent is ordinary code.' }
  ],
  project:
  {
    id: 'langgraph-p',
    title: 'Draw your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The boxes', placeholder: '...', rows: 4 }, { label: '2. The arrows with conditions', placeholder: '...', rows: 4 }, { label: '3. Where does it wait for a person?', placeholder: '...', rows: 4 }, { label: '4. What mustn\'t happen twice, and in which box is it?', placeholder: '...', rows: 4 }],
    checklist: ['Each box does exactly one thing'],
    model: `<p><b>1:</b> read the enquiry, find free plots, ask Karin, offer, enter.</p>
<p><b>2:</b> no plot free: waiting list. Karin says no: a polite refusal.</p>
<p><b>3:</b> before the offer.</p>
<p><b>4:</b> the entry in the list. A box of its own, after the question.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
