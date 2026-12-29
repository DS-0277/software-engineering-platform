window.LESSONS.push({
  id: 'todo-tool',
  title: 'A to-do list as a tool',
  summary: 'A list the agent keeps up to date.',
  sections: [
    {
      heading: 'A piece of paper, not a prison',
      html: `
<p>After twenty steps, the first message lies far back. "And please don't forget to write to Amara" was at the very end of it. A to-do list solves that in a surprisingly simple way: the agent writes one, and with <b>every update it lands at the end of the context again</b>, right where the attention is.</p>
<p>The tool can hardly do anything. It takes the list and gives it back:</p>
`,
      examples: [
        { caption: 'The smallest useful tool', code: `from spoke import tool, ToolError, Script, Shop, Agent, show

STEPS = []

@tool
def update_list(items: list):
    """Write or update your list of steps for this job. Always send the whole list.
    items: List of texts, each starting with [ ] open, [>] working on it, or [x] done"""
    if sum(i.startswith("[>]") for i in items) > 1:
        raise ToolError("Only one step can be [>] at a time.")
    STEPS[:] = items
    left = sum(not i.startswith("[x]") for i in items)
    return "\\n".join(items) + f"\\n({left} left)"

model = Script([
    {"name": "update_list", "input": {"items": ["[>] Find free times on Friday", "[ ] Ask Lin which one", "[ ] Write to Amara about the chain"]}},
    {"name": "update_list", "input": {"items": ["[x] Find free times on Friday", "[x] Ask Lin which one", "[>] Write to Amara about the chain"]}},
    "Lin takes 14:00, and Amara has a message.",
])
show(Agent(model, "You are Pip.", [update_list]).run("Find a time for Lin on Friday. And please don't forget to write to Amara."))` }
      ]
    },
    {
      heading: 'Three rules that make it work',
      html: `
<ul><li><b>Only one step at a time</b> is "working on it". Otherwise, everything is always half finished</li><li><b>Tick it off when it's done</b>, not when it's almost done</li><li><b>It may change.</b> New items come in, unnecessary ones go</li></ul>
<p>And a gift on top: you can show the list to the person. "Step 3 of 5" is worth more than any spinning wheel.</p>
`
    },
    {
      heading: 'The harness can use the list too',
      html: `
<p>If the model says "Done!" and the list still has open items, then something's wrong. Your code can see that, and give the answer back: "There's still one item open: write to Amara. Do it, or say why it isn't needed."</p>
`
    }
  ],
  exercises: [
    {
      id: 'todo-tool-1',
      title: 'Not so fast',
      instructions: `<p>Write <code>finish(answer, items)</code>. If all items begin with <code>[x]</code> or <code>[-]</code> (dropped), give back <code>("done", answer)</code>. Otherwise <code>("go on", text)</code>, where the text names all open items, without their marks. An empty list counts as done.</p>`,
      starter: `def finish(answer, items):
    return "done", answer

print(finish("Done!", ["[x] Find a time", "[ ] Write to Amara"]))
`,
      hint: '<code>[i[3:].strip() for i in items if not i.startswith(("[x]", "[-]"))]</code>',
      solution: `def finish(answer, items):
    left = [i[3:].strip() for i in items if not i.startswith(("[x]", "[-]"))]
    if not left:
        return "done", answer
    return "go on", "Still open: " + "; ".join(left) + ". Do it, or drop it with a reason."

print(finish("Done!", ["[x] Find a time", "[ ] Write to Amara"]))
`,
      tests: `test("Everything done", lambda: assert_equal(finish("ok", ["[x] a", "[-] b"]), ("done", "ok")))
def open():
    s, t = finish("ok", ["[x] first thing", "[ ] second thing", "[>] third thing"]); assert_equal(s, "go on"); assert_true("second thing" in t and "third thing" in t and "first thing" not in t, t)
test("Names what's open", open)
test("No list", lambda: assert_equal(finish("ok", []), ("done", "ok")))
`
    }
  ],
  quiz: [
    { q: 'Why does a to-do list help in a long run?', options: ['With each update, the open points are at the end of the context again', 'The tool does a part of the work itself while the model thinks about the next point', 'It makes the context smaller'], answer: 0, explain: 'The first message lies far back after twenty steps.' },
    { q: 'How many steps are "working on it"?', options: ['All that have been started', 'One', 'Three'], answer: 1, explain: 'Otherwise nothing ever gets finished.' },
    { q: 'The model says "Done!", and the list has an open item. What does the harness do?', options: ['Believe the model', 'End the run with an error, so that somebody starts it again from the beginning', 'Give the open item back: do it, or say why not'], answer: 2, explain: 'The list is a small check that costs nothing.' }
  ],
  project:
  {
    id: 'todo-tool-p',
    title: 'A list for a real job',
    instructions: `<p>Take something you'll do this week that has five to eight steps. Keep a list with the three marks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The list at the beginning', placeholder: '...', rows: 4 }, { label: '2. The list in the middle', placeholder: '...', rows: 4 }, { label: '3. What was added, what was dropped?', placeholder: '...', rows: 4 }, { label: '4. Would you have forgotten something without it?', placeholder: '...', rows: 4 }],
    checklist: ['There was never more than one step in progress'],
    model: `<p><b>1:</b> [>] Measure the shed, [ ] look up the rule, [ ] ask the neighbour, [ ] order wood, [ ] book a trailer.</p>
<p><b>2:</b> [x] measured, [x] rule, [>] neighbour, [ ] wood, [ ] trailer, [ ] ask about the roof colour.</p>
<p><b>3:</b> the roof colour was added: it's in the rule. The trailer was dropped, they deliver.</p>
<p><b>4:</b> the roof colour, certainly.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
