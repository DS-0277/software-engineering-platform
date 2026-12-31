window.LESSONS.push({
  id: 'fewer-clearer',
  title: 'Fewer steps, or clearer ones?',
  summary: 'When more screens are easier.',
  sections: [
    {
      heading: '"It has to work in three clicks!"',
      html: `
<p>Grace has read it somewhere. The team puts everything on one screen: date, time, people, bicycles, names, card. One click! And nobody gets it done.</p>
<p>A step isn't bad because it's a step. It's bad if it's <b>superfluous or difficult</b>. One long screen with fourteen decisions is harder than five short ones with one easy question each.</p>
`
    },
    {
      heading: 'What makes a step expensive?',
      html: `
<div class="tbl"><table><tr><th>Cost</th><th>Example</th></tr><tr><td><b>Thinking:</b> a decision</td><td>"Which fare?"</td></tr><tr><td><b>Remembering:</b> something from before</td><td>"Enter the code from the email"</td></tr><tr><td><b>Typing</b></td><td>Address on a phone</td></tr><tr><td><b>Waiting</b></td><td>Loading between two screens</td></tr><tr><td><b>Fear:</b> can I undo it?</td><td>"Buy now"</td></tr></table></div>
<p>Count these, not the clicks. Then work through them in this order: <b>leave out</b>, then <b>do it for them</b>, then <b>split up</b>, then <b>explain</b>.</p>
`
    },
    {
      heading: 'If there are several steps',
      html: `
<ul><li>Show <b>how far</b> it is: "Step 2 of 4".</li><li><b>The easy things first.</b> People who have begun like to finish. The card number comes at the end.</li><li><b>One topic</b> per screen, not necessarily one field.</li><li><b>Back</b> takes nothing away.</li><li>For people who do it every day (Bea at the window!), <b>everything on one screen</b> can be right. Practice makes many fields easy.</li></ul>
`,
      tip: 'Ask of each question: "What do we do differently, depending on the answer?" If the answer is "nothing", leave it out.'
    }
  ],
  exercises: [
    {
      id: 'fewer-clearer-1',
      title: 'What do you try first?',
      instructions: `<p>You want to make a long form easier.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Leave out questions that nobody evaluates', 'Fill in for them what you already know', 'Put easy questions first and group by topic', 'Spread it over several short screens', 'Explain what\'s still difficult']
    },
    {
      id: 'fewer-clearer-2',
      title: 'Bea\'s screen',
      instructions: `<p>Bea sells 200 tickets a day at the window. The new system has five pretty steps. Bea gets slower. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Bea will get used to it', why: '200 times five steps, every day.' },
      { text: 'One dense screen with keyboard shortcuts for Bea', why: 'Other people, another situation, another design.' },
      { text: 'Show the steps faster', why: 'It\'s still five.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s a better measure than the number of clicks?', options: ['How much people have to think', 'The size of the buttons', 'How many screens the competition needs for the same thing'], answer: 0, explain: 'Clicks are cheap when it\'s clear what to do.' },
    { q: 'When are many fields on one screen right?', options: ['Never', 'When the screen is large enough for all of them', 'When practised people do it all day long'], answer: 2, explain: 'Bea isn\'t Marek.' },
    { q: 'Which question do you leave out?', options: ['The one that hardly anyone answers correctly', 'The one whose answer changes nothing', 'The one that takes the longest to type'], answer: 1, explain: '"What do we do differently, depending on the answer?"' }
  ],
  project:
  {
    id: 'fewer-clearer-p',
    title: 'Count the real costs',
    instructions: `<p>Choose a form with at least eight questions and work out what it really costs.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which form? How many questions, how many screens?', placeholder: '...', rows: 4 }, { label: 'Where do you have to think, remember, type, wait, be afraid?', placeholder: '...', rows: 4 }, { label: 'Which question changes nothing?', placeholder: '...', rows: 4 }, { label: 'Your version: what goes, what\'s filled in, how do you divide it?', placeholder: '...', rows: 4 }],
    checklist: ['I checked each question with "What do they do differently?"'],
    model: `<p><b>Appointment at the hairdresser's:</b> 11 questions, one screen.</p>
<p><b>Think:</b> "Category of service" (14 choices). <b>Remember:</b> customer number. <b>Type:</b> full address. <b>Wait:</b> 5 seconds for free times. <b>Fear:</b> "Binding booking".</p>
<p><b>Changes nothing:</b> address, date of birth, "How did you hear about us?"</p>
<p><b>Mine:</b> What? (cut, colour, both) When? (three suggestions) Name and phone number. Three screens, four questions.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
