window.LESSONS.push({
  id: 'updates-people-read',
  title: 'Writing updates people read',
  summary: 'Main point first, then the ask, then the details for those who want them.',
  sections: [
    {
      heading: 'Rosa reads three lines',
      html: `
<p>Rosa opens your message at breakfast, on the phone, between a call from the bank and a piece of toast. She sees the subject and the first three lines. So everything important has to be there.</p>
<p>Most people write the other way round. They tell the story as it happened: "On Monday I called the supplier, who told me that..." The point comes at the bottom, after 200 words. <b>Turn it upside down:</b></p>
<ol><li><b>What it's about</b>, in one sentence.</li><li><b>What you need</b> from the reader, until when.</li><li><b>Why</b>, in two or three points.</li><li><b>Details</b>, for those who want to know more.</li></ol>
`
    },
    {
      heading: 'Before and after',
      html: `
<p>> <b>Subject: Oven</b> > Hi Rosa, as you know, we have been in contact with several suppliers for some weeks. On Tuesday I finally reached Mr Hall, who told me that because of a problem in the factory ... (170 more words) ... so we would perhaps have to think about whether something should be done.</p>
<p>> <b>Subject: Your decision by Thursday: rent an oven for $900?</b> > Our oven comes three weeks late, on 28 May. For the opening on 14 May we need another one. <b>I recommend renting one for $900. Is that all right with you? I need your answer by Thursday, 12:00.</b> > The other way: open with cold food only.</p>
<p>The second one is shorter, and it is also kinder. Rosa knows what she has to do.</p>
`,
      tip: 'Write the message, then read only the first two lines. If your reader stopped there, would they do the right thing?'
    }
  ],
  exercises: [
    {
      id: 'updates-people-read-1',
      title: 'Which subject?',
      instructions: `<p>You need a decision about the opening hours by Wednesday. Which subject line is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'URGENT!!! Please read', why: 'What is it about? And how often can you do that?' },
      { text: 'Some thoughts on our opening hours', why: 'Sounds like something for a rainy Sunday.' },
      { text: 'Decision by Wednesday: open on Sundays, yes or no?', why: 'What, until when, and even the possible answers.' },
      { text: 'Café', why: 'Rosa has eleven mails called "Café".' }
    ],
      answer: 2
    },
    {
      id: 'updates-people-read-2',
      title: 'Upside down',
      instructions: `<p>Put the parts of a good update in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The point: what is it about?', 'What you need, and until when', 'The two or three most important reasons', 'Details and attachments']
    }
  ],
  quiz: [
    { q: 'Where does the most important sentence belong?', options: ['At the end, as a climax', 'At the beginning', 'In the attachment', 'In the middle, after an introduction'], answer: 1, explain: 'People stop reading at some point. Nobody stops before the first line.' },
    { q: 'What should a reader be able to see from the subject line?', options: ['That you are polite', 'That it\'s urgent', 'What it is about, and what they should do until when', 'Which project it belongs to, nothing else'], answer: 2, explain: '"Decision by Friday: ..." does half of the work.' },
    { q: 'You write to three people about the same thing. What changes?', options: ['Nothing, a fact is a fact', 'Only the greeting', 'The beginning: what matters to this reader comes first', 'The truth'], answer: 2, explain: 'The facts stay the same. The order changes.' }
  ],
  project:
  {
    id: 'updates-people-read-p',
    title: 'Three readers',
    instructions: `<p>The paint for the café has a fault. It has to be done again: four days, $1,100. The opening is not in danger. Tell it to three people.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. To Rosa: at most 50 words', placeholder: '...', rows: 4 }, { label: '2. To Tom, who has to do it: what does Tom need?', placeholder: '...', rows: 4 }, { label: '3. To the café team, which starts on 3 May: do they need to know at all?', placeholder: '...', rows: 4 }],
    checklist: ['Each message begins with what matters to that reader', 'Rosa learns whether the opening is in danger', 'Nobody is blamed', 'I thought about whether the third message is needed'],
    model: `<p><b>Rosa:</b> <i>Opening stays on 14 May, painting costs $1,100 more.</i> The paint is coming off in two places, and we have to paint again. That takes four days, and we have them. The money comes out of the reserve. You don't need to do anything.</p>
<p><b>Tom:</b> <i>Please don't put up the shelves on Monday.</i> The north wall is being painted again, Monday to Thursday. Could you do the terrace door first? I'll call you at five.</p>
<p><b>Café team:</b> No message. It changes nothing for them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
