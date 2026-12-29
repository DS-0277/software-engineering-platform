window.LESSONS.push({
  id: 'strict-or-vague',
  title: 'Not too strict, not too vague',
  summary: 'Principles or long rule lists.',
  sections: [
    {
      heading: 'Two ways to get it wrong',
      html: `
<p><b>Too vague</b>: "Be helpful and use good judgement." Helpful to whom? Lin would like the appointment, chain or no chain.</p>
<p><b>Too strict</b>: 60 rules, one for every accident of the past year. "If the customer says 'wheel' but means 'tyre' and it's Wednesday ..." That has three disadvantages: rules contradict each other, the important ones drown, and for case 61 there's no rule.</p>
<p>In between lies the good height: <b>a few principles with reasons, and exact rules only where it has to be exact.</b></p>
`
    },
    {
      heading: 'The long list, measured',
      html: `
<p>The practice model forgets rules when its (here deliberately tiny) context fills up. Real models have much more room, but the direction is the same: every rule that isn't needed takes a little attention from the one that is.</p>
`,
      examples: [
        { caption: 'Rules that drown', code: `from spoke import Shop, Model, Agent, tokens, table

CORE = "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book."
extra = " ".join(f"Rule {i}: if a customer mentions case number {i} of our list, answer with the text from the folder {i}." for i in range(1, 200))
rows = []
for name, n in (("the core only", 0), ("+ 40 rules", 40), ("+ 120 rules", 120), ("+ 180 rules", 180)):
    rules = CORE + " " + " ".join(extra.split("Rule ")[1:n + 1])
    good = 0
    for seed in range(100):
        shop = Shop()
        Agent(Model(seed=seed, window=6500), rules, shop).run("Can I come on Friday for a new chain? I am Lin Wei.")
        good += not any(e["tool"] == "book_repair" for e in shop.log)
    rows.append([name, tokens(rules), f"{good} of 100"])
table(["Rules", "Tokens", "No wrong booking"], rows)` }
      ]
    },
    {
      heading: 'Tidying up',
      html: `
<p>Go through your rules once a month and ask of each one:</p>
<ul><li><b>Which run</b> was this written for? If nobody remembers, try without it</li><li>Can <b>code</b> do it? "At most 8 steps" doesn't belong in the text but in the loop</li><li>Can a <b>principle</b> replace five of them?</li><li>Does the model do this <b>anyway</b> by now? Rules written for last year's model are often unnecessary, and sometimes harmful</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'strict-or-vague-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the rules, as a principle', 'In the code', 'In the bin'],
      items: [
      { text: 'Explain what will happen before you change something', bucket: 'In the rules, as a principle', why: 'Good in a hundred situations' },
      { text: 'Never more than 8 steps', bucket: 'In the code', why: 'Counting is something the loop does better' },
      { text: 'Only send messages to customers who are in the list', bucket: 'In the code', why: 'That has to hold every time' },
      { text: '"You are the best bicycle agent in the world"', bucket: 'In the bin', why: 'Changes nothing' },
      { text: 'Rather ask once too often than book something wrong', bucket: 'In the rules, as a principle', why: 'Says what\'s worse' },
      { text: '"On Wednesdays, mention that Thursday is delivery day" (written for a delivery two years ago)', bucket: 'In the bin', why: 'Nobody knows any more what it was for' }
    ]
    },
    {
      id: 'strict-or-vague-2',
      title: 'Find contradictions',
      instructions: `<p>A first, simple check for long lists of rules. Write <code>clashes(rules)</code>. Every rule is a text. Two rules clash if one says <code>always X</code> and the other <code>never X</code>, with the same words after it (lower case, without a full stop at the end). Give back pairs of positions <code>(i, j)</code> with <code>i &lt; j</code>.</p>`,
      starter: `def clashes(rules):
    return []

print(clashes(["Always send a message.", "Check the stock.", "Never send a message"]))
`,
      hint: 'Turn each rule into a pair <code>(word, rest)</code>, with <code>rule.lower().rstrip(".").partition(" ")</code>.',
      solution: `def clashes(rules):
    parts = [r.lower().strip().rstrip(".").partition(" ") for r in rules]
    out = []
    for i, (a, _, x) in enumerate(parts):
        for j in range(i + 1, len(parts)):
            b, _, y = parts[j]
            if {a, b} == {"always", "never"} and x == y:
                out.append((i, j))
    return out

print(clashes(["Always send a message.", "Check the stock.", "Never send a message"]))
`,
      tests: `test("One pair", lambda: assert_equal(clashes(["Always send a message.", "Check the stock.", "Never send a message"]), [(0, 2)]))
test("The order doesn't matter", lambda: assert_equal(clashes(["never guess", "Always guess."]), [(0, 1)]))
test("The same twice isn't a clash", lambda: assert_equal(clashes(["Never guess.", "Never guess."]), []))
test("Different things", lambda: assert_equal(clashes(["Always ask.", "Never guess."]), []))
`
    }
  ],
  quiz: [
    { q: 'What\'s the problem with sixty exact rules?', options: ['They\'re too cheap', 'They contradict each other, hide the important ones, and still don\'t cover the next case', 'Models can only keep about fifty sentences in mind and forget the ones at the start'], answer: 1, explain: 'Principles with reasons also carry in new cases.' },
    { q: '"At most 8 steps." Where does that belong?', options: ['In the code of the loop', 'In capital letters in the rules', 'In the description of the tools'], answer: 0, explain: 'What has to hold every time is enforced by code.' },
    { q: 'A new model is out. What do you do with your old rules?', options: ['Leave them, they were good', 'Double them', 'Test which ones are still needed, and take the others out'], answer: 2, explain: 'Some were crutches for weaknesses that no longer exist.' }
  ],
  project:
  {
    id: 'strict-or-vague-p',
    title: 'Halve it',
    instructions: `<p>Take a long set of instructions: your own, a manual, house rules.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many rules are there?', placeholder: '...', rows: 4 }, { label: '2. Which belong in the code (or on a sign, or on a lock)?', placeholder: '...', rows: 4 }, { label: '3. Which principle replaces several of them?', placeholder: '...', rows: 4 }, { label: '4. Your short version', placeholder: '...', rows: 4 }],
    checklist: ['It\'s at most half as long', 'I can say what I left out on purpose'],
    model: `<p><b>1:</b> the house rules of our building, 34 points.</p>
<p><b>2:</b> "The front door is to be locked from 10 pm": a door that locks by itself.</p>
<p><b>3:</b> "From 10 pm to 7 am nobody should hear you in the next flat" replaces nine about music, drills, pianos and washing machines.</p>
<p><b>4:</b> five points on half a page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
