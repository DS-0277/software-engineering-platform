window.LESSONS.push({
  id: 'agent-on-a-whiteboard',
  title: 'Design an agent on a whiteboard',
  summary: 'A clear order in 45 minutes.',
  sections: [
    {
      heading: '"Design an agent that handles complaints for an online shop"',
      html: `
<p>That's how such a task sounds: one sentence, on purpose with far too little in it. Whoever begins to draw boxes at once has lost the first quarter already. What people want to see is <b>an order</b>.</p>
<div class="tbl"><table><tr><th>Minutes</th><th>Step</th><th>What you say or draw</th></tr><tr><td>0 to 8</td><td><b>Ask</b></td><td>Who's writing? How many a day? What's allowed to happen without a person? What was the worst mistake last year?</td></tr><tr><td>8 to 13</td><td><b>Is it one at all?</b></td><td>What's plain code, what's a single call to a model, what's a loop?</td></tr><tr><td>13 to 25</td><td><b>Draw</b></td><td>The loop, three to six tools, whom it asks, where the state lives</td></tr><tr><td>25 to 35</td><td><b>What goes wrong?</b></td><td>Locks, foreign text, a crash in the middle, a provider that's down</td></tr><tr><td>35 to 42</td><td><b>How do we know that it's good?</b></td><td>Ten tasks, with two traps. One number for quality, one for cost</td></tr><tr><td>42 to 45</td><td><b>Launch</b></td><td>Shadow, a small share, the off switch. And: what would I leave out at first?</td></tr></table></div>
`
    },
    {
      heading: 'Work out a number',
      html: `
<p>A rough calculation makes you stand out, because hardly anybody does it. "200 complaints a day, 8 steps each, about 5,000 tokens in per step. With a middle model and caching, about 3.5 cents each, so 7 dollars a day. A person takes 7 minutes for one. So the model's price isn't the question. The question is how many of them come back to a person."</p>
`,
      examples: [
        { caption: 'The calculation from the whiteboard', code: `def sketch(jobs, steps, tokens_in, tokens_out, price_in, price_out, cached=0.8, handed_over=0.2, minutes=7, wage=30):
    paid = tokens_in * (1 - cached) + tokens_in * cached * 0.05
    model = steps * (paid * price_in + tokens_out * price_out) / 1e6
    people = handed_over * minutes / 60 * wage
    print(f"model {model * 100:.1f} cents, people {people * 100:.0f} cents per job")
    print(f"a day: \${jobs * (model + people):.0f} instead of \${jobs * minutes / 60 * wage:.0f}")

sketch(200, 8, 5000, 200, 2, 10)` }
      ]
    },
    {
      heading: 'Three sentences that help',
      html: `
<ul><li>"<b>I'll assume</b> that refunds above $50 go to a person. All right?" An assumption that you say aloud is work, a silent one is a trap</li><li>"<b>I'd leave that out at first</b>, because ..." Leaving out on purpose is the strongest thing at a whiteboard</li><li>"<b>I don't know</b> which version of the protocol is current. I'd look it up." True, and better than something invented</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'agent-on-a-whiteboard-1',
      title: 'The order holds, even under stress',
      instructions: `<p>Write <code>review(talk)</code>. <code>talk</code> is a list of pairs <code>(minute, topic)</code> in the order in which you brought them up. Topics: <code>"ask"</code>, <code>"needed"</code>, <code>"draw"</code>, <code>"faults"</code>, <code>"proof"</code>, <code>"launch"</code>. Give back a list of remarks, in exactly this order:</p>
<ul><li>for every topic that never came up: <code>"missing: &lt;topic&gt;"</code> (in the order from above)</li><li>if something was drawn before the first <code>"ask"</code> or without any: <code>"drew before asking"</code></li><li>if <code>"faults"</code> or <code>"proof"</code> came up for the first time in minute 38 or later: <code>"too late: &lt;topic&gt;"</code></li><li>if <code>"draw"</code> came up more than three times: <code>"stuck in the drawing"</code></li></ul>`,
      starter: `def review(talk):
    return []

print(review([(0, "draw"), (5, "ask"), (12, "needed"), (15, "draw"), (39, "faults")]))
`,
      hint: 'First collect the first minute for each topic: <code>first.setdefault(topic, minute)</code>. For "before", the order in the list counts, since two topics may have the same minute.',
      solution: `TOPICS = ["ask", "needed", "draw", "faults", "proof", "launch"]

def review(talk):
    first, order = {}, [topic for _, topic in talk]
    for minute, topic in talk:
        first.setdefault(topic, minute)
    out = ["missing: " + t for t in TOPICS if t not in first]
    if "draw" in order and ("ask" not in order or order.index("draw") < order.index("ask")):
        out.append("drew before asking")
    out += ["too late: " + t for t in ("faults", "proof") if first.get(t, 0) >= 38]
    if order.count("draw") > 3:
        out.append("stuck in the drawing")
    return out

print(review([(0, "draw"), (5, "ask"), (12, "needed"), (15, "draw"), (39, "faults")]))
`,
      tests: `G = [(0, "ask"), (8, "needed"), (13, "draw"), (25, "faults"), (35, "proof"), (42, "launch")]
test("A good conversation: no remarks", lambda: assert_equal(review(G), []))
test("Nothing at all", lambda: assert_equal(review([]), ["missing: " + t for t in ("ask", "needed", "draw", "faults", "proof", "launch")]))
test("Drew first", lambda: assert_equal(review([(0, "draw")] + [(0, "ask")] + G[1:]), ["drew before asking"]))
test("Never asked, but drew", lambda: assert_equal(review(G[1:]), ["missing: ask", "drew before asking"]))
test("Too late", lambda: assert_equal([review(G[:3] + [(37, "faults"), (38, "proof"), (42, "launch")]), review(G[:3] + [(38, "faults"), (40, "proof"), (42, "launch")])], [["too late: proof"], ["too late: faults", "too late: proof"]]))
test("Four times back to the drawing", lambda: assert_equal(review(G[:3] + [(16, "draw"), (18, "draw"), (20, "draw")] + G[3:]), ["stuck in the drawing"]))
`
    }
  ],
  quiz: [
    { q: 'What do you do in the first eight minutes?', options: ['Draw the loop', 'Ask: who, how many, what may happen without a person', 'Name the model'], answer: 1, explain: 'Without that, you\'re designing for somebody who doesn\'t exist.' },
    { q: 'The interviewer asks about something you don\'t know. What do you say?', options: ['Something that sounds plausible, and then you quickly change the subject', '"That isn\'t important"', '"I don\'t know that. This is how I\'d find out"'], answer: 2, explain: 'You\'ve demanded the same from your agent throughout the course.' },
    { q: 'Which topic is forgotten most often?', options: ['The model', 'The database, because everybody only talks about the model and the tools', 'How anybody notices that it\'s good'], answer: 2, explain: 'So it has a fixed place in your order: from minute 35.' }
  ],
  project:
  {
    id: 'agent-on-a-whiteboard-p',
    title: 'A trial run',
    instructions: `<p>45 minutes, a sheet of paper, somebody beside you or a recording.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task from the clock', placeholder: '...', rows: 4 }, { label: '2. My five questions at the beginning', placeholder: '...', rows: 4 }, { label: '3. What\'s plain code, what\'s a call to a model, what\'s a loop?', placeholder: '...', rows: 4 }, { label: '4. The two worst faults and what prevents them', placeholder: '...', rows: 4 }, { label: '5. My rough calculation', placeholder: '...', rows: 4 }, { label: '6. What I left out on purpose', placeholder: '...', rows: 4 }],
    checklist: ['I kept to the times, give or take three minutes', 'I spoke my assumptions aloud', 'I listened to the recording, or asked the person for one criticism'],
    model: `<p><b>Task:</b> a library wants an agent that answers questions about lost books.</p>
<p><b>Questions:</b> how many a week? Who may cancel fees? In which system are the loans? Which languages? What annoys people the most today?</p>
<p><b>Split:</b> the fee is code. "Is this about a lost book?" is one call. Searching for the book in three branches is a loop.</p>
<p><b>Faults:</b> it cancels fees for strangers (sign-in, limit in the code). It says "it's in the north branch", and it isn't (link to the entry, date of the last scan).</p>
<p><b>Calculation:</b> 30 a week, 6 steps, 2 cents. Not worth talking about. Building it costs more than a year of running it.</p>
<p><b>Left out:</b> phone, memory, a second agent.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
