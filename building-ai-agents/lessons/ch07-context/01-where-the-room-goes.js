window.LESSONS.push({
  id: 'where-the-room-goes',
  title: 'Where the room goes',
  summary: 'Rules, tools, results, history.',
  sections: [
    {
      heading: 'The model sees one shelf',
      html: `
<p>Everything the model knows at a step lies in its <b>context</b>: rules, tools, the conversation, all results. There's no second place. What isn't there doesn't exist for it.</p>
<p>The shelf is large by now, a million tokens with some models. Why save, then?</p>
<ul><li><b>Money</b>: everything on it is read again at every step</li><li><b>Time</b>: a long context takes longer to read</li><li><b>Attention</b>: the more lies there, the easier it is to overlook the one important line. That gets noticeable long before the shelf is full</li></ul>
`
    },
    {
      heading: 'Measure first',
      html: `
<p>With most agents, it isn't the conversation that takes up the room, but the <b>tool results</b>. Look before you save:</p>
<p>Here, in a small workshop with neat results, it's the tools. With real programs, the last line soon wins.</p>
`,
      examples: [
        { caption: 'Who takes how much?', code: `from spoke import Shop, Model, Agent, tokens, bars

shop = Shop()
rules = "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book."
history = []
for question in ("Is my bike ready? I am Noor Haddad.", "How long is the warranty?", "And do you have inner tubes?", "Can I come on Friday for a puncture?"):
    history = Agent(Model(seed=2), rules, shop).run(question, before=history).messages

parts = {
    "rules": tokens(rules),
    "tools": sum(tokens(t) for t in shop.tools()),
    "what the customer wrote": sum(tokens(m["content"]) for m in history if m["role"] == "user"),
    "what Pip wrote": sum(tokens(m["content"]) + tokens(m.get("calls", [])) for m in history if m["role"] == "assistant"),
    "tool results": sum(tokens(m["content"]) for m in history if m["role"] == "tool"),
}
total = sum(parts.values())
for name, n in parts.items():
    print(f"{name:25} {n:5}")
bars({name: n / total for name, n in parts.items()}, "Share of the context")`, jsCaption: 'The same in JavaScript:', js: `const shop = new Shop();
const rules = "You are Pip. Today is 2027-01-04. Check the stock before you book. If a part is missing, do not book.";
let history = [];
for (const question of ["Is my bike ready? I am Noor Haddad.", "How long is the warranty?", "And do you have inner tubes?", "Can I come on Friday for a puncture?"])
  history = new Agent({ model: new Model({ seed: 2 }), rules, tools: shop }).run(question, history).messages;

const sum = (role, f) => history.filter((m) => m.role === role).reduce((a, m) => a + f(m), 0);
const parts = {
  "rules": tokens(rules),
  "tools": shop.tools().reduce((a, t) => a + tokens(t), 0),
  "what the customer wrote": sum("user", (m) => tokens(m.content)),
  "what Pip wrote": sum("assistant", (m) => tokens(m.content) + tokens(m.calls || [])),
  "tool results": sum("tool", (m) => tokens(m.content))
};
for (const [name, n] of Object.entries(parts)) console.log(name.padEnd(25), String(n).padStart(5));` }
      ]
    }
  ],
  exercises: [
    {
      id: 'where-the-room-goes-1',
      title: 'The household book',
      instructions: `<p>Write <code>budget(parts, window, keep_free)</code>. <code>parts</code> is a dictionary from name to tokens. <code>keep_free</code> is the share of the window that should stay free for the answer (such as 0.2). Give back a dictionary:</p>
<ul><li><code>used</code>: the sum</li><li><code>limit</code>: how much may be used at most (whole number, rounded down)</li><li><code>over</code>: how much too much it is, at least 0</li><li><code>biggest</code>: the name of the largest part</li></ul>`,
      starter: `def budget(parts, window, keep_free):
    return {}

print(budget({"rules": 900, "tools": 5200, "results": 71000}, 100_000, 0.25))
`,
      hint: '<code>int(window * (1 - keep_free))</code>, and <code>max(0, used - limit)</code>.',
      solution: `def budget(parts, window, keep_free):
    used = sum(parts.values())
    limit = int(window * (1 - keep_free))
    return {"used": used, "limit": limit, "over": max(0, used - limit), "biggest": max(parts, key=parts.get)}

print(budget({"rules": 900, "tools": 5200, "results": 71000}, 100_000, 0.25))
`,
      tests: `test("Too much", lambda: assert_equal(budget({"a": 60, "b": 30}, 100, 0.25), {"used": 90, "limit": 75, "over": 15, "biggest": "a"}))
test("It fits", lambda: assert_equal(budget({"a": 10, "b": 30}, 100, 0.25), {"used": 40, "limit": 75, "over": 0, "biggest": "b"}))
`
    }
  ],
  quiz: [
    { q: 'Why save room even if the context is far from full?', options: ['Because the provider demands that a part of the context stays empty at all times for its own use', 'Every step costs money and time for everything, and important lines get lost in the crowd', 'So that the answers get longer'], answer: 1, explain: 'Attention gets worse long before the shelf is full.' },
    { q: 'What takes up the most room in most real agents?', options: ['The results of tools', 'The rules', 'The questions of the users'], answer: 0, explain: 'Measure it before you save anywhere.' },
    { q: 'Something isn\'t in the context. What does the model know about it?', options: ['It remembers it from last time', 'It looks it up by itself before it answers, as long as the question is clear enough', 'Nothing, except what it learned in training'], answer: 2, explain: 'There\'s no second place.' }
  ],
  project:
  {
    id: 'where-the-room-goes-p',
    title: 'Your shelf',
    instructions: `<p>Estimate for your own agent (one page of text is about 700 tokens):</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rules', placeholder: '...', rows: 4 }, { label: '2. Tools: how many, about 70 to 300 tokens each', placeholder: '...', rows: 4 }, { label: '3. A typical result, and how many per run', placeholder: '...', rows: 4 }, { label: '4. The largest item, and one idea to make it smaller', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve put a number on everything'],
    model: `<p><b>1:</b> half a page, 350.</p>
<p><b>2:</b> five tools, 600 together.</p>
<p><b>3:</b> <code>search_rules</code> gives back three paragraphs, 500 tokens, up to four times: 2,000.</p>
<p><b>4:</b> the results. Give back only the paragraph that fits, and the numbers of the other two.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
