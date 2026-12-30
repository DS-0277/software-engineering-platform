window.LESSONS.push({
  id: 'keeping-up',
  title: 'Keeping up calmly',
  summary: 'Trying new features without chasing each one.',
  sections: [
    {
      heading: 'A new model every few weeks',
      html: `
<p>While you were taking this course, at least one thing in it has changed. New names, new modes, new prices. Whoever chases everything doesn't get anything done. Whoever ignores everything will be wondering in a year's time why the others are so relaxed.</p>
<p><b>A calm rhythm:</b></p>
<ul><li><b>Daily:</b> nothing. Seriously</li><li><b>Weekly, 10 minutes:</b> one source, for example the release notes of <b>your</b> tool. Note one thing that would solve a problem you <b>have</b></li><li><b>Monthly, one hour:</b> try out this one thing, with a real task. Keep it, throw it away, or look at it again later</li><li><b>With a new model:</b> your own test set (Lesson 25.4), an hour, decide</li><li><b>Every six months:</b> clear out. Instructions, skills, servers, habits (next lesson)</li></ul>
`
    },
    {
      heading: 'Three questions for everything new',
      html: `
<ol><li><b>Which problem of mine does it solve?</b> None: move on</li><li><b>What does it replace?</b> Something new without something old going away is just more</li><li><b>Who's saying so?</b> Somebody who sells it, or somebody who's been working with it for three months?</li></ol>
<p>What lasts longer than any version: clear goals, small steps, a check that runs, reading before merging. That was good advice before there were agents. It'll still be good when they have different names.</p>
`
    }
  ],
  exercises: [
    {
      id: 'keeping-up-1',
      title: 'The hour of the month',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Take a look at your list: what\'s really bothering me at the moment?', 'Choose one new thing that promises to help with it', 'Try it out on a real, small task', 'Keep it, throw it away, or note a date for later', 'If you keep it: remove what it replaces']
    }
  ],
  quiz: [
    { q: '"Tool X can now do Y!" What\'s the first question?', options: ['How does it work, and who else uses it?', 'Which problem of mine does it solve?', 'What does it cost?'], answer: 1, explain: 'None? Then move on.' },
    { q: 'How often should you try out something new?', options: ['An hour a month, on purpose, with a real task', 'Every day, so that you never miss anything new', 'Never'], answer: 0, explain: 'Calm and regular.' },
    { q: 'What lasts longer than any version?', options: ['The names of the modes, the keys for them, and the best model', 'The prices', 'Clear goals, small steps, a check, reading before merging'], answer: 2, explain: 'That was good even before agents.' }
  ],
  project:
  {
    id: 'keeping-up-p',
    title: 'Your rhythm',
    instructions: `<p>Set up your way of keeping up.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your one source', placeholder: '...', rows: 4 }, { label: '2. When are the 10 minutes, when\'s the hour?', placeholder: '...', rows: 4 }, { label: '3. What are you unsubscribing from today?', placeholder: '...', rows: 4 }, { label: '4. What will you try in the first hour, for which problem?', placeholder: '...', rows: 4 }, { label: '5. What haven\'t you changed for a year, and it\'s still good?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really unsubscribed from something', 'The hour is in the calendar'],
    model: `<p><b>Source:</b> the release notes of Claude Code.</p>
<p><b>When:</b> Fridays after lunch. The hour: first Friday of the month.</p>
<p><b>Unsubscribing:</b> two newsletters and a channel with 400 messages a day.</p>
<p><b>First hour:</b> scheduled runs, because I always forget the links check.</p>
<p><b>Unchanged:</b> one task, one commit. Since 2019.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
