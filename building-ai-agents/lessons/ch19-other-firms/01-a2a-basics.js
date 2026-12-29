window.LESSONS.push({
  id: 'a2a-basics',
  title: 'A2A in plain words',
  summary: 'How it differs from MCP.',
  sections: [
    {
      heading: 'Pip orders, and somebody answers',
      html: `
<p>So far, a supplier has been a tool: <code>order_part</code> calls an interface. But by now, Northwheel has an agent of its own at the counter. It knows which chain could replace the CH-11, asks when the parts are needed, and can offer something. That's no longer a tool that you operate. It's <b>somebody you negotiate with</b>.</p>
<p>For this, there's an open standard: <b>A2A</b> (Agent2Agent). Google published it in 2025, it now belongs to the Linux Foundation, and version 1.0 came out in 2026. (Checked in December 2026.)</p>
`
    },
    {
      heading: 'The difference in one sentence',
      html: `
<p><b>With MCP, your agent uses a tool. With A2A, it gives another agent a job.</b></p>
<div class="tbl"><table><tr><th></th><th>MCP</th><th>A2A</th></tr><tr><td>On the other side</td><td>a tool or some data</td><td>an agent with a will and rules of its own</td></tr><tr><td>You say</td><td><code>part_stock(part="CH-11")</code></td><td>"We need 40 chains by February"</td></tr><tr><td>How it works inside</td><td>you know the inputs exactly</td><td>you don't see it, and don't need to</td></tr><tr><td>Duration</td><td>mostly seconds</td><td>seconds to days</td></tr><tr><td>It can ask back</td><td>rarely</td><td>yes, that's normal</td></tr></table></div>
<p>They don't exclude each other: Northwheel's agent uses MCP inside its own company to look into the stock. What it tells you comes through A2A.</p>
`
    },
    {
      heading: 'What A2A does not do',
      html: `
<ul><li>It doesn't make the other one <b>trustworthy</b>. It only regulates how you talk (more on this in Lesson 19.5)</li><li>It isn't needed for helpers in your <b>own</b> system. A function is enough there (Chapter 18)</li><li>It isn't everywhere yet. Many firms have a good interface and no agent. Then use the interface: it's faster, cheaper, and does exactly what it says</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'a2a-basics-1',
      title: 'MCP, A2A, or neither?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['MCP', 'A2A', 'Neither'],
      items: [
      { text: 'Pip looks up something in the workshop\'s own calendar', bucket: 'MCP', why: 'A tool with clear inputs.' },
      { text: 'The parts catalogue of a supplier, read only', bucket: 'MCP', why: 'Data. Nobody needs to negotiate.' },
      { text: 'The insurer\'s agent checks a damage report and asks for photos back', bucket: 'A2A', why: 'A process of its own, lasting days, with questions.' },
      { text: 'A supplier\'s agent offers alternatives and a delivery date', bucket: 'A2A', why: 'It decides something itself.' },
      { text: 'Work out the price with tax', bucket: 'Neither', why: 'A function.' },
      { text: 'A helper in your own program sums up a mail', bucket: 'Neither', why: 'A second loop in the same program is enough.' }
    ]
    },
    {
      id: 'a2a-basics-2',
      title: 'Tool or partner?',
      instructions: `<p>Write <code>how(partner)</code>. <code>partner</code> is a dictionary with <code>ours</code> (belongs to our own program), <code>decides</code> (decides something itself or asks back), <code>has_a2a</code> and <code>has_mcp</code>. Give back:</p>
<ul><li><code>"function"</code> if it's <code>ours</code></li><li><code>"a2a"</code> if it decides and has A2A</li><li><code>"mcp"</code> if it has MCP</li><li>otherwise <code>"plain interface"</code></li></ul>`,
      starter: `def how(partner):
    return "a2a"

print(how({"ours": True, "decides": True, "has_a2a": True, "has_mcp": False}))
`,
      hint: 'Four lines, in exactly this order.',
      solution: `def how(partner):
    if partner["ours"]:
        return "function"
    if partner["decides"] and partner["has_a2a"]:
        return "a2a"
    return "mcp" if partner["has_mcp"] else "plain interface"

print(how({"ours": True, "decides": True, "has_a2a": True, "has_mcp": False}))
`,
      tests: `P = lambda o, d, a, m: how({"ours": o, "decides": d, "has_a2a": a, "has_mcp": m})
test("Your own program", lambda: assert_equal(P(True, True, True, True), "function"))
test("A partner that decides", lambda: assert_equal(P(False, True, True, True), "a2a"))
test("Only data, although it speaks A2A", lambda: assert_equal(P(False, False, True, True), "mcp"))
test("Neither one", lambda: assert_equal((P(False, True, False, False), P(False, False, True, False)), ("plain interface", "plain interface")))
`
    }
  ],
  quiz: [
    { q: 'How do MCP and A2A differ?', options: ['With MCP, an agent uses a tool. With A2A, it gives another agent a job', 'A2A is the new name of MCP', 'MCP is only for Python'], answer: 0, explain: 'They complement each other.' },
    { q: 'Your lead calls a helper in the same program. What do you need?', options: ['A2A, because every conversation between two agents goes through this protocol', 'MCP', 'A function'], answer: 2, explain: 'Standards are for borders between systems.' },
    { q: 'What does A2A guarantee?', options: ['That the other agent is honest, because dishonest ones aren\'t let in', 'Only that both speak the same language', 'The best price'], answer: 1, explain: 'Trust is another matter.' }
  ],
  project:
  {
    id: 'a2a-basics-p',
    title: 'Who would you talk to?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. An outside partner of your agent', placeholder: '...', rows: 4 }, { label: '2. Is it a tool or somebody with decisions of its own?', placeholder: '...', rows: 4 }, { label: '3. What would you gain with A2A compared with a plain interface?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t chosen A2A because it\'s new'],
    model: `<p><b>1:</b> the garden centre that delivers soil and hoses.</p>
<p><b>2:</b> at the moment a web shop. So a tool.</p>
<p><b>3:</b> nothing, as long as we order twice a year. A mail is enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
