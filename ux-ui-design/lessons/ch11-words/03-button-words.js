window.LESSONS.push({
  id: 'button-words',
  title: 'Buttons that say what happens',
  summary: 'Verbs instead of "OK" and "Submit".',
  sections: [
    {
      heading: '"OK"',
      html: `
<p>"Do you want to cancel the ticket?" Below it: "Cancel" and "OK". Which one do you press if you want to cancel? With "Cancel", you cancel the cancellation. Perhaps.</p>
<p>A button is a <b>promise about the next second</b>. "OK" promises nothing. "Cancel ticket" and "Keep ticket" leave no doubt, even if you haven't read the question at all. And most people haven't.</p>
`
    },
    {
      heading: 'The rule',
      html: `
<p><b>Verb + thing</b>, from the person's point of view:</p>
<div class="tbl"><table><tr><th>Before</th><th>After</th></tr><tr><td>Submit</td><td>Send message</td></tr><tr><td>OK</td><td>Delete photo</td></tr><tr><td>Continue</td><td>On to paying</td></tr><tr><td>Yes / No</td><td>Cancel ticket / Keep ticket</td></tr><tr><td>Click here</td><td>See prices</td></tr></table></div>
<p>A test: put "I want to ..." in front of it. "I want to <b>pay $12</b>." Good. "I want to <b>submit</b>." Hm.</p>
`
    },
    {
      heading: 'Small print around the button',
      html: `
<p>Often the hesitation isn't about the button but about what comes after it. <b>One line beside the button</b> takes away the fear, exactly where it arises:</p>
<ul><li>Under "Pay $12": "You can cancel free of charge until 09:10."</li><li>Under "Create an account": "You can also buy without an account."</li><li>Under "Send": "We'll answer today, before 18:00."</li></ul>
<p>These little texts are called <b>microcopy</b>. They're often the most effective sentences on the whole page.</p>
`,
      tip: 'Never write "Next" if something irreversible happens. The button before the money must mention the money. In many countries, the law demands it.'
    }
  ],
  exercises: [
    {
      id: 'button-words-1',
      title: 'Rename the buttons',
      instructions: `<p>The person wants to give back a ten-trip card with 6 trips left. They'd get $50.40. Name the buttons and add one line that takes away fear.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Give it back"
  t text "Are you sure?" size=22 weight=700
  a text "This action can't be undone." size=16
  ok button "OK" kind=main w=fill
  no button "Cancel" kind=quiet w=fill`,
      can: { t: ['text'], a: ['text'], ok: ['text'], no: ['text'] },
      goals: [
      { t: 'The heading says what it\'s about', f: function (s, h) { return (/card/i.test(h.text('t')) && /\?/.test(h.text('t'))); } },
      { t: 'The text says how much money comes back', f: function (s, h) { return (/50\.40/.test(h.text('a'))); } },
      { t: 'The main button: verb and thing', f: function (s, h) { return (/give|return|get|refund/i.test(h.text('ok')) && h.text('ok').split(/\s+/).length >= 2); } },
      { t: 'The other one: also clear without the question', f: function (s, h) { return (/keep/i.test(h.text('no'))); } },
      { t: 'No threatening language', f: function (s, h) { return (!/undone|sure|warning|irreversible/i.test(h.text('t') + h.text('a'))); } }
    ],
      hint: '"I want to ... my card."',
      solution: `t "Give back your ten-trip card?"
a "6 trips are left. You'll get $50.40 back within 3 days."
ok "Give back the card"
no "Keep the card"`
    },
    {
      id: 'button-words-2',
      title: 'The button before paying',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Pay $51"', why: 'Verb, sum, no doubt.' },
      { text: '"Continue"', why: 'And suddenly the money\'s gone.' },
      { text: '"Order"', why: 'Order what, for how much?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the test for a button text?', options: ['"I want to ..." in front of it makes sense', 'It has at most one word', 'It\'s the same as in the largest apps, because people know it from there'], answer: 0, explain: '"I want to submit" doesn\'t.' },
    { q: 'Why is "OK / Cancel" bad when a ticket\'s being cancelled?', options: ['Both words are too short', 'Nobody knows what "Cancel" cancels here', 'Because the law requires that such buttons are labelled "Yes" and "No"'], answer: 1, explain: '"Cancel ticket / Keep ticket" is clear.' },
    { q: 'What\'s microcopy?', options: ['Very small letters at the bottom of the page', 'A shortened version of the text for people in a hurry', 'Little sentences that take away doubt at the right place'], answer: 2, explain: '"You can cancel free of charge until 09:10."' }
  ],
  project:
  {
    id: 'button-words-p',
    title: 'A button hunt',
    instructions: `<p>Collect ten buttons from apps and devices.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Ten buttons, word for word', placeholder: '...', rows: 4 }, { label: 'Which ones pass the test "I want to ..."?', placeholder: '...', rows: 4 }, { label: 'Rewrite the three worst', placeholder: '...', rows: 4 }, { label: 'Where was a small line missing that would have taken away your fear?', placeholder: '...', rows: 4 }],
    checklist: ['At least two are from devices or machines', 'I checked each one without reading the question'],
    model: `<p>"Next", "OK", "Accept all", "Start", "Submit", "Confirm", "Got it!", "Eco", "Enter", "Pay now".</p>
<p><b>Pass:</b> "Pay now", "Accept all", "Start".</p>
<p><b>Worst:</b> "Confirm" (transfer) becomes "Send $14 to Jo". "OK" (delete photos) becomes "Delete 3 photos". "Submit" (tax) becomes "Send the tax return".</p>
<p><b>Missing line:</b> for the tax return: "You can still correct it for 30 days."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
