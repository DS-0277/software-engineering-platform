window.LESSONS.push({
  id: 'which-rules',
  title: 'Which rules apply',
  summary: 'Risk levels, dates, and when to ask a lawyer.',
  sections: [
    {
      heading: 'It\'s the use that counts',
      html: `
<p>The EU's law on AI, the <b>AI Act</b>, doesn't ask "how clever is it?" but "<b>what's it used for?</b>" The same agent may be harmless in a bicycle workshop and strictly regulated in a job centre.</p>
<div class="tbl"><table><tr><th>Level</th><th>Examples</th><th>What applies</th></tr><tr><td><b>Forbidden</b></td><td>Manipulating people to their harm, scoring citizens</td><td>Not allowed</td></tr><tr><td><b>High risk</b></td><td>Choosing applicants, granting loans, marking exams, medical devices</td><td>Many duties: risk management, records, supervision by people</td></tr><tr><td><b>Transparency</b></td><td>Talking to customers, generated pictures and texts</td><td>Say what it is</td></tr><tr><td><b>Everything else</b></td><td>Sorting spare parts</td><td>No special duties from this law</td></tr></table></div>
`
    },
    {
      heading: 'The dates (checked in December 2026)',
      html: `
<ul><li><b>2 February 2025</b>: the bans apply</li><li><b>2 August 2026</b>: the transparency duties apply (Lesson 28.1)</li><li><b>2 December 2027</b>: high-risk uses such as recruitment, loans, education. This was postponed in summer 2026 (originally August 2026)</li><li><b>2 August 2028</b>: high risk in products that are regulated anyway, such as machines</li></ul>
<p>For breaches of the transparency duties, up to 15 million euros or 3% of the yearly turnover are possible, for small companies the lower of the two.</p>
`
    },
    {
      heading: 'And everything that has always applied',
      html: `
<p>An agent doesn't stand outside the ordinary law. <b>Data protection</b> (next lesson), <b>consumer protection</b> (prices must be right), rules for <b>recording calls</b>, <b>working-time law</b> if it draws up rotas, professional rules for doctors, lawyers, banks. And other countries have rules of their own.</p>
<p><b>When to ask a lawyer?</b> If the agent decides about people. If it's about health, money, work, children or authorities. If you sell it to others. In short: if you hesitate at the first question of the path above.</p>
`,
      examples: [
        { caption: 'A list for the first talk', code: `QUESTIONS = {"decides": "Does it decide about people, or prepare such decisions?", "health": "Does it process health data?", "children": "Do children use it?", "sold": "Do others use it under their own name?", "abroad": "In which countries are the users?"}

def prepare(answers):
    return [f"{QUESTIONS[k]}  {v}" for k, v in answers.items() if v and v != "no"] or ["Nothing special. All the same, write down that you've asked yourself."]

print("\\n".join(prepare({"decides": "no", "health": "no", "children": "no", "sold": "no", "abroad": "Germany, France"})))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'which-rules-1',
      title: 'Which level?',
      instructions: `<p>Sort by use. (Simplified, according to the EU's AI Act.)</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['High risk', 'Transparency', 'No special duties'],
      items: [
      { text: 'An agent chooses which applicants are invited', bucket: 'High risk', why: 'Recruitment is explicitly on the list.' },
      { text: 'An agent assesses whether somebody gets a loan', bucket: 'High risk', why: 'Creditworthiness is on it as well.' },
      { text: 'Pip answers customers in the chat', bucket: 'Transparency', why: 'It must say that it\'s an AI.' },
      { text: 'An agent generates a photo of a person who doesn\'t exist, for an advert', bucket: 'Transparency', why: 'Artificial pictures need a mark that machines can read.' },
      { text: 'An agent sorts spare parts by number', bucket: 'No special duties', why: 'No person is affected.' },
      { text: 'An agent looks for spelling mistakes in the price list', bucket: 'No special duties', why: 'An ordinary tool.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does the EU\'s AI Act mostly go by?', options: ['The size of the model and the number of customers who use it each month', 'What the system\'s used for', 'The programming language'], answer: 1, explain: 'The same agent can be harmless or strictly regulated.' },
    { q: 'An agent sorts applications. What do you do?', options: ['Just begin, it\'s only software', 'Treat it as high risk and get advice, before you build', 'Put "AI" in front of the name, because that\'s enough for every kind of use'], answer: 1, explain: 'Work is on the list of high-risk uses.' },
    { q: 'Do the ordinary laws still apply to an agent?', options: ['Yes, all of them: data protection, consumer protection, working law ...', 'No, the AI Act replaces them for everything that a computer decides', 'Only during the day'], answer: 0, explain: 'The AI Act comes on top.' }
  ],
  project:
  {
    id: 'which-rules-p',
    title: 'Your bearing',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s your agent used for, in one sentence?', placeholder: '...', rows: 4 }, { label: '2. Does it decide about people?', placeholder: '...', rows: 4 }, { label: '3. The level you suspect, and why', placeholder: '...', rows: 4 }, { label: '4. Two other laws that could apply', placeholder: '...', rows: 4 }, { label: '5. The first question for a lawyer', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve written down the date and my reasons'],
    model: `<p><b>1:</b> it reads meters and answers questions about the club's rules.</p>
<p><b>2:</b> no. Who gets a plot is decided by the committee.</p>
<p><b>3:</b> transparency, because it talks to members.</p>
<p><b>4:</b> data protection; the club's own statutes.</p>
<p><b>5:</b> "May we keep the photos if a name can be seen on them?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
