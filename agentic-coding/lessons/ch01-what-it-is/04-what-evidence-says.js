window.LESSONS.push({
  id: 'what-evidence-says',
  title: 'What the evidence says',
  summary: 'Studies on speed and stability, and why your feeling is a poor stopwatch.',
  sections: [
    {
      heading: 'Faster? It depends on who\'s holding the watch',
      html: `
<p>In early 2025, the research group METR let sixteen experienced developers do 246 real tasks in projects they knew well. For each task, a coin decided whether AI was allowed.</p>
<ul><li>Before: they expected to be <b>24% faster</b> with AI</li><li>Afterwards: they believed they had been <b>20% faster</b></li><li>Measured: they had been <b>19% slower</b></li></ul>
<p>They weren't lying. Typing less <i>feels</i> fast. Waiting, reading and repairing don't feel like work, so nobody counts them.</p>
`
    },
    {
      heading: 'And since then?',
      html: `
<p>Tools got a lot better. METR tried again, and in February 2026 it published new numbers: this time it looked like a gain, <b>18% less time</b> for people from the first study and <b>4% less</b> for new people. But the uncertainty is so wide that both could also be zero or worse, and METR itself calls the evidence very weak. One reason is telling: many developers no longer wanted to do tasks <i>without</i> AI, so the comparison itself broke.</p>
<p>Looking at whole teams, the DORA research of 2025 found about 90% of nearly 5,000 people using AI at work. More got finished, but there was also <b>less stability</b>: more changes that had to be repaired. DORA calls AI an <b>amplifier</b>. Good habits get stronger, and so does a mess.</p>
`
    },
    {
      heading: 'What to do with that',
      html: `
<ul><li>Don't promise anyone "twice as fast". Nobody has shown that for ordinary work in a project that already exists</li><li>Don't conclude "useless" either. One old study with older tools isn't a verdict on today</li><li><b>Measure yourself</b>, over ten tasks, and count everything: briefing, waiting, reading, repairing. Lesson 25.3 shows you how</li></ul>
`,
      tip: 'When somebody shows you a number, ask three questions. Who measured it, the maker of the tool? What exactly was measured, lines or finished work? And did anybody count the repairs?'
    }
  ],
  exercises: [
    {
      id: 'what-evidence-says-1',
      title: '"Our team is 10 times faster with agents"',
      instructions: `<p>A post with this title gets 4,000 likes. In the text: "We now write ten times as many lines of code per week."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Lines aren\'t results. I\'d ask how many finished features there were, and how many repairs', why: 'That\'s the number that customers notice.' },
      { text: 'It must be a lie. Nobody can write ten times as many lines as before without cheating', why: 'The number may well be right. It just measures the wrong thing.' },
      { text: 'Our team should write more lines', why: 'Then you\'d have ten times as much to read, test and look after.' },
      { text: 'Great, we need that too', why: 'More lines is what an agent does all by itself. It says nothing about finished work.' }
    ],
      answer: 0
    },
    {
      id: 'what-evidence-says-2',
      title: 'Ana says: "The study proves that AI makes you slower"',
      instructions: `<p>She means the METR study from early 2025. What's the best answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wrong, everybody knows it\'s faster. A single study can\'t change that, and it was done with old models', why: '"Everybody knows" is exactly what the sixteen developers believed too.' },
      { text: 'It shows that feeling and stopwatch can differ by 39 points. What\'s true for us, we have to measure', why: 'The gap between felt and measured is the most lasting result of that study.' },
      { text: 'Right, so we\'ll leave it', why: 'The tools of early 2025 aren\'t today\'s, and it was one kind of work: experts in projects they had known for years.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'In METR\'s early study, developers felt 20% faster. What was measured?', options: ['20% faster', '19% slower', 'No difference'], answer: 1, explain: 'Feeling and measurement pointed in opposite directions.' },
    { q: 'Why is METR careful about its newer numbers?', options: ['The uncertainty is wide, and many people no longer wanted to work without AI', 'The tasks were too easy, so that people with and without AI finished at nearly the same time', 'Nobody took part'], answer: 0, explain: 'A comparison needs both sides.' },
    { q: 'What does DORA mean by "amplifier"?', options: ['AI makes teams louder', 'AI strengthens what\'s already there, the good and the bad', 'AI makes weak teams just as good as strong ones within a few months'], answer: 1, explain: 'That\'s why checks and small steps matter more with agents, not less.' }
  ],
  project:
  {
    id: 'what-evidence-says-p',
    title: 'Your stopwatch',
    instructions: `<p>Do one small task you know well, and write down the times honestly. If you have no agent yet, do it without one: you'll need the number later.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task, and my estimate', placeholder: '...', rows: 4 }, { label: '2. Minutes for: understanding, doing, waiting, checking, repairing', placeholder: '...', rows: 4 }, { label: '3. The total, compared with my feeling', placeholder: '...', rows: 4 }, { label: '4. What did I nearly forget to count?', placeholder: '...', rows: 4 }],
    checklist: ['The estimate was written down before I started', 'Checking and repairing are counted separately', 'I noted what it felt like before I looked at the total'],
    model: `<p><b>Task:</b> sort the stalls by name. Estimate: 15 minutes.</p>
<p><b>Times:</b> understanding 6, doing 4, waiting 0, checking 5, repairing 9. "Älplerkäse" was sorted after Z.</p>
<p><b>Total:</b> 24 minutes. Felt like ten.</p>
<p><b>Nearly forgotten:</b> the repair. I'd already closed the matter in my head.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
