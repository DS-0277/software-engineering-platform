window.LESSONS.push({
  id: 'retrospective',
  title: 'The retrospective',
  summary: 'Safe talk and one change to try.',
  sections: [
    {
      heading: 'The meeting that\'s dropped first',
      html: `
<p>At the end, the team looks not at the product but at <b>itself</b>: How did we work together? With people, tools, agreements? What do we change? For a sprint of a month, three hours at most.</p>
<p>It's the event that's cancelled first when time is short. "We've got no time to get better." It's like a carpenter who says that he has no time to sharpen his saw because he has so much to saw.</p>
`
    },
    {
      heading: 'First safe, then honest',
      html: `
<p>People only say what's wrong if it does them no harm. This is called <b>psychological safety</b>, and it doesn't come from a poster. It comes from what happens when the first person dares to say something.</p>
<ul><li>What's said here <b>stays here</b>. Bosses aren't there.</li><li>It's about <b>how it could happen</b>, not about who did it.</li><li>The person who leads it says something about <b>their own</b> mistakes first.</li></ul>
<p>Norman Kerth's <i>prime directive</i> helps at the beginning: we assume that everyone did the best they could, given what they knew at the time.</p>
`
    },
    {
      heading: 'One change, not twelve',
      html: `
<p>Many retrospectives end with twelve sticky notes and a photo of them. Two weeks later nobody remembers any of them.</p>
<p>Choose <b>one</b>, two at most. Make it a small experiment: <b>what, who, until when, and how will we know that it helps?</b> Put it into the next Sprint Backlog as a card. And begin the next retro with the question: <b>"What came of it?"</b></p>
<p>That question makes the difference between a complaints corner and a team that gets better.</p>
`,
      tip: 'Change the form now and then: "Start, stop, continue", a sailing boat (what drives us, what holds us back?), or simply: "What was the hardest moment?" The same question loses its effect after the tenth time.'
    }
  ],
  exercises: [
    {
      id: 'retrospective-1',
      title: 'Silence',
      instructions: `<p>"So, what went badly?" Silence. Lee looks at the floor. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until somebody says something.', why: 'After a minute, somebody says "Everything\'s fine".' },
      { text: '"I\'ll begin: I noticed on Tuesday that the tablet was missing and told nobody. Now everybody write down two things, five minutes, in silence."', why: 'You go first, and writing is easier than speaking.' },
      { text: '"Lee, you\'re looking so serious?"', why: 'Now he\'ll certainly say nothing.' },
      { text: '"Good, then we\'re finished sooner."', why: 'They\'ll be glad. And next time as well.' }
    ],
      answer: 1
    },
    {
      id: 'retrospective-2',
      title: 'From complaint to experiment',
      instructions: `<p>In the retro, somebody wrote: "The tests always come at the last minute." Turn this into an experiment for the next sprint.</p>`,
      kind: 'doc',
      title: 'Our experiment for sprint 4',
facts: '<b>What the team said about it</b><ul><li>On the last two days, five stories wait for Noor, who tests.</li><li>Before that she has little to do.</li><li>Lee: "I could test too, if somebody shows me."</li><li>In sprint 3, two of five stories were finished only on the last evening.</li></ul>',
parts: [
  { id: 'what', label: 'What do we try?', hint: 'One small change', rows: 2, need: [[['test', 'tests', 'testing'], 'It is about testing'], [{ not: ['more careful', 'try harder', 'be better'] }, 'Something to do, not a good intention'], [{ min: 6 }, 'A whole sentence']] },
  { id: 'who', label: 'Who, and until when?', rows: 1, need: [[['noor', 'lee', 'mina', 'sam'], 'A name'], [['sprint', 'day', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'week', 'april', 'may'], 'A time']] },
  { id: 'know', label: 'How will we know that it helps?', rows: 2, need: [[{ number: true }, 'A number that we look at']] }
],
check: ['Can we take it back if it doesn\'t help?', 'Has the team chosen it itself?'],
      solution: `what: Lee and Noor test each story together on the same day on which it is built, and nobody begins a new one before that.
who: Lee and Noor, from Monday until the end of sprint 4
know: At most 1 of 5 stories is still waiting for a test on day 8.`
    }
  ],
  quiz: [
    { q: 'What\'s a retrospective about?', options: ['About the product', 'About who made mistakes', 'About how the team works together and what it changes', 'About the next goal'], answer: 2, explain: 'The product is the subject of the review.' },
    { q: 'How many changes do you take from it?', options: ['All that were named', 'One or two, as a small experiment', 'None, talking is enough', 'One per person'], answer: 1, explain: 'Twelve good intentions are none.' },
    { q: 'With which question does the next retro begin?', options: ['"What went badly?"', '"Who\'s missing?"', '"What came of our last change?"', '"How long will it take?"'], answer: 2, explain: 'Otherwise it turns into a complaints corner.' }
  ],
  project:
  {
    id: 'retrospective-p',
    title: 'A retro with yourself (or two of you)',
    instructions: `<p>Look back at the last two weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What went well, and why?', placeholder: '...', rows: 4 }, { label: '2. What was hard? What made it possible (not: who was to blame)?', placeholder: '...', rows: 4 }, { label: '3. One change as an experiment: what, until when, how do you know?', placeholder: '...', rows: 4 }, { label: '4. (In two weeks) What came of it?', placeholder: '...', rows: 4 }],
    checklist: ['I began with what went well', 'It\'s one change, not five', 'It\'s in the calendar or on the list'],
    model: `<p><b>Good:</b> We ate together four times. Because we shopped on Sundays.</p>
<p><b>Hard:</b> Two quarrels about who takes the dog out in the evening. What made it possible: we had never agreed on it, we'd only assumed it.</p>
<p><b>Experiment:</b> Even days you, odd days me, for two weeks. We know that it helps if there's no quarrel about it and the dog isn't at the door at 22:30.</p>
<p><b>Came of it:</b> One quarrel (the 31st and the 1st!). Now we do it by weekdays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
