window.LESSONS.push({
  id: 'showing-a-run',
  title: 'Showing a good run',
  summary: 'Examples of whole tasks.',
  sections: [
    {
      heading: 'One example says more than ten rules',
      html: `
<p>"Answer briefly and friendly, but not too brief, name the price but not without the duration, and only ask one question at a time." You could describe it like that. Or you could show one:</p>
<p>> <b>Customer:</b> Can I come on Friday for a new chain? > > <b>Pip:</b> We're out of chains until Thursday. On Friday I'd have 10:00 or 14:00. It takes 30 minutes and costs $20 plus the chain, $28. Shall I ask Rosa whether I may book it already?</p>
<p>For agents, there's something special: don't only show a good <b>answer</b>, show a good <b>run</b>. Which step comes first? When does it ask? When does it stop?</p>
`
    },
    {
      heading: 'What makes a good example',
      html: `
<ul><li><b>It's real.</b> Take it from your best runs, not from your imagination</li><li><b>It shows a decision</b>, not the obvious. The easy case works anyway</li><li><b>They differ.</b> Three times "chain on Friday", and the agent thinks that everybody wants a chain on Friday</li><li><b>There are few.</b> Two or three. Each one costs tokens in every step</li><li><b>Its data can't be mistaken for real.</b> Otherwise the agent books for "Max Example" one day</li></ul>
<p>That last one happens more often than you'd think. A model can take a customer number out of an example and use it.</p>
`,
      examples: [
        { caption: 'An example inside the rules, clearly marked:', noRun: true, lang: 'text', code: `<example>
The customer wants a repair for which a part is missing.
1. find_customer
2. part_stock: 0, arrives on a later day
3. free_slots for the day after the arrival
4. Answer with two times. Do not book. Ask for a yes.
</example>
This is an example of the way of working. Names and numbers come only from the tools.` }
      ]
    }
  ],
  exercises: [
    {
      id: 'showing-a-run-1',
      title: 'Which example goes in?',
      instructions: `<p>You have room for one more. Which one helps the most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A customer changes their mind in the middle: first Friday, then Saturday, and the old slot has to be released', why: 'A decision that goes wrong without help. The example shows the order: first the new slot, then cancel the old one.' },
      { text: 'The same case as in the first example, with a different name', why: 'Teaches nothing new, and suggests that all cases look like this.' },
      { text: '"Hello!" "Hello, how can I help you?"', why: 'It can do that anyway.' }
    ],
      answer: 0
    },
    {
      id: 'showing-a-run-2',
      title: 'From a good run to an example',
      instructions: `<p>Write <code>as_example(title, messages)</code>. It turns a run into short lines that can go into the rules:</p>
<p>\`\`\`</p>
<example>
title
<ol><li>tool_a, tool_b</li><li>tool_c</li><li>Answer: <text></li></ol>
</example>
\`\`\`
<p>Each reply of the model is a step. Tools called together stand on one line, separated by commas. <b>No inputs and no results</b>, so that no real data gets into the rules. In the answer, replace customer numbers like <code>C-4</code> with <code>C-?</code>.</p>`,
      starter: `import re

def as_example(title, messages):
    return title

print(as_example("Part missing", [
    {"role": "user", "content": "Chain on Friday? Lin Wei"},
    {"role": "assistant", "content": "", "calls": [{"id": "1", "name": "find_customer", "input": {"name": "Lin Wei"}}]},
    {"role": "tool", "id": "1", "content": "C-4"},
    {"role": "assistant", "content": "None until Thursday, C-4."},
]))
`,
      hint: 'Take only the messages with the role "assistant" and number them with <code>enumerate(..., 1)</code>. <code>re.sub(r"\\bC-\\d+", "C-?", text)</code>.',
      solution: `import re

def as_example(title, messages):
    lines = ["<example>", title]
    replies = [m for m in messages if m["role"] == "assistant"]
    for n, m in enumerate(replies, 1):
        if m.get("calls"):
            lines.append(f"{n}. " + ", ".join(c["name"] for c in m["calls"]))
        else:
            lines.append(f"{n}. Answer: " + re.sub(r"\\bC-\\d+", "C-?", m["content"]))
    return "\\n".join(lines + ["</example>"])

print(as_example("Part missing", [
    {"role": "user", "content": "Chain on Friday? Lin Wei"},
    {"role": "assistant", "content": "", "calls": [{"id": "1", "name": "find_customer", "input": {"name": "Lin Wei"}}]},
    {"role": "tool", "id": "1", "content": "C-4"},
    {"role": "assistant", "content": "None until Thursday, C-4."},
]))
`,
      tests: `M = [{"role": "user", "content": "Lin Wei"}, {"role": "assistant", "content": "I look.", "calls": [{"id": "1", "name": "a", "input": {"x": "Lin Wei"}}, {"id": "2", "name": "b", "input": {}}]}, {"role": "tool", "id": "1", "content": "secret"}, {"role": "assistant", "content": "Done for C-4."}]
test("Steps in order", lambda: assert_equal(as_example("T", M), "<example>\\nT\\n1. a, b\\n2. Answer: Done for C-?.\\n</example>"))
test("No real data", lambda: assert_true("Lin" not in as_example("T", M) and "secret" not in as_example("T", M), "names or results slipped in"))
test("Only an answer", lambda: assert_equal(as_example("T", [{"role": "assistant", "content": "Hi"}]), "<example>\\nT\\n1. Answer: Hi\\n</example>"))
`
    }
  ],
  quiz: [
    { q: 'What does an example for an agent show best?', options: ['A particularly beautiful sentence', 'A whole run with a decision in it', 'All tools at once'], answer: 1, explain: 'The order and the moment of asking are hard to describe and easy to show.' },
    { q: 'Why no real customer numbers in examples?', options: ['The model might take them for real and use them', 'They\'re too long', 'They change every day, so the examples would have to be updated all the time'], answer: 0, explain: 'And besides, they\'d be in every single request.' },
    { q: 'How many examples?', options: ['As many as possible, because each one covers another case that could come up', 'Exactly one, always', 'Few, but different ones'], answer: 2, explain: 'Each costs tokens in every step, and equal ones teach the wrong lesson.' }
  ],
  project:
  {
    id: 'showing-a-run-p',
    title: 'Your best run',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A case in your agent where the order of the steps matters', placeholder: '...', rows: 4 }, { label: '2. The steps of a good run, in short lines', placeholder: '...', rows: 4 }, { label: '3. What decision does it show?', placeholder: '...', rows: 4 }, { label: '4. A second example that\'s really different', placeholder: '...', rows: 4 }],
    checklist: ['No real names or numbers in it', 'The easy case isn\'t in it'],
    model: `<p><b>1:</b> somebody wants to build a shed.</p>
<p><b>2:</b> 1. plot_info. 2. search_rules "shed". 3. Compare size and rule. 4. Answer with the paragraph, and a pointer to the form.</p>
<p><b>3:</b> first look how big the plot is, only then what's allowed.</p>
<p><b>4:</b> two rules contradict each other. It names both and passes it on to the committee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
