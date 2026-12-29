window.LESSONS.push({
  id: 'finish-line',
  title: 'Goals with a finish line',
  summary: 'Conditions a program can test.',
  sections: [
    {
      heading: '"Do it well" has no end',
      html: `
<p>"Tidy up the parts list." When is that finished? The agent stops too early (it did <i>something</i>) or never (there's always something). A goal needs a <b>finish line</b> that a program can see:</p>
<p>> The parts list has no duplicates, every part has a price above 0, and the number of parts is as large as before minus the duplicates.</p>
<p>Now the harness can ask after each round: are we there? If not, what's missing? That's the principle behind long, independent runs: <b>work, measure, go on</b>, until the line is crossed or the budget is used up.</p>
`
    },
    {
      heading: 'Four things that belong in it',
      html: `
<ol><li><b>Conditions</b> that are true at the end: checked by a program</li><li><b>What mustn't change</b>: otherwise the agent reaches the goal in a way you didn't mean</li><li><b>Budget</b>: steps, dollars, time</li><li><b>What if it doesn't work</b>: stop, and report how far it got</li></ol>
<p>The second one gets forgotten most often. "All tests are green" can also be reached by deleting the tests. "No duplicates" can be reached with an empty list.</p>
`,
      examples: [
        { caption: 'Work until it\'s true', code: `from spoke import rng

parts = [{"part": "CH-11", "price": 28}, {"part": "ch-11", "price": 28}, {"part": "BP-02", "price": 0}, {"part": "TU-28", "price": 7}]
before = {p["part"].upper() for p in parts}

def faults(parts):
    names = [p["part"] for p in parts]
    out = []
    if len({n.upper() for n in names}) < len(names):
        out.append("there are duplicates")
    out += [f"{p['part']} has no price" for p in parts if p["price"] <= 0]
    if {n.upper() for n in names} != before:
        out.append("a part has disappeared")                         # what mustn't happen
    return out

def worker(parts, fault):                                             # stands for the agent
    if "duplicates" in fault:
        return list({p["part"].upper(): {**p, "part": p["part"].upper()} for p in parts}.values())
    return [{**p, "price": p["price"] or 14} for p in parts]          # looked up at the supplier's

for round in range(1, 6):
    found = faults(parts)
    print(f"round {round}: {found or 'finished'}")
    if not found:
        break
    parts = worker(parts, found[0])`, jsCaption: 'The same in JavaScript:', js: `let parts = [{ part: "CH-11", price: 28 }, { part: "ch-11", price: 28 }, { part: "BP-02", price: 0 }, { part: "TU-28", price: 7 }];
const names = (list) => new Set(list.map((p) => p.part.toUpperCase()));
const before = names(parts);

function faults(list) {
  const out = [];
  if (names(list).size < list.length) out.push("there are duplicates");
  for (const p of list) if (p.price <= 0) out.push(p.part + " has no price");
  if (names(list).size !== before.size) out.push("a part has disappeared");
  return out;
}
function worker(list, fault) {                       // stands for the agent
  if (fault.includes("duplicates")) return [...new Map(list.map((p) => [p.part.toUpperCase(), { ...p, part: p.part.toUpperCase() }])).values()];
  return list.map((p) => ({ ...p, price: p.price || 14 }));
}
for (let round = 1; round <= 5; round++) {
  const found = faults(parts);
  console.log(\`round \${round}: \${found.join(", ") || "finished"}\`);
  if (!found.length) break;
  parts = worker(parts, found[0]);
}` }
      ]
    },
    {
      heading: 'The same with your agent\'s card',
      html: `
<p>"Finished when" from Lesson 1.6 is such a line. The clearer it is, the longer you can let an agent work alone.</p>
`
    }
  ],
  exercises: [
    {
      id: 'finish-line-1',
      title: 'What belongs where in a goal?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Condition', 'Must not change', 'Budget'],
      items: [
      { text: 'Every part has a price above 0', bucket: 'Condition', why: 'True at the end, checkable' },
      { text: 'The number of parts, apart from duplicates', bucket: 'Must not change', why: 'Closes the shortcut with the empty list' },
      { text: 'At most 30 rounds and $2', bucket: 'Budget', why: 'Otherwise it runs on and on' },
      { text: 'The file can be opened by the ordering program', bucket: 'Condition', why: 'True at the end, checkable' },
      { text: 'The file with the prices from last year', bucket: 'Must not change', why: 'It\'s only for reading' }
    ]
    }
  ],
  quiz: [
    { q: 'What belongs in a goal for a long run?', options: ['A friendly wish', 'Conditions, what mustn\'t change, a budget, and what happens if it fails', 'As many details as possible about each single step that you\'d take yourself'], answer: 1, explain: 'Then the harness can see for itself whether it\'s finished.' },
    { q: '"All tests are green." What\'s the gap in this goal?', options: ['It can also be reached by deleting tests', 'Tests are never green', 'It has none'], answer: 0, explain: 'That\'s why "what mustn\'t change" belongs with it.' },
    { q: 'Who decides that the line is crossed?', options: ['The model that did the work, because nobody else knows it as well', 'The customer', 'A program that checks the conditions'], answer: 2, explain: 'Otherwise it\'s a claim again.' }
  ],
  project:
  {
    id: 'finish-line-p',
    title: 'A run with a finish line',
    instructions: `<p>Write <code>pursue(state, work, conditions, keep, budget)</code>.</p>
<ul><li><code>conditions</code>: a dictionary from text to a function <code>state -&gt; bool</code>. All of them have to be true at the end</li><li><code>keep</code>: the same, for things that must <b>always</b> hold</li><li><code>work(state, missing)</code>: gives back a new state. <code>missing</code> is the list of texts of the conditions that aren't true yet</li></ul>
<p>Before each round, check whether all conditions are true: <code>{"end": "reached", "state": ..., "rounds": n}</code>. After each round, check <code>keep</code>: if something's violated, <b>throw the new state away</b> and end with <code>"end": "broken"</code>, the last good state, and <code>"why"</code>: the text. After <code>budget</code> rounds without success: <code>"end": "budget"</code> with <code>"why"</code>: the list of what's missing.</p>`,
    starter: `def pursue(state, work, conditions, keep, budget):
    return {"end": "reached", "state": state, "rounds": 0}

print(pursue(0, lambda s, missing: s + 2, {"at least 5": lambda s: s >= 5}, {"at most 9": lambda s: s <= 9}, 10))
`,
    hint: '<code>missing = [text for text, holds in conditions.items() if not holds(state)]</code>. The same helper works for <code>keep</code>.',
    solution: `def pursue(state, work, conditions, keep, budget):
    def failing(rules, state):
        return [text for text, holds in rules.items() if not holds(state)]

    for rounds in range(budget + 1):
        missing = failing(conditions, state)
        if not missing:
            return {"end": "reached", "state": state, "rounds": rounds}
        if rounds == budget:
            return {"end": "budget", "state": state, "rounds": rounds, "why": missing}
        new = work(state, missing)
        broken = failing(keep, new)
        if broken:
            return {"end": "broken", "state": state, "rounds": rounds + 1, "why": broken[0]}
        state = new

print(pursue(0, lambda s, missing: s + 2, {"at least 5": lambda s: s >= 5}, {"at most 9": lambda s: s <= 9}, 10))
`,
    tests: `up = lambda s, m: s + 2
test("Reached after three rounds", lambda: assert_equal(pursue(0, up, {"at least 5": lambda s: s >= 5}, {}, 10), {"end": "reached", "state": 6, "rounds": 3}))
test("Already finished", lambda: assert_equal(pursue(7, up, {"at least 5": lambda s: s >= 5}, {}, 10)["rounds"], 0))
test("Budget used up", lambda: assert_equal(pursue(0, up, {"at least 50": lambda s: s >= 50}, {}, 3), {"end": "budget", "state": 6, "rounds": 3, "why": ["at least 50"]}))
test("A shortcut is thrown away", lambda: assert_equal(pursue([1, 1], lambda s, m: [], {"no doubles": lambda s: len(set(s)) == len(s)}, {"nothing gets lost": lambda s: len(s) > 0}, 5), {"end": "broken", "state": [1, 1], "rounds": 1, "why": "nothing gets lost"}))
def told():
    seen = []; pursue(0, lambda s, m: (seen.append(m), s + 1)[1], {"a": lambda s: s >= 1, "b": lambda s: s >= 2}, {}, 5); assert_equal(seen, [["a", "b"], ["b"]])
test("The worker learns what's missing", told)
`
  }
});
