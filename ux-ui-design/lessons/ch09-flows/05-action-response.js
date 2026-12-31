window.LESSONS.push({
  id: 'action-response',
  title: 'Action and answer',
  summary: 'What each control does, and how fast.',
  sections: [
    {
      heading: '100, 1,000, 10,000',
      html: `
<p>You press a button. What comes next decides whether you trust it. Three limits that Jakob Nielsen described back in 1993 still hold, because people haven't changed:</p>
<div class="tbl"><table><tr><th>Time</th><th>How it feels</th><th>What the screen has to do</th></tr><tr><td>up to <b>0.1 s</b></td><td>immediate, "I did that"</td><td>show the result directly</td></tr><tr><td>up to <b>1 s</b></td><td>a short delay, the train of thought holds</td><td>nothing more, a small sign at most</td></tr><tr><td>over <b>1 s</b></td><td>waiting</td><td>show that work is going on</td></tr><tr><td>over <b>10 s</b></td><td>thoughts wander off</td><td>progress, time left, a way to cancel</td></tr></table></div>
`
    },
    {
      heading: 'Every control has more than one face',
      html: `
<p>A button isn't one picture but at least five:</p>
<ul><li><b>normal:</b> it can be pressed</li><li><b>hover</b> (mouse over it) and <b>focus</b> (reached with the keyboard)</li><li><b>pressed:</b> the answer within a tenth of a second</li><li><b>busy:</b> "Buying ..."</li><li><b>not possible:</b> and why not</li></ul>
<p>Draw all of them, or Theo will invent the missing ones. In Chapter 18 you'll do that for all the basic elements.</p>
`
    },
    {
      heading: 'Describing the interaction',
      html: `
<p>A picture doesn't show <b>what happens</b>. So write a short note beside every control, in the pattern <b>When, then, unless</b>:</p>
<p>> <b>When</b> someone presses "Buy ticket", <b>then</b> the button changes to "Buying ..." immediately, and the ticket appears. <b>Unless</b> the bank doesn't answer within 10 seconds: then the message "We don't know yet ...".</p>
<p>Theo loves such sentences. They answer the questions Theo would otherwise ask at five in the afternoon.</p>
`
    },
    {
      heading: 'A small trick for impatient people',
      html: `
<p>If something almost always succeeds, you can show the result <b>straight away</b> and do the work in the background. A heart turns red at once, even though the server doesn't know about it yet. That's called an <b>optimistic</b> interface. For hearts, fine. For payments, never: a ticket that disappears again after three seconds destroys everything.</p>
`,
      tip: 'Test your prototype with a slow connection. In the office, everything\'s fast.'
    }
  ],
  exercises: [
    {
      id: 'action-response-1',
      title: 'When, then, unless',
      instructions: `<p>Describe the button "Cancel ticket" for Theo.</p>`,
      kind: 'doc',
      title: 'The button "Cancel ticket"',
facts: '<ul><li>Free of charge until 30 minutes before departure, after that it isn\'t possible</li><li>The money is back in 3 days</li><li>The bank usually answers in 2 seconds, sometimes in 20</li></ul>',
parts: [
  { id: 'when', label: 'When ...', rows: 2, need: [[['press', 'tap', 'click', 'touch'], 'What the person does'], [['cancel'], 'Which button']] },
  { id: 'then', label: '... then, at once ...', rows: 3, need: [[['cancelling', 'busy', 'disabled', 'can\'t be pressed', 'changes'], 'The immediate sign on the button'], [['3 days', 'three days'], 'What happens to the money']] },
  { id: 'unless', label: '... unless ...', rows: 3, need: [[['30 minutes', 'half an hour'], 'What if it\'s too late?'], [['bank', 'answer', 'seconds'], 'What if there\'s no answer?']] },
  { id: 'back', label: 'And if it was a mistake?', rows: 2, need: [[['undo', 'ask', 'question', 'confirm', 'sure', 'again'], 'A way back or a question beforehand']] }
],
check: ['Theo could build it without asking'],
      hint: 'Think of the three limits: 0.1, 1 and 10 seconds.',
      solution: `when: ... someone presses "Cancel ticket" and confirms it,
then: ... the button changes to "Cancelling ..." and can't be pressed again. After that it says: "Cancelled. You'll have your $12 back in 3 days."
unless: ... it's less than 30 minutes before departure: then it says so instead of the button. If the bank doesn't answer within 10 seconds, it says "We're still working on it and will text you."
back: Before that, we ask once: "Cancel the 09:40 to Alder?" with the buttons "Cancel ticket" and "Keep it".`
    },
    {
      id: 'action-response-2',
      title: 'The optimistic heart',
      instructions: `<p>Where may the result be shown before the server has confirmed it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Marking a sailing as a favourite', why: 'It almost always works, and if not, nothing\'s lost.' },
      { text: 'The last free place on the ferry', why: 'Two people would get it.' },
      { text: 'Payment of a ticket', why: 'If it fails, somebody\'s at the pier without a ticket.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'From when on does the screen need to show that it\'s working?', options: ['From a tenth of a second on', 'From about one second on', 'From ten seconds on, because people are patient up to then'], answer: 1, explain: 'Below that, a sign would only flicker.' },
    { q: 'Why does Theo need "unless" sentences?', options: ['A picture doesn\'t show what happens if it fails', 'Because the law demands it', 'So that the design looks longer and more professional'], answer: 0, explain: 'That\'s exactly where the questions come up.' },
    { q: 'When is an optimistic interface wrong?', options: ['With likes', 'When somebody has a very fast connection to the internet', 'With payments'], answer: 2, explain: 'A ticket that vanishes again is worse than two seconds of waiting.' }
  ],
  project:
  {
    id: 'action-response-p',
    title: 'Stopwatch',
    instructions: `<p>Measure five reactions of apps and devices with a stopwatch, or count "twenty-one, twenty-two".</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five actions and their times', placeholder: '...', rows: 4 }, { label: 'Where was there no sign for more than a second?', placeholder: '...', rows: 4 }, { label: 'Where was the waiting well designed?', placeholder: '...', rows: 4 }, { label: 'A when-then-unless sentence for the worst', placeholder: '...', rows: 4 }],
    checklist: ['At least one device without a screen is included'],
    model: `<p><b>Lift button:</b> lights up at once. Well designed. <b>Coffee machine:</b> 9 seconds nothing, then a noise. I pressed twice, and got two coffees. <b>Bank app:</b> 4 seconds with a turning circle. <b>Light at the pedestrian crossing:</b> "Signal is coming" lights up. <b>Printer:</b> 40 seconds, no word.</p>
<p><b>Sentence for the coffee machine:</b> <i>When</i> someone presses "Coffee", <i>then</i> the button lights up at once and it says "Heating, 10 seconds". <i>Unless</i> there's no water: then it says so before I press.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
