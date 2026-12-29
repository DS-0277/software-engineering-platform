window.LESSONS.push({
  id: 'openai-agents-sdk',
  title: 'OpenAI Agents SDK',
  summary: 'Agents, handoffs, guardrails, tracing.',
  sections: [
    {
      heading: 'Few words, short code',
      html: `
<p>The OpenAI Agents SDK is a light library for Python and TypeScript, with few ideas:</p>
<ul><li><b>Agent</b>: a name, instructions, tools</li><li><b>Runner</b>: the loop, with <code>max_turns</code> (10 if you don't say anything)</li><li><b>Handoff</b>: one agent passes the conversation on to another (Lesson 18.4)</li><li><b>Guardrail</b>: a check on the way in or out, which can stop the run</li><li><b>Session</b>: remembers the conversation, for instance in a small SQLite file</li><li><b>Tracing</b>: every run is recorded and can be looked at in the browser. It's <b>on</b> by default, and it goes to OpenAI: think about that with personal data</li></ul>
`
    },
    {
      heading: 'Handoff or helper?',
      html: `
<p>You know the difference from Lesson 18.4. With a <b>handoff</b>, Pip is out, and "Complaints" talks to the customer. With <b><code>agent.as_tool()</code></b>, "Complaints" is only asked, and Pip keeps the conversation. Both are one line here. The choice remains yours.</p>
<p>It works with other providers' models too, by way of adapters. A few features are for OpenAI models only.</p>
<p>Look at the third one: a real customer is stopped. A list of words is too crude for that, so usually a <b>small, cheap model</b> is asked. And that can be wrong as well: test it like everything else (Chapter 16).</p>
`,
      examples: [
        { caption: 'A guardrail is a second, small check', code: `def guardrail(text):
    """Runs beside the agent. Trips if the message has nothing to do with bicycles."""
    words = {"bike", "bicycle", "chain", "brake", "brakes", "tyre", "wheel", "repair", "booking", "puncture"}
    return not (words & set(text.lower().replace("?", "").replace(".", "").split()))

for text in ("My chain is making a noise.", "Write my homework about Napoleon.", "When can I collect it?"):
    print("stopped " if guardrail(text) else "through ", text)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'openai-agents-sdk-1',
      title: 'In and out',
      instructions: `<p>Write <code>run(agent, text, before, after)</code>. <code>before</code> and <code>after</code> are lists of <code>(name, check)</code>; <code>check(text)</code> gives back <code>True</code> if it trips. First the checks in <code>before</code> see the question, one after another. If one trips, the agent isn't asked at all: <code>{"stopped": "in: NAME", "text": None, "asked": False}</code>. Then <code>agent(text)</code> gives an answer, which goes through <code>after</code>. If one trips: <code>{"stopped": "out: NAME", "text": None, "asked": True}</code>. Otherwise <code>{"stopped": None, "text": answer, "asked": True}</code>. If a check itself raises an exception, that counts as tripped.</p>`,
      starter: `def run(agent, text, before, after):
    return {"stopped": None, "text": agent(text), "asked": True}

print(run(lambda t: "Your card is 4711", "hi", [], [("card number", lambda t: "card" in t)]))
`,
      hint: 'A helper function <code>tripped(checks, text)</code> gives the first name, or <code>None</code>.',
      solution: `def tripped(checks, text):
    for name, check in checks:
        try:
            bad = check(text)
        except Exception:
            bad = True
        if bad:
            return name

def run(agent, text, before, after):
    if name := tripped(before, text):
        return {"stopped": f"in: {name}", "text": None, "asked": False}
    answer = agent(text)
    if name := tripped(after, answer):
        return {"stopped": f"out: {name}", "text": None, "asked": True}
    return {"stopped": None, "text": answer, "asked": True}

print(run(lambda t: "Your card is 4711", "hi", [], [("card number", lambda t: "card" in t)]))
`,
      tests: `calls = []
A = lambda t: calls.append(t) or "Hello " + t
no, yes = ("never", lambda t: False), ("always", lambda t: True)
test("Through", lambda: assert_equal(run(A, "Noor", [no], [no]), {"stopped": None, "text": "Hello Noor", "asked": True}))
def early():
    calls.clear(); assert_equal(run(A, "x", [no, yes], []), {"stopped": "in: always", "text": None, "asked": False}); assert_equal(calls, [])
test("Stopped before the agent costs anything", early)
test("Stopped on the way out", lambda: assert_equal(run(A, "x", [], [yes, no]), {"stopped": "out: always", "text": None, "asked": True}))
test("A broken check doesn't let anything through", lambda: assert_equal(run(A, "x", [("broken", lambda t: 1 / 0)], [])["stopped"], "in: broken"))
`
    }
  ],
  quiz: [
    { q: 'What happens with a handoff?', options: ['Another agent takes over the conversation', 'The other one is only asked and reports back', 'The run ends'], answer: 0, explain: 'For just asking, there\'s <code>as_tool()</code>.' },
    { q: 'What do you have to think of with the built-in tracing?', options: ['Nothing at all: it costs nothing, and only you can see the runs on your computer', 'It\'s on by default and sends the runs to OpenAI', 'It slows down the computer'], answer: 1, explain: 'With personal data: switch it off or clean it first.' },
    { q: 'What\'s a guardrail?', options: ['A prettier name for the rules', 'A lock on a tool that only a person can open with a password of their own', 'A check beside the agent, on the way in or out, which can stop the run'], answer: 2, explain: 'The locks on the tools are needed all the same.' }
  ],
  project:
  {
    id: 'openai-agents-sdk-p',
    title: 'Your guardrails',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One check on the way in', placeholder: '...', rows: 4 }, { label: '2. One check on the way out', placeholder: '...', rows: 4 }, { label: '3. Who\'s stopped wrongly by it?', placeholder: '...', rows: 4 }, { label: '4. What does the customer read if it trips?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried it with ten harmless messages'],
    model: `<p><b>1:</b> does it concern the allotments?</p>
<p><b>2:</b> is there a phone number of another member in it?</p>
<p><b>3:</b> "When's the party?" It does concern the club.</p>
<p><b>4:</b> "I can only help with the allotments. Is it about that?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
