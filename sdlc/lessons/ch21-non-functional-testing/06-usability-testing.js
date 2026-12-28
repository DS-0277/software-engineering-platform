window.LESSONS.push({
  id: 'usability-testing',
  title: 'Usability testing',
  summary: 'Tasks, observation and scores, building on Lesson 9.4.',
  sections: [
    {
      heading: 'It works. But can they do it?',
      html: `
<p>In Lesson 9.4 you tested with paper. Now there's a real product, and you can test for real: with real people, on their own devices, and with numbers.</p>
<ul><li><b>Task success:</b> how many managed it? (4 of 5)</li><li><b>Time:</b> how long did it take?</li><li><b>Errors:</b> how many wrong turns?</li><li><b>Satisfaction:</b> the <b>SUS</b> questionnaire (System Usability Scale): ten sentences, a number from 0 to 100. The average of many products is 68.</li></ul>
<p>Five people find most of the big problems. If you want <b>numbers</b> that hold up, you need more, about 20.</p>
`
    },
    {
      heading: 'In between: watch without disturbing',
      html: `
<p>When the product is live, numbers show <b>where</b> people get lost: 38% leave the page with the free times. Only watching shows <b>why</b>. Use both. And for changes you aren't sure about: show two versions, each to half of the visitors (A/B test).</p>
`,
      tip: 'Record the first five seconds: "What do you think you can do here?" If the answer is wrong, everything after that is difficult.'
    }
  ],
  exercises: [
    {
      id: 'usability-testing-1',
      title: 'What tells you this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Number', 'Watching'],
      items: [
      { text: '38% leave the third page', bucket: 'Number', why: 'Where.' },
      { text: '"I thought of a letterbox"', bucket: 'Watching', why: 'Why.' },
      { text: 'Success with the new text: 9 of 10 instead of 6 of 10', bucket: 'Number', why: 'Before and after.' },
      { text: 'She taps on the picture, although nothing happens there', bucket: 'Watching', why: 'What people expect.' },
      { text: 'SUS rose from 61 to 74', bucket: 'Number', why: 'On the way up.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a good task for a usability test?', options: ['"Press Book in the bottom bar"', '"Your lemon tree has yellow leaves. Find somebody to look at it."', '"Look around"'], answer: 1, explain: 'A goal, without the words that are on the page.' },
    { q: 'The person has been silent for 40 seconds. What do you do?', options: ['Wait, then ask what they\'re looking for', 'Point to it', 'End the test'], answer: 0, explain: 'The moment in which it\'s quiet is the most valuable one.' },
    { q: 'What do numbers show you, and what does watching show you?', options: ['Both the same', 'Numbers show why, watching shows where', 'Numbers show where, watching shows why'], answer: 2, explain: 'You need both.' }
  ],
  project:
  {
    id: 'usability-testing-p',
    title: 'Three people, one task',
    instructions: `<p>Carry out a small usability test: with your product, or with any app.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task, as a goal, without words from the page', placeholder: '...', rows: 4 }, { label: '2. Person 1 to 3: success, time, where did they stop?', placeholder: '...', rows: 4 }, { label: '3. Two sentences that were said aloud', placeholder: '...', rows: 4 }, { label: '4. What did at least two of them stumble over?', placeholder: '...', rows: 4 }, { label: '5. What do you change, and how will you see whether it helped?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t help', 'One of the three is quite different from me', 'The people agreed to the notes and the recording'],
    model: `<p><b>Task:</b> "You want to hang up a heavy mirror on Saturday. Borrow what you need."</p>
<p><b>1:</b> success, 1:10. <b>2:</b> success, 3:40, searched for "drilling machine". <b>3:</b> gave up after 4 minutes.</p>
<p><b>Said:</b> "Is it free or not?" "What's 'reserve'? I want to take it with me!"</p>
<p><b>Two of them:</b> the colour for "taken" was understood as "important".</p>
<p><b>Change:</b> write "taken until Friday". Again with three people next week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
