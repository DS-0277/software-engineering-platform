window.LESSONS.push({
  id: 'tools-from-code',
  title: 'Calling tools from code',
  summary: 'Letting the agent write a short script.',
  sections: [
    {
      heading: 'Forty steps for one sum',
      html: `
<p>"Which customers haven't been here for a year?" There are forty customers. With ordinary tools, that means forty calls, forty results in the context, and at the end the model does a calculation in its head. Three things it's bad at.</p>
<p>Instead, let the agent <b>write a short program</b> that calls the tools. The program runs in a safe place (Chapter 14), and only its result comes back.</p>
<p>Anthropic measured 37% fewer tokens in one of its own examples with this. How much you gain depends on the job: a great deal with loops and sums, nothing with a single lookup.</p>
`,
      examples: [
        { caption: 'The script that the agent would write', code: `from spoke import tokens
import json

def last_visit(customer):                                  # a tool, here pretended
    n = int(customer[2:])
    return {"customer": customer, "last": f"202{5 if n % 3 else 6}-0{1 + n % 9}-14", "work": "puncture", "price": 15, "note": "Paid by card. " * 6}

customers = [f"C-{i}" for i in range(1, 41)]

# with ordinary calls, all of this would land in the context:
print("forty results:", sum(tokens(last_visit(c)) for c in customers), "tokens")

# written as a program, only the last line does:
late = [c for c in customers if last_visit(c)["last"] < "2026-01-04"]
result = json.dumps({"not here for a year": len(late), "first five": late[:5]})
print("one result:   ", tokens(result), "tokens:", result)` }
      ]
    },
    {
      heading: 'When it\'s worth it',
      html: `
<div class="tbl"><table><tr><th>Good for a script</th><th>Better as single calls</th></tr><tr><td>Many similar lookups</td><td>One or two</td></tr><tr><td>Counting, adding up, comparing</td><td>Each result changes what you want next</td></tr><tr><td>Large results of which you need little</td><td>Results that have to be <i>understood</i></td></tr><tr><td>Reading</td><td>Changes that need somebody's yes</td></tr></table></div>
<p>And one thing is a must: the program runs <b>locked in</b>, can reach only the tools you've allowed, and has a time limit. Code from a model is code from a stranger.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tools-from-code-1',
      title: 'Reminders',
      instructions: `<p>"Write a friendly message to everyone who hasn't been here for a year." How should the agent do it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A script finds the names and prepares the texts, a person looks at the list, then they\'re sent', why: 'The loop is in the code, the decision with a person, and the sending can still be stopped.' },
      { text: 'One script: find them, write the texts, send them all', why: 'Fourteen messages go out before anyone has read one. If the filter is wrong, forty.' },
      { text: 'Forty single lookups, then fourteen messages', why: 'The lookups fill the context and cost a lot. A computer counts better.' }
    ],
      answer: 0
    },
    {
      id: 'tools-from-code-2',
      title: 'A pocket-sized runner',
      instructions: `<p>Write <code>run_script(code, tools, limit)</code>. It runs the text <code>code</code> with Python's <code>exec</code>. The script may use only the functions in the dictionary <code>tools</code>, plus <code>len</code>, <code>sum</code>, <code>sorted</code>, <code>min</code>, <code>max</code>, <code>range</code>. Whatever it puts into <code>result</code> is given back.</p>
<ul><li>If a tool is called more often than <code>limit</code> times in all, raise a <code>RuntimeError("too many calls")</code></li><li>If the script sets no <code>result</code>, give back <code>None</code></li></ul>
<p>(This is an exercise about the <i>idea</i>. <code>exec</code> alone is not a safe lock: Chapter 14 shows a real one.)</p>`,
      starter: `def run_script(code, tools, limit=100):
    space = {}
    exec(code, space)
    return space.get("result")

print(run_script("result = sum(price(i) for i in range(3))", {"price": lambda i: i * 10}))
`,
      hint: 'Wrap each tool in a function that counts. The allowed functions go into <code>{"__builtins__": {"len": len, ...}}</code>.',
      solution: `def run_script(code, tools, limit=100):
    count = [0]

    def counted(fn):
        def call(*a, **k):
            count[0] += 1
            if count[0] > limit:
                raise RuntimeError("too many calls")
            return fn(*a, **k)
        return call

    space = {"__builtins__": {"len": len, "sum": sum, "sorted": sorted, "min": min, "max": max, "range": range}}
    space.update({name: counted(fn) for name, fn in tools.items()})
    exec(code, space)
    return space.get("result")

print(run_script("result = sum(price(i) for i in range(3))", {"price": lambda i: i * 10}))
`,
      tests: `test("The script uses a tool", lambda: assert_equal(run_script("result = max(price(i) for i in range(4))", {"price": lambda i: i * 10}), 30))
test("Too many calls", lambda: assert_raises(RuntimeError, lambda: run_script("result = [p() for i in range(9)]", {"p": lambda: 1}, limit=5)))
test("open isn't there", lambda: assert_raises(NameError, lambda: run_script("result = open('x')", {})))
test("No result", lambda: assert_equal(run_script("x = 1", {}), None))
`
    }
  ],
  quiz: [
    { q: 'What\'s the gain when the agent writes a script instead of forty calls?', options: ['The forty results never enter the context, only the final one', 'The tools get faster', 'Models prefer to write code'], answer: 0, explain: 'And adding up is done by a computer, not by a model.' },
    { q: 'When are single calls better?', options: ['With forty lookups', 'When each result changes what\'s needed next', 'With large results'], answer: 1, explain: 'Then the model has to look at each one.' },
    { q: 'What does code need that a model has written?', options: ['A nice name', 'Comments', 'A locked room, few permissions and a time limit'], answer: 2, explain: 'Treat it like code from a stranger.' }
  ],
  project:
  {
    id: 'tools-from-code-p',
    title: 'Your forty calls',
    instructions: `<p>Find a question in your own work that needs many small lookups.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The question', placeholder: '...', rows: 4 }, { label: '2. How many calls would it be? What comes back each time?', placeholder: '...', rows: 4 }, { label: '3. The script in words, in three or four lines', placeholder: '...', rows: 4 }, { label: '4. What of it mustn\'t happen without a person?', placeholder: '...', rows: 4 }],
    checklist: ['The result is short enough to read out', 'Nothing in the script changes something without being asked'],
    model: `<p><b>1:</b> "Which plots haven't paid the fee yet?"</p>
<p><b>2:</b> 84 plots, each with name, address and history.</p>
<p><b>3:</b> go through all the plots, take the ones without a payment since March, count them, give back the numbers of the plots.</p>
<p><b>4:</b> the reminder letters. They're only prepared.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
