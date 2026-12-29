window.LESSONS.push({
  id: 'the-loop',
  title: 'The loop in forty lines',
  summary: 'Ask, act, observe, repeat.',
  sections: [
    {
      heading: 'Four verbs',
      html: `
<p>In Lesson 2.2 you sent two requests by hand. An agent is the same thing in a loop:</p>
<ol><li><b>Ask</b> the model</li><li><b>Act</b>: run the tools it asked for</li><li><b>Observe</b>: write the results into the messages</li><li><b>Repeat</b>, until it doesn't want anything any more</li></ol>
<p>That's all. Every agent you know has this loop at its centre. What makes them differ is what lies around it, and that's the rest of this course.</p>
`
    },
    {
      heading: 'Here it is',
      html: `
<p>The practice model behind this page is a script that behaves <i>like</i> a model: it chooses tools, makes small mistakes, and follows rules most of the time. It isn't a real AI. The loop around it is real, though: with a real model, you'd change one line.</p>
`,
      examples: [
        { caption: 'The whole agent', code: `from spoke import Shop, Model, show, Run

def run_agent(model, rules, shop, task, limit=8):
    messages = [{"role": "user", "content": task}]
    tokens = cost = 0
    for step in range(1, limit + 1):
        reply = model.ask(rules=rules, messages=messages, tools=shop.tools())      # ask
        tokens += reply.tokens_in + reply.tokens_out
        cost += reply.cost
        messages.append(reply.message())
        if not reply.calls:                                                        # nothing more to do
            return Run(reply.text, messages, step, "answer", tokens, cost)
        for call in reply.calls:
            result = shop.run(call.name, call.input)                               # act
            messages.append({"role": "tool", "id": call.id, "content": result})    # observe
    return Run("", messages, limit, "limit", tokens, cost)                         # repeat, but not for ever

run = run_agent(Model(seed=1), "You are Pip. Today is 2027-01-04.", Shop(), "Is my bike ready? I am Noor Haddad.")
show(run)`, jsCaption: 'The same in JavaScript:', js: `function runAgent({ model, rules, shop, task, limit = 8 }) {
  const messages = [{ role: "user", content: task }];
  for (let step = 1; step <= limit; step++) {
    const reply = model.ask({ rules, messages, tools: shop.tools() });     // ask
    messages.push(reply.message());
    if (!reply.calls.length) return { text: reply.text, messages, steps: step, end: "answer" };
    for (const call of reply.calls) {
      const result = shop.run(call.name, call.input);                      // act
      messages.push({ role: "tool", id: call.id, content: result });       // observe
    }
  }
  return { text: "", messages, steps: limit, end: "limit" };               // repeat, but not for ever
}

const run = runAgent({ model: new Model({ seed: 1 }), rules: "You are Pip. Today is 2027-01-04.", shop: new Shop(), task: "Is my bike ready? I am Noor Haddad." });
for (const m of run.messages) console.log(m.role.padEnd(10), m.content || m.calls.map((c) => c.name + " " + JSON.stringify(c.input)).join(", "));` }
      ]
    },
    {
      heading: 'Where people go wrong',
      html: `
<ul><li>They forget to put the <b>reply itself</b> into the messages. Then the model sees a result and doesn't know what it was for</li><li>They run only the <b>first</b> of several calls</li><li>They have no limit</li></ul>
<p>All three look fine with a simple question. They show up on Monday.</p>
`
    }
  ],
  exercises: [
    {
      id: 'the-loop-1',
      title: 'Write the loop yourself',
      instructions: `<p>Without looking up, if you can. <code>run_agent(model, rules, shop, task, limit=8)</code> gives back a pair <code>(text, messages)</code>. If the limit is reached, the text is <code>"I need help with this one."</code></p>`,
      starter: `from spoke import Shop, Model, Script

def run_agent(model, rules, shop, task, limit=8):
    messages = [{"role": "user", "content": task}]
    # your loop
    return "", messages

text, messages = run_agent(Model(seed=1), "You are Pip.", Shop(), "Is my bike ready? I am Noor Haddad.")
print(text)
for m in messages:
    print(m["role"], m.get("calls") or m["content"])
`,
      hint: '<code>for step in range(limit):</code>, then ask, then append <code>reply.message()</code>. No calls? Return. Otherwise a second loop runs over <code>reply.calls</code>.',
      solution: `from spoke import Shop, Model, Script

def run_agent(model, rules, shop, task, limit=8):
    messages = [{"role": "user", "content": task}]
    for step in range(limit):
        reply = model.ask(rules=rules, messages=messages, tools=shop.tools())
        messages.append(reply.message())
        if not reply.calls:
            return reply.text, messages
        for call in reply.calls:
            messages.append({"role": "tool", "id": call.id, "content": shop.run(call.name, call.input)})
    return "I need help with this one.", messages

text, messages = run_agent(Model(seed=1), "You are Pip.", Shop(), "Is my bike ready? I am Noor Haddad.")
print(text)
for m in messages:
    print(m["role"], m.get("calls") or m["content"])
`,
      tests: `CALL = {"name": "repair_status", "input": {"customer": "C-1"}}
test("An answer without tools", lambda: assert_equal(run_agent(Script(["Hello!"]), "", Shop(), "Hi")[0], "Hello!"))
def both():
    s = Shop(); run_agent(Script([[CALL, {"name": "part_stock", "input": {"part": "chain"}}], "Done."]), "", s, "x")
    assert_equal([c["tool"] for c in s.calls], ["repair_status", "part_stock"])
test("Two calls in one reply: both are run", both)
def order():
    m = run_agent(Script([CALL, "Done."]), "", Shop(), "x")[1]
    assert_equal([x["role"] for x in m], ["user", "assistant", "tool", "assistant"])
test("The reply comes before its result", order)
test("The limit holds", lambda: assert_equal(run_agent(Script([CALL] * 20), "", Shop(), "x", limit=3)[0], "I need help with this one."))
`
    }
  ],
  quiz: [
    { q: 'What makes the loop end?', options: ['The model writes the word "stop" at the end of its answer, and your program looks for it', 'A reply without any wish for a tool, or the limit', 'An error'], answer: 1, explain: 'In the first case you have an answer. In the second, somebody has to take over.' },
    { q: 'What goes wrong if you don\'t write the model\'s own reply into the messages?', options: ['It sees results without knowing which wish they belong to', 'It becomes slower with each step, since the provider has to look for the reply', 'Nothing'], answer: 0, explain: 'Real providers even refuse such a request.' },
    { q: 'What do all agents have in common?', options: ['The same model', 'The same framework', 'The loop: ask, act, observe, repeat'], answer: 2, explain: 'The rest is tools, rules, limits and records.' }
  ],
  project:
  {
    id: 'the-loop-p',
    title: 'Explain the loop',
    instructions: `<p>Explain to somebody who doesn't program what an agent does.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The four verbs, with an example from a kitchen, a garden or an office', placeholder: '...', rows: 4 }, { label: '2. Why does it have to write down every result?', placeholder: '...', rows: 4 }, { label: '3. Why does it need a limit?', placeholder: '...', rows: 4 }],
    checklist: ['No technical words in my explanation', 'Somebody has really read it or heard it'],
    model: `<p><b>1:</b> I'm cooking from what's in the house. I think about what I need (ask), open the fridge (act), see that there's no milk (observe), and think again (repeat).</p>
<p><b>2:</b> because it forgets everything the moment it has thought. The notes on the table are all it knows.</p>
<p><b>3:</b> some dishes don't work out. After eight tries somebody should say: let's order a pizza.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
