window.LESSONS.push({
  id: 'paying',
  title: 'Paying',
  summary: 'Trust, total price, and secure steps.',
  sections: [
    {
      heading: '$12, no, $14.90',
      html: `
<p>Marek has chosen the ferry, and entered everything. On the last page, there's suddenly: "Service fee $2.90". Marek leaves. Studies by the Baymard Institute have found for years that <b>extra costs at the end</b> are the most frequent reason for breaking off a purchase. In many countries, hidden costs are forbidden as well.</p>
<p>At the moment of paying, people are more alert than ever. Everything that's unexpected looks like fraud.</p>
`
    },
    {
      heading: 'What gives trust',
      html: `
<ul><li><b>The total from the start,</b> taxes and fees included.</li><li><b>The button with the amount.</b> In the EU, it must be clear that pressing it costs money ("Pay now", "Order with obligation to pay").</li><li><b>Known ways to pay</b> with their symbols.</li><li><b>No errors, no strange web address,</b> no break in the design.</li><li><b>Say what happens now:</b> "You'll be sent to your bank briefly and then come back here."</li><li><b>After it, proof at once:</b> number, ticket, email.</li></ul>
`
    },
    {
      heading: 'The bank asks back',
      html: `
<p>For many card payments in the EU, the bank wants a second proof (strong customer authentication, "3D Secure"): approval in the banking app or a code. That's a <b>break</b> over which you have no control. So design <b>before</b> and <b>after</b>: announce it, keep everything, and offer another way if it fails.</p>
`
    },
    {
      heading: 'Never store what you don\'t need',
      html: `
<p>Card numbers belong with a <b>payment provider</b>, not in your database. As a designer, you hardly notice: the fields come from the provider and are fitted into your page. Ask early which parts of them you can design.</p>
`,
      tip: 'Never write "Buy" if a further page is coming. And never "Continue" if it costs money at that moment.'
    }
  ],
  exercises: [
    {
      id: 'paying-1',
      title: 'Repair the payment page',
      instructions: `<p>Three things are missing: the price stands in the wrong place, the button doesn't say what it costs, and nobody explains cancelling.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Payment"
  t text "Payment" size=24 weight=700
  a frame fill=sand radius=12 pad=14 gap=6
    a1 text "Alder, today 09:40" weight=700
    a2 text "1 adult"
  c field "Card number" hint="16 digits on the front"
  b button "Submit" kind=second w=fill
  f text "plus $2 fee, total amount $14" size=11 color=faint`,
      can: { b: ['text', 'kind'], a2: ['text'], f: ['text', 'size', 'color'] }, remove: ['f'], add: [['Line in the summary', 'type "Text"', 'a'], ['Line under the button', 'type "Text" size=14', 's']], check: ['small', 'contrast'],
      goals: [
      { t: 'The total of $14 is in the summary at the top', f: function (s, h) { return (h.kids('a').some(function (k) { return /\$14/.test(h.text(k)); })); } },
      { t: 'The tiny line about the fee is gone, or readable (14 or more, 4.5 contrast)', f: function (s, h) { return (!h.has('f') || (+h.p('f', 'size') >= 14 && h.con('f') >= 4.5)); } },
      { t: 'The button names the action and the amount', f: function (s, h) { return (/pay|buy/i.test(h.text('b')) && /\$14/.test(h.text('b')) && h.p('b', 'kind') === 'main'); } },
      { t: 'One line says until when people can cancel', f: function (s, h) { return (h.all('text').some(function (x) { return /cancel|change/i.test(x.text || '') && /\d|free/i.test(x.text || ''); })); } }
    ],
      hint: 'Add a line "Total, fee included: $14" to the summary, and "Free cancellation until 09:10." under the button.',
      solution: `add sum text "Total, fee included: $14" weight=700 in a
remove f
b "Pay $14 now"
b kind=main
add fr text "Free cancellation until 09:10." size=14 in s`
    },
    {
      id: 'paying-2',
      title: 'Trust or mistrust?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Trust', 'Mistrust'],
      items: [
      { text: 'The amount on the button', bucket: 'Trust', why: 'Nothing hidden.' },
      { text: 'A fee that appears on the last page', bucket: 'Mistrust', why: 'Feels like a trap.' },
      { text: '"You\'ll go to your bank briefly and then come back here"', bucket: 'Trust', why: 'No fright.' },
      { text: 'Six seals "100% SAFE!!!"', bucket: 'Mistrust', why: 'Whoever has to stress it that much ...' },
      { text: 'The page suddenly has another font and a strange address', bucket: 'Mistrust', why: 'Looks like fraud.' },
      { text: 'Number and ticket immediately after paying', bucket: 'Trust', why: 'Proof.' }
    ]
    },
    {
      id: 'paying-3',
      title: 'The payment failed at the bank',
      instructions: `<p>What's on the page?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Back to the start page', why: 'Everything gone.' },
      { text: '"Error 51. Payment declined."', why: 'Was money taken? What now?' },
      { text: '"Your bank declined it. Nothing was charged. Try another card, or pay at window 1. We\'ll keep your places until 09:35."', why: 'Money, reason, way out, time.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s the most frequent reason for breaking off a purchase?', options: ['Unexpected extra costs at the end', 'An unattractive font on the payment page', 'The number of different ways to pay that are offered at the same time'], answer: 0, explain: 'So show the whole price from the start.' },
    { q: 'What\'s a good label for the payment button?', options: ['"Continue"', '"Submit"', '"Pay $51 now"'], answer: 2, explain: 'Action and amount.' },
    { q: 'Where do card numbers belong?', options: ['In your own database, encrypted', 'With a payment provider', 'In the profile, so that people don\'t have to type them in every time they buy'], answer: 1, explain: 'You never store them yourself.' }
  ],
  project:
  {
    id: 'paying-p',
    title: 'A payment page',
    instructions: `<p>Analyse a real payment page (don't pay!).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which one? When did you see the total price for the first time?', placeholder: '...', rows: 4 }, { label: 'Were there extra costs at the end?', placeholder: '...', rows: 4 }, { label: 'What does the button say?', placeholder: '...', rows: 4 }, { label: 'What gives trust, what doesn\'t?', placeholder: '...', rows: 4 }, { label: 'What would your version look like?', placeholder: '...', rows: 4 }],
    checklist: ['I stopped before paying'],
    model: `<p><b>A concert ticket.</b> Total first on page 4 of 5.</p>
<p><b>Extra:</b> "Service" $6.50 and "print at home" $2.50. My own printer!</p>
<p><b>Button:</b> "Continue". Was that the purchase? I didn't dare.</p>
<p><b>Trust:</b> known payment methods. <b>Not:</b> a clock running backwards from 5:00.</p>
<p><b>Mine:</b> the price with everything on page 1. "Pay $58 now". The clock: "We're keeping your seats until 20:15."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
