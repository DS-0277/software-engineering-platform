window.LESSONS.push({
  id: 'let-people-back',
  title: 'Let people go back',
  summary: 'Undo, cancel and preventing errors before they happen.',
  sections: [
    {
      heading: 'The wrong sailing',
      html: `
<p>09:32. Leila has bought the 10:15 instead of the 09:40. The app says: "Changes are only possible in writing." So Leila buys a second ticket.</p>
<p>People are only brave when they can go back. If there's an <b>emergency exit</b> at every step, they try things out, learn faster and make fewer calls. If there isn't, they hesitate or leave.</p>
`
    },
    {
      heading: 'Four kinds of exits',
      html: `
<ul><li><b>Back:</b> one step back, and everything typed is still there.</li><li><b>Cancel:</b> out of here, nothing has changed.</li><li><b>Undo:</b> it has happened, and now it hasn't.</li><li><b>Change:</b> it stays, but differently: another time, another name.</li></ul>
<p>Say clearly what each one does. "Cancel" on a page about a booking is a trap: does it cancel the booking or the page? "Keep my ticket" and "Cancel my ticket" leave no doubt.</p>
`
    },
    {
      heading: 'Better than a good exit: no error',
      html: `
<p>Preventing beats repairing. From strong to weak:</p>
<ol><li><b>Make it impossible.</b> Sailings in the past can't be chosen.</li><li><b>Suggest the right thing.</b> The next sailing is chosen already.</li><li><b>Show the result first.</b> "Saturday 7 June. Is that right?"</li><li><b>Warn.</b> "Only 8 minutes until departure."</li><li><b>Ask.</b> "Really delete?" That's the weakest one, because everybody clicks it away.</li></ol>
`,
      tip: 'Count the steps from "Oh no" to "Phew". In a good app, there\'s one.'
    }
  ],
  exercises: [
    {
      id: 'let-people-back-1',
      title: 'Build the way back',
      instructions: `<p>In the old app, whoever has bought the wrong ticket is stuck. Add a way: from the ticket to "Change the sailing", and from there to the finished new ticket. There must also be a way out if people decide to keep the old one.</p>`,
      kind: 'flow',
      flow: `start start "Wrong ferry bought"
ticket screen "My ticket: 10:15"
letter end "Write a letter to the office"
start > ticket
ticket > letter "Help"`,
      goals: [
      { t: 'There\'s a new screen for choosing another sailing', f: function (s, h) { return (h.any(/chang|other|choose|sailing/i).some(function (i) { return h.n(i).k === 'screen' && i !== 'ticket'; })); } },
      { t: 'Two taps after the ticket at most, people have the right one', f: function (s, h) { return (h.ends.some(function (i) { return i !== 'letter' && h.reach('ticket', i) && h.shortest('ticket', i) <= 3; })); } },
      { t: 'From the new screen, people can go back to their old ticket', f: function (s, h) { return (h.any(/./).some(function (i) { return i !== 'ticket' && h.link('ticket', i) && h.link(i, 'ticket'); })); } },
      { t: 'Nobody gets stuck', f: function (s, h) { return (!h.dead.length && !h.lost.length); }, keep: true }
    ],
      hint: 'You need a screen and an end. A line may lead back to the ticket, for example with the label "Keep it".',
      solution: `change screen "Choose another sailing"
done end "New ticket: 09:40"
ticket > change "Change"
change > done "09:40"
change > ticket "Keep it"`
    },
    {
      id: 'let-people-back-2',
      title: 'Two buttons in one dialog',
      instructions: `<p>The question is "Cancel your ticket?" Which pair of buttons is clear?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"OK" and "Cancel"', why: 'Cancel what: the ticket or the dialog?' },
      { text: '"Yes" and "No"', why: 'Better, but you have to read the question again.' },
      { text: '"Cancel ticket" and "Keep ticket"', why: 'Each button says on its own what will happen.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why do people with an "undo" work faster?', options: ['They dare to try things, because nothing is final', 'They read more carefully', 'They make no more errors'], answer: 0, explain: 'They may even make more, but the errors cost nothing.' },
    { q: 'Which protection is the strongest?', options: ['"Are you sure?"', 'A warning in red', 'The error can\'t be made at all'], answer: 2, explain: 'What isn\'t possible needs no attention.' },
    { q: 'On a page about a booking, there\'s a button called "Cancel". What\'s wrong with it?', options: ['It should be red', 'Nobody knows whether it cancels the booking or the page', 'Nothing, everybody knows the word'], answer: 1, explain: 'Name the thing: "Cancel ticket" or "Close".' },
    { q: 'What\'s still there after a tap on "Back"?', options: ['Everything people had typed', 'Only the required fields', 'Nothing, so that they start fresh and don\'t repeat the error'], answer: 0, explain: 'Losing one\'s own input is one of the most annoying things there is.' }
  ],
  project:
  {
    id: 'let-people-back-p',
    title: 'Look for the exits',
    instructions: `<p>Take an app with several steps and try to get out or go back at each one, without finishing.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Step 1: how do you get back? Is what you typed still there?', placeholder: '...', rows: 4 }, { label: 'A later step: the same questions', placeholder: '...', rows: 4 }, { label: 'Is there something that can\'t be undone, although it could be?', placeholder: '...', rows: 4 }, { label: 'Which exit is missing, and what should it say?', placeholder: '...', rows: 4 }],
    checklist: ['I tried it, I didn\'t only look at it'],
    model: `<p><b>Ordering groceries.</b> Step 1, address: back works, everything is still there.</p>
<p><b>Step 3, delivery time:</b> back leads to the start, the basket is still full, but the note to the driver is gone.</p>
<p><b>Can't be undone:</b> removing an article. It's gone, and I have to search for it again.</p>
<p><b>Missing:</b> "Oat milk removed. Put it back".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
