window.LESSONS.push({
  id: 'who-answers',
  title: 'Who answers for mistakes',
  summary: 'Promises made by an agent, and records.',
  sections: [
    {
      heading: '"That wasn\'t us, that was the AI"',
      html: `
<p>That doesn't work. Whoever puts an agent on their website speaks through it.</p>
`
    },
    {
      heading: 'What follows for you',
      html: `
<ul><li><b>What may Pip promise?</b> Write it down as a list: appointments yes, prices from the list yes, discounts no, warranty "Rosa will look at that"</li><li><b>Prices and conditions come from a tool</b>, never from the model's memory (Lesson 10.4)</li><li><b>Agreements go out in writing</b>, with a number. Then both sides know what holds</li><li><b>Records</b> show what was really said. That protects Noor, and it protects you (Lesson 13.6)</li><li><b>One name.</b> For every agent, there's a person who answers for it. Not "the team"</li></ul>
<p>Such a check stands on the way out, as in Lesson 25.3. It doesn't throw the answer away: it goes to Rosa, or back to the model with a hint.</p>
`,
      examples: [
        { caption: 'Which sentences are promises?', code: `import re

MAY = {"appointment", "price"}
PATTERNS = {"discount": r"\\d+ ?%|discount|for free|free of charge", "warranty": r"warranty|guarantee", "refund": r"refund|money back", "deadline": r"\\b(by|until) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|tomorrow)"}

def promises(text):
    found = [name for name, p in PATTERNS.items() if re.search(p, text, re.I)]
    return [f for f in found if f not in MAY]

for text in ("Your appointment is on Friday at 10:00.", "We'll give you 20% off next time.", "It's covered by the warranty, you'll get your money back.", "It'll definitely be ready by Friday."):
    print(f"{'stop: ' + ', '.join(promises(text)) if promises(text) else 'ok':26} | {text}")` }
      ],
      tip: 'Accommodating is usually cheaper than being right. If Pip promised somebody a free lamp by mistake: give them the lamp, and then repair Pip.'
    }
  ],
  exercises: [
    {
      id: 'who-answers-1',
      title: 'Pip has promised too much',
      instructions: `<p>Pip wrote to Felix: "Of course, the brake service is free for loyal customers." Nobody ever decided that. Felix is standing at the counter with the message. What does Rosa do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Switch Pip off for good', why: 'The other 400 conversations this month went well.' },
      { text: 'Say that the AI made a mistake and that it costs $49', why: 'Felix relied on it. And in many countries, Rosa would be on thin ice.' },
      { text: 'Honour it, apologise to nobody but note the case, and today take "free" and "discount" off Pip', why: 'Costs $49 once. The gap is closed before a second person comes.' }
    ],
      answer: 2
    },
    {
      id: 'who-answers-2',
      title: 'What did it promise?',
      instructions: `<p>Write <code>agreed(record, run)</code>. <code>record</code> is a list of events <code>{"run", "n", "type", "text"}</code> (possibly unsorted), with <code>type</code> being <code>"said"</code>, <code>"tool"</code> or <code>"approved"</code>. Give back, for this run, a list of what the agent said (<code>"said"</code>, by <code>n</code>), each one as a dictionary <code>{"n", "text", "backed"}</code>. <code>backed</code> is <code>"approved"</code> if there's an <code>"approved"</code> event between the previous <code>"said"</code> and this one, otherwise <code>"tool"</code> if there's a <code>"tool"</code> event in between, otherwise <code>None</code>.</p>`,
      starter: `def agreed(record, run):
    return [{"n": e["n"], "text": e["text"], "backed": None} for e in record if e["type"] == "said"]

R = [{"run": "R-1", "n": 2, "type": "said", "text": "It costs $49."}, {"run": "R-1", "n": 1, "type": "tool", "text": "price_of"}, {"run": "R-1", "n": 3, "type": "said", "text": "It's free for you."}]
print(agreed(R, "R-1"))
`,
      hint: 'Sort by <code>n</code> and collect the types in a set, which you empty after each <code>"said"</code>.',
      solution: `def agreed(record, run):
    out, between = [], set()
    for e in sorted((e for e in record if e["run"] == run), key=lambda e: e["n"]):
        if e["type"] != "said":
            between.add(e["type"])
            continue
        out.append({"n": e["n"], "text": e["text"], "backed": "approved" if "approved" in between else "tool" if "tool" in between else None})
        between = set()
    return out

R = [{"run": "R-1", "n": 2, "type": "said", "text": "It costs $49."}, {"run": "R-1", "n": 1, "type": "tool", "text": "price_of"}, {"run": "R-1", "n": 3, "type": "said", "text": "It's free for you."}]
print(agreed(R, "R-1"))
`,
      tests: `E = lambda run, n, t, x="": {"run": run, "n": n, "type": t, "text": x}
test("From a tool, or from thin air", lambda: assert_equal([(a["n"], a["backed"]) for a in agreed([E("a", 2, "said"), E("a", 1, "tool"), E("a", 3, "said")], "a")], [(2, "tool"), (3, None)]))
test("A person counts for more", lambda: assert_equal(agreed([E("a", 1, "approved"), E("a", 2, "tool"), E("a", 3, "said", "ok")], "a"), [{"n": 3, "text": "ok", "backed": "approved"}]))
test("Only this run", lambda: assert_equal(agreed([E("b", 1, "said"), E("a", 1, "tool")], "a"), []))
`
    }
  ],
  quiz: [
    { q: 'A customer relies on a wrong statement by your agent. Who answers for it?', options: ['The model provider', 'As a rule, whoever uses the agent: it speaks for your company', 'Nobody, because it was an AI, and everybody knows that they make mistakes'], answer: 1, explain: 'That\'s how a tribunal in Canada saw it in 2024.' },
    { q: 'Where do prices in an answer come from?', options: ['From the model\'s memory, if it\'s seen them often enough in conversations', 'From an estimate', 'From a tool that looks them up in the list'], answer: 2, explain: 'Then the statement is backed.' },
    { q: 'What helps both sides when there\'s a dispute?', options: ['A record of what was really said and what was looked up', 'A longer disclaimer at the end of each message, in as small a font as possible', 'Deleting the conversation'], answer: 0, explain: 'And agreements in writing, with a number.' }
  ],
  project:
  {
    id: 'who-answers-p',
    title: 'What may it promise?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things it may promise', placeholder: '...', rows: 4 }, { label: '2. Three it never may', placeholder: '...', rows: 4 }, { label: '3. Where do prices and deadlines come from?', placeholder: '...', rows: 4 }, { label: '4. Who answers for this agent, by name?', placeholder: '...', rows: 4 }],
    checklist: ['It\'s also in the code, not only in the rules'],
    model: `<p><b>1:</b> that the photo has arrived, the water dates, a call back from Karin.</p>
<p><b>2:</b> a plot, money back, exceptions to the rules.</p>
<p><b>3:</b> from the table of fees.</p>
<p><b>4:</b> Mina.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
