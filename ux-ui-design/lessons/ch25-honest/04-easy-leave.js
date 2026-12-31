window.LESSONS.push({
  id: 'easy-leave',
  title: 'Easy to leave',
  summary: 'Cancelling as simply as joining.',
  sections: [
    {
      heading: 'Eleven steps to freedom',
      html: `
<p>Marek wants to give notice on the ten-trip card subscription of Speedy Isles. Signing up: one click. Leaving: log in, "Account", "Contract", "Manage contract", "Are you sure?", "Why?", "Here's a discount!", "Please ring us", Monday to Thursday from 10 to 12, wait on hold, "Please send a letter".</p>
<p>A subscription that people can only stay in because they can't find the exit isn't a success. It's a trap with a delay.</p>
`
    },
    {
      heading: 'The rule',
      html: `
<p><b>Out the same way as in.</b> Whoever signed up online can leave online. With about the same number of steps, without a phone call, without a letter.</p>
<p>In Germany, a cancellation button has been required by law on websites since 2022 for many contracts. Several other countries and American states, such as California, have similar rules. (Checked in December 2026.)</p>
`
    },
    {
      heading: 'What may there be on the way out?',
      html: `
<ul><li><b>One question "Why?"</b>, voluntary, with a free field. The answers are gold.</li><li><b>One offer</b>, if it really fits: "You only sailed twice in winter. Take a break until April?" Once. With an equally large "No, end it".</li><li><b>Clear facts:</b> when does it end? What happens to the remaining trips? Do I get my money back?</li><li><b>A confirmation</b> by email, with the date.</li><li><b>And a friendly goodbye.</b> Whoever leaves on good terms comes back.</li></ul>
`
    },
    {
      heading: 'Deleting an account',
      html: `
<p>The same goes for accounts. Apple and Google demand that apps with a sign-up also let people delete their account <b>within the app</b>. Say what gets deleted, what has to stay (invoices, by law) and for how long. And let people take their data along beforehand.</p>
`
    },
    {
      heading: 'And the numbers?',
      html: `
<p>Grace is afraid that everybody will leave. What usually happens: a few more leave <b>right away</b>, and many more <b>sign up</b>, because they aren't afraid of the trap. And the hotline has some peace. Test it, with figures for six months, not for one week.</p>
`,
      tip: 'Try leaving yourself, once a year. Subscribe to your own product and cancel it again, on a phone, in the evening, in a bad mood.'
    }
  ],
  exercises: [
    {
      id: 'easy-leave-1',
      title: 'Build a fair exit',
      instructions: `<p>Leaving the monthly card leads through a maze and ends at a telephone. Build a way with at most two screens and one question, with an offer of a break that you can refuse, and a confirmation.</p>`,
      kind: 'flow',
      flow: `a start "Marek opens My card"
b screen "End the card"
c screen "Are you really sure?"
d screen "Why? Choose 1 of 9"
f screen "Please ring us"
a > b
b > c
c > d
d > f`,
      add: true, remove: true,
      goals: [
      { t: 'The telephone page and the second "Are you sure?" are gone', f: function (s, h) { return (!h.any(/ring us|really sure/i).length); } },
      { t: 'There\'s a question about a break, with two ways out', f: function (s, h) { return (h.count('ask') === 1 && h.ways('a').length >= 2); } },
      { t: 'The way ends with a confirmation that names the date', f: function (s, h) { return (h.ends.length >= 1 && h.any(/30 June|ends on|end date/i).length > 0); } },
      { t: 'At most two screens', f: function (s, h) { return (h.count('screen') <= 2 && h.count('end') >= 1); } },
      { t: 'Nothing\'s lost, no dead ends', f: function (s, h) { return (!h.lost.length && !h.dead.length && h.count('end') >= 1); } }
    ],
      hint: '"End the card" leads to the question "Take a break until April instead?". "No" leads to the end "Ended, valid until 30 June, email sent". "Yes" leads to the end "Break until April".',
      solution: `remove c
remove d
remove f
q ask "Take a break until April instead?"
e end "Card ends on 30 June, email sent"
p end "Break until April"
b > q
q > e "no, end it"
q > p "yes, a break"`
    },
    {
      id: 'easy-leave-2',
      title: '"If it\'s too easy, everybody will leave!"',
      instructions: `<p>Grace is worried. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Nobody ever leaves us."', why: 'Hm.' },
      { text: '"Then let\'s hide the button a bit."', why: 'And then come the one-star reviews.' },
      { text: '"Then we\'d know that they don\'t need the card. Let\'s ask why, and make it better."', why: 'The exit is a source of findings.' }
    ],
      answer: 2
    },
    {
      id: 'easy-leave-3',
      title: 'Fair or not fair?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fair', 'Not fair'],
      items: [
      { text: '"Ends on 30 June. You have 4 trips left, valid until then."', bucket: 'Fair', why: 'Clear facts.' },
      { text: 'Leaving is only possible by phone, joining online', bucket: 'Not fair', why: 'Not the same way.' },
      { text: 'One voluntary question: "What was missing?"', bucket: 'Fair', why: 'Can be skipped.' },
      { text: '"Stay" in green, "Leave" as grey text in 11 pixels', bucket: 'Not fair', why: 'Visual interference.' },
      { text: 'An email two days before the free month ends', bucket: 'Fair', why: 'A true reminder.' },
      { text: 'A crying seagull: "Are you really leaving us?"', bucket: 'Not fair', why: 'Guilt.' }
    ]
    }
  ],
  quiz: [
    { q: 'How easy should leaving be?', options: ['About as easy as joining, and the same way', 'A little harder, so that people think about it carefully before they make a mistake', 'Only by letter, because of the signature'], answer: 0, explain: 'Online in, online out.' },
    { q: 'What may you offer on the way out?', options: ['A new offer on each of five pages', 'One fitting offer, once, which people can refuse just as easily', 'Nothing, not even a question'], answer: 1, explain: 'And one voluntary "Why?".' },
    { q: 'Why does an easy exit often lead to more sign-ups?', options: ['Because people sign up by mistake', 'Because search engines reward pages with a cancel button and show them further up', 'Because people who don\'t fear a trap dare to join'], answer: 2, explain: 'Trust is also a figure, just a slower one.' }
  ],
  project:
  {
    id: 'easy-leave-p',
    title: 'The way out',
    instructions: `<p>Count the steps in and out, in a service that you use, and build a better way out.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Service, steps in, steps out', placeholder: '...', rows: 4 }, { label: 'What stood in the way?', placeholder: '...', rows: 4 }, { label: 'Your way out: every step in one line', placeholder: '...', rows: 4 }, { label: 'What does the last page say?', placeholder: '...', rows: 4 }, { label: 'What do you learn from the people who leave?', placeholder: '...', rows: 4 }],
    checklist: ['My way out has at most two steps more than the way in'],
    model: `<p><b>A newspaper:</b> in with 3 steps, out with 9, one of them a phone call.</p>
<p><b>In the way:</b> "Our operators are free from 9 to 3."</p>
<p><b>New:</b> 1. "My subscription". 2. "End it". 3. "Ends on 31 January. End it?" Yes.</p>
<p><b>The last page:</b> "Done. You can read until 31 January. An email is on its way. Take care!"</p>
<p><b>Learned:</b> two thirds write "too much paper". So offer the digital version.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
