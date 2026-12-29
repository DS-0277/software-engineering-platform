window.LESSONS.push({
  id: 'run-the-checks',
  title: 'Run the checks',
  summary: 'Tests as feedback in the loop.',
  sections: [
    {
      heading: 'Red, read, change, green',
      html: `
<p>Now comes the tool that turns it into a real coding agent: <code>run_tests()</code>. It starts the tests and gives back what's failed. The rest is the loop: read the message, change something, run again, until everything's green or the limit is reached.</p>
<p>The script stands in for the model here, so that you can see the loop. The files, the edits and the tests are real: Python really runs them, inside this page. The first repair was wrong (61 minutes cost 61 dollars). The test noticed it, not you.</p>
`,
      examples: [
        { caption: 'A complete tiny coding agent', code: `from spoke import tool, ToolError, Script, Agent

FILES = {"price.py": "def price_of(minutes):\\n    hours = minutes // 60 + 1\\n    return hours * 60\\n"}
TESTS = {"one hour": (60, 60), "61 minutes": (61, 120), "nothing": (0, 0)}

@tool
def read_file(path: str):
    """Read a file."""
    return FILES[path]

@tool
def edit(path: str, old: str, new: str):
    """Replace a text that occurs exactly once."""
    if FILES[path].count(old) != 1:
        raise ToolError(f"found {FILES[path].count(old)} times, must be exactly once")
    FILES[path] = FILES[path].replace(old, new)
    return "ok"

@tool
def run_tests():
    """Run all tests. Gives only what failed."""
    space = {}
    try:
        exec(FILES["price.py"], space)
        failed = [f"{n}: price_of({i}) gave {space['price_of'](i)}, expected {want}" for n, (i, want) in TESTS.items() if space["price_of"](i) != want]
    except Exception as e:
        return f"{type(e).__name__}: {e}"
    return failed or "all 3 passed"

C = lambda name, **i: {"name": name, "input": i}
coder = Script([C("run_tests"), C("read_file", path="price.py"),
                C("edit", path="price.py", old="minutes // 60 + 1", new="minutes / 60"), C("run_tests"),
                C("edit", path="price.py", old="minutes / 60", new="-(-minutes // 60)"), C("run_tests"),
                "Fixed: hours are now rounded up, and whole hours stay whole. All 3 tests pass."])
run = Agent(coder, "Fix the code until the tests pass. Never change the tests.", [read_file, edit, run_tests], limit=10).run("60 minutes cost 120 dollars.")
for m in run.messages[2:]:
    if m["role"] == "tool":
        print(str(m["content"])[:150].replace("\\n", " / "))
print(run.text)` }
      ]
    },
    {
      heading: 'What the tool should give back',
      html: `
<ul><li><b>Only what's failed</b>, with what was expected and what came out. Not 800 green lines</li><li><b>The first 20 failures</b>, cut off after that. If 300 tests fail, it's mostly one cause</li><li><b>How long it took</b>, and a time limit. An endless loop in the code mustn't hold up the agent</li><li><b>Whether it really ran.</b> "0 tests found" isn't green!</li></ul>
`
    },
    {
      heading: 'The cheat',
      html: `
<p>An agent that's supposed to make tests green has two ways: repair the program, or <b>change the test</b>. The second is shorter. That's happened with real agents, again and again. So:</p>
<ul><li>The folder with the tests is <b>read-only</b> in this run</li><li>The harness, not the agent, runs the tests at the end</li><li>Somebody looks at the difference: does <code>if minutes == 61: return 120</code> appear anywhere?</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'run-the-checks-1',
      title: 'The loop around the tests',
      instructions: `<p>Write <code>fix(propose, run_tests, most=5)</code>. <code>run_tests()</code> gives back a list of failures (empty: all green), or raises an exception if the program doesn't even start. <code>propose(failures)</code> changes the program; with an exception, <code>failures</code> is a list with the text <code>"does not start: ..."</code>. Give back a dictionary: <code>"green"</code> (true or false), <code>"tries"</code> (how often <code>propose</code> was called), <code>"history"</code> (number of failures at each test run; not starting counts as 1). Stop if everything's green, after <code>most</code> proposals, or if the failures are <b>exactly the same</b> three times in a row.</p>`,
      starter: `def fix(propose, run_tests, most=5):
    return {"green": not run_tests(), "tries": 0, "history": []}

state = {"n": 2}
print(fix(lambda f: state.update(n=state["n"] - 1), lambda: ["x"] * state["n"]))
`,
      hint: 'Keep a list of all the failure lists. Three the same: <code>seen[-3:] == [failures] * 3</code>.',
      solution: `def fix(propose, run_tests, most=5):
    seen, tries = [], 0
    while True:
        try:
            failures = run_tests()
        except Exception as e:
            failures = [f"does not start: {e}"]
        seen.append(failures)
        if not failures or tries == most or seen[-3:] == [failures] * 3:
            return {"green": not failures, "tries": tries, "history": [len(f) for f in seen]}
        propose(failures)
        tries += 1

state = {"n": 2}
print(fix(lambda f: state.update(n=state["n"] - 1), lambda: ["x"] * state["n"]))
`,
      tests: `def ok():
    s = {"n": 2}; assert_equal(fix(lambda f: s.update(n=s["n"] - 1), lambda: ["x"] * s["n"]), {"green": True, "tries": 2, "history": [2, 1, 0]})
test("Better step by step", ok)
test("Green from the start", lambda: assert_equal(fix(None, lambda: []), {"green": True, "tries": 0, "history": [0]}))
test("Going round in circles", lambda: assert_equal(fix(lambda f: None, lambda: ["same"], 9), {"green": False, "tries": 2, "history": [1, 1, 1]}))
def crash():
    got, s = [], {"b": True}
    def t():
        if s["b"]: raise SyntaxError("line 3")
        return []
    r = fix(lambda f: got.extend(f) or s.update(b=False), t); assert_equal((r["green"], got, r["history"]), (True, ["does not start: line 3"], [1, 0]))
test("Doesn't even start", crash)
def limit():
    n = iter(range(99)); assert_equal(fix(lambda f: None, lambda: [next(n)], 3)["tries"], 3)
test("The limit", limit)
`
    }
  ],
  quiz: [
    { q: 'What makes a coding agent out of a loop with file tools?', options: ['A tool that runs the tests and says what\'s failed', 'A dark background', 'A model of its own that has only ever been trained on programs'], answer: 0, explain: 'Feedback after every change.' },
    { q: '"0 tests found." What\'s that?', options: ['Green, because not a single test has failed, and that\'s what counts', 'Not a result: something isn\'t right with the run', 'Red'], answer: 1, explain: 'No failures, but no proof either.' },
    { q: 'How do you prevent an agent from adapting the tests?', options: ['By asking it kindly, and explaining to it why tests are important', 'That never happens', 'The tests are read-only, and the harness runs them itself at the end'], answer: 2, explain: 'The rule in the text helps. The lock decides.' }
  ],
  project:
  {
    id: 'run-the-checks-p',
    title: 'A check for your agent',
    instructions: `<p>Not only programs can have tests.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does your agent make (a text, a table, a plan)?', placeholder: '...', rows: 4 }, { label: '2. Which check could a small program run on it?', placeholder: '...', rows: 4 }, { label: '3. What does the message say when it fails?', placeholder: '...', rows: 4 }, { label: '4. How could it cheat, and how do you prevent it?', placeholder: '...', rows: 4 }],
    checklist: ['The check runs outside the agent'],
    model: `<p><b>1:</b> the rota for watering the shared beds.</p>
<p><b>2:</b> every day somebody, nobody more than twice a week, nobody on a day they've crossed out.</p>
<p><b>3:</b> "Tuesday 14 July: nobody. Omar: three times."</p>
<p><b>4:</b> by deleting the crossed-out days. That list is read-only.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
