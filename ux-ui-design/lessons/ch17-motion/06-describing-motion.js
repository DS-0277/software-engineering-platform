window.LESSONS.push({
  id: 'describing-motion',
  title: 'Describing motion',
  summary: 'Notes a developer can build.',
  sections: [
    {
      heading: '"Somehow softer"',
      html: `
<p>Kaya builds the page. In the design it says: "The card appears nicely." Kaya guesses: 600 milliseconds, from the left, with a spring. You say: "Somehow softer." Three rounds later, both of you are annoyed.</p>
<p>Motion can't be seen in a still picture. So it needs a <b>motion card</b>: the same six pieces of information every time.</p>
`
    },
    {
      heading: 'The six pieces of information',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Example</th></tr><tr><td>1. <b>Trigger:</b> when?</td><td>Tap on "Save"</td></tr><tr><td>2. <b>What</b> moves?</td><td>The heart in the button</td></tr><tr><td>3. <b>From where to where?</b> (property, values)</td><td>size 1 to 1.25 to 1</td></tr><tr><td>4. <b>How long,</b> with what <b>delay?</b></td><td>300 ms, no delay</td></tr><tr><td>5. <b>Which curve?</b></td><td>ease-out</td></tr><tr><td>6. <b>With reduced motion?</b></td><td>no jump, the heart is simply filled</td></tr></table></div>
<p>And, if it matters: what happens if somebody taps in the middle of it? (Usually: jump to the end at once.)</p>
`
    },
    {
      heading: 'Show it in addition',
      html: `
<p>A card is precise, but a <b>short recording</b> is quicker to understand. Prototype tools can move things: in Figma with "Smart animate" (Chapter 26), and for more complicated things there are special programs. Always give both: the recording for the feeling, the card for the values.</p>
`
    },
    {
      heading: 'Names instead of numbers',
      html: `
<p>Just like with colours, name your values: <code>motion-quick</code> 120 ms, <code>motion-normal</code> 200 ms, <code>motion-large</code> 300 ms, <code>ease-enter</code>, <code>ease-exit</code>. Then the card says "enters with <code>motion-normal</code>", and if you change your mind, you change one place.</p>
`,
      tip: 'Sit down beside Kaya for ten minutes and turn the numbers together. It\'s quicker than five rounds of comments, and both of you learn something.'
    }
  ],
  exercises: [
    {
      id: 'describing-motion-1',
      title: 'A motion card',
      instructions: `<p>Write the motion card for this: Leila's ticket is accepted at the gate. A tick appears on the ticket.</p>`,
      kind: 'doc',
      title: 'Motion card: ticket accepted',
facts: '<p>The gate has read the ticket and says "valid". The ticket on Leila\'s phone gets a green area with a large tick for two seconds. After that the ticket is back, marked as used.</p>',
parts: [
  { id: 'when', label: 'Trigger', hint: 'When exactly does it start?', rows: 1, need: [[{ min: 4 }, 'a short sentence'], [['gate', 'valid', 'scan', 'read', 'accept'], 'the event that starts it']] },
  { id: 'what', label: 'What moves, from where to where?', hint: 'Part, property, values', rows: 2, need: [[['tick', 'area', 'circle'], 'which part it is'], [['opacity', 'size', 'scale', 'draw', 'fade'], 'which property changes'], [{ number: true }, 'values as numbers']] },
  { id: 'time', label: 'Duration and curve', hint: 'In ms, plus the curve', rows: 1, need: [[{ number: true }, 'a number'], [['ms', 'millisecond'], 'the unit ms'], [['ease', 'linear', 'spring', 'curve'], 'the curve']] },
  { id: 'end', label: 'The end', hint: 'What happens afterwards? What if somebody taps?', rows: 2, need: [[['used', 'back', 'return'], 'what the ticket looks like afterwards'], [['tap', 'touch', 'press'], 'what a tap in between does']] },
  { id: 'calm', label: 'With reduced motion', hint: 'What then?', rows: 1, need: [[{ min: 5 }, 'a sentence'], [['no ', 'without', 'only', 'simply', 'fade', 'at once', 'just'], 'what falls away or is replaced']] },
  { id: 'more', label: 'What else tells Leila?', hint: 'For people who aren\'t looking', rows: 1, need: [[['vibrat', 'sound', 'word', 'text', 'haptic'], 'a second sign beside the picture']] }
],
check: ['Somebody who doesn\'t know the design could build it from this', 'It takes less than half a second until the tick is there'],
      solution: `when: The gate reports that the ticket has been read and is valid.
what: The area fades in from opacity 0 to 1, and the tick grows from size 0.8 to 1 and draws itself.
time: 250 ms, ease-out. The tick starts 50 ms after the area.
end: After 2 seconds, the ticket is back, marked "used". A tap ends it at once.
calm: No growing and drawing, area and tick are simply there.
more: One short vibration and the words "Have a good trip".`
    },
    {
      id: 'describing-motion-2',
      title: 'Which note can Kaya build from?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Like in the app of the competitor, but nicer"', why: 'Kaya would have to measure somebody else\'s app.' },
      { text: '"The menu should open smoothly and feel light"', why: 'What does "light" mean in milliseconds?' },
      { text: '"Menu: opens below the button, opacity 0 to 1 and 8 px downwards, 180 ms, ease-out. Reduced: opacity only"', why: 'Everything\'s there.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a motion card always contain?', options: ['The name of the person who designed it', 'Trigger, what, from where to where, duration, curve, reduced version', 'A detailed reason why this motion fits the values of the brand'], answer: 1, explain: 'Six pieces of information.' },
    { q: 'Why give motion values names?', options: ['So that nobody outside the team can understand them', 'Because the browsers no longer accept simple numbers', 'So that one change applies everywhere, and nobody argues about 280 or 300'], answer: 2, explain: 'Just like with colours.' },
    { q: 'What helps in addition to the card?', options: ['A short recording', 'A longer card', 'An exact description of the feeling that the motion should trigger'], answer: 0, explain: 'The recording for the feeling, the card for the values.' }
  ],
  project:
  {
    id: 'describing-motion-p',
    title: 'Two motion cards',
    instructions: `<p>Write two motion cards for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Card 1: trigger, what, from where to where, duration, curve, reduced', placeholder: '...', rows: 4 }, { label: 'Card 2', placeholder: '...', rows: 4 }, { label: 'What happens if somebody taps in the middle?', placeholder: '...', rows: 4 }, { label: 'Your named durations and curves', placeholder: '...', rows: 4 }],
    checklist: ['I gave one card to somebody and had them act out the motion with a piece of paper'],
    model: `<p><b>1. Done.</b> Tap on the circle. Circle: fill from 0 to 1, 150 ms, ease-out. Then the row: from its place to the end of the list, 300 ms, ease-in-out. Reduced: fades out and in, 150 ms.</p>
<p><b>2. Swap sheet.</b> Tap on "Swap". Sheet: from 100% below to 0, 280 ms, ease-out. Closing: 200 ms, ease-in. Reduced: opacity only.</p>
<p><b>In the middle:</b> jumps to the end.</p>
<p><b>Names:</b> quick 150, normal 200, large 300. enter = ease-out, exit = ease-in, move = ease-in-out.</p>
<p>My brother moved the paper from the wrong side at first. I had forgotten to write "from below".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
