window.LESSONS.push({
  id: 'the-fee-proposal',
  title: 'The fee proposal',
  summary: 'Estimate or quote, ways of charging, payment dates, and what\'s excluded.',
  sections: [
    {
      heading: 'Two words that aren\'t the same',
      html: `
<ul><li>An <b>estimate</b> is a careful guess: "between $40,000 and $55,000". It can change.</li><li>A <b>quote</b> is a promise: "$48,000 for exactly this." Whoever accepts it can hold you to it.</li></ul>
<p>Write clearly which one it is. "About $48,000" is neither, and that's the most expensive form.</p>
`
    },
    {
      heading: 'Ways of charging',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>Good when</th><th>Danger</th></tr><tr><td>Fixed price</td><td>The scope is clear</td><td>Every change becomes a quarrel, or somebody saves on quality</td></tr><tr><td>Time and materials</td><td>The scope is open</td><td>The client doesn't know where it ends</td></tr><tr><td>Time and materials with a cap</td><td>It's half clear</td><td>Above the cap, the studio pays</td></tr><tr><td>Retainer (a fixed sum a month)</td><td>Support, small steady work</td><td>Nobody uses the hours, or everybody needs them at once</td></tr><tr><td>Per result ("value-based")</td><td>The use can be measured</td><td>Who measures, and what else influences it?</td></tr></table></div>
<p>A good mix for new products: <b>a small fixed price for the first weeks</b> ("we find out what it is"), then time and materials with a cap, in short rounds.</p>
`
    },
    {
      heading: 'Working out a price',
      html: `
<ol><li>Hours per part, as a range (low, likely, high)</li><li>What everybody forgets: talks, reviews, testing, releases, repairs. Often 30 to 50% on top</li><li>Times your rate per hour. It has to cover holidays, illness, rent and the weeks without a job</li><li>A reserve for what you don't know yet</li></ol>
`
    },
    {
      heading: 'What else belongs in it',
      html: `
<ul><li><b>Payment dates:</b> for example 30% at the start, 40% when the web page is in use, 30% on acceptance. Never everything at the end.</li><li><b>What isn't included:</b> hosting, fees for the app stores, payment fees, texts, photos, translations.</li><li><b>Taxes:</b> with or without? Write it down.</li><li><b>Late payment:</b> by when, and what happens then?</li><li><b>Valid until.</b></li></ul>
`,
      tip: 'Never tie a payment to something that only the client can do. "After Rosa has delivered the texts" can take until autumn.'
    }
  ],
  exercises: [
    {
      id: 'the-fee-proposal-1',
      title: 'The first question on the phone',
      instructions: `<p>"What does an app cost, roughly?" You know nothing about it yet. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That can\'t be said."', why: 'True, and no help at all.' },
      { text: '"Small ones that we\'ve built cost $15,000 to $30,000, larger ones much more. May I ask four questions? Then I can say which kind yours is."', why: 'A range with a reason, and a way on.' },
      { text: '"What\'s your budget?"', why: 'A fair question, but not as the first sentence.' },
      { text: '"$20,000."', why: 'They will remember this number for ever.' }
    ],
      answer: 1,
      explain: 'Give a range and say what it depends on.'
    }
  ],
  quiz: [
    { q: 'What\'s the difference between an estimate and a quote?', options: ['None', 'An estimate is a careful guess, a quote is a promise', 'A quote is always higher'], answer: 1, explain: 'Write clearly on it which one it is.' },
    { q: 'Which way of charging fits when the scope is still open?', options: ['A fixed price', 'Time and materials, perhaps with a cap, in short rounds', 'Payment only on success'], answer: 1, explain: 'With a fixed price somebody would have to pay for the uncertainty.' },
    { q: 'Which payment plan is healthy?', options: ['Everything at the end', 'Everything at the start', 'In parts, tied to steps that you can reach yourself'], answer: 2, explain: 'So neither side carries the whole risk.' }
  ],
  project:
  {
    id: 'the-fee-proposal-p',
    title: 'Your fee proposal',
    instructions: `<p>Work out the price for a small job, real or invented.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Estimate or quote? Why?', placeholder: '...', rows: 4 }, { label: '2. Parts with hours, plus what everybody forgets', placeholder: '...', rows: 4 }, { label: '3. Way of charging, with a reason', placeholder: '...', rows: 4 }, { label: '4. Payment dates', placeholder: '...', rows: 4 }, { label: '5. What isn\'t included? At least four things', placeholder: '...', rows: 4 }],
    checklist: ['Talks and tests are in it', 'Not everything is paid at the end', 'Running costs are mentioned'],
    model: `<p><b>A quote</b>, because the scope is small and clear: a web page with five pages and a form.</p>
<p><b>Hours:</b> design 12, building 18, form 5, plus talks and tests 11, together 46. At $60: $2,760. Reserve: $240. Total: <b>$3,000</b>.</p>
<p><b>Fixed price.</b> Nobody wants to count hours for this.</p>
<p><b>Payment:</b> half at the start, half when it's online, within 14 days.</p>
<p><b>Not included:</b> texts and photos, the web address ($15 a year), hosting ($8 a month), later changes ($60 an hour).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
