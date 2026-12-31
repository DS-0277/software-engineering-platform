window.LESSONS.push({
  id: 'who-made',
  title: 'Who made this?',
  summary: 'Rights, private data and honest credit.',
  sections: [
    {
      heading: 'The poster',
      html: `
<p>Priya has had a poster made: a lighthouse, a ferry, in the style of a famous illustrator. Wonderful. Three days later, an email: "Interesting. Did I draw that?" Now nobody at Lantern Ferries is quite sure what to answer.</p>
<p><i>This lesson explains the questions. It isn't legal advice: if it's about money, ask a lawyer.</i></p>
`
    },
    {
      heading: 'Whom does it belong to?',
      html: `
<ul><li><b>Made only by AI:</b> in the USA, no copyright. In March 2026, the Supreme Court left that decision standing. Anybody may copy your logo then.</li><li><b>AI plus your own work:</b> the more you've designed yourself, selected, arranged and changed, the more likely your part is protected. How much is enough is still being decided in the courts.</li><li><b>Other countries</b> see it partly differently.</li></ul>
<p>(Checked in December 2026.) <b>In practice:</b> logos, characters and everything that has to be only yours, you draw yourself. And keep your drafts: they show your share.</p>
`
    },
    {
      heading: 'Whose work is in it?',
      html: `
<p>The models have learned from works by many people, often without being asked. There are lawsuits about that. Whatever the courts say: <b>"in the style of" a living artist</b> is unfair and gets you into trouble. Describe instead what you want: "two colours, rough edges, like an old linocut". Or commission the person.</p>
`
    },
    {
      heading: 'What do you give away?',
      html: `
<p>Before you put something into a tool: customer data, unpublished plans, a client's texts, other people's photos? Look at three things: is what you enter <b>used for training</b>? <b>Where</b> is it stored? Does your <b>contract</b> with the client allow it? Many NDAs forbid it.</p>
`
    },
    {
      heading: 'Say it honestly',
      html: `
<ul><li><b>Towards the public:</b> in the EU, since August 2026, people have to be told when they're talking to an AI, and deceptively real pictures ("deepfakes") have to be labelled.</li><li><b>Towards the client:</b> put it in the offer: "I use AI for drafts and example texts. The results are checked by me."</li><li><b>Towards the team:</b> "The layout is from the tool, the flow is mine." Then others know what to look at more closely.</li><li><b>In the portfolio:</b> say what <b>you</b> did. More about that in Chapter 35.</li></ul>
`,
      tip: 'One line under every work is enough: <i>"Idea, flow and texts: me. Example pictures: made with AI."</i> It costs nothing, and nobody can accuse you of anything later.'
    }
  ],
  exercises: [
    {
      id: 'who-made-1',
      title: 'Who\'s responsible if the page made with AI has a wrong price?',
      instructions: `<p>The passenger was charged $12 too much.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nobody, it was a mistake by the machine', why: 'Machines don\'t answer letters.' },
      { text: 'The company that makes the AI', why: 'It\'ll point to its terms of use.' },
      { text: 'We are, we put it online', why: 'Whoever publishes it answers for it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A picture was made entirely by AI. What applies in the USA (December 2026)?', options: ['It\'s not protected by copyright', 'It belongs to whoever typed the request, for seventy years after their death', 'It belongs to the machine'], answer: 0, explain: 'Logos and characters: draw them yourself.' },
    { q: 'What do you check before entering interview notes into an AI tool?', options: ['Whether the notes are long enough', 'Only whether the tool gives good answers and how much it costs per month', 'Consent, approval of the tool and the contract, and you take out names'], answer: 2, explain: 'And whether the input is used for training.' },
    { q: 'Who answers for a mistake on a page that was made with AI?', options: ['The tool', 'Whoever publishes it', 'The person who last updated the computer on which the browser with the tool was running'], answer: 1, explain: 'So check it as if you\'d made it yourself.' }
  ],
  project:
  {
    id: 'who-made-p',
    title: 'Your declaration',
    instructions: `<p>Write how you deal with AI, for your portfolio or your clients.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do you use it for, what not?', placeholder: '...', rows: 4 }, { label: 'What do you never enter?', placeholder: '...', rows: 4 }, { label: 'How do you check the results?', placeholder: '...', rows: 4 }, { label: 'One line of credit for your project', placeholder: '...', rows: 4 }, { label: 'What would you say to somebody whose style you like?', placeholder: '...', rows: 4 }],
    checklist: ['I\'d be fine with it if everybody could read it'],
    model: `<p><b>For:</b> variants, example data, first drafts of alt texts. <b>Not for:</b> research, logos, final pictures.</p>
<p><b>Never:</b> names, recordings, a client's plans.</p>
<p><b>Check:</b> against notes and sources, aloud, with the keyboard.</p>
<p><b>Credit:</b> "Research, flow, design: me. Example names: AI."</p>
<p><b>Style:</b> "I love your linocuts. May I commission one?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
