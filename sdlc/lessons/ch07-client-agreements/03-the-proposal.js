window.LESSONS.push({
  id: 'the-proposal',
  title: 'The project proposal',
  summary: 'Answering a request, the client\'s problem, your approach, scope and proof.',
  sections: [
    {
      heading: 'What the client wants to know',
      html: `
<p>A <b>proposal</b> answers five questions, in this order:</p>
<ol><li>Have you <b>understood my problem</b>?</li><li><b>What do you suggest</b>, and why like this?</li><li><b>What do I get</b>, and what not?</li><li><b>Why you?</b></li><li>What does it cost, how long does it take, <b>what's the next step</b>?</li></ol>
<p>Most weak proposals begin with number 4: "Little Oak Studio was founded in 2014 and ..." Rosa puts it away.</p>
<p>Sometimes there's a formal <b>request for proposal</b> (RFP) with a list of questions. Then answer exactly these, in exactly this order. And ask before you write whether you may ask questions. If you may not talk to anybody, it's often better not to take part.</p>
`
    },
    {
      heading: 'Three small things with a large effect',
      html: `
<ul><li><b>Offer a choice:</b> "The small one, the recommended one, the large one." Then the client no longer asks "yes or no" but "which one?"</li><li><b>Say what you need from them:</b> "Lena has two hours a week for questions." Many projects are late because nobody said that.</li><li><b>An end date for the offer:</b> "Valid until 31 January." Prices and people change.</li></ul>
<p>Don't work out the whole solution for free. A proposal shows the way. The detailed plan is work, and can be the first paid step.</p>
`,
      tip: 'Count how often "we" and "you" appear on the first page. "You" should win.'
    }
  ],
  exercises: [
    {
      id: 'the-proposal-1',
      title: 'Does it belong in the proposal?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: 'The client\'s problem in their own words', bucket: 'Yes', why: 'The most important part.' },
      { text: 'What isn\'t included', bucket: 'Yes', why: 'Prevents the quarrel in April.' },
      { text: 'The structure of the database', bucket: 'No', why: 'Too early, and Rosa doesn\'t need it.' },
      { text: 'What the client has to do', bucket: 'Yes', why: 'Otherwise you\'ll wait for it later.' },
      { text: 'Eight pages of company history', bucket: 'No', why: 'Nobody buys that.' },
      { text: 'An example with a result, and somebody to ask', bucket: 'Yes', why: 'Proof beats adjectives.' }
    ]
    },
    {
      id: 'the-proposal-2',
      title: 'The cheaper competitor',
      instructions: `<p>Rosa says: "Another company does it for $29,000." You had offered $48,000. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we\'ll do it for $29,000 as well."', why: 'Then your first price was a lie, or this one is.' },
      { text: '"They must be bad."', why: 'You know nothing about them.' },
      { text: '"Let\'s compare what\'s in it. Are the front desk, the phone app and the first three months after the start included there? If you have $29,000, I\'d suggest a smaller first version."', why: 'Compare what\'s inside, and offer less scope instead of a lower price.' },
      { text: 'Say nothing more.', why: 'It would be a pity.' }
    ],
      answer: 2,
      explain: 'If the price goes down, something has to go out. Say what.'
    }
  ],
  quiz: [
    { q: 'What does a good proposal begin with?', options: ['The history of the company', 'The client\'s problem, in their words', 'The price'], answer: 1, explain: '"Have you understood me?" is the client\'s first question.' },
    { q: 'The client wants to pay less. What\'s the honest answer?', options: ['The same for less', 'Less scope, and saying what goes out', 'Lower quality, without mentioning it'], answer: 1, explain: 'Otherwise somebody pays for it later, usually both.' },
    { q: 'An RFP allows no questions to the client. What do you think?', options: ['We\'d have to guess what they need. Perhaps we\'d better not take part', 'Wonderful, less work', 'We promise everything'], answer: 0, explain: 'Whoever guesses either offers too much or loses money.' }
  ],
  project:
  {
    id: 'the-proposal-p',
    title: 'A proposal of one page',
    instructions: `<p>Write a proposal for somebody you know: a club, a shop, a relative who needs a web page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Their situation, in their words', placeholder: '...', rows: 4 }, { label: '2. Your suggestion, with a reason', placeholder: '...', rows: 4 }, { label: '3. Included, not included, and what you need from them', placeholder: '...', rows: 4 }, { label: '4. One proof', placeholder: '...', rows: 4 }, { label: '5. Price, time, next step, valid until', placeholder: '...', rows: 4 }],
    checklist: ['The first paragraph isn\'t about me', 'There\'s a line "not included"', 'The next step has a date'],
    model: `<p><b>Your situation:</b> For the summer party you call 60 parents every year. Last year, eleven stood there with a cake that somebody else had brought too.</p>
<p><b>Suggestion:</b> one page on which everybody enters what they bring, because everybody has a phone and nobody has to install anything.</p>
<p><b>Included:</b> the page, the list, a reminder. <b>Not included:</b> paying, photos of the party. <b>I need:</b> the list of dishes by 1 May.</p>
<p><b>Proof:</b> I made the same for the football club: 40 people, no double salad.</p>
<p><b>Price:</b> a cake. <b>Ready:</b> 15 May. <b>Next step:</b> 20 minutes on Tuesday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
