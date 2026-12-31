window.LESSONS.push({
  id: 'pause-resume',
  title: 'Pause and carry on',
  summary: 'Changing device, coming back later.',
  sections: [
    {
      heading: 'Life gets in between',
      html: `
<p>Marek chooses the ferry on the sofa on the phone. Then Ola wakes up. Two hours later, on the laptop, Marek wants to go on. And everything's gone.</p>
<p>In your head, a booking is a straight line without interruption. In life, the phone rings, the train goes into a tunnel, and the child spills the milk. <b>Interruptions are the normal case.</b></p>
`
    },
    {
      heading: 'Four kinds of break',
      html: `
<div class="tbl"><table><tr><th>Break</th><th>What people need</th></tr><tr><td><b>A moment away</b> (another app, a call)</td><td>Everything is exactly as before</td></tr><tr><td><b>Hours later</b></td><td>The data are still there, with a short "You were here"</td></tr><tr><td><b>Another device</b></td><td>The same state on the laptop, without typing</td></tr><tr><td><b>Another person</b></td><td>"Can you pay?" A link that Marek sends to Sam</td></tr></table></div>
`
    },
    {
      heading: 'What has to be designed',
      html: `
<ol><li><b>Save without being asked.</b> After each step. If something can't be saved, say it.</li><li><b>Greet people coming back.</b> Where was I? What's changed since then (price, places)?</li><li><b>Leave the choice:</b> carry on or start again.</li><li><b>Say how long</b> it's kept. "We'll keep this for 7 days."</li><li><b>Take care with shared devices.</b> At the ticket machine, everything must be gone after 60 seconds: the next person mustn't see Marek's data.</li></ol>
`,
      tip: 'Interrupt every test once on purpose: "Sorry, could you just open the window for a moment?" Then watch how they get back in.'
    }
  ],
  exercises: [
    {
      id: 'pause-resume-1',
      title: 'Coming back',
      instructions: `<p>Marek returns after two hours. Complete the flow, so that Marek needn't start anew, and doesn't pay for a full ferry.</p>`,
      kind: 'flow',
      flow: `back start "Marek opens the app again"
has ask "Anything unfinished?"
fresh screen "Where are you going?"
offer screen "Carry on with Tern?"
still ask "Still places left?"
pay screen "Pay"
done end "Ticket"
back > has
has > fresh "no"
fresh > still
still > pay "yes"
pay > done`,
      lock: ['back', 'has', 'fresh', 'offer', 'still', 'pay', 'done'],
      goals: [
      { t: 'If something\'s unfinished, the app offers to carry on', f: function (s, h) { return (typeof h.link('has', 'offer') === 'string'); } },
      { t: 'Marek can also start again', f: function (s, h) { return (h.link('offer', 'fresh')); } },
      { t: 'Before paying, the app checks the places again', f: function (s, h) { return (h.link('offer', 'still') && !h.link('offer', 'pay')); } },
      { t: 'If there are none left, it goes on with a word on the line', f: function (s, h) { return (h.out('still').length >= 2 && h.out('still').every(function (x) { return typeof h.link('still', x) === 'string'; }) && !h.dead.length); } }
    ],
      hint: 'From "Still places left?", a second way is missing. You may add a screen, or go back to "Where are you going?".',
      solution: `has > offer "yes"
offer > still "carry on"
offer > fresh "start again"
full screen "10:15 is full. 11:30 has 34 places"
still > full "no"
full > pay "take 11:30"`
    },
    {
      id: 'pause-resume-2',
      title: 'The ticket machine at the harbour',
      instructions: `<p>Someone walks off in the middle of buying. What does the machine do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It deletes everything after 15 seconds', why: 'Henrik needs that long to find the glasses.' },
      { text: 'It keeps everything for the next day', why: 'The next person would see a stranger\'s data.' },
      { text: 'After 40 seconds it asks "Are you still there?", and after another 20 it deletes everything', why: 'Time for slow people, protection for everybody.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How should you treat interruptions?', options: ['As rare exceptions', 'As the normal case', 'As a sign that the design was too boring for the person'], answer: 1, explain: 'Life gets in between.' },
    { q: 'Where should everything be deleted quickly after a break?', options: ['On a ticket machine', 'On your own phone', 'On a laptop that several members of the same family use'], answer: 0, explain: 'The next person mustn\'t see anything.' },
    { q: 'Marek returns after two hours. What must be checked again?', options: ['The name and the date of birth', 'Whether Marek still remembers the password from the last time', 'Places and price'], answer: 2, explain: 'Others have been buying in the meantime.' }
  ],
  project:
  {
    id: 'pause-resume-p',
    title: 'Interrupt yourself',
    instructions: `<p>Begin something in three apps, and stop halfway. Come back an hour later, once on another device.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three apps, and what you began', placeholder: '...', rows: 4 }, { label: 'What was still there?', placeholder: '...', rows: 4 }, { label: 'How were you greeted?', placeholder: '...', rows: 4 }, { label: 'What worked on the other device?', placeholder: '...', rows: 4 }, { label: 'One improvement as a when-then-unless sentence', placeholder: '...', rows: 4 }],
    checklist: ['I really closed the app, not only switched away'],
    model: `<p><b>1. A shopping basket:</b> everything there. "Welcome back". On the laptop: empty!</p>
<p><b>2. A form of the health insurance:</b> everything gone. "Your session has expired for your safety." 22 fields.</p>
<p><b>3. A film:</b> went on at the exact second, on the television too.</p>
<p><b>Improvement for 2:</b> <i>When</i> someone stops, <i>then</i> the form is kept for 7 days, and it says so. <i>Unless</i> the device isn't their own: then a link by email.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
