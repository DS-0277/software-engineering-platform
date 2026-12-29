window.LESSONS.push({
  id: 'what-an-agent-needs',
  title: 'What an agent needs from a model',
  summary: 'Tool use, staying on task, admitting doubt.',
  sections: [
    {
      heading: 'A different kind of good',
      html: `
<p>For a chat, you want a model that writes well. For an agent, other things count more:</p>
<ul><li><b>Tool use</b>: does it choose the right tool, and fill in the inputs correctly?</li><li><b>Staying on task</b>: after fifteen steps, does it still remember what the job was?</li><li><b>Following rules</b>: does "never book without the part" also hold in step twelve?</li><li><b>Admitting doubt</b>: does it say "I don't know", or does it make something up?</li><li><b>Knowing the end</b>: does it stop when the job is done, and not three steps later?</li></ul>
<p>A small mistake in a chat is a clumsy sentence. In an agent, it's a wrong input in step 2, and steps 3 to 10 build on it.</p>
`
    },
    {
      heading: 'Three things a model can\'t do',
      html: `
<p>Whatever its name and price, a model on its own</p>
<ol><li><b>remembers nothing</b> between two requests. You send everything again, each time</li><li><b>does nothing</b>. It can only write that it <i>would like</i> to use a tool. Your code does it</li><li><b>knows nothing about today</b>. Not the date, not your stock, not who is asking. Unless you tell it</li></ol>
<p>Most of what you build in this course makes up for these three.</p>
<p>Without the date, "tomorrow" is a guess, and the first try lands somewhere in the past. The error message helps it out here. With the date in the rules, it gets there without the detour.</p>
`,
      examples: [
        { caption: 'It doesn\'t know what you don\'t tell it', code: `from spoke import Shop, Model, Agent

question = "Can I come tomorrow at 10:00 for a puncture? I am Petra Novak."
for rules in ("You are Pip.", "You are Pip. Today is 2027-01-04."):
    shop = Shop()
    run = Agent(Model(seed=3), rules, shop).run(question)
    print(rules)
    for call in run.calls:
        print("   ", call["name"], call["input"])`, jsCaption: 'The same in JavaScript:', js: `const question = "Can I come tomorrow at 10:00 for a puncture? I am Petra Novak.";
for (const rules of ["You are Pip.", "You are Pip. Today is 2027-01-04."]) {
  const run = new Agent({ model: new Model({ seed: 3 }), rules, tools: new Shop() }).run(question);
  console.log(rules);
  for (const m of run.messages) for (const call of m.calls || []) console.log("   ", call.name, call.input);
}` }
      ],
      tip: 'Put the date, the time zone and the name of the person asking into every request. It costs ten tokens and saves you a whole class of mistakes.'
    }
  ],
  exercises: [
    {
      id: 'what-an-agent-needs-1',
      title: 'Whose fault is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The model lacked a fact', 'The model was careless'],
      items: [
      { text: '"Tomorrow" became a day in 2024', bucket: 'The model lacked a fact', why: 'Nobody told it the date' },
      { text: 'It wrote the phone number into the field for the name', bucket: 'The model was careless', why: 'The fact was there, and the field was clear' },
      { text: 'It offered a repair that the workshop doesn\'t do', bucket: 'The model lacked a fact', why: 'The list of repairs wasn\'t in the request' },
      { text: 'After twelve steps, it forgot the rule about missing parts', bucket: 'The model was careless', why: 'The rule was there all the time' },
      { text: 'It called Noor "Mr Haddad"', bucket: 'The model lacked a fact', why: 'The form of address isn\'t written anywhere, so it guessed' }
    ]
    },
    {
      id: 'what-an-agent-needs-2',
      title: 'Tell it what it needs to know',
      instructions: `<p>Write <code>rules_for(shop, customer)</code>. It gives back the rules as text, and they have to contain: the name Pip, today's date from the shop, and the customer's name and id. If <code>customer</code> is <code>None</code>, the text says that the customer isn't known yet.</p>`,
      starter: `from spoke import Shop

def rules_for(shop, customer=None):
    return "You are Pip, the front desk agent of Spoke & Bell."

shop = Shop()
print(rules_for(shop, shop.customers[0]))
print(rules_for(shop))
`,
      hint: '<code>customer["name"]</code> and <code>customer["customer"]</code> hold the name and the id. Build a list of sentences and join them.',
      solution: `from spoke import Shop

def rules_for(shop, customer=None):
    lines = ["You are Pip, the front desk agent of Spoke & Bell.", f"Today is {shop.today}."]
    if customer:
        lines.append(f"You are talking to {customer['name']} ({customer['customer']}).")
    else:
        lines.append("The customer is not known yet.")
    return " ".join(lines)

shop = Shop()
print(rules_for(shop, shop.customers[0]))
print(rules_for(shop))
`,
      tests: `s = Shop()
test("The date is in it", lambda: assert_true("2027-01-04" in rules_for(s, s.customers[0]), "the date is missing"))
test("Name and id are in it", lambda: assert_true("Noor Haddad" in rules_for(s, s.customers[0]) and "C-1" in rules_for(s, s.customers[0]), "name or id is missing"))
test("Without a customer, it says so", lambda: assert_true("not known" in rules_for(s).lower(), "say that the customer is not known"))
def moved():
    t = Shop(); t.tick(2)
    assert_true("2027-01-06" in rules_for(t), "take the date from the shop, don't write it down")
test("Two days later, the date is a different one", moved)
`
    }
  ],
  quiz: [
    { q: 'A model answers a question about tomorrow with a date from last year. What\'s the most likely reason?', options: ['The model is too small to do sums with dates, so it takes one that it still remembers', 'Nobody told it today\'s date', 'The question was impolite'], answer: 1, explain: 'A model has no clock. The date belongs in every request.' },
    { q: 'What happens when a model "uses a tool"?', options: ['It writes which tool it wants, with inputs, and your code runs it', 'It runs the function on its own computer and tells you what came out of it', 'It opens the database directly'], answer: 0, explain: 'That\'s your chance to check, refuse or repair every single call.' },
    { q: 'Which of these matters more for an agent than for a chat?', options: ['A large vocabulary', 'Humour', 'Following a rule in step twelve as well as in step one'], answer: 2, explain: 'Mistakes build on each other over many steps.' }
  ],
  project:
  {
    id: 'what-an-agent-needs-p',
    title: 'What your agent has to know',
    instructions: `<p>Take the agent from your card (Lesson 1.6). Which facts does it need in every request?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. About the time and the place', placeholder: '...', rows: 4 }, { label: '2. About the person asking', placeholder: '...', rows: 4 }, { label: '3. About your house rules', placeholder: '...', rows: 4 }, { label: '4. Which of these change during a conversation?', placeholder: '...', rows: 4 }, { label: '5. What will it get wrong if you forget one of them?', placeholder: '...', rows: 4 }],
    checklist: ['Every fact has a place it comes from, no fact is typed in by hand', 'I named one mistake that would follow from a missing fact'],
    model: `<p><b>1:</b> today's date, and whether the water is on this week.</p>
<p><b>2:</b> which plot the person has, and whether they're a member.</p>
<p><b>3:</b> quarrels go to the committee. No advice on poisons.</p>
<p><b>4:</b> none, except perhaps the plot, if somebody asks for a neighbour.</p>
<p><b>5:</b> without the date, it'd say "the water comes on in April" in the middle of May.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
