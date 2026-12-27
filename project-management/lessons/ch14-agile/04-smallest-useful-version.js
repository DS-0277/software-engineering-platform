window.LESSONS.push({
  id: 'smallest-useful-version',
  title: 'The smallest useful version',
  summary: 'Testing an idea before paying for all of it.',
  sections: [
    {
      heading: 'MVP, the misunderstood word',
      html: `
<p>The <b>minimum viable product</b> is the <i>smallest version with which you can learn whether the idea is right</i>. Eric Ries made the term known. It isn't "version 1 with less in it", and certainly not "unfinished and full of mistakes".</p>
<p>Both words count. <b>Minimum:</b> nothing in it that doesn't help to answer the question. <b>Viable:</b> somebody can really use it, from beginning to end.</p>
<p>For the ordering app, that's: 20 plants, one shop, ordering and collecting. No payment, no messages, no care tips. Payment is in the shop, as always. But the order is <i>really</i> there when somebody comes.</p>
`
    },
    {
      heading: 'It can be even smaller',
      html: `
<p>Before Mina programmes anything, there are cheaper questions:</p>
<ul><li><b>A sign on the counter:</b> "Would you like to order by phone app? Please leave your number." If nobody does, you've saved $8,000.</li><li><b>By hand behind the scenes:</b> customers fill in a web form, and Ida writes the list by hand. From outside it looks like an app. This is called a <i>concierge</i> or <i>Wizard of Oz</i> test.</li><li><b>A paper drawing</b> on which people "tap" with their finger.</li></ul>
<p>The order matters: first <b>"Does anybody want this?"</b>, then "Can we build it?", then "Can we do it at a profit?" Most ideas fail at the first question, and most teams begin with the second.</p>
`,
      tip: 'Write down beforehand: "We\'ll stop if ..." For example: "if fewer than 15 of 190 leave their number." Afterwards, every number looks encouraging.'
    }
  ],
  exercises: [
    {
      id: 'smallest-useful-version-1',
      title: 'Which one is viable?',
      instructions: `<p>Three proposals for the smallest version of the café. The question is: "Do guests come into the garden for coffee?"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The whole café, but without a toilet.', why: 'That isn\'t small, and it isn\'t allowed either.' },
      { text: 'The foundation. That has to be done first anyway.', why: 'Nobody can drink coffee on it.' },
      { text: 'A coffee cart with six chairs in the garden, for four Saturdays in October.', why: 'Small, usable from beginning to end, and it answers exactly this question.' },
      { text: 'A model made of cardboard.', why: 'Good for questions about the building. Not for this one.' }
    ],
      answer: 2
    },
    {
      id: 'smallest-useful-version-2',
      title: 'Which question does the test answer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Does anybody want this?', 'Can people use it?', 'Can we build it?'],
      items: [
      { text: 'A sign with "Leave your number"', bucket: 'Does anybody want this?', why: '' },
      { text: 'Selling places on a course that doesn\'t exist yet', bucket: 'Does anybody want this?', why: '' },
      { text: 'Tapping on a paper drawing', bucket: 'Can people use it?', why: '' },
      { text: '"Please order a fern", and be quiet', bucket: 'Can people use it?', why: '' },
      { text: 'Two days for connecting to the till', bucket: 'Can we build it?', why: '' },
      { text: 'A test with 640 photos on the old tablet', bucket: 'Can we build it?', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an MVP?', options: ['An unfinished version with mistakes', 'The smallest usable version with which you can learn whether the idea is right', 'The cheapest version for the market', 'The first third of the project'], answer: 1, explain: 'Small, but usable from beginning to end.' },
    { q: 'Which question do you test first?', options: ['Can we build it?', 'Does anybody want it?', 'Is it beautiful?', 'How much will it bring in five years?'], answer: 1, explain: 'Most ideas fail there, and testing it is cheapest.' },
    { q: 'Why do you decide beforehand when you\'ll stop?', options: ['For the contract', 'Because afterwards every result can be talked up', 'To put pressure on the team', 'Because of the budget'], answer: 1, explain: '"Fewer than 15 of 190" is clear. "We\'ll see" isn\'t.' }
  ],
  project:
  {
    id: 'smallest-useful-version-p',
    title: 'Your smallest version',
    instructions: `<p>You have an idea that would cost several weeks. A course, a shop, an app, a garden.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The idea in one sentence. For whom?', placeholder: '...', rows: 4 }, { label: '2. What has to be true for it to work? The most uncertain assumption', placeholder: '...', rows: 4 }, { label: '3. The smallest test of exactly this assumption, in at most a week', placeholder: '...', rows: 4 }, { label: '4. With which result do you go on, with which do you stop?', placeholder: '...', rows: 4 }],
    checklist: ['The test answers the most uncertain question, not the easiest one', 'Somebody can really use it or does something real', 'The limit for stopping was written down beforehand'],
    model: `<p><b>Idea:</b> A bicycle repair course for people in our district, six evenings.</p>
<p><b>Most uncertain:</b> that people come <i>and pay</i> $60. Not whether I can repair bicycles.</p>
<p><b>Test:</b> A note at the baker's and in three groups: "First evening on Thursday, puncture, $10, bring your bicycle, eight places." If enough people register, I hold it in the yard.</p>
<p><b>Go on:</b> at least five pay and come. <b>Stop:</b> fewer than three. In between: ask what they'd rather have learned.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
