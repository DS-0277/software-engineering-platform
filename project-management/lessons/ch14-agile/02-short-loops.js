window.LESSONS.push({
  id: 'short-loops',
  title: 'Short loops',
  summary: 'Build, show, learn and adjust.',
  sections: [
    {
      heading: 'The fastest way isn\'t a straight line',
      html: `
<p>You're driving in fog. You could work out the direction exactly at the start, close your eyes and drive for an hour. Or you drive slowly, look, steer, look, steer. Nobody would call the second way "without a plan".</p>
<p>The loop always has four steps:</p>
<ol><li><b>Build</b> something small that works.</li><li><b>Show</b> it to those who are to use it.</li><li><b>Learn</b>: what surprised us?</li><li><b>Adjust</b> what comes next.</li></ol>
<p>And then again. The value isn't in the building. It's in the third step.</p>
`
    },
    {
      heading: 'What a loop costs, and what it saves',
      html: `
<p>Each loop costs something: getting ready, showing, talking. That's why you don't do it every hour. But the longer you wait, the more is built on a wrong assumption.</p>
<p>If a loop costs you $200 and two weeks of building in the wrong direction cost $3,200, then a loop every week is cheap. If the direction is absolutely certain (Lesson 2.5), you need fewer.</p>
<p>This is also why agile teams work so hard on making loops <b>cheap</b>: automatic tests, a new version at the push of a button, customers around the corner. If you'd like to know how that's done in technology, see the <a href="../devops/index.html">DevOps course</a>.</p>
`
    },
    {
      heading: 'Showing isn\'t presenting',
      html: `
<p>A presentation asks: "Do you like it?" The answer is "Yes, very nice". Show it like this: hand over the tablet and say <b>"Please order a small fern."</b> Then be quiet. Really quiet. Where the finger stops, that's where you learn.</p>
`,
      tip: 'Count how many days pass between "We have an idea" and "A real person has used it". This number says more about how agile you are than any certificate.'
    }
  ],
  exercises: [
    {
      id: 'short-loops-1',
      title: 'When does the loop pay?',
      instructions: `<p>A wrong direction is noticed only when something is shown. Compare showing after 1, 2, 5 and 10 weeks. One week of building costs $1,600, one showing costs $200. On average, half of the time since the last showing has gone in the wrong direction whenever there was a mistake, and in 10 weeks there are 4 mistakes.</p>`,
      kind: 'sheet',
      sheet: `Show every ... weeks | Showings in 10 weeks | Cost of showing | Lost with 4 mistakes | Together
1 | . | . | . | .
2 | . | . | . | .
5 | . | . | . | .
10 | . | . | . | .
!format C2:E5 $#,##0
!width A 190
!width B 190
!width D 190
!input B2:E5`,
      goals: [
      { t: 'B: how often in 10 weeks', f: function (s, h) { return ([2,3,4,5].every(r => h.is('B' + r, '=10/A' + r))); } },
      { t: 'C: showings times $200', f: function (s, h) { return ([2,3,4,5].every(r => h.is('C' + r, '=B' + r + '*200'))); } },
      { t: 'D: 4 mistakes times half of the time between two showings times $1,600', f: function (s, h) { return ([2,3,4,5].every(r => h.is('D' + r, '=4*A' + r + '/2*1600'))); } },
      { t: 'E: both together', f: function (s, h) { return ([2,3,4,5].every(r => h.is('E' + r, '=C' + r + '+D' + r))); } }
    ],
      ask: [
      { q: 'What would change the answer?', options: [['Nothing, shorter is always better', 'Put 5,000 instead of 200 and look.'], ['The number of people', 'Not in this calculation.'], ['If showing were ten times as dear, or hardly any mistakes were made, longer loops would be better', 'Exactly like that with a foundation of concrete.']], answer: 2 }
    ],
      hint: 'B2 <code>=10/A2</code>, C2 <code>=B2*200</code>, D2 <code>=4*A2/2*1600</code>, E2 <code>=C2+D2</code>.',
      solution: `B2: =10/A2
C2: =B2*200
D2: =4*A2/2*1600
E2: =C2+D2
fill B2:E2 to B3:E5`
    },
    {
      id: 'short-loops-2',
      title: 'One loop',
      instructions: `<p>Put it in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Choose the question that you know least about', 'Build the smallest thing with which it can be answered', 'Give it to a real person and be quiet', 'Write down what surprised you', 'Change the order of what comes next']
    },
    {
      id: 'short-loops-3',
      title: '"Very nice!"',
      instructions: `<p>You show Rosa the app. She says: "Very nice! Go on like this." How much have you learned?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go on.', why: 'Two more weeks in the fog.' },
      { text: 'Everything\'s right.', why: 'Has she ordered anything?' },
      { text: 'Almost nothing. "Please order two ferns for your sister with it."', why: 'Praise isn\'t a test. Using it is.' },
      { text: 'She doesn\'t like it.', why: 'She didn\'t say that.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which step of the loop is worth the most?', options: ['Building', 'Showing', 'Learning what surprised you', 'Writing the report'], answer: 2, explain: 'Without it, it\'s only a small project after another.' },
    { q: 'How do you find out whether an app is easy to use?', options: ['"Do you like it?"', 'Give somebody a task and watch in silence', 'A survey of the team', 'Show it on a slide'], answer: 1, explain: 'Where the finger stops, that\'s where you learn.' },
    { q: 'When are long loops sensible?', options: ['Never', 'When the team is large', 'When showing or changing is very expensive and the direction is certain', 'When the customer has no time'], answer: 2, explain: 'For example, with a foundation.' }
  ],
  project:
  {
    id: 'short-loops-p',
    title: 'Your loop this week',
    instructions: `<p>For something that you're working on:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you know least about?', placeholder: '...', rows: 4 }, { label: '2. What\'s the smallest thing you can show?', placeholder: '...', rows: 4 }, { label: '3. To whom, and which task do you give them?', placeholder: '...', rows: 4 }, { label: '4. (Afterwards) What surprised you? What comes next now?', placeholder: '...', rows: 4 }],
    checklist: ['It can be shown within a week', 'The person got a task, not a question', 'Something in the order has changed, or I know why not'],
    model: `<p><b>Know least:</b> whether my mother can follow the photo instructions for her new phone.</p>
<p><b>Smallest thing:</b> one page, "Send a photo", three pictures, drawn by hand.</p>
<p><b>Task:</b> "Please send me a photo of the cat." I sit beside her and keep my mouth shut.</p>
<p><b>Surprise:</b> She didn't recognise the symbol for sharing at all. She looked for the word "Send". <b>Next:</b> words instead of symbols, and first the page "Take a photo", not "Settings" as planned.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
