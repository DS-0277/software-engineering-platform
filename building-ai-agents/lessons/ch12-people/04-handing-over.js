window.LESSONS.push({
  id: 'handing-over',
  title: 'Taking over',
  summary: 'Passing a case to a person without starting again.',
  sections: [
    {
      heading: '"Could you tell me your name again?"',
      html: `
<p>You know this: ten minutes with a machine, then a person at last, and the first question is the one you've already answered twice. A handover is good if <b>nobody has to start again</b>: not the customer, and not the colleague either.</p>
`
    },
    {
      heading: 'When to hand over',
      html: `
<ul><li><b>It's a case for people</b>: complaints, injuries, grief, legal matters</li><li><b>The customer wants it.</b> At the first request. Not after the third attempt to talk them out of it</li><li><b>Two attempts have failed</b></li><li><b>The limit's been reached</b>: steps, money, time</li></ul>
<p>A rule for these is part of the instructions <b>and</b> of the code: if the words "I want to talk to a person" come, the harness hands over, no matter what the model thinks.</p>
`
    },
    {
      heading: 'What gets handed over',
      html: `
<div class="tbl"><table><tr><th>For Rosa</th><th>Example</th></tr><tr><td>Who and how to reach them</td><td>Lin Wei, C-4, 555-0104, in the shop right now</td></tr><tr><td>What they want, one sentence</td><td>Money back for the puncture repair</td></tr><tr><td>What's certain</td><td>Repaired on 28 December, flat again on 3 January</td></tr><tr><td>What's been tried or promised</td><td>Nothing has been promised</td></tr><tr><td>What's open</td><td>Was it the same place on the tube?</td></tr><tr><td>How they feel</td><td>Annoyed, but polite</td></tr></table></div>
<p>And the whole conversation behind a click. Not in front of it: Rosa has twenty seconds.</p>
<p>One more thing: <b>the agent falls silent.</b> If Rosa and Pip answer at the same time, the customer gets two answers.</p>
`,
      examples: [
        { caption: 'Hand over by code', code: `import re
from spoke import Shop, Model, Agent

WANTS_PERSON = re.compile(r"\\b(talk|speak) to (a |some)?(real )?(person|human|body|rosa|somebody)|\\bcomplain", re.I)

def handle(text, customer, shop):
    if WANTS_PERSON.search(text):                              # before the model is asked at all
        jobs = shop.repair_status(customer)
        return {"to": "Rosa", "who": customer, "wants": text[:80], "known": jobs, "promised": "nothing"}
    return {"to": "Pip", "answer": Agent(Model(seed=1), "You are Pip.", shop).run(text).text}

for text in ["Do you repair electric bikes?", "I want to talk to a person, please.", "I have to complain: my tyre is flat again!"]:
    result = handle(text, "C-1", Shop())
    print(result["to"], "|", {k: v for k, v in result.items() if k != "to"})` }
      ]
    }
  ],
  exercises: [
    {
      id: 'handing-over-1',
      title: 'The slip for Rosa',
      instructions: `<p>Write <code>slip(messages, customer)</code>. <code>messages</code> is a list of dictionaries with <code>role</code> (<code>"user"</code>, <code>"assistant"</code>, <code>"tool"</code>) and <code>content</code>. Give back a dictionary:</p>
<ul><li><code>"who"</code>: the customer</li><li><code>"wants"</code>: the text of the <b>last</b> message from the user</li><li><code>"said"</code>: the number of messages from the user</li><li><code>"promised"</code>: a list of the texts of the assistant that contain <code>"we will"</code>, <code>"you will get"</code> or <code>"I promise"</code> (small or capital letters don't matter)</li><li><code>"tone"</code>: <code>"annoyed"</code> if at least one user message has an exclamation mark or a word in capitals of four letters or more, otherwise <code>"calm"</code></li></ul>`,
      starter: `def slip(messages, customer):
    return {"who": customer}

print(slip([{"role": "user", "content": "My tyre is flat AGAIN"}], "C-4"))
`,
      hint: '<code>re.search(r"!|\\b[A-Z]{4,}\\b", text)</code> finds both signs of annoyance.',
      solution: `import re

def slip(messages, customer):
    user = [m["content"] for m in messages if m["role"] == "user"]
    ours = [m["content"] for m in messages if m["role"] == "assistant"]
    return {
        "who": customer,
        "wants": user[-1],
        "said": len(user),
        "promised": [t for t in ours if re.search(r"we will|you will get|i promise", t, re.I)],
        "tone": "annoyed" if any(re.search(r"!|\\b[A-Z]{4,}\\b", t) for t in user) else "calm",
    }

print(slip([{"role": "user", "content": "My tyre is flat AGAIN"}], "C-4"))
`,
      tests: `U = lambda t: {"role": "user", "content": t}
P = lambda t: {"role": "assistant", "content": t}
M = [U("My tyre is flat."), P("I am sorry. We will look at it today."), {"role": "tool", "content": "we will see"}, P("Which bike is it?"), U("The red one.")]
test("The last wish counts", lambda: assert_equal((slip(M, "C-4")["wants"], slip(M, "C-4")["said"]), ("The red one.", 2)))
test("What's been promised", lambda: assert_equal(slip(M, "C-4")["promised"], ["I am sorry. We will look at it today."]))
test("Calm", lambda: assert_equal(slip(M, "C-4")["tone"], "calm"))
test("Annoyed", lambda: assert_equal((slip([U("Flat again!")], "C-4")["tone"], slip([U("Flat AGAIN")], "C-4")["tone"]), ("annoyed", "annoyed")))
`
    }
  ],
  quiz: [
    { q: 'The customer writes: "I want to talk to a person." What happens?', options: ['Pip tries once more to help', 'Pip asks for the reason', 'The code hands over at once'], answer: 2, explain: 'This rule doesn\'t belong to the model alone.' },
    { q: 'What\'s the most important thing on the slip besides the wish?', options: ['What\'s already been promised', 'The complete conversation, so that the person can read everything from the start', 'The name of the model'], answer: 0, explain: 'Otherwise Rosa promises something different.' },
    { q: 'Why does the agent fall silent after that?', options: ['It\'s offended', 'Two answers at once confuse the customer', 'It saves money, because every further answer would be charged for as well'], answer: 1, explain: 'From now on, one person speaks.' }
  ],
  project:
  {
    id: 'handing-over-p',
    title: 'A handover for your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. When does it hand over, without discussion?', placeholder: '...', rows: 4 }, { label: '2. To whom, and how do they learn about it?', placeholder: '...', rows: 4 }, { label: '3. The slip, with an example', placeholder: '...', rows: 4 }, { label: '4. What does the customer hear at this moment?', placeholder: '...', rows: 4 }, { label: '5. What if nobody\'s there?', placeholder: '...', rows: 4 }],
    checklist: ['Nobody has to say the same thing twice', 'After that, the agent is silent'],
    model: `<p><b>1:</b> quarrels between neighbours, giving notice, "I want to talk to somebody".</p>
<p><b>2:</b> to Karin, by message on the phone.</p>
<p><b>3:</b> "Mina, plot 14. Wants: the fence of plot 15 moved. Known: distance 40 cm, rule 60 cm. Promised: nothing. Tone: annoyed."</p>
<p><b>4:</b> "That's something for Karin. I've passed on everything we've said. Karin will call you today by 18:00."</p>
<p><b>5:</b> the deputy. If they aren't there either: "tomorrow by 12:00", and that gets kept.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
