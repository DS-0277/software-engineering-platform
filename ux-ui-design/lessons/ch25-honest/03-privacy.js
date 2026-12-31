window.LESSONS.push({
  id: 'privacy',
  title: 'Privacy people understand',
  summary: 'Asking at the right moment, with a real choice.',
  sections: [
    {
      heading: '"Lantern would like to know your location. Always."',
      html: `
<p>Leila has just installed the app. Before the first sailing appears, it asks: location? Notifications? Contacts? Tracking? Leila taps "Don't allow" four times. Not out of principle, but because nobody has said <b>what for</b>.</p>
<p>And exactly this location would have been useful: "You're at pier 2, yours is pier 1!"</p>
`
    },
    {
      heading: 'The best data is the data you don\'t have',
      html: `
<p>What you don't collect can't be stolen, can't be sold, and doesn't have to be explained. Before every field and every permission: <b>Do we need it? For how long? Who sees it?</b></p>
<p>For Lantern Ferries: the ticket needs no name. The app only needs the location while the map is open. Payment data goes straight to the payment company.</p>
`
    },
    {
      heading: 'The cookie box',
      html: `
<p>Nobody likes it, and it's often built badly on purpose. What does the law in the EU require? Consent has to be <b>voluntary, informed, and as easy to refuse as to give</b>.</p>
<ul><li><b>"Reject" is as large as "Accept"</b> and on the same level.</li><li><b>No tick set beforehand.</b></li><li><b>Going on without consent</b> has to work.</li><li><b>Changing your mind</b> later has to be as easy (a link in the footer).</li><li>Cookies that are technically necessary (the basket) need no consent.</li></ul>
<p>And the best cookie box is <b>none at all</b>: whoever only uses necessary cookies doesn't need one.</p>
`
    },
    {
      heading: 'A privacy text that somebody reads',
      html: `
<p>People read three lines. So put the most important things into three lines, and the rest behind "More":</p>
<p>> <b>We need your email address</b> to send you the ticket. We don't pass it on. We delete it after 12 months, or at once if you like: Delete my data.</p>
<p>What, what for, how long, how to get rid of it. In the place <b>where</b> the question comes up, not only on page 14 of a document.</p>
`,
      tip: 'Write a sentence with "so that" for each piece of data. "We\'d like your phone number so that we can text you about cancellations." If you can\'t think of anything after "so that", you don\'t need it.'
    }
  ],
  exercises: [
    {
      id: 'privacy-1',
      title: 'Repair the cookie box',
      instructions: `<p>"Accept" is large and green, the "no" is hidden behind a grey word. Make it an honest choice.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Cookies"
  t text "We value your privacy" size=20 weight=700
  p text "We and our 842 partners use cookies to enhance your experience." w=fill
  a button "Accept all" w=fill kind=main
  m text "Manage preferences" size=12 color=faint`,
      can: { t: ['text'], p: ['text'], a: ['text', 'kind', 'w'], m: ['text', 'size', 'color'], '*': ['kind', 'w', 'text'] }, add: [['button', 'button "Button" w=fill', 's'], ['text', 'text "Text"', 's']], remove: true, order: true, check: ['contrast', 'small'],
      goals: [
      { t: 'There\'s a button to say no, next to or right below "Accept"', f: function (s, h) { return (h.all('button').map(function (x) { return x.id; }).some(function (i) { return /reject|no,|no thanks|only necessary|without/i.test(h.text(i)); })); } },
      { t: 'Both buttons look the same: same kind, same width', f: function (s, h) { return ((function () { var B = h.all('button').map(function (x) { return x.id; }); return B.length === 2 && h.p(B[0], 'kind') === h.p(B[1], 'kind') && Math.abs(h.n(B[0]).w - h.n(B[1]).w) < 2; })()); } },
      { t: 'The text says what for, in words that people use', f: function (s, h) { return (/(count|measure|see which|statistic|visits|which pages)/i.test(h.text('p')) && !/enhance|partners|experience/i.test(h.text('p'))); } },
      { t: 'The link to more is readable: at least 14 pixels, contrast 4.5', f: function (s, h) { return (h.all('text').map(function (x) { return x.id; }).filter(function (i) { return /more|details|preferences|choose/i.test(h.text(i)) && +h.p(i, 'size') >= 14 && h.con(i) >= 4.5; }).length >= 1); } }
    ],
      hint: 'Text: "May we count which pages are used? It helps us improve the site." Buttons: "Yes, count" and "No, only necessary", both <code>kind=second</code>.',
      solution: `t "May we count your visit?"
p "We'd like to see which pages are used, so that we can improve them. The booking works without it."
a "Yes, that's fine"
a kind=second
add no button "No, only necessary" kind=second w=fill in s before m
m "More details"
m size=15
m color=ink`
    },
    {
      id: 'privacy-2',
      title: 'Ask for notifications in the right order',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Leila buys a ticket for the 18:20', 'The app says: "Shall we tell you if it\'s cancelled?"', 'Leila taps "Yes, please"', 'Only now does the phone\'s own question appear', 'The app confirms, and shows where to switch it off']
    },
    {
      id: 'privacy-3',
      title: '"Collect it, it might be useful one day"',
      instructions: `<p>Marketing wants to store when each person was where. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Which question do you want to answer? Maybe the number of passengers per sailing is enough, without names."', why: 'Same knowledge, less danger.' },
      { text: '"Only if we hide it in the terms."', why: 'That\'s exactly what consent isn\'t.' },
      { text: '"All right, storage is cheap."', why: 'Until it gets stolen.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When do you ask for permission to send notifications?', options: ['Right at the first start, so that it\'s over and done with and nobody has to think about it again', 'When the benefit is obvious, for example after a purchase', 'Every Monday'], answer: 1, explain: '"Shall we tell you if the 18:20 is cancelled?"' },
    { q: 'What has to be true of "Reject" in a cookie box?', options: ['It\'s as easy to find and to press as "Accept"', 'It may be on the second page', 'It must be in grey, so that people don\'t press it by accident'], answer: 0, explain: 'Consent only counts if saying no is just as easy.' },
    { q: 'What\'s the safest way of handling data that isn\'t needed?', options: ['Store it in encrypted form in three different places, in case one of them fails', 'Ask for it later', 'Don\'t collect it in the first place'], answer: 2, explain: 'What isn\'t there can\'t be stolen.' }
  ],
  project:
  {
    id: 'privacy-p',
    title: 'What do you know about people?',
    instructions: `<p>Make a list of all the data your project collects.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which data? One line for each, with "so that ..."', placeholder: '...', rows: 4 }, { label: 'What can go?', placeholder: '...', rows: 4 }, { label: 'When and how do you ask for the rest?', placeholder: '...', rows: 4 }, { label: 'How long do you keep it? How does somebody delete it?', placeholder: '...', rows: 4 }, { label: 'The three lines that everybody reads', placeholder: '...', rows: 4 }],
    checklist: ['For every piece of data there\'s a "so that"'],
    model: `<p><b>Bins app.</b></p>
<p><b>First name,</b> so that the others know whose turn it is. <b>Phone's push address,</b> so that the reminder arrives. <b>Location:</b> nothing after "so that". Out.</p>
<p><b>Asking:</b> the reminder only after the first "Done".</p>
<p><b>Kept for:</b> as long as somebody lives there. "Move out" deletes everything.</p>
<p><b>Three lines:</b> "Your house sees your name and your turns. Nobody else does. When you move out, it's all gone."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
