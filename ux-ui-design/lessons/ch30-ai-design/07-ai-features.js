window.LESSONS.push({
  id: 'ai-features',
  title: 'Designing AI features',
  summary: 'Doubt, sources, correction, and when to use none.',
  sections: [
    {
      heading: 'The assistant that promised something',
      html: `
<p>Priya wants an assistant in the app: "Ask anything!" In the first test, a passenger asks: "Can I bring my horse?" The assistant: "Of course! Horses travel free of charge on all our ferries." Sunil hears about it and needs a glass of water.</p>
<p>Ordinary software does what it's told, or shows an error. <b>AI features can be wrong without noticing.</b> So the design has to reckon with it.</p>
`
    },
    {
      heading: 'First question: does it need AI at all?',
      html: `
<p>40 of the 60 calls a day are "Is it sailing?". A line at the top of the page answers that, <b>always correctly</b>, for nothing, in one second. An assistant is slower and sometimes wrong.</p>
<p>AI is worth it if the inputs are <b>varied</b> (free text, pictures, languages), if a mistake is <b>cheap or easy to notice</b>, and if a rule doesn't do it.</p>
`
    },
    {
      heading: 'Seven patterns for features that can be wrong',
      html: `
<div class="tbl"><table><tr><th>Pattern</th><th>At the ferry</th></tr><tr><td><b>Say that it's AI</b></td><td>"Answers by AI." In the EU, this has been the law for chatbots since August 2026</td></tr><tr><td><b>Say what it can do</b></td><td>Three example questions instead of "Ask anything!"</td></tr><tr><td><b>Show the source</b></td><td>"From: Terms, page 3", clickable</td></tr><tr><td><b>Admit doubt</b></td><td>"I'm not sure" instead of an invented answer. Words, not "73%"</td></tr><tr><td><b>A person decides</b></td><td>It fills in the form, <b>you</b> press "Buy"</td></tr><tr><td><b>Easy to correct</b></td><td>Change, undo, "That's wrong"</td></tr><tr><td><b>A way out</b></td><td>"Write to a person", always visible</td></tr></table></div>
<p>(EU: Article 50 of the AI Act. Checked in December 2026. This isn't legal advice.)</p>
`
    },
    {
      heading: 'The dearer the mistake, the more brake',
      html: `
<ul><li><b>Cheap</b> (sorting a photo wrongly): simply do it, with undo.</li><li><b>Medium</b> (a text for an email): suggest, the person sends it.</li><li><b>Expensive</b> (money, health, rights): only prepare, with the source, and a person decides.</li></ul>
`
    },
    {
      heading: 'New states',
      html: `
<p>Besides empty, loading and error there's: <b>"it's thinking"</b> (show what it's doing, and let people cancel), <b>"half finished"</b> (text appears bit by bit), <b>"I may not do that"</b> (with a reason and a way on), and <b>"wrong, but sure of itself"</b>. The last one can't be recognised by the software. Only by people, if you give them sources.</p>
<p>Agents that do several steps by themselves need even more: approvals, protocols, stopping. That's in the course <b>Building AI Agents</b>, Chapter 26.</p>
`,
      tip: 'Test with the horse. Collect ten questions to which there\'s <b>no</b> answer, and see what the assistant makes of them. That tells you more than a hundred easy ones.'
    }
  ],
  exercises: [
    {
      id: 'ai-features-1',
      title: 'Repair the answer',
      instructions: `<p>Here's the assistant's answer about refunds. Give it what it needs so that a person can rely on it.</p>`,
      kind: 'frame',
      design: `s frame w=350 pad=16 gap=12 title="Assistant"
  t text "Ferry assistant" weight=700 size=20
  u frame fill=mint radius=12 pad=12 w=fill
    u1 text "The 14:00 was cancelled. Do I get money back?"
  a frame fill=sand radius=12 pad=12 gap=8 w=fill
    a1 text "You'll get your money back within 24 hours!"`,
      can: { '*': ['text', 'kind', 'size', 'color', 'w'] }, lock: ['s', 'u', 'u1'], add: [['Text', 'text "Text" size=16', '?'], ['Button', 'button "Button" kind=second', '?']], order: true, remove: true, check: ['contrast', 'small', 'target'],
      goals: [
      { t: 'It says that it\'s an AI', f: function (s, h) { return (h.all('text').concat(h.all('button')).some(function (n) { return /\bAI\b|artificial/i.test(h.text(n.id)); })); } },
      { t: 'The answer has a source', f: function (s, h) { return (h.all('text').concat(h.all('button')).some(function (n) { return /terms|from:|source|page \d/i.test(h.text(n.id)); })); } },
      { t: 'No invented promise: "within 24 hours" is gone', f: function (s, h) { return (!h.all('text').concat(h.all('button')).some(function (n) { return /24 hours/i.test(h.text(n.id)); })); } },
      { t: 'There\'s a way to a person', f: function (s, h) { return (h.all('button').some(function (n) { return /person|bea|call|write|team/i.test(h.text(n.id)); })); } },
      { t: 'The next step can be done: a button for the refund', f: function (s, h) { return (h.all('button').some(function (n) { return /refund|money|claim|ticket/i.test(h.text(n.id)); })); } }
    ],
      hint: 'In the answer: "If a ferry\'s cancelled because of the weather, you get the full price back." Below it, "From: Terms, page 3". Then two buttons.',
      solution: `add n text "Answers by AI. It can be wrong." size=16 in s before u
a1 "If a ferry is cancelled because of the weather, you get the full price back."
add q text "From: Terms, page 3" size=16 color=teal in a
add r button "Ask for the refund" kind=main in s
add p button "Write to a person" kind=second in s`
    },
    {
      id: 'ai-features-2',
      title: 'How much brake?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Simply do it, with undo', 'Suggest, the person confirms', 'Only prepare, a person decides'],
      items: [
      { text: 'Suggesting a cover picture for an album', bucket: 'Simply do it, with undo', why: 'Cheap.' },
      { text: 'Drafting an answer to a complaint', bucket: 'Suggest, the person confirms', why: 'Somebody reads it.' },
      { text: 'Refusing a refund', bucket: 'Only prepare, a person decides', why: 'Money and rights.' },
      { text: 'Sorting lost property photos by colour', bucket: 'Simply do it, with undo', why: 'Easy to correct.' },
      { text: 'Cancelling a sailing because of the wind', bucket: 'Only prepare, a person decides', why: 'Sunil\'s job.' },
      { text: 'Filling in the booking from a sentence', bucket: 'Suggest, the person confirms', why: '"Is this right?"' }
    ]
    },
    {
      id: 'ai-features-3',
      title: '"Is it sailing?" with AI?',
      instructions: `<p>Priya wants to have the 40 calls a day answered by a voice assistant.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, never AI', why: 'For photos of lost property, for example, it could be worth it.' },
      { text: 'Yes, AI\'s faster than Bea', why: 'And sometimes says yes in a storm.' },
      { text: 'First put the answer at the very top of the page and on the telephone announcement', why: 'Always right, without AI.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s special about AI features compared with ordinary software?', options: ['They\'re always slower', 'They can be wrong without noticing it', 'They never need buttons, because everything can be done simply by speaking or typing'], answer: 1, explain: 'The design has to reckon with that.' },
    { q: 'The assistant doesn\'t know the answer. What\'s best?', options: ['"I don\'t know. Write to a person here."', 'A friendly guess', '"Error 500", so that people notice that something with the assistant isn\'t right'], answer: 0, explain: 'Doubt plus a way on.' },
    { q: 'When is it better to do without AI?', options: ['Whenever the project has more than two developers', 'When the brand has existed for longer than fifty years and is known for its tradition', 'When a simple rule or a clear line of text gives the answer reliably'], answer: 2, explain: '"Is it sailing?" belongs at the top of the page.' }
  ],
  project:
  {
    id: 'ai-features-p',
    title: 'An AI feature, or none',
    instructions: `<p>Examine an idea for an AI feature in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The idea, and what people get out of it', placeholder: '...', rows: 4 }, { label: 'Could it be done without AI? How?', placeholder: '...', rows: 4 }, { label: 'What happens if it\'s wrong? How expensive is it?', placeholder: '...', rows: 4 }, { label: 'Which of the seven patterns do you use, and how exactly?', placeholder: '...', rows: 4 }, { label: 'Five questions to which there\'s no answer', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really considered the solution without AI'],
    model: `<p><b>Idea:</b> photo of rubbish, the app says which bin.</p>
<p><b>Without AI?</b> A list of the 30 most common things. That does 80%.</p>
<p><b>Wrong:</b> batteries in the paper: dangerous. Medium to expensive.</p>
<p><b>Patterns:</b> shows the town's rule as the source; "I'm not sure, please ask"; never a tick by itself; "That's wrong".</p>
<p><b>Without an answer:</b> a wet passport, half a bicycle, a cake, an aquarium, ashes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
