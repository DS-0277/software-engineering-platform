window.LESSONS.push({
  id: 'seeing-every-step',
  title: 'Seeing every step',
  summary: 'Traces and shared names for them.',
  sections: [
    {
      heading: 'A run as a drawing',
      html: `
<p>The record from Chapter 3 is a list. It's better as a <b>trace</b>: each action is a bar with a beginning and an end, and bars lie inside other bars. Such a bar is called a <b>span</b>.</p>
<ul><li><code>invoke_agent Pip</code> (12.4 s)</li></ul>
<p>  - <code>chat mid</code> (2.1 s)   - <code>execute_tool part_stock</code> (0.1 s)   - <code>chat mid</code> (3.0 s)   - <code>execute_tool book_repair</code> (6.2 s)</p>
<p>One look, and you can see: it isn't the model that's slow, it's the calendar.</p>
`
    },
    {
      heading: 'Names that everybody understands',
      html: `
<p>These names aren't invented. <b>OpenTelemetry</b> is the common standard for traces of all kinds, and it has a chapter for AI: <code>invoke_agent</code>, <code>chat</code>, <code>execute_tool</code>, with fixed fields such as <code>gen_ai.request.model</code> and <code>gen_ai.usage.input_tokens</code>. If you use them, your traces fit into any of the well-known viewers, and you can change it without rebuilding anything.</p>
<p>(Checked in December 2026: these names are still marked "in development". Small things can still change. All the same, better to use them than your own.)</p>
`
    },
    {
      heading: 'What goes in, and what doesn\'t',
      html: `
<ul><li><b>Always</b>: duration, tokens, model, version of the rules, tool names, error, result of the run</li><li><b>Only on purpose</b>: the texts. They contain names, addresses, complaints. The standard leaves them <b>out</b> too, unless you switch them on. Clean them first, store them for a short time (Lesson 13.6)</li><li><b>A number that connects everything</b>: the run number, also in what the calendar writes down</li></ul>
`,
      examples: [
        { caption: 'Spans, written by yourself', code: `from contextlib import contextmanager

clock, spans, stack = [0.0], [], []

@contextmanager
def span(name, **fields):
    s = {"id": len(spans) + 1, "parent": stack[-1] if stack else None, "name": name, "start": clock[0], **fields}
    spans.append(s); stack.append(s["id"])
    try:
        yield s
    except Exception as e:
        s["error"] = type(e).__name__
        raise
    finally:
        stack.pop(); s["seconds"] = round(clock[0] - s["start"], 1)

def wait(seconds):
    clock[0] += seconds                                   # a pretend clock

with span("invoke_agent Pip", run="R-77"):
    with span("chat mid", input_tokens=2104, output_tokens=61): wait(2.1)
    with span("execute_tool part_stock"): wait(0.1)
    with span("chat mid", input_tokens=2230, output_tokens=48): wait(1.9)
    with span("execute_tool book_repair"): wait(6.2)

for s in spans:
    print(f"{'  ' if s['parent'] else ''}{s['name']:28}{s['seconds']:5} s  {'.' * round(s['start'] * 2)}{'#' * max(1, round(s['seconds'] * 2))}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'seeing-every-step-1',
      title: 'A tree out of spans',
      instructions: `<p>Write <code>outline(spans)</code>. Each span has <code>"id"</code>, <code>"parent"</code> (number or <code>None</code>), <code>"name"</code>, <code>"start"</code>, <code>"seconds"</code>, possibly <code>"error"</code>. Give back a list of lines: each span below its parent, indented by two spaces per level, brothers and sisters by <code>start</code>. A line: <code>"NAME 2.1s"</code>, with an error <code>"NAME 2.1s ! TimeoutError"</code>. Spans whose parent isn't in the list (it got lost) count as the top level.</p>`,
      starter: `def outline(spans):
    return [f"{s['name']} {s['seconds']}s" for s in spans]

S = [{"id": 2, "parent": 1, "name": "chat mid", "start": 0.0, "seconds": 2.1}, {"id": 1, "parent": None, "name": "invoke_agent Pip", "start": 0.0, "seconds": 9.9}]
print("\\n".join(outline(S)))
`,
      hint: 'A function <code>walk(parent, depth)</code> that calls itself for each child.',
      solution: `def outline(spans):
    ids, lines = {s["id"] for s in spans}, []
    def walk(parent, depth):
        children = [s for s in spans if (s["parent"] if s["parent"] in ids else None) == parent]
        for s in sorted(children, key=lambda s: s["start"]):
            error = f" ! {s['error']}" if s.get("error") else ""
            lines.append(f"{'  ' * depth}{s['name']} {s['seconds']}s{error}")
            walk(s["id"], depth + 1)
    walk(None, 0)
    return lines

S = [{"id": 2, "parent": 1, "name": "chat mid", "start": 0.0, "seconds": 2.1}, {"id": 1, "parent": None, "name": "invoke_agent Pip", "start": 0.0, "seconds": 9.9}]
print("\\n".join(outline(S)))
`,
      tests: `P = lambda i, p, n, st, sec=1, **k: {"id": i, "parent": p, "name": n, "start": st, "seconds": sec, **k}
test("Indented and in order", lambda: assert_equal(outline([P(3, 1, "c", 5), P(2, 1, "b", 1), P(1, None, "a", 0), P(4, 2, "d", 2)]), ["a 1s", "  b 1s", "    d 1s", "  c 1s"]))
test("Errors are visible", lambda: assert_equal(outline([P(1, None, "a", 0, 2.5, error="TimeoutError")]), ["a 2.5s ! TimeoutError"]))
test("A lost parent", lambda: assert_equal(outline([P(5, 99, "x", 3), P(1, None, "a", 0)]), ["a 1s", "x 1s"]))
`
    }
  ],
  quiz: [
    { q: 'What\'s a span?', options: ['One action with a beginning and an end, inside a trace', 'A mistake', 'A kind of model that\'s especially good at measuring times and costs'], answer: 0, explain: 'A trace consists of spans inside one another.' },
    { q: 'Why use the names from OpenTelemetry instead of your own?', options: ['They\'re shorter', 'Many viewers understand them, and you can change the viewer', 'It\'s required by law as soon as more than one person uses the agent'], answer: 1, explain: '<code>invoke_agent</code>, <code>chat</code>, <code>execute_tool</code>.' },
    { q: 'What doesn\'t belong in a trace without further thought?', options: ['The duration of the single steps, because it shows how slow the tools are', 'The model', 'The texts of the customers'], answer: 2, explain: 'Leave them out, or clean them and delete them soon.' }
  ],
  project:
  {
    id: 'seeing-every-step-p',
    title: 'Your traces',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which spans does a run of yours have?', placeholder: '...', rows: 4 }, { label: '2. Which fields does each one have?', placeholder: '...', rows: 4 }, { label: '3. Which texts do you leave out?', placeholder: '...', rows: 4 }, { label: '4. Which question should a trace answer in ten seconds?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve measured one real run and been surprised by something'],
    model: `<p><b>1:</b> <code>invoke_agent</code>, three times <code>chat</code>, <code>execute_tool read_photo</code>, <code>execute_tool enter</code>.</p>
<p><b>2:</b> duration, tokens, version of the rules, plot number.</p>
<p><b>3:</b> the photo and the name.</p>
<p><b>4:</b> "Why did this one take 90 seconds?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
