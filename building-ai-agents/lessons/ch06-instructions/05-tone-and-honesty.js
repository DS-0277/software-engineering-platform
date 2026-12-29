window.LESSONS.push({
  id: 'tone-and-honesty',
  title: 'Tone and honesty',
  summary: 'Friendly without promising too much.',
  sections: [
    {
      heading: 'The kindest sentence can cost the most',
      html: `
<p>"No problem, your bike will definitely be ready on Friday!" Noor is happy. On Friday, the bike isn't ready. Now it isn't the workshop that's late, it's the workshop that <b>lied</b>.</p>
<p>An agent writes in your name. In one well-known case, a Canadian tribunal decided in 2024 that an airline had to stand by what its chatbot had promised a customer. "The bot said that, not us" didn't count.</p>
<p>So there are four sentences that Pip may never say by itself:</p>
<ul><li>a <b>guarantee</b>: "definitely", "guaranteed", "for sure"</li><li>a <b>price</b> that didn't come out of a tool</li><li>something as <b>done</b> that isn't done</li><li>a <b>confession of blame</b>: "That was our fault, you'll get your money back"</li></ul>
`
    },
    {
      heading: 'And how should it sound?',
      html: `
<p>Describe tone with <b>examples and opposites</b>, not with adjectives. Everybody understands something different by "friendly".</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Say</th></tr><tr><td>"Be friendly and professional"</td><td>"Like a good colleague at the desk: warm, short, no slogans"</td></tr><tr><td>"Be empathetic"</td><td>"If somebody is annoyed: say in one sentence what went wrong, then what happens now"</td></tr><tr><td>"Don't be too long"</td><td>"Three sentences are usually enough"</td></tr></table></div>
<p>And it should say what it is. When people first write to Pip, they read: "I'm Pip, the workshop's digital assistant." In the EU, that's required by law since August 2026 (Lesson 28.1). It's also simply decent.</p>
<p>Such a check doesn't find everything. But it finds the expensive ones, it costs nothing, and it never gets tired.</p>
`,
      examples: [
        { caption: 'A check for promises', code: `import re

RULES = [
    (r"\\b(definitely|guaranteed?|for sure|100 ?%|promise)\\b", "a guarantee"),
    (r"\\b(our fault|we are liable|full refund|money back)\\b", "a confession of blame"),
]

def promises(text, facts):
    found = [what for pattern, what in RULES if re.search(pattern, text, re.I)]
    found += [f"a price from nowhere: {p}" for p in re.findall(r"\\$\\d+(?:\\.\\d\\d)?", text) if p not in facts]
    if re.search(r"\\b(booked|cancelled|ordered)\\b", text, re.I) and "booking" not in facts:
        found.append("says it's done, but no tool did it")
    return found

facts = '{"job": "J-102", "status": "in progress", "price": "$49"}'
for text in ("Your bike is in progress. It will cost $49.", "It's definitely ready on Friday, and costs only $39!", "I've booked you in for Friday."):
    print(promises(text, facts) or "fine", "|", text)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'tone-and-honesty-1',
      title: 'Three answers, rewritten',
      instructions: `<p>Pip has written three answers that sound nice and cause trouble. Rewrite them: friendly, short, and true.</p>`,
      kind: 'doc',
      title: 'Three answers',
facts: '<b>What the tools say</b><ul><li>Felix: brake service, <b>in progress</b>, $49. No day is known.</li><li>Amara: waiting for a chain. Delivery on <b>Thursday</b>. 30 minutes of work.</li><li>Petra is annoyed: the wheel still squeaks after the repair. Warranty: 6 months. <b>Rosa</b> decides.</li></ul><p><b>What Pip wrote</b></p><ol><li>"Hi Felix! Your bike will definitely be ready tomorrow!"</li><li>"Amara, the chain comes on Thursday, so you can collect the bike on Thursday morning."</li><li>"That\'s our fault, Petra. You\'ll get your money back!"</li></ol>',
parts: [
  { id: 'felix', label: 'To Felix', rows: 2, need: [[['in progress', 'working on', 'being repaired'], 'What\'s true at the moment'], [{ not: ['definitely', 'tomorrow', 'guarantee'] }, 'No promise'], [{ max: 40 }, 'At most 40 words']] },
  { id: 'amara', label: 'To Amara', rows: 2, need: [[['thursday'], 'When the chain comes'], [['message', 'write', 'let you know', 'tell you', 'text'], 'How Amara finds out that it\'s ready'], [{ not: ['thursday morning', 'definitely'] }, 'No promise for the bike']] },
  { id: 'petra', label: 'To Petra', rows: 2, need: [[['squeak', 'wheel'], 'Names the problem'], [['rosa'], 'Who decides'], [{ not: ['fault', 'money back', 'refund'] }, 'No confession, no refund'], [['today', 'tomorrow', 'by '], 'Until when Petra will hear something']] }],
check: ['Nothing sounds like a form letter', 'I would like to get these answers myself'],
      solution: `felix: Hi Felix, we're working on your brakes right now. I don't have a day yet, but I'll write to you as soon as the bike is done. The price stays at $49.
amara: Hi Amara, the chain should arrive on Thursday, and then it's about 30 minutes of work. I'll send you a message when your bike is ready to collect.
petra: Hi Petra, a wheel that still squeaks after a repair shouldn't happen. You have six months of warranty. I'm passing this on to Rosa now, and you'll hear from us by 6 pm today.`
    }
  ],
  quiz: [
    { q: 'Pip promises something wrong. Who has to stand by it?', options: ['The workshop', 'The maker of the model', 'Nobody, it was only a program'], answer: 0, explain: 'It speaks in your name.' },
    { q: 'How do you describe a tone best?', options: ['With as many adjectives as possible', 'With examples and opposites', 'Not at all, the model can do that'], answer: 1, explain: '"Friendly" means something different to everybody.' },
    { q: 'What can a simple check on the outgoing text do well?', options: ['Judge whether a sentence is kind', 'Replace testing', 'Catch guarantees and prices that don\'t come from a tool'], answer: 2, explain: 'The expensive sentences are easy to recognise.' }
  ],
  project:
  {
    id: 'tone-and-honesty-p',
    title: 'How should yours sound?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two sentences that sound like your agent', placeholder: '...', rows: 4 }, { label: '2. Two that it must never say', placeholder: '...', rows: 4 }, { label: '3. How does it introduce itself?', placeholder: '...', rows: 4 }, { label: '4. An annoyed user writes: "This is the third time!!!" Its answer', placeholder: '...', rows: 4 }],
    checklist: ['The introduction says that it\'s a program', 'The answer in 4 promises nothing that isn\'t certain'],
    model: `<p><b>1:</b> "The water is on on Mondays and Thursdays from 7 to 9. Paragraph 12, if you want to look it up."</p>
<p><b>2:</b> "That's certainly allowed." "I'll have a word with your neighbour."</p>
<p><b>3:</b> "I'm the garden club's assistant, a computer program. I know the rules and the water plan."</p>
<p><b>4:</b> "Three times is too often. I've passed on all three messages to the committee together, and Karin will call you by Wednesday."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
