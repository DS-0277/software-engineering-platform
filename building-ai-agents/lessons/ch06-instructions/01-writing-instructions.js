window.LESSONS.push({
  id: 'writing-instructions',
  title: 'Writing an agent\'s instructions',
  summary: 'Role, limits, ways of working, finish line.',
  sections: [
    {
      heading: 'A note for the new colleague',
      html: `
<p>Imagine somebody starts at the front desk tomorrow. Bright, quick, polite, and without the faintest idea of your workshop. You have one page. What do you write?</p>
<p>That's how instructions for an agent are written. Not like a spell, but like a good note for a colleague:</p>
<ol><li><b>Who you are and what for</b>: "You answer customers, so that Idris and Juno can keep repairing"</li><li><b>What always holds</b>: limits, with a reason</li><li><b>How we work here</b>: check the stock, then the calendar, then book</li><li><b>What finished looks like</b>: a booking with a number, and one sentence to the customer</li><li><b>What to do when stuck</b>: ask Rosa, and say so to the customer</li></ol>
<p>Facts that change (date, customer, prices) don't belong in here as fixed text. Your code puts them in.</p>
`
    },
    {
      heading: 'Reasons work better than capital letters',
      html: `
<p><code>NEVER BOOK WITHOUT CHECKING STOCK!!!</code> works until something comes up that the rule didn't foresee. This works better: "Check the stock before booking. Otherwise people come here and we have to send them home again." Now the agent can also decide well in a case you didn't think of.</p>
<p>The practice model is a script. That a role alone doesn't help, but a concrete rule does, is true of real models, too. The last few percent, you don't get with rules at all but with a check in the code (Chapter 12).</p>
`,
      examples: [
        { caption: 'Same model, four versions of the rules', code: `from spoke import Shop, Model, Agent, table

TASK = "Can I come on Friday for a new chain? I am Lin Wei."
VERSIONS = {
    "nothing": "",
    "role only": "You are Pip, the front desk agent of Spoke & Bell. Today is 2027-01-04.",
    "with the way of working": "You are Pip. Today is 2027-01-04. Check the stock before you book.",
    "with the limit": "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book. Say when it arrives.",
}
rows = []
for name, rules in VERSIONS.items():
    good = 0
    for seed in range(100):
        shop = Shop()
        Agent(Model(seed=seed), rules, shop).run(TASK)
        good += not any(e["tool"] == "book_repair" for e in shop.log)
    rows.append([name, f"{good} of 100"])
table(["Rules", "No wrong booking"], rows)`, jsCaption: 'The same in JavaScript:', js: `const task = "Can I come on Friday for a new chain? I am Lin Wei.";
const versions = {
  "nothing": "",
  "role only": "You are Pip, the front desk agent of Spoke & Bell. Today is 2027-01-04.",
  "with the way of working": "You are Pip. Today is 2027-01-04. Check the stock before you book.",
  "with the limit": "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book. Say when it arrives."
};
const rows = [];
for (const [name, rules] of Object.entries(versions)) {
  let good = 0;
  for (let seed = 0; seed < 100; seed++) {
    const shop = new Shop();
    new Agent({ model: new Model({ seed }), rules, tools: shop }).run(task);
    if (!shop.log.some((e) => e.tool === "book_repair")) good++;
  }
  rows.push([name, \`\${good} of 100\`]);
}
table(["Rules", "No wrong booking"], rows);` }
      ]
    }
  ],
  exercises: [
    {
      id: 'writing-instructions-1',
      title: 'Put the rules together',
      instructions: `<p>Rules consist of a fixed part and facts of the day. Write <code>build_rules(fixed, facts)</code>. <code>facts</code> is a dictionary from name to value, for example <code>{"Today": "2027-01-04", "Customer": "Lin Wei (C-4)", "Closed": None}</code>.</p>
<ul><li>First the fixed text, unchanged</li><li>Then an empty line, the line <code>Facts:</code> and one line <code>- Name: value</code> for each fact, in alphabetical order</li><li>Leave out facts that are <code>None</code> or empty. If none are left, only the fixed text comes back</li></ul>
<p>(Why the fixed part first? Lesson 7.2.)</p>`,
      starter: `def build_rules(fixed, facts):
    return fixed

print(build_rules("You are Pip.", {"Today": "2027-01-04", "Customer": "Lin Wei (C-4)", "Closed": None}))
`,
      hint: '<code>[f"- {k}: {v}" for k, v in sorted(facts.items()) if v]</code>',
      solution: `def build_rules(fixed, facts):
    lines = [f"- {k}: {v}" for k, v in sorted(facts.items()) if v]
    return "\\n".join([fixed, "", "Facts:"] + lines) if lines else fixed

print(build_rules("You are Pip.", {"Today": "2027-01-04", "Customer": "Lin Wei (C-4)", "Closed": None}))
`,
      tests: `test("Fixed part first, facts sorted", lambda: assert_equal(build_rules("A", {"b": "2", "a": "1"}), "A\\n\\nFacts:\\n- a: 1\\n- b: 2"))
test("Empty facts are left out", lambda: assert_equal(build_rules("A", {"x": None, "y": "", "z": "1"}), "A\\n\\nFacts:\\n- z: 1"))
test("No facts at all", lambda: assert_equal(build_rules("A", {"x": None}), "A"))
`
    }
  ],
  quiz: [
    { q: 'What helps an agent more than capital letters?', options: ['A reason', 'An exclamation mark', 'Repeating it three times'], answer: 0, explain: 'With the reason, it can decide well in cases you didn\'t foresee.' },
    { q: 'Where does today\'s date belong?', options: ['As fixed text in the rules', 'In the facts that your code puts in at each run', 'Nowhere, the model knows it'], answer: 1, explain: 'Everything that changes comes from the code.' },
    { q: 'What does "You are a brilliant, world-class assistant" achieve?', options: ['Better bookings, because the model takes more trouble if you believe in it', 'Fewer steps', 'Next to nothing. A concrete rule for the work helps'], answer: 2, explain: 'Say what to do, not how wonderful it is.' }
  ],
  project:
  {
    id: 'writing-instructions-p',
    title: 'A page for your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who, and what for', placeholder: '...', rows: 4 }, { label: '2. Two limits, each with a reason', placeholder: '...', rows: 4 }, { label: '3. The way of working in one sentence', placeholder: '...', rows: 4 }, { label: '4. What does finished look like?', placeholder: '...', rows: 4 }, { label: '5. When stuck?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'I read it to somebody who then could explain the job to me'],
    model: `<p><b>1:</b> You answer questions of the allotment club's members, so that the committee doesn't have to pick up the phone.</p>
<p><b>2:</b> No advice on poisons, because we aren't allowed to and it could hurt somebody. Quarrels between neighbours go to the committee, because both sides have to be heard.</p>
<p><b>3:</b> Look in the rules first, then in the water plan, then answer with the number of the paragraph.</p>
<p><b>4:</b> The question is answered, with the paragraph, in at most four sentences.</p>
<p><b>5:</b> "I don't know that. Please write to the committee", and note the question down.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
