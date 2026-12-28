window.LESSONS.push({
  id: 'why-review',
  title: 'What a review is for',
  summary: 'Finding faults, sharing knowledge, agreeing standards.',
  sections: [
    {
      heading: 'Four eyes',
      html: `
<p>Before a change goes into the main branch, a second person reads it. That's a <b>code review</b>, usually on a page called a pull request (GitHub) or merge request (GitLab).</p>
<p>What is it good for?</p>
<ol><li><b>Finding faults</b> that the author can't see any more. After two days, you read what you meant, not what's there.</li><li><b>Sharing knowledge.</b> Afterwards, two people know how it works.</li><li><b>Keeping one style.</b> The code looks as if one person had written it.</li><li><b>Learning,</b> in both directions. Beginners may and should review experienced people: "I don't understand this line" is an excellent comment.</li></ol>
<p>What it <b>isn't</b> for: showing how clever you are. And not for things that a machine does better: spaces, missing semicolons, whether the tests run.</p>
`
    },
    {
      heading: 'What a good comment needs',
      html: `
<ul><li><b>What</b> you noticed, exactly where</li><li><b>Why</b> it's a problem, best with an example</li><li><b>How serious:</b> must be changed, a question, or only a suggestion?</li></ul>
<p>Many teams put a word in front: <code>must:</code>, <code>question:</code>, <code>idea:</code>, <code>nice:</code>. Then Jonas doesn't have to guess whether he may ignore it.</p>
<p>> must: If two people click at the same time, both get the slot, because we first look and then write. Could the unique rule in the database decide it?</p>
`
    },
    {
      heading: 'Quickly, please',
      html: `
<p>A change that waits for two days gets cold. At Little Oak: the first answer comes <b>within half a working day</b>. Reviewing comes before beginning something new. A review that takes longer than an hour usually means the change was too large.</p>
`,
      tip: 'In every review, also write what you liked. Not out of politeness, but because then it\'s done again.'
    }
  ],
  exercises: [
    {
      id: 'why-review-1',
      title: 'Person or machine?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Machine', 'Person'],
      items: [
      { text: 'Two spaces instead of four', bucket: 'Machine', why: 'The formatter does it.' },
      { text: '"This rule contradicts decision 14"', bucket: 'Person', why: 'Only somebody who knows the product sees that.' },
      { text: 'A variable is never used', bucket: 'Machine', why: 'The linter.' },
      { text: 'The name data says nothing', bucket: 'Person', why: 'Meaning is for people.' },
      { text: 'A test has turned red', bucket: 'Machine', why: 'The pipeline.' },
      { text: 'What happens with 0 plants?', bucket: 'Person', why: 'Nobody has written a test for it.' }
    ]
    },
    {
      id: 'why-review-2',
      title: '"Looks good to me"',
      instructions: `<p>Priya gets 1,200 changed lines at 17:40. At 17:44 she writes "Looks good to me" and presses Approve. What went wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The change was too large for a real review. It should have been split, and she should have said so', why: '"I can\'t review this honestly. Can we split it up?" is a good answer.' },
      { text: 'Reviews are useless', why: 'This one was, yes.' },
      { text: 'Nothing, she\'s fast', why: '300 lines a minute?' },
      { text: 'She should have worked overtime', why: 'At 21:00, nobody finds a fault either.' }
    ],
      answer: 0,
      explain: 'A review without reading is worse than none, because now two people believe that somebody checked.'
    }
  ],
  quiz: [
    { q: 'What can a review do that a machine can\'t?', options: ['Count spaces', 'See that a rule doesn\'t fit what was agreed', 'Run the tests'], answer: 1, explain: 'Meaning and purpose are for people.' },
    { q: 'How quickly should the first answer come?', options: ['Within a month', 'Within one minute', 'Within half a working day'], answer: 2, explain: 'Changes get cold, and then conflicts grow.' },
    { q: 'May beginners review experienced people?', options: ['Yes. A line they don\'t understand is a real finding', 'No', 'Only on Fridays'], answer: 0, explain: 'Knowledge travels in both directions.' }
  ],
  project:
  {
    id: 'why-review-p',
    title: 'Look at a real review',
    instructions: `<p>Look for a public project on a code hosting page, and read three of its reviews.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which project, which changes?', placeholder: '...', rows: 4 }, { label: '2. A comment that helped. Why?', placeholder: '...', rows: 4 }, { label: '3. One that hurt or was useless. How would you have written it?', placeholder: '...', rows: 4 }, { label: '4. How large were the changes, how long did they wait?', placeholder: '...', rows: 4 }, { label: '5. Which rule would you take over for your team?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really read three', 'I\'ve rewritten one comment', 'There\'s a rule that can be used tomorrow'],
    model: `<p><b>Project:</b> a library for calendars.</p>
<p><b>Helped:</b> "With a time zone east of here, this gives the day before. Try it with Auckland." An example that can be tried out.</p>
<p><b>Hurt:</b> "Why would anybody do it like this?" Better: "question: Is there a reason for the loop? <code>map</code> could do it."</p>
<p><b>Sizes:</b> 12, 60 and 900 lines. The large one has been waiting since April.</p>
<p><b>Rule:</b> a comment about a fault always has an example.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
