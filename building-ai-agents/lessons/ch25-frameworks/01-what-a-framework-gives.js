window.LESSONS.push({
  id: 'what-a-framework-gives',
  title: 'What a framework gives you',
  summary: 'Time saved, and control given up.',
  sections: [
    {
      heading: 'You\'ve already built one',
      html: `
<p>Loop, tools, limits, records, asking, saving, helpers: that's a framework. Yours. The ones you can install do the same, with more corners rounded off. So this chapter won't confuse you. In each of them, you'll look for the six rooms from Lesson 3.7, and you'll find them.</p>
`
    },
    {
      heading: 'What you get, and what you give',
      html: `
<p>You get:</p>
<ul><li><b>The tedious things</b>: retries, streaming, several providers, saving, traces</li><li><b>Other people's mistakes.</b> Somebody has already stumbled over what you'd stumble over in March</li><li><b>A shared language</b> for a team</li></ul>
<p>You give:</p>
<ul><li><b>Sight.</b> What exactly was sent to the model? You always have to be able to see that. A framework that makes it difficult isn't a good one</li><li><b>Your own pace.</b> All of them release something new every week or two</li><li><b>Security, a little.</b> Every package brings others with it. In 2026, there were manipulated versions of well-known agent packages on PyPI, online for hours. So: fix the exact versions, and don't install anything that's younger than a few days</li></ul>
`,
      tip: 'Everything in this chapter was checked in December 2026. The Python code has been loaded with the real packages, the TypeScript code has been through the real type checker. The runs you see are <b>prepared and shortened</b>: to really run them, you need your own computer and a key.'
    },
    {
      heading: 'When you need none',
      html: `
<p>For one agent with five tools and one provider, a hundred lines of your own are often easier than a framework: easier to read, to test, to explain. Take one when you notice you're rebuilding the third thing it could already do.</p>
<p>The days are guesses for a small project. What they show isn't: a framework saves time on the <b>harness</b>. Tests, tool descriptions and the rules of your business stay with you, and that's the larger half of what makes an agent good.</p>
`,
      examples: [
        { caption: 'Where would the time go?', code: `TASKS = {"loop and tools": (1, 0.2), "ask a person, go on later": (4, 0.5), "retry and take over after a crash": (6, 1), "traces in a viewer": (3, 0.3),
         "second provider": (2, 0.1), "test tasks and graders": (8, 7), "good tool descriptions": (5, 5), "rules for your business": (6, 6)}
own = sum(a for a, _ in TASKS.values())
framework = sum(b for _, b in TASKS.values()) + 3                     # 3 days to get to know it
print(f"days, all your own: {own}   with a framework: {framework:.0f}\\n")
for name, (a, b) in sorted(TASKS.items(), key=lambda x: x[1][0] - x[1][1]):
    print(f"{name:36}{'saves ' + str(round(a - b, 1)) + ' days' if a - b > 0.5 else 'saves hardly anything'}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'what-a-framework-gives-1',
      title: 'Can you see what\'s sent?',
      instructions: `<p>Whichever framework you take: put a transparent layer in front of the model that writes everything down. Write <code>watched(ask, log)</code>. It gives back a function that you call exactly like <code>ask</code> (any arguments, by position and by name). Each call appends a dictionary to <code>log</code>: <code>"in"</code>: <code>{"args": a list, "kwargs": a dictionary}</code>, <code>"out"</code>: the result, <code>"error"</code>: <code>None</code> or the text <code>"ErrorName: message"</code>. If <code>ask</code> raises an exception, it's written down (<code>"out"</code> is then <code>None</code>) <b>and raised again</b>. The log must not change if the caller later changes the list of messages.</p>`,
      starter: `def watched(ask, log):
    return ask

log = []
fake = watched(lambda messages, model="big": "Hello!", log)
history = ["hi"]
fake(history, model="small")
history.append("later")
print(log)
`,
      hint: '<code>copy.deepcopy(...)</code> at the moment of the call.',
      solution: `import copy

def watched(ask, log):
    def call(*args, **kwargs):
        entry = {"in": {"args": copy.deepcopy(list(args)), "kwargs": copy.deepcopy(kwargs)}, "out": None, "error": None}
        log.append(entry)
        try:
            result = ask(*args, **kwargs)
        except Exception as e:
            entry["error"] = f"{type(e).__name__}: {e}"
            raise
        entry["out"] = copy.deepcopy(result)
        return result
    return call

log = []
fake = watched(lambda messages, model="big": "Hello!", log)
history = ["hi"]
fake(history, model="small")
history.append("later")
print(log)
`,
      tests: `def normal():
    log, h = [], ["hi"]; f = watched(lambda m, model="big": {"n": len(m)}, log); r = f(h, model="small"); h.append("x"); r["n"] = 9
    assert_equal(log, [{"in": {"args": [["hi"]], "kwargs": {"model": "small"}}, "out": {"n": 1}, "error": None}])
test("Written down as it was", normal)
def bad():
    log = []
    def ask(m): raise TimeoutError("30 s")
    assert_raises(TimeoutError, lambda: watched(ask, log)("a")); assert_equal((log[0]["out"], log[0]["error"]), (None, "TimeoutError: 30 s"))
test("Errors are written down and passed on", bad)
def two():
    log = []; f = watched(lambda x: x, log); f(1); f(2); assert_equal([e["out"] for e in log], [1, 2])
test("One entry per call", two)
`
    }
  ],
  quiz: [
    { q: 'What does a framework mostly save you?', options: ['Work on the harness: retries, saving, traces, several providers', 'Testing', 'Thinking about good tools'], answer: 0, explain: 'What makes an agent good for your purpose stays with you.' },
    { q: 'What do you always have to be able to see in a framework?', options: ['Its logo', 'Exactly what\'s sent to the model', 'Who wrote it, and how many other companies are using it at the moment'], answer: 1, explain: 'Otherwise you\'re looking for mistakes in the dark.' },
    { q: 'One agent, five tools, one provider. What first?', options: ['Your own hundred lines are often enough', 'The biggest framework, so that you never have to change when it grows', 'Three frameworks at once'], answer: 0, explain: 'Take one when it would save you the third rebuild.' }
  ],
  project:
  {
    id: 'what-a-framework-gives-p',
    title: 'Do you need one?',
    instructions: `<p>For your own agent:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What have you had to rebuild up to now?', placeholder: '...', rows: 4 }, { label: '2. Which three things would a framework take off you?', placeholder: '...', rows: 4 }, { label: '3. What would remain with you?', placeholder: '...', rows: 4 }, { label: '4. How would you see what\'s sent to the model?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve also considered "none"'],
    model: `<p><b>1:</b> loop, asking, saving in a file.</p>
<p><b>2:</b> going on after a crash, traces, a second provider.</p>
<p><b>3:</b> the rules of the allotment club, the tests, good descriptions.</p>
<p><b>4:</b> with a layer in front of the model that writes everything down.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
