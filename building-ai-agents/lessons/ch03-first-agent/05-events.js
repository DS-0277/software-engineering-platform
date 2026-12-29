window.LESSONS.push({
  id: 'events',
  title: 'Events as they happen',
  summary: 'Sending each step to the screen.',
  sections: [
    {
      heading: 'Twenty seconds of nothing',
      html: `
<p>A run takes ten, twenty, sometimes two hundred seconds. Whoever stares at an empty screen meanwhile will close it. So the agent should <b>tell</b> what it's doing while it's doing it.</p>
<p>For that, the loop sends out <b>events</b>: small, finished messages with a type. Who listens, it doesn't know: the screen, the record, the bill, the alarm.</p>
`
    },
    {
      heading: 'A generator is enough',
      html: `
<p>In Python, <code>yield</code> is made for this. The loop hands out an event and goes on:</p>
<p>With a real model, text also arrives in small pieces while it's being written (streaming). Those become events too, of the type <code>text_piece</code>.</p>
`,
      examples: [
        { caption: 'Events with yield', code: `from spoke import Shop, Model

def run_events(model, rules, shop, task, limit=8):
    messages = [{"role": "user", "content": task}]
    yield {"type": "start", "task": task}
    for step in range(1, limit + 1):
        reply = model.ask(rules=rules, messages=messages, tools=shop.tools())
        messages.append(reply.message())
        if reply.text and reply.calls:
            yield {"type": "note", "text": reply.text}
        if not reply.calls:
            yield {"type": "answer", "text": reply.text, "steps": step}
            return
        for call in reply.calls:
            yield {"type": "tool_start", "id": call.id, "name": call.name}
            result = shop.run(call.name, call.input)
            yield {"type": "tool_end", "id": call.id, "name": call.name, "size": len(result)}
            messages.append({"role": "tool", "id": call.id, "content": result})
    yield {"type": "limit", "steps": limit}

for event in run_events(Model(seed=1), "You are Pip. Today is 2027-01-04.", Shop(), "What does a brake service cost? I am Felix Brandt."):
    print(event)`, jsCaption: 'The same in JavaScript, with a generator function:', js: `function* runEvents({ model, rules, shop, task, limit = 8 }) {
  const messages = [{ role: "user", content: task }];
  yield { type: "start", task };
  for (let step = 1; step <= limit; step++) {
    const reply = model.ask({ rules, messages, tools: shop.tools() });
    messages.push(reply.message());
    if (reply.text && reply.calls.length) yield { type: "note", text: reply.text };
    if (!reply.calls.length) { yield { type: "answer", text: reply.text, steps: step }; return; }
    for (const call of reply.calls) {
      yield { type: "tool_start", id: call.id, name: call.name };
      const result = shop.run(call.name, call.input);
      yield { type: "tool_end", id: call.id, name: call.name, size: result.length };
      messages.push({ role: "tool", id: call.id, content: result });
    }
  }
  yield { type: "limit", steps: limit };
}

for (const event of runEvents({ model: new Model({ seed: 1 }), rules: "You are Pip. Today is 2027-01-04.", shop: new Shop(), task: "What does a brake service cost? I am Felix Brandt." })) console.log(event);` }
      ]
    },
    {
      heading: 'What a customer should see',
      html: `
<p>Not <code>tool_start: part_stock</code>. Say it like a person at the desk would: "I'm looking whether the chain is in stock." And keep some things back:</p>
<ul><li><b>Names and addresses</b> of other customers, which turn up in results</li><li><b>Your rules</b></li><li><b>The thinking</b>, if it contains half-finished suspicions</li><li><b>An answer before it's checked</b>. What has been read can't be unread</li></ul>
`,
      tip: 'Give every event a number and the id of its run. Then a phone that lost its connection can say: "I have everything up to 14, please go on from there."'
    }
  ],
  exercises: [
    {
      id: 'events-1',
      title: 'A listener for the customer',
      instructions: `<p>Write <code>for_customer(event)</code>. It turns an event into a sentence for the screen, or into <code>None</code> if the customer shouldn't see it:</p>
<ul><li><code>tool_start</code> with a name from <code>SAY</code>: that sentence. An unknown tool: <code>"One moment."</code></li><li><code>answer</code>: its text</li><li><code>limit</code>: <code>"I'll ask a colleague and get back to you."</code></li><li>everything else: <code>None</code></li></ul>`,
      starter: `SAY = {"part_stock": "I'm checking whether we have the part.", "free_slots": "I'm looking at the calendar."}

def for_customer(event):
    return str(event)

for e in [{"type": "start", "task": "x"}, {"type": "tool_start", "id": "1", "name": "free_slots"}, {"type": "answer", "text": "Friday at 10:00 is free.", "steps": 3}]:
    print(for_customer(e))
`,
      hint: '<code>SAY.get(event["name"], "One moment.")</code> covers the unknown tool.',
      solution: `SAY = {"part_stock": "I'm checking whether we have the part.", "free_slots": "I'm looking at the calendar."}

def for_customer(event):
    if event["type"] == "tool_start":
        return SAY.get(event["name"], "One moment.")
    if event["type"] == "answer":
        return event["text"]
    if event["type"] == "limit":
        return "I'll ask a colleague and get back to you."
    return None

for e in [{"type": "start", "task": "x"}, {"type": "tool_start", "id": "1", "name": "free_slots"}, {"type": "answer", "text": "Friday at 10:00 is free.", "steps": 3}]:
    print(for_customer(e))
`,
      tests: `test("A tool in plain words", lambda: assert_equal(for_customer({"type": "tool_start", "id": "1", "name": "part_stock"}), "I'm checking whether we have the part."))
test("An unknown tool doesn't show its name", lambda: assert_equal(for_customer({"type": "tool_start", "id": "1", "name": "secret_db"}), "One moment."))
test("Results stay inside", lambda: assert_equal(for_customer({"type": "tool_end", "id": "1", "name": "find_customer", "size": 90}), None))
test("A new type of event doesn't break anything", lambda: assert_equal(for_customer({"type": "coffee"}), None))
test("The limit in friendly words", lambda: assert_equal(for_customer({"type": "limit", "steps": 8}), "I'll ask a colleague and get back to you."))
`
    }
  ],
  quiz: [
    { q: 'What\'s the advantage of events over a finished result?', options: ['The run gets faster', 'Screen, record and alarm can each listen while it\'s running', 'The model gets better, because it can see its own events while it\'s working'], answer: 1, explain: 'The loop doesn\'t have to know who\'s listening.' },
    { q: 'What does a customer <i>not</i> need to see?', options: ['The raw result of <code>find_customer</code>', 'That the calendar is being looked at', 'The answer'], answer: 0, explain: 'It may contain data about other people.' },
    { q: 'The connection breaks for five seconds. How does the screen catch up?', options: ['It starts the whole run again from the beginning and hides what\'s shown twice', 'It can\'t', 'It says which event it has seen last, and gets the ones after it'], answer: 2, explain: 'That\'s why events have numbers.' }
  ],
  project:
  {
    id: 'events-p',
    title: 'What does your user see?',
    instructions: `<p>Write the texts for the screen of your own agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is there after one second?', placeholder: '...', rows: 4 }, { label: '2. A sentence for each tool', placeholder: '...', rows: 4 }, { label: '3. What stays hidden, and why?', placeholder: '...', rows: 4 }, { label: '4. What is there if it takes longer than 30 seconds?', placeholder: '...', rows: 4 }],
    checklist: ['No tool names and no technical words', 'After one second, something moves'],
    model: `<p><b>1:</b> "I've got your question about plot 14."</p>
<p><b>2:</b> "I'm looking it up in the club rules." "I'm checking the water plan."</p>
<p><b>3:</b> names of other members, because they may stand in the list.</p>
<p><b>4:</b> "This takes a little longer. You can close the page, I'll send you a mail."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
