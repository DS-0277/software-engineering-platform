window.LESSONS.push({
  id: 'slips-mistakes',
  title: 'Slips and mistakes',
  summary: 'Two kinds of errors need two kinds of repair.',
  sections: [
    {
      heading: 'Two wrong tickets',
      html: `
<p>On the same morning, two people have the wrong ticket.</p>
<p><b>Leila</b> wanted the 09:40 and tapped the 10:15 below it. The plan was right, the hand wasn't. That's a <b>slip</b>.</p>
<p><b>Marek</b> bought a ticket for Ola, because Marek thought that every child needs one. The hand did exactly what the head wanted, but the head had a wrong picture. That's a <b>mistake</b>.</p>
<p>You can't tell from the outside: both tickets are wrong. But the repairs are completely different. The distinction comes from the psychologist James Reason, and Don Norman made it famous among designers.</p>
`
    },
    {
      heading: 'Repairs for slips',
      html: `
<p>A slip happens to experts too, even more often, because they don't pay attention any more. "Be careful!" doesn't help. This does:</p>
<ul><li><b>More space and size</b>, so that the neighbour isn't hit.</li><li><b>Undo.</b> The best repair of all: the slip may happen and costs nothing.</li><li><b>Make it impossible.</b> After the first tap, the button is out of action until the answer arrives.</li><li><b>Ask again only for what can't be undone.</b> If you ask every time, people click "Yes" without reading. That's a slip machine.</li></ul>
`
    },
    {
      heading: 'Repairs for mistakes',
      html: `
<p>A mistake disappears if the head gets the right picture <b>before</b> the decision:</p>
<ul><li>Say what's true at the moment it's needed: "Children under 4 travel free."</li><li>Offer choices that can't be wrong: a calendar instead of a date field.</li><li>Show the result before it counts: "Saturday 7 June, 2 people, $18. Buy?"</li><li>Use words the person knows.</li></ul>
<p>An undo button doesn't help with a mistake, because the person doesn't notice that anything is wrong.</p>
`,
      tip: 'When you find an error in a test, ask: "What did you want to do?" If the plan was right, repair the hand\'s way. If not, repair the picture.'
    }
  ],
  exercises: [
    {
      id: 'slips-mistakes-1',
      title: 'Repair plan for wrong tickets',
      instructions: `<p>Four notes from Bea's window. Decide for each: slip or mistake? And what's the repair?</p>`,
      kind: 'doc',
      title: 'Wrong tickets, week 23',
facts: '<ol><li>"I hit 10:15 instead of 09:40. They are so close together."</li><li>"I didn\'t know that small children are free. I paid for mine."</li><li>"I tapped Pay twice, because nothing happened. Now I have two."</li><li>"I thought the ticket was for the whole week."</li></ol>',
parts: [
  { id: 'one', label: '1. Hit the wrong time', hint: 'Slip or mistake, and the repair', rows: 2, need: [[['slip'], 'The right kind'], [['space', 'bigger', 'larger', 'size', 'undo', 'distance', 'apart'], 'A repair that helps the hand']] },
  { id: 'two', label: '2. Paid for a small child', rows: 2, need: [[['mistake'], 'The right kind'], [['say', 'show', 'tell', 'write', 'beside', 'free'], 'A repair that corrects the picture in time']] },
  { id: 'three', label: '3. Paid twice', rows: 2, need: [[['slip'], 'The right kind'], [['disable', 'block', 'out of action', 'once', 'only one', 'waiting', 'progress', 'second tap', 'show that'], 'A repair for the second tap']] },
  { id: 'four', label: '4. Valid for a week?', rows: 2, need: [[['mistake'], 'The right kind'], [['valid', 'date', 'day', 'today'], 'The ticket or the button says for when']] }
],
check: ['No repair is called "be careful" or "read the terms"'],
      hint: 'In which cases did the person want the right thing?',
      solution: `one: Slip. More space between the sailings, and undo for ten minutes.
two: Mistake. Write "Under 4: free" right beside the choice of passengers.
three: Slip. After the first tap, the button is blocked and shows that something is happening.
four: Mistake. The button says "Buy for today, 7 June", and the ticket shows the date in big letters.`
    },
    {
      id: 'slips-mistakes-2',
      title: 'Undo or ask first?',
      instructions: `<p>In the app, people can remove a saved passenger from a list. It can be brought back easily. What's better?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Do you really want to remove this passenger?"', why: 'A question for 100 people because of one slip. After a week, nobody reads it.' },
      { text: 'Write "Careful!" on the button', why: 'That only makes people nervous.' },
      { text: 'Remove it at once and show "Removed. Undo" for a while', why: 'Quick for everybody, harmless for those who slipped.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Somebody wants the right thing and taps beside it. What is that?', options: ['A slip', 'A mistake', 'A lack of attention that no design can prevent'], answer: 0, explain: 'The plan was right. Size, space and undo help.' },
    { q: 'Why doesn\'t undo help much against mistakes?', options: ['Because it\'s too expensive to build', 'Because people don\'t notice that something is wrong', 'Because mistakes are rare'], answer: 1, explain: 'With a wrong picture in the head, the result looks right. Give the information earlier.' },
    { q: 'What happens if an app asks "Are you sure?" at every step?', options: ['People become more careful from day to day', 'Nothing changes', 'People click it away without reading'], answer: 2, explain: 'Then the question is useless exactly when it matters.' },
    { q: 'Which repair fits "I thought children need a ticket too"?', options: ['A bigger button', 'A line beside the choice: "Under 4: free"', 'Undo for ten minutes'], answer: 1, explain: 'It corrects the picture before the decision.' }
  ],
  project:
  {
    id: 'slips-mistakes-p',
    title: 'Your last three errors',
    instructions: `<p>Think of three things that went wrong for you with a device, a door, an app or a recipe.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Error 1: what happened? Slip or mistake?', placeholder: '...', rows: 4 }, { label: 'Error 2', placeholder: '...', rows: 4 }, { label: 'Error 3', placeholder: '...', rows: 4 }, { label: 'For each one: which repair would have helped you?', placeholder: '...', rows: 4 }],
    checklist: ['For each slip, my plan had been right', 'For each mistake, I can say what I had wrongly believed'],
    model: `<p><b>1.</b> Sent a message to the wrong group. <i>Slip:</i> the two chats stand below each other with the same picture. Repair: undo for ten seconds.</p>
<p><b>2.</b> Washed a pullover at 60 degrees. <i>Mistake:</i> I thought the number on the label was a recommendation, not the highest limit. Repair: "at most 40".</p>
<p><b>3.</b> Pulled a door that has to be pushed. <i>Mistake,</i> caused by a handle that looks like pulling. Repair: a plate instead of a handle.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
