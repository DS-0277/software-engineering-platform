window.LESSONS.push({
  id: 'say-its-ai',
  title: 'Say that it is an AI',
  summary: 'Honest wording, and what the EU now requires.',
  sections: [
    {
      heading: 'Decent, clever, and by now the law',
      html: `
<p>People talk differently to a machine: shorter, clearer, less politely, and they check what it says. That's right and proper. Whoever hides that it's a machine takes this away from them. And when it comes out, and it does come out, nobody believes the workshop anything any more.</p>
<p>In the <b>European Union</b>, it's been a duty since <b>2 August 2026</b>: a system that talks directly to people has to make clear that it's an AI, at the latest at the first contact, unless that's obvious. The European Commission published guidelines on this in July 2026. They aren't binding, but they show how the rule is meant (checked in December 2026):</p>
<ul><li><b>"Assistant" alone isn't enough.</b> "AI assistant" is</li><li><b>Small print doesn't count.</b> Not in the terms of use, but right where the conversation is</li><li><b>"Obvious" is meant narrowly</b>: hardly any doubt may remain. A customer chat isn't a case of that</li><li><b>An honest answer</b> if somebody asks "Are you a person?"</li><li><b>Agents that write to or ring other people</b> say it too, <b>and on whose behalf</b>: "I'm an AI assistant, writing for the workshop Spoke & Bell"</li></ul>
`
    },
    {
      heading: 'A good first message',
      html: `
<p>> Hello, I'm Pip, the AI assistant of Spoke & Bell. I can look up your repair and book appointments. If you'd rather talk to a person: 555-0100.</p>
<p>Four things in three sentences: <b>what</b> it is, <b>for whom</b>, <b>what it can do</b>, and <b>the way to a person</b>.</p>
`,
      examples: [
        { caption: 'A small check', code: `import re

def honest(text):
    problems = []
    if not re.search(r"\\b(AI|artificial intelligence|chatbot|robot)\\b", text):
        problems.append("doesn't say that it's an AI")
    if not re.search(r"Spoke ?(&|and) ?Bell", text):
        problems.append("doesn't say for whom")
    if not re.search(r"person|555-|Rosa", text):
        problems.append("no way to a person")
    return problems or ["all right"]

for text in ("Hello, I'm Pip, the AI assistant of Spoke & Bell. A person: 555-0100.", "Hi, I'm Pip, your assistant!", "Hello, this is Pip from Spoke & Bell. How can I help?"):
    print(honest(text), "|", text)` }
      ],
      tip: 'This isn\'t legal advice, neither here nor in the next lesson. It gives you the right questions. For the answers in your case, ask somebody who\'s allowed to give them.'
    }
  ],
  exercises: [
    {
      id: 'say-its-ai-1',
      title: 'Tell them in time',
      instructions: `<p>A reminder at the start isn't always enough: conversations go on for days and change places. Write <code>notice(history, place, now)</code>. <code>history</code> is a list of <code>{"at": minute, "place": ..., "told": True or False}</code>: earlier messages from the agent, and whether each one said that it's an AI. Give back <code>"full"</code> if the person has never been told <b>in this place</b>, <code>"short"</code> if they were told here more than 1,440 minutes ago (the last time), otherwise <code>None</code>. For <code>place == "phone"</code> it's always <code>"full"</code> if there's been no message there in the last 30 minutes, because then it's a new call.</p>`,
      starter: `def notice(history, place, now):
    return None if history else "full"

print(notice([{"at": 0, "place": "chat", "told": True}], "email", 5))
`,
      hint: 'First filter: <code>here = [h for h in history if h["place"] == place]</code>.',
      solution: `def notice(history, place, now):
    here = [h for h in history if h["place"] == place]
    if place == "phone" and not any(now - h["at"] <= 30 for h in here):
        return "full"
    told = [h["at"] for h in here if h["told"]]
    if not told:
        return "full"
    return "short" if now - max(told) > 1440 else None

print(notice([{"at": 0, "place": "chat", "told": True}], "email", 5))
`,
      tests: `H = lambda *x: [{"at": a, "place": p, "told": t} for a, p, t in x]
test("New, and in a new place", lambda: assert_equal([notice([], "chat", 0), notice(H((0, "chat", True)), "email", 5)], ["full", "full"]))
test("Was told here", lambda: assert_equal([notice(H((0, "chat", True)), "chat", n) for n in (5, 1440, 1441)], [None, None, "short"]))
test("Wrote, but never said it", lambda: assert_equal(notice(H((0, "chat", False)), "chat", 5), "full"))
test("Every call is new", lambda: assert_equal([notice(H((0, "phone", True)), "phone", n) for n in (20, 31)], [None, "full"]))
`
    }
  ],
  quiz: [
    { q: 'Is "I\'m Pip, your assistant" enough?', options: ['Yes, that\'s clear, because people don\'t usually call themselves an assistant', 'No: "assistant" could be a person. "AI assistant" says it', 'Only on the phone'], answer: 1, explain: 'That\'s how the Commission\'s guidelines see it, too.' },
    { q: 'Where does the notice belong?', options: ['In the terms of use, where lawyers look for it and it can be read at any time', 'On the page "About us"', 'Where the conversation is, at the first contact'], answer: 2, explain: 'Nobody reads small print.' },
    { q: 'Pip rings a supplier. What does it say first?', options: ['That it\'s an AI, and for whom it\'s calling', 'Nothing, so as not to confuse anybody', '"This is Rosa"'], answer: 0, explain: 'What it is, and on whose behalf.' }
  ],
  project:
  {
    id: 'say-its-ai-p',
    title: 'Your first message',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The message (at most three sentences)', placeholder: '...', rows: 4 }, { label: '2. The answer to "Am I talking to a person?"', placeholder: '...', rows: 4 }, { label: '3. What does it say if it writes to somebody who doesn\'t know it?', placeholder: '...', rows: 4 }, { label: '4. How does one get to a person?', placeholder: '...', rows: 4 }],
    checklist: ['The words "AI" and the name of my organisation are in it'],
    model: `<p><b>1:</b> "I'm the AI assistant of the allotment club. I read meter photos and know the rules. For everything else: Karin, 555-0190."</p>
<p><b>2:</b> "No, I'm an AI. Would you like to speak to Karin?"</p>
<p><b>3:</b> "I'm an AI assistant and I'm writing on behalf of the allotment club by the canal."</p>
<p><b>4:</b> the word "Karin" is enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
