window.LESSONS.push({
  id: 'words-design',
  title: 'Words are design',
  summary: 'A screen with only its text.',
  sections: [
    {
      heading: 'Take away the pictures',
      html: `
<p>Imagine an app without colours, boxes and icons. Only the words are left. Can you still use it? Usually yes. Now take away the words and leave the rest. Nobody knows any more what to do.</p>
<p>Words are the greatest part of every interface. And yet they often come last: "Theo, just write something in there." That's how "Invalid input (code 4)" comes about.</p>
<p>Writing the texts in an interface is called <b>UX writing</b>. It's design work with another tool. It costs the least and often achieves the most.</p>
`
    },
    {
      heading: 'Three jobs of a text',
      html: `
<p>Every text in an interface has at least one of three jobs:</p>
<ol><li><b>Help somebody act:</b> buttons, labels, steps.</li><li><b>Help somebody understand:</b> what's happening, what it costs, what happens next.</li><li><b>Build trust:</b> honest, friendly, the way a good person at the window speaks.</li></ol>
<p>If a sentence does none of these, delete it. "Welcome to our website!" does nothing.</p>
`
    },
    {
      heading: 'Write early',
      html: `
<p>Write the words <b>together with</b> the wireframe, not afterwards. Even better: write the whole purchase <b>as a conversation</b> first, as if Bea were selling the ticket:</p>
<p>> "Where to?" "To Tern." "Today?" "Yes, with two bicycles." "The 10:15 still has room. That's $51." "By card."</p>
<p>There's your flow, with all the texts. If a sentence would sound strange at the window, it's strange on the screen too.</p>
`,
      tip: 'Read every text aloud. If you stumble or feel embarrassed, rewrite it.'
    }
  ],
  exercises: [
    {
      id: 'words-design-1',
      title: 'Only the words',
      instructions: `<p>Change the texts only. The person has chosen the 10:15 to Tern and is about to pay $51.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Payment"
  t text "Payment gateway" size=22 weight=700
  a text "You're about to initiate a transaction. Please verify all information prior to submission." size=16
  sum text "Total amount due: 51.00 USD" size=17 weight=700
  ok button "Submit" kind=main w=fill
  no button "Abort" kind=quiet w=fill`,
      can: { t: ['text'], a: ['text'], sum: ['text'], ok: ['text'], no: ['text'] },
      goals: [
      { t: 'The heading says where it\'s going', f: function (s, h) { return (/tern/i.test(h.text('t'))); } },
      { t: 'The explanation has at most twelve words and none of the officialese', f: function (s, h) { return (h.text('a').split(/\s+/).length <= 12 && !/initiate|transaction|verify|prior|submission/i.test(h.text('a'))); } },
      { t: 'The main button says what happens and what it costs', f: function (s, h) { return (/pay|buy/i.test(h.text('ok')) && /51/.test(h.text('ok'))); } },
      { t: 'The way back doesn\'t sound like an accident', f: function (s, h) { return (!/abort/i.test(h.text('no')) && /back|change|keep/i.test(h.text('no'))); } }
    ],
      hint: 'What would Bea say at the window?',
      solution: `t "Your trip to Tern"
a "10:15 from pier 2, 2 adults, 2 children, 2 bicycles"
sum "$51"
ok "Pay $51"
no "Back to change something"`
    },
    {
      id: 'words-design-2',
      title: 'What\'s the text\'s job?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Help to act', 'Help to understand', 'Build trust', 'None, delete it'],
      items: [
      { text: '"Pay $12"', bucket: 'Help to act', why: 'A button that says what it does.' },
      { text: '"The bank\'s still checking, this can take a minute"', bucket: 'Help to understand', why: 'What\'s going on.' },
      { text: '"You can cancel free of charge until 09:10"', bucket: 'Build trust', why: 'It takes away the fear.' },
      { text: '"Enter the number on the front of the card"', bucket: 'Help to act', why: 'A clear instruction.' },
      { text: '"Children under 4 travel free"', bucket: 'Help to understand', why: 'It answers a question.' },
      { text: '"Welcome to the world of ferries!"', bucket: 'None, delete it', why: 'It does nothing for anybody.' }
    ]
    },
    {
      id: 'words-design-3',
      title: 'When are the texts written?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'By Priya, separately, in a document', why: 'Without the screen, nobody knows what stands beside them.' },
      { text: 'At the end, when the boxes are done', why: 'Then they have to fit into boxes that were made for other words.' },
      { text: 'Together with the wireframe', why: 'The words decide which boxes are needed.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s UX writing?', options: ['Designing the words in an interface', 'Writing advertising texts for the start page of a product', 'Correcting spelling mistakes before publication'], answer: 0, explain: 'Words help people act, understand and trust.' },
    { q: 'When are the words written?', options: ['After programming', 'As soon as the visual design has been approved by the client', 'Together with the first wireframes'], answer: 2, explain: 'They\'re part of the structure.' },
    { q: 'Which sentence can go?', options: ['"The last ferry back leaves at 17:20."', '"Welcome to our new website!"', '"You can cancel free of charge until 30 minutes before departure."'], answer: 1, explain: 'It neither helps people act nor understand nor trust.' }
  ],
  project:
  {
    id: 'words-design-p',
    title: 'A purchase as a conversation',
    instructions: `<p>Write down something you do on a website as a conversation between two people at a counter.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is it about?', placeholder: '...', rows: 4 }, { label: 'The conversation, 8 to 12 lines', placeholder: '...', rows: 4 }, { label: 'Which sentences on the real website would nobody say at a counter?', placeholder: '...', rows: 4 }, { label: 'Rewrite three of them', placeholder: '...', rows: 4 }],
    checklist: ['I read the conversation aloud'],
    model: `<p><b>Ordering a new passport.</b></p>
<p>"Good morning, I need a new passport." "Do you have the old one?" "Yes, here." "And a photo, not older than six months?" "Yes." "That's $70. It takes three weeks. Shall we send you a text when it's here?"</p>
<p><b>On the website:</b> "Please select the desired service." Better: "What do you need?" "Submit the following documentation in its entirety." Better: "Bring the old passport and a photo." "Processing time may vary." Better: "It takes about three weeks."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
