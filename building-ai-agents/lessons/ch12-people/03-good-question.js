window.LESSONS.push({
  id: 'good-question',
  title: 'Asking a good question',
  summary: 'One clear question at the right moment.',
  sections: [
    {
      heading: '"What should I do?"',
      html: `
<p>That's the most expensive question of all: it hands the whole job back. A good question has the work already in it. Compare:</p>
<ul><li>"There's a problem with the order. What should I do?"</li><li>"Northwheel can't deliver the chains before the 14th. Velo Direct can, for $36 more. Three appointments depend on it. Shall I order from Velo Direct? I need to know by 15:00."</li></ul>
<p>For the second one, Rosa needs four seconds.</p>
`
    },
    {
      heading: 'The recipe',
      html: `
<ol><li><b>What's happened</b>, one sentence</li><li><b>The choices</b>, two or three, with their consequences</li><li><b>A recommendation</b>, with one reason</li><li><b>By when</b>, and what happens if no answer comes</li></ol>
<p>And <b>one</b> question at a time. If you ask three, you get an answer to the easiest.</p>
`
    },
    {
      heading: 'When to ask at all',
      html: `
<ul><li><b>Not</b> when a tool knows the answer. "How many chains do we have?" is no question for Rosa</li><li><b>Early</b>, when the answer changes everything that follows. Not after two hours of work</li><li><b>Bundled</b>, when several small things can wait: once at midday instead of eight times</li><li>And <b>never twice</b> the same thing. What Rosa has answered goes into the rules or into the memory</li></ul>
<p>"But only five." This answer wasn't one of the choices, and it's the most important one. So always leave room for free text.</p>
`,
      examples: [
        { caption: 'Pip asks, and goes on in the meantime', code: `from spoke import Shop, Script, Agent, show

shop = Shop()
shop.answers = {"Velo Direct": "Yes, order there. But only five."}
model = Script([
    {"name": "part_stock", "input": {"part": "chain"}},
    {"name": "ask_person", "input": {"question": "Northwheel can only deliver on the 14th. Velo Direct can on Thursday, for $36 more. Three appointments depend on it. I recommend Velo Direct. Yes or no, by 15:00? Without an answer, I will move the three appointments."}},
    {"name": "order_part", "input": {"part": "CH-11", "quantity": 5}},
    "Five chains are ordered from Velo Direct. All three appointments stay.",
])
show(Agent(model, "You are Pip.", shop).run("Northwheel has called: the chains will not come before the 14th. Look after the appointments on Friday."))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'good-question-1',
      title: 'Which question do you send?',
      instructions: `<p>Pip is supposed to write a text about winter prices. Rosa's note says: "a bit cheaper than last year".</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"How would you like the text?"', why: 'Rosa doesn\'t know either, as long as there\'s nothing to look at.' },
      { text: '"Last year, the full service was $85. Shall I write $79 for December to February? The draft is ready, only the number is missing."', why: 'The work\'s done, one number is asked for, and there\'s a suggestion.' },
      { text: '"What was last year\'s price? What does cheaper mean? For how long? Which photo? Who proofreads?"', why: 'Five questions, one of which the agent could look up. An answer will come to the last one.' }
    ],
      answer: 1
    },
    {
      id: 'good-question-2',
      title: 'Is it ready to be asked?',
      instructions: `<p>Write <code>check_question(q)</code>. <code>q</code> is a dictionary with <code>fact</code>, <code>choices</code> (list), <code>recommend</code>, <code>by</code> (time), <code>otherwise</code>. Give back the list of what's missing, in this order: <code>"fact"</code> if it's empty, <code>"choices"</code> if there are fewer than 2 or more than 4, <code>"recommend"</code> if the recommendation isn't one of the choices, <code>"by"</code> if it's empty, <code>"otherwise"</code> if it's empty. Missing entries count as empty.</p>`,
      starter: `def check_question(q):
    return []

print(check_question({"fact": "Late until the 14th", "choices": ["Velo Direct", "wait"], "recommend": "Velo Direct", "by": "15:00"}))
`,
      hint: '<code>q.get("choices", [])</code> helps with missing entries.',
      solution: `def check_question(q):
    choices = q.get("choices", [])
    faults = [] if q.get("fact") else ["fact"]
    if not 2 <= len(choices) <= 4:
        faults.append("choices")
    if q.get("recommend") not in choices:
        faults.append("recommend")
    return faults + [k for k in ("by", "otherwise") if not q.get(k)]

print(check_question({"fact": "Late until the 14th", "choices": ["Velo Direct", "wait"], "recommend": "Velo Direct", "by": "15:00"}))
`,
      tests: `Q = {"fact": "x", "choices": ["a", "b"], "recommend": "a", "by": "15:00", "otherwise": "wait"}
test("Complete", lambda: assert_equal(check_question(Q), []))
test("What should I do?", lambda: assert_equal(check_question({"fact": "Problem"}), ["choices", "recommend", "by", "otherwise"]))
test("Too many choices", lambda: assert_equal(check_question({**Q, "choices": list("abcde")}), ["choices"]))
test("Recommends something that isn't there", lambda: assert_equal(check_question({**Q, "recommend": "c"}), ["recommend"]))
`
    }
  ],
  quiz: [
    { q: 'What\'s missing in "There\'s a problem. What should I do?"', options: ['Politeness: a greeting, a please and a thank you to the person who\'s helping', 'Everything that makes it quick to answer: facts, choices, a recommendation, a deadline', 'Nothing'], answer: 1, explain: 'It hands the whole job back.' },
    { q: 'Why say what happens without an answer?', options: ['The work can go on, and the person knows what silence means', 'To put on pressure', 'It\'s customary'], answer: 0, explain: 'Silence is the most common answer.' },
    { q: 'Why always allow free text as well?', options: ['For chatting', 'Because buttons look different on every phone and are easily pressed by mistake', 'The best answer is sometimes none of the choices'], answer: 2, explain: '"Yes, but only five."' }
  ],
  project:
  {
    id: 'good-question-p',
    title: 'A question from your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s happened', placeholder: '...', rows: 4 }, { label: '2. The choices, with consequences', placeholder: '...', rows: 4 }, { label: '3. The recommendation, with a reason', placeholder: '...', rows: 4 }, { label: '4. By when, and what happens otherwise', placeholder: '...', rows: 4 }, { label: '5. What should your agent never ask, because it can look it up?', placeholder: '...', rows: 4 }],
    checklist: ['The answer takes less than ten seconds'],
    model: `<p><b>1:</b> two members want plot 9.</p>
<p><b>2:</b> by date of the request (Mina, 3 March), or by lot.</p>
<p><b>3:</b> by date, because the rules say so in paragraph 4.</p>
<p><b>4:</b> by Friday. Otherwise, I'll write to both that it's taking a week longer.</p>
<p><b>5:</b> who has been on the list since when.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
