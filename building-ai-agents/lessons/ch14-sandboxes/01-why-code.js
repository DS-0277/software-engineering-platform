window.LESSONS.push({
  id: 'why-code',
  title: 'Why let it write code',
  summary: 'Sums, files and long chains of steps.',
  sections: [
    {
      heading: 'Four hundred receipts',
      html: `
<p>"What did we earn in December, by kind of work?" There are three ways for Pip to answer:</p>
<ol><li><b>Read and add up in its head.</b> 400 lines in the context, and one of the sums is wrong. Which one? Nobody knows</li><li><b>Call a tool, 400 times.</b> 400 steps, 400 results in the context</li><li><b>Write a program of ten lines</b> that does it, run it, and only read the result</li></ol>
<p>The third one is faster, cheaper and <b>right</b>. That's why agents get a tool <code>run_code</code>: with it, they can build any tool they're missing for themselves.</p>
`
    },
    {
      heading: 'When code is the better tool',
      html: `
<ul><li><b>Calculating</b>: sums, averages, dates</li><li><b>Files</b>: convert, merge, rename, clean up</li><li><b>Long chains</b>: "for each of the 60 customers, check whether ..." The loop runs in the program, and the 60 results in between never get into the context</li><li><b>Checking</b>: is this file valid? Do the numbers add up?</li></ul>
<p>And when it isn't: when one tool already does the job. <code>book_repair</code> is safer than a program that writes into the calendar.</p>
`,
      examples: [
        { caption: 'Two ways to the same sum', code: `from spoke import rng, tokens
import json

r = rng(7)
KINDS = [("puncture", 24), ("chain change", 48), ("brake service", 49), ("full service", 85)]
receipts = [dict(zip(("n", "work", "price"), (i, *KINDS[int(r() * 4)]))) for i in range(400)]

program = """
total = {}
for x in receipts:
    total[x["work"]] = total.get(x["work"], 0) + x["price"]
print(sum(total.values()), total)
"""
print("reading everything:", tokens(json.dumps(receipts)), "tokens")
print("the program:       ", tokens(program), "tokens")
exec(program, {"receipts": receipts})` }
      ],
      tip: 'With code, an agent can also call your tools: in a loop, ten at a time, filtering the results. Some call this "programmatic tool calling". Then only the final result gets into the context. But every call still has to pass through the gate from Lesson 13.3.'
    }
  ],
  exercises: [
    {
      id: 'why-code-1',
      title: 'Code or tool?',
      instructions: `<p>Noor wants an appointment on Friday. Pip has <code>run_code</code> and <code>book_repair</code>. What should it use?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both, one after the other', why: 'Then there are two appointments.' },
      { text: 'run_code, a program can do everything', why: 'Including writing past all the rules into the calendar.' },
      { text: 'book_repair', why: 'One action, checked, with a line in the trail.' }
    ],
      answer: 2
    },
    {
      id: 'why-code-2',
      title: 'The program as a tool',
      instructions: `<p>Write <code>run_code(program, data)</code>. Run <code>program</code> with <code>exec</code>. In it, the names in the dictionary <code>data</code> are available, and everything it prints is collected. Give back a dictionary: <code>{"ok": True, "out": text}</code>, or in case of an error <code>{"ok": False, "out": text so far, "error": "ZeroDivisionError: division by zero"}</code> (type and message). Cut <code>out</code> after 1000 characters.</p>
<p><b>Important:</b> this <code>run_code</code> has no walls at all. The program may do whatever your own program may do. In this page, that's harmless. On your computer, it isn't. The rest of this chapter is about the walls.</p>`,
      starter: `import io, contextlib

def run_code(program, data):
    exec(program, dict(data))
    return {"ok": True, "out": ""}

print(run_code("print(sum(prices))", {"prices": [24, 48]}))
`,
      hint: '<code>with contextlib.redirect_stdout(buffer):</code> sends everything printed into a <code>buffer = io.StringIO()</code>.',
      solution: `import io, contextlib

def run_code(program, data):
    buffer = io.StringIO()
    try:
        with contextlib.redirect_stdout(buffer):
            exec(program, dict(data))
    except Exception as e:
        return {"ok": False, "out": buffer.getvalue()[:1000], "error": f"{type(e).__name__}: {e}"}
    return {"ok": True, "out": buffer.getvalue()[:1000]}

print(run_code("print(sum(prices))", {"prices": [24, 48]}))
`,
      tests: `test("A result", lambda: assert_equal(run_code("print(sum(p))", {"p": [24, 48]}), {"ok": True, "out": "72\\n"}))
test("An error becomes a message", lambda: assert_equal(run_code("print('start')\\n1/0", {}), {"ok": False, "out": "start\\n", "error": "ZeroDivisionError: division by zero"}))
test("Not too much", lambda: assert_equal(len(run_code("print('x' * 5000)", {})["out"]), 1000))
def clean():
    d = {"p": 1}; run_code("p = 2\\nq = 3", d); assert_equal(d, {"p": 1})
test("The data stay as they were", clean)
`
    }
  ],
  quiz: [
    { q: 'Why does a program help with 400 receipts?', options: ['It\'s more beautiful', 'It calculates correctly, and only the result gets into the context', 'Models like programs better than tables, so they take more trouble with them'], answer: 1, explain: 'Reading costs tokens, and adding up in your head goes wrong.' },
    { q: 'When isn\'t <code>run_code</code> the right tool?', options: ['When calculating', 'When there are files in the job, because programs mustn\'t touch any files', 'When a fixed, checked tool already does exactly that'], answer: 2, explain: '<code>book_repair</code> knows the rules, a program written a second ago doesn\'t.' },
    { q: 'What\'s the problem with <code>exec</code> in your own program?', options: ['The code may do everything that your program may do', 'It\'s slow', 'It can\'t print anything, so nobody gets to see the result of the calculation'], answer: 0, explain: 'It\'s a tool without walls.' }
  ],
  project:
  {
    id: 'why-code-p',
    title: 'What would yours write programs for?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A question from your agent\'s work that\'s better calculated than read', placeholder: '...', rows: 4 }, { label: '2. The program in words, five lines at most', placeholder: '...', rows: 4 }, { label: '3. Something for which you\'d rather have a fixed tool, and why', placeholder: '...', rows: 4 }],
    checklist: ['In 1, only the result gets into the context'],
    model: `<p><b>1:</b> how much water did each plot use, compared with last year?</p>
<p><b>2:</b> read both lists, match by plot, calculate the difference, sort by size, print the first ten.</p>
<p><b>3:</b> saving a wish. One fixed action, checked and recorded.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
