window.LESSONS.push({
  id: 'master-and-sow',
  title: 'Master agreement and statement of work',
  summary: 'Rules for the whole relationship, and details for one project.',
  sections: [
    {
      heading: 'Two papers, two speeds',
      html: `
<p>If you work for a client more than once, split it up:</p>
<ul><li>The <b>master agreement</b> (MSA, master services agreement) holds what's always true: payment terms, confidentiality, rights to the work, liability, how it can be ended. You negotiate it <b>once</b>.</li><li>The <b>statement of work</b> (SOW) holds what's true for <b>one project</b>: what, until when, how much, how it's accepted. Two or three pages, new for every job.</li></ul>
<p>If they contradict each other, it must say somewhere which one counts. Usually that's the master agreement, unless the SOW explicitly says something else.</p>
`
    },
    {
      heading: 'Three parts that people skip',
      html: `
<ul><li><b>Liability:</b> what do you pay if something goes wrong? Often it's limited to the sum of the contract. Without a limit, one mistake can end a small company. Talk to a lawyer, and to an insurance company.</li><li><b>Ending it early:</b> who may stop, how long before, and what's paid for work already done?</li><li><b>Which law, which court?</b> Dull, until your client sits in another country.</li></ul>
`,
      tip: 'Read the statement of work as if you were angry. Which sentence would you use against the other side? That\'s the one to make clearer.'
    }
  ],
  exercises: [
    {
      id: 'master-and-sow-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Master agreement', 'Statement of work'],
      items: [
      { text: 'Bills are paid within 30 days', bucket: 'Master agreement', why: 'The same for every job.' },
      { text: 'The web page is ready on 29 March', bucket: 'Statement of work', why: 'Only this project.' },
      { text: 'Who owns the code after payment', bucket: 'Master agreement', why: 'Settled once.' },
      { text: 'The 12 test cases for acceptance', bucket: 'Statement of work', why: 'This product.' },
      { text: 'Lena has two hours a week', bucket: 'Statement of work', why: 'This project.' },
      { text: 'How either side can end the work', bucket: 'Master agreement', why: 'Always true.' }
    ]
    },
    {
      id: 'master-and-sow-2',
      title: '"Until the client is satisfied"',
      instructions: `<p>In a draft it says: "The work is finished when the client is satisfied." You're the studio. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Strike the sentence and put nothing in its place', why: 'Then nobody knows it at all.' },
      { text: 'Fine, we want satisfied clients.', why: 'And on the 40th round of changes?' },
      { text: '"The work is finished when we say so."', why: 'The same mistake the other way round.' },
      { text: '"It\'s finished when the agreed test cases pass. Two rounds of wishes are included. Further ones are changes."', why: 'Clear for both, and with room for wishes.' }
    ],
      answer: 3,
      explain: 'Tie the end to something that two strangers could check.'
    }
  ],
  quiz: [
    { q: 'What belongs in the statement of work?', options: ['What\'s true for all projects', 'What\'s true for this project: scope, dates, price, acceptance', 'The history of the client'], answer: 1, explain: 'The rules for all projects are in the master agreement.' },
    { q: 'Why does it need a sentence about silence?', options: ['Because otherwise the project can never end if nobody answers', 'Because silence is rude', 'It doesn\'t'], answer: 0, explain: '"After 10 working days it counts as accepted."' },
    { q: '"Finished when the client is satisfied." What\'s the problem?', options: ['Clients are never satisfied', 'Nobody can check it, so it has no end', 'Nothing'], answer: 1, explain: 'Agree on test cases that two strangers would judge in the same way.' }
  ],
  project:
  {
    id: 'master-and-sow-p',
    title: 'A statement of work',
    instructions: `<p>Write a statement of work for the small job from the last lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is delivered? Countable', placeholder: '...', rows: 4 }, { label: '2. What isn\'t?', placeholder: '...', rows: 4 }, { label: '3. What does the client do, by when?', placeholder: '...', rows: 4 }, { label: '4. How is it accepted?', placeholder: '...', rows: 4 }, { label: '5. How is something changed, and how is it ended early?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing depends on a feeling', 'The client\'s duties have dates', 'There\'s an answer for silence'],
    model: `<p><b>Delivered:</b> five web pages, one contact form, a one-page guide.</p>
<p><b>Not:</b> texts, photos, hosting after the first year.</p>
<p><b>Client:</b> texts and photos by 10 February. If they come later, everything moves by the same number of days.</p>
<p><b>Accepted:</b> the eight points of the list are fulfilled. Ten working days for checking, after that it counts as accepted.</p>
<p><b>Changed:</b> by email, with price and date, before it begins. <b>Ended early:</b> 14 days before, and what's been done is paid.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
