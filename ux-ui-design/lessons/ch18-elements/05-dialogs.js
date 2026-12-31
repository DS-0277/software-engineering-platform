window.LESSONS.push({
  id: 'dialogs',
  title: 'Dialogs and side panels',
  summary: 'When to interrupt.',
  sections: [
    {
      heading: '"Are you sure?"',
      html: `
<p>"Do you really want to close the page?" "Would you like to rate us?" "Newsletter?" "Cookies?" After the fourth window, you click everything away without reading. Then comes the fifth: "Your ticket will be cancelled." Click.</p>
<p>A <b>modal dialog</b> stops everything: the page behind is locked until you answer. That's the strongest means an interface has. <b>Use it up on trifles, and it no longer works when you need it.</b></p>
`
    },
    {
      heading: 'When, then?',
      html: `
<p>A dialog is right if <b>all three</b> are true: people can't go on without the answer, <b>and</b> it's rare, <b>and</b> it's about something that can't be undone or that's short and closed in itself.</p>
<p>Otherwise, the ladder from mild to strong: <b>change it in place, message at the edge, "Undo", side panel or sheet, dialog, page of its own.</b> Take the lowest rung that's enough.</p>
`
    },
    {
      heading: 'A good dialog',
      html: `
<ol><li><b>The heading is the question:</b> "Cancel the 09:40 to Alder?" Not "Attention".</li><li><b>The consequence in one sentence:</b> "You'll get $12 back in 3 days."</li><li><b>Buttons with verbs:</b> "Cancel ticket" and "Keep ticket". Not "Yes" and "No", and certainly not "Cancel" and "OK" for cancelling.</li><li><b>Three ways out:</b> the button, the X or the Esc key, and usually a tap beside it.</li><li><b>The focus</b> goes into the dialog and afterwards back to where it was. With the HTML element <code>&lt;dialog&gt;</code>, the browser does much of that itself.</li><li><b>Never two on top of each other.</b></li></ol>
`,
      tip: 'Count the dialogs of your app that people have to click away on an ordinary day. The goal is zero.'
    }
  ],
  exercises: [
    {
      id: 'dialogs-1',
      title: '"Do you really want to?"',
      instructions: `<p>Repair this dialog: heading as a question with the ferry, consequence with the amount, and two buttons that can't be mixed up.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=20 gap=14 title="Dialog" fill=card
  t text "Attention" size=24 weight=700
  p text "Do you really want to carry out this action?"
  a button "OK" kind=main w=fill
  b button "Cancel" kind=main w=fill`,
      can: { t: ['text'], p: ['text'], a: ['text', 'kind'], b: ['text', 'kind'] }, order: true, check: ['long', 'contrast'],
      goals: [
      { t: 'The heading asks about the ferry or the ticket, with a question mark', f: function (s, h) { return (/\?$/.test(h.text('t').trim()) && /09:40|alder|ticket/i.test(h.text('t'))); } },
      { t: 'The sentence names the consequence with the amount', f: function (s, h) { return (/\$?12|refund|back/i.test(h.text('p')) && /\d/.test(h.text('p'))); } },
      { t: 'Both buttons say what happens (at least two words each)', f: function (s, h) { return (['a', 'b'].every(function (k) { return h.text(k).trim().split(/\s+/).length >= 2 && !/^(ok|yes|no)\b/i.test(h.text(k).trim()); })); } },
      { t: 'One of them says that the ticket stays', f: function (s, h) { return (/keep|stay/i.test(h.text('a') + ' ' + h.text('b'))); } },
      { t: 'The two have different ranks', f: function (s, h) { return (h.p('a', 'kind') !== h.p('b', 'kind')); } }
    ],
      hint: '"Cancel the 09:40 to Alder?", "You\'ll get $12 back within 3 days.", "Cancel ticket" and "Keep ticket".',
      solution: `t "Cancel the 09:40 to Alder?"
p "You'll get $12 back within 3 days. Your place will be free for others."
a "Cancel ticket"
a kind=danger
b "Keep ticket"
b kind=second`
    },
    {
      id: 'dialogs-2',
      title: 'From mild to strong',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The value changes in place', 'A short message at the edge, "Undo" included', 'A side panel beside the list', 'A dialog that locks the page']
    },
    {
      id: 'dialogs-3',
      title: '"Would you like to rate our app?" appears during payment',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask only every third time', why: 'Still in the middle of paying.' },
      { text: 'It\'s the best moment, people are there', why: 'And about to leave.' },
      { text: 'Never in the middle of a task. If at all, after the trip, once, quietly', why: 'Then somebody might even like to.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'When is a dialog justified?', options: ['When the management considers something important', 'When people can\'t go on without an answer, and it\'s rare and serious', 'Whenever an action has been carried out successfully'], answer: 1, explain: 'Otherwise people click it away unread.' },
    { q: 'What\'s better than "Do you really want to delete it?", 40 times a day?', options: ['Delete at once, and offer "Undo"', 'A larger font for the question', 'A second question, to make completely sure that nothing happens by mistake'], answer: 0, explain: 'Quick and safe.' },
    { q: 'Which buttons suit the question "Cancel ticket?"', options: ['"OK" and "Cancel"', '"Yes" and "No"', '"Cancel ticket" and "Keep ticket"'], answer: 2, explain: '"Cancel" for cancelling the cancellation is a riddle.' }
  ],
  project:
  {
    id: 'dialogs-p',
    title: 'Count dialogs',
    instructions: `<p>Collect all the windows that appear over a page, for one day.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How many? List at least five', placeholder: '...', rows: 4 }, { label: 'Which one was really necessary, by the three conditions?', placeholder: '...', rows: 4 }, { label: 'How would you have solved the others?', placeholder: '...', rows: 4 }, { label: 'The best heading and the worst one', placeholder: '...', rows: 4 }, { label: 'The dialogs in your project, with heading and buttons', placeholder: '...', rows: 4 }],
    checklist: ['For each one I wrote down whether I\'d read it'],
    model: `<p><b>11 in one day.</b> Cookies (4), newsletter (2), app update (1), "Save changes?" (1), rating (1), "Location?" (1), delete photo (1).</p>
<p><b>Necessary:</b> "Save changes?" (though: why not save by itself?).</p>
<p><b>Others:</b> newsletter as a line at the bottom. Deleting a photo with "Undo".</p>
<p><b>Best:</b> "Delete 'Summer 2025'? 214 photos will be gone." <b>Worst:</b> "Note".</p>
<p><b>Mine:</b> one single one: "Move out of the house list?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
