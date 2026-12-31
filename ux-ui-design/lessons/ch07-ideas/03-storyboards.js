window.LESSONS.push({
  id: 'storyboards',
  title: 'Storyboards',
  summary: 'The idea in a real day.',
  sections: [
    {
      heading: 'Does the idea survive a Monday morning?',
      html: `
<p>On paper, the idea looks good: "Leila gets a message when the ferry is cancelled." Then you draw it as a <b>comic</b> with six pictures. In picture 2, Leila is standing in the ward with gloves on, and the phone is in the locker.</p>
<p>Oh.</p>
<p>A <b>storyboard</b> shows a person, a place and a moment before, during and after using a product. It doesn't show the screens. It shows whether the idea <b>fits into life</b>. Holes that you'd overlook in a list jump at you.</p>
`
    },
    {
      heading: 'What belongs in the pictures',
      html: `
<ol><li><b>The situation:</b> who, where, what's the matter?</li><li><b>The trigger:</b> what happens, so that the person does something?</li><li><b>The use:</b> a glance at the screen, no more. No details.</li><li><b>The effect:</b> what's different now?</li></ol>
<p>One sentence below each picture. Stick figures are enough. And what matters is what's <b>around</b> the person: rain, a queue, a child, one hand free.</p>
`
    },
    {
      heading: 'What a storyboard is good for',
      html: `
<ul><li><b>For you:</b> to check the idea.</li><li><b>For the team:</b> everybody has the same picture in their head. It's hard to argue about a comic that everyone has seen.</li><li><b>For passengers:</b> "Has something like this happened to you?" People correct stories more readily than lists of functions.</li></ul>
`,
      tip: 'Draw the picture <b>before</b> the first use and the one <b>an hour after</b>. Most teams forget exactly those two.'
    }
  ],
  exercises: [
    {
      id: 'storyboards-1',
      title: 'Marek\'s comic',
      instructions: `<p>Put the pictures in order: the idea is a line "Bicycles: left ramp, from 08:10" on the ticket.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Marek stands at the pier with two bicycles and two children, looking for the way', 'Ola pulls Marek by the sleeve, someone behind them sighs', 'Marek looks at the ticket: "Bicycles: left ramp, from 08:10"', 'The four of them push the bicycles to the left ramp', 'The bicycles are on board, Marek has both hands free for the children']
    },
    {
      id: 'storyboards-2',
      title: 'Which picture\'s missing?',
      instructions: `<p>A storyboard: 1. Henrik presses "Read aloud" at the machine. 2. The machine reads out the price. 3. Henrik pays. What's missing most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How Henrik gets to the machine, and who else is standing there', why: 'It would show the queue and the engine noise. Can anyone hear the voice there?' },
      { text: 'The price', why: 'It changes nothing in the story.' },
      { text: 'A picture of the button in detail', why: 'That comes with the wireframes.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a storyboard show above all?', options: ['The exact arrangement of the buttons', 'Whether an idea fits into a real day', 'How much it costs'], answer: 1, explain: 'Person, place, before and after. The screens come later.' },
    { q: 'Your drawings look like those of a child. What do you do?', options: ['Go on. It\'s enough', 'Have them redrawn by somebody who can really draw', 'Take photos from the internet instead'], answer: 0, explain: 'They have to be understandable, not beautiful.' },
    { q: 'Which two pictures get forgotten most often?', options: ['The ones with the logo', 'The ones in which the person looks at the screen', 'The one before use and the one an hour later'], answer: 2, explain: 'That\'s where the holes are.' }
  ],
  project:
  {
    id: 'storyboards-p',
    title: 'Six pictures',
    instructions: `<p>Take one of your eight ideas and draw it as a comic with six pictures, on real paper. Describe it here.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Picture 1: person, place, situation', placeholder: '...', rows: 4 }, { label: 'Picture 2: the trigger', placeholder: '...', rows: 4 }, { label: 'Pictures 3 and 4: the idea in use', placeholder: '...', rows: 4 }, { label: 'Picture 5: the effect', placeholder: '...', rows: 4 }, { label: 'Picture 6: an hour later', placeholder: '...', rows: 4 }, { label: 'Which hole did you find?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a surrounding in every picture', 'No picture shows only a screen', 'I showed it to somebody without explaining it'],
    model: `<p><b>1.</b> Tuesday, 21:00, raining. The bin is full, everybody's on the sofa. <b>2.</b> The red flag stands on our doormat. <b>3.</b> Jo sees it when coming home, with a shopping bag in each hand. <b>4.</b> Jo puts the bags down and the flag on the bin. <b>5.</b> The bin is on the street. <b>6.</b> The flag stands at the neighbours'.</p>
<p><b>Hole:</b> picture 6. What if the neighbours are on holiday? Then the flag stands there for two weeks. It needs a rule or a second flag.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
