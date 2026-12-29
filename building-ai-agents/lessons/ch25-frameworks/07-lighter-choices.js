window.LESSONS.push({
  id: 'lighter-choices',
  title: 'Pydantic AI, Mastra and the AI SDK',
  summary: 'Lighter choices for Python and TypeScript.',
  sections: [
    {
      heading: 'Three that you\'ll meet often',
      html: `
<ul><li><b>Pydantic AI</b> (Python): from the makers of Pydantic. Its speciality: <b>answers with a fixed shape.</b> You describe a class, and you get an object of this class, checked. If it doesn't fit, the model gets the error message and tries again</li><li><b>AI SDK</b> (TypeScript, by Vercel): the most widespread way to bring models and agents into <b>web pages</b>. The loop is called <code>ToolLoopAgent</code>, and streaming to the browser is included</li><li><b>Mastra</b> (TypeScript): more of a complete kit: agents, workflows that can wait, memory, tests, and a local page for trying things out</li></ul>
`
    },
    {
      heading: 'Which one when?',
      html: `
<div class="tbl"><table><tr><th></th><th>Language</th><th>Particularly good at</th></tr><tr><td><b>Pydantic AI</b></td><td>Python</td><td>Checked answers, many providers, long runs with Temporal, DBOS and others</td></tr><tr><td><b>AI SDK</b></td><td>TypeScript</td><td>Agents inside a web app, streaming to the page</td></tr><tr><td><b>Mastra</b></td><td>TypeScript</td><td>Agents with workflows, memory and tests from one source</td></tr></table></div>
<p>You know this pattern from Lesson 4.4: a clear error message, one more try. Pydantic AI does it by itself.</p>
`,
      examples: [
        { caption: 'An answer with a fixed shape', code: `from spoke import Script

SHAPE = {"part": str, "quantity": int}

def check(answer):
    if not isinstance(answer, dict):
        return "Answer with an object."
    for key, kind in SHAPE.items():
        if key not in answer:
            return f"{key} is missing"
        if not isinstance(answer[key], kind):
            return f"{key} must be {kind.__name__}, not {type(answer[key]).__name__}"

tries = iter([{"part": "BP-02"}, {"part": "BP-02", "quantity": "two"}, {"part": "BP-02", "quantity": 2}])     # what a model might answer
for n, answer in enumerate(tries, 1):
    problem = check(answer)
    print(n, answer, "|", problem or "fits")
    if not problem:
        break` }
      ]
    }
  ],
  exercises: [
    {
      id: 'lighter-choices-1',
      title: 'Until it fits',
      instructions: `<p>Write <code>ask_until(model, question, check, tries=3)</code>. <code>model(messages)</code> gives back an answer, <code>check(answer)</code> a text with the problem or <code>None</code>. <code>messages</code> is a list of texts: first the question, then for each failed try the texts <code>"answer: ..."</code> (with the answer) and <code>"problem: ..."</code>. Give back the first answer that fits. After <code>tries</code> tries, <code>ValueError</code> with the last problem in its text. The list you pass on must be a new one each time.</p>`,
      starter: `def ask_until(model, question, check, tries=3):
    return model([question])

answers = iter(["two", 2])
print(ask_until(lambda m: next(answers), "How many?", lambda a: None if isinstance(a, int) else "must be a number"))
`,
      hint: '<code>model(list(messages))</code> passes on a copy.',
      solution: `def ask_until(model, question, check, tries=3):
    messages = [question]
    for _ in range(tries):
        answer = model(list(messages))
        problem = check(answer)
        if problem is None:
            return answer
        messages += [f"answer: {answer}", f"problem: {problem}"]
    raise ValueError(f"No fitting answer after {tries} tries: {problem}")

answers = iter(["two", 2])
print(ask_until(lambda m: next(answers), "How many?", lambda a: None if isinstance(a, int) else "must be a number"))
`,
      tests: `num = lambda a: None if isinstance(a, int) else "must be a number"
def second():
    seen, it = [], iter(["two", 2]); assert_equal(ask_until(lambda m: seen.append(m) or next(it), "How many?", num), 2)
    assert_equal(seen, [["How many?"], ["How many?", "answer: two", "problem: must be a number"]])
test("The second try knows the problem", second)
def never():
    n = []
    try: ask_until(lambda m: n.append(1) or "x", "?", num, 2); assert_true(False)
    except ValueError as e: assert_true("must be a number" in str(e)); assert_equal(len(n), 2)
test("Not endlessly", never)
`
    }
  ],
  quiz: [
    { q: 'What\'s special about Pydantic AI?', options: ['You describe a class, and get a checked object of this class', 'It only works in the browser and draws a form for each class that you describe', 'It has its own model'], answer: 0, explain: 'If it doesn\'t fit, the model gets the error and tries again.' },
    { q: 'You\'re building a web app in TypeScript with a chat that streams. What\'s obvious?', options: ['Semantic Kernel', 'The AI SDK', 'AutoGen'], answer: 1, explain: 'Streaming to the page is its home ground.' },
    { q: 'What do you do if the answer doesn\'t have the right shape?', options: ['Use it anyway and fill the missing fields with something that\'s probably right', 'Start from scratch in silence', 'Tell the model exactly what doesn\'t fit, and let it try again, a limited number of times'], answer: 2, explain: 'The same as with tool errors.' }
  ],
  project:
  {
    id: 'lighter-choices-p',
    title: 'A fixed shape',
    instructions: `<p>An answer from your agent that a program goes on working with.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Its fields and types', placeholder: '...', rows: 4 }, { label: '2. Which rule can\'t be seen from the types?', placeholder: '...', rows: 4 }, { label: '3. The error message for it', placeholder: '...', rows: 4 }, { label: '4. What happens after the third failed try?', placeholder: '...', rows: 4 }],
    checklist: ['The program never sees an unchecked answer'],
    model: `<p><b>1:</b> <code>plot: int</code>, <code>litres: int</code>, <code>day: date</code>.</p>
<p><b>2:</b> the plot number is between 1 and 61, and not 13.</p>
<p><b>3:</b> "There's no plot 13. There are 1 to 61 without 13."</p>
<p><b>4:</b> Karin gets the photo.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
