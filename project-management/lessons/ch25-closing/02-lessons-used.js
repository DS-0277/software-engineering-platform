window.LESSONS.push({
  id: 'lessons-used',
  title: 'Lessons that get used',
  summary: 'A blameless review and real changes.',
  sections: [
    {
      heading: 'The drawer',
      html: `
<p>Many projects end with a workshop called "lessons learned". Forty sticky notes, a photo, a document with the title <code>Lessons_learned_final</code>. And in the next project, exactly the same happens again, because nobody ever opened the file.</p>
<p>A lesson hasn't been learned when it's written down. It's been learned <b>when something's done differently.</b></p>
`
    },
    {
      heading: 'Without blame',
      html: `
<p>"Who forgot that?" brings silence. "<b>What made it easy to forget?</b>" brings answers. Assume that everybody did the best they could with what they knew at the time. Then look at the system: the list, the order, the time of day, the missing sign.</p>
<p>A course that works for two hours:</p>
<ol><li><b>The timeline on the wall:</b> what happened, with photos. Everybody adds something.</li><li><b>Where was it better than planned, where worse?</b> Both!</li><li><b>For the three most important points: why?</b> Keep asking until you get to something you can change (Chapter 13).</li><li><b>Who changes what, where, by when?</b></li></ol>
`
    },
    {
      heading: 'Where it has to go',
      html: `
<p>Not into a report, but <b>to the place where the next person can't avoid it</b>: into the checklist, the template, the contract, the calendar. "Order wood six weeks earlier" belongs into the template for building plans as a line, and not on page 14.</p>
<p>And don't wait until the end. After three months nobody remembers. Every two weeks for ten minutes (the retrospective, Lesson 15.7), and a short look at the end of each phase.</p>
`,
      tip: 'Begin your next project with this question: "What did we do last time that we wanted to do differently?" It takes ten minutes, and it\'s the only thing that makes a review worth anything.'
    }
  ],
  exercises: [
    {
      id: 'lessons-used-1',
      title: 'Action or good intention?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Something changes', 'A good intention'],
      items: [
      { text: '"Check the delivery time" is now line 4 in the ordering template (Omar, done)', bucket: 'Something changes', why: '' },
      { text: 'The trial opening is in the plan two weeks before every opening', bucket: 'Something changes', why: '' },
      { text: 'The contract now says who pays for the crane if there\'s wind', bucket: 'Something changes', why: '' },
      { text: 'Communicate better', bucket: 'A good intention', why: '' },
      { text: 'Plan more realistically next time', bucket: 'A good intention', why: '' },
      { text: 'Everybody should be more careful', bucket: 'A good intention', why: '' }
    ]
    },
    {
      id: 'lessons-used-2',
      title: 'Whose fault was it?',
      instructions: `<p>In the review, everybody's looking at Omar: the wood came a week late. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What did we know on 1 March, and what would\'ve had to be different for anybody of us to notice it?"', why: 'It turns out: the sawmill had written it, in line 9 of a mail to an old address.' },
      { text: '"It doesn\'t matter, let\'s look ahead."', why: 'Then it\'ll happen again.' },
      { text: '"We\'re all to blame."', why: 'Kind, and it changes nothing.' },
      { text: '"Omar, what went wrong?"', why: 'He\'ll defend himself now. You won\'t find anything out.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When has a lesson been learned?', options: ['When it\'s been written down', 'When everybody was at the workshop', 'When something\'s done differently because of it', 'When the guilty person\'s been found'], answer: 2, explain: 'It has to go where the next person can\'t avoid it.' },
    { q: 'What question helps in a blameless review?', options: ['"Who was that?"', '"What made it easy for this to happen?"', '"Why weren\'t you careful?"', '"What was the point of that?"'], answer: 1, explain: 'People do the best they can with what they know.' },
    { q: 'When do you collect lessons?', options: ['Only at the very end', 'Only when something goes wrong', 'Regularly along the way, with a look back at the end', 'Never'], answer: 2, explain: 'After three months, everybody\'s forgotten.' }
  ],
  project:
  {
    id: 'lessons-used-p',
    title: 'One lesson, really learned',
    instructions: `<p>Take something that has gone wrong for you twice.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happened, without names', placeholder: '...', rows: 4 }, { label: '2. What made it easy? Ask "why" three times', placeholder: '...', rows: 4 }, { label: '3. What do you change, and where exactly?', placeholder: '...', rows: 4 }, { label: '4. How do you notice in three months that it\'s working?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no name in number 1', 'Number 3 is a place, not an intention', 'I made the change today'],
    model: `<p><b>What:</b> Twice there was no passport photo at the last moment.</p>
<p><b>Why?</b> We only noticed the day before. Why? Because the list was read the day before. Why? Because it hung in the suitcase.</p>
<p><b>Change:</b> an entry in the calendar, every year on 1 March: "Look at passports. All four. Photos too." Done, 14:20.</p>
<p><b>Check:</b> On 1 March something will ring. If I say "tomorrow", it hasn't worked.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
