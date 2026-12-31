window.LESSONS.push({
  id: 'plain-words',
  title: 'Short and plain',
  summary: 'Everyday words, main point first.',
  sections: [
    {
      heading: 'The main point first',
      html: `
<p>"Due to unfavourable meteorological conditions, we regret to inform you that the 10:15 sailing to Rowan ..." At this point, half have stopped reading. What they need comes at the end: <b>it isn't sailing</b>.</p>
<p>Turn the pyramid upside down: <b>first the result, then what follows from it, then the reason.</b></p>
<p>> The 10:15 to Rowan isn't sailing. The next one leaves at 12:45. There's too much wind.</p>
`
    },
    {
      heading: 'Five tools',
      html: `
<ol><li><b>Everyday words.</b> "buy" and not "purchase", "about" and not "regarding", "use" and not "utilise".</li><li><b>One thought per sentence.</b> Up to about 15 words. Two thoughts, two sentences.</li><li><b>Speak to the person.</b> "You'll get your money back" and not "Refunds will be issued".</li><li><b>Verbs instead of nouns.</b> "We check your ticket" and not "Ticket inspection is carried out".</li><li><b>Numbers as numerals.</b> "3 days", "$12", "10:15". The eye finds them.</li></ol>
<p>Plain isn't "for stupid people". Specialists also prefer plain texts, because they've got little time. And for Sophea, who first learned to read in Khmer, it's the difference between "possible" and "impossible".</p>
`
    },
    {
      heading: 'Shorter isn\'t always clearer',
      html: `
<p>"Error." is short. "Payment declined. Try another card." is longer, and better. The aim is: <b>no superfluous word</b>, and none missing that's needed.</p>
<p>A trick: cut the text in half. Then cut it in half again. Then put back the one word that you miss.</p>
`,
      tip: 'Set yourself a goal: a child of eleven should understand it when read aloud. That\'s no insult to adults but a gift in the rain.'
    }
  ],
  exercises: [
    {
      id: 'plain-words-1',
      title: 'Cancelled',
      instructions: `<p>Rewrite: "Due to an unforeseen technical malfunction affecting the vessel Curlew, the scheduled 14:30 departure to Alder has been cancelled. Passengers in possession of valid tickets are entitled to utilise the subsequent service at 15:45. Refunds may be obtained upon request."</p>`,
      kind: 'doc',
      title: 'Message for the phone',
facts: '<ul><li>14:30 to Alder isn\'t sailing, the Curlew has engine trouble</li><li>The next one: 15:45, the ticket is valid there</li><li>Money back: in the app, 3 days</li></ul>',
parts: [
  { id: 'first', label: 'The main thing (at most 9 words)', rows: 1, need: [[['14:30'], 'Which ferry'], [['cancelled', 'isn\'t sailing', 'is not sailing', 'not running', 'isn\'t running'], 'What\'s the matter with it'], [{ max: 9 }, 'At most 9 words']] },
  { id: 'next', label: 'What can I do now? (at most 20 words)', rows: 2, need: [[['15:45'], 'The next one'], [['ticket'], 'Is my ticket valid?'], [{ max: 20 }, 'At most 20 words'], [{ not: ['utilise', 'subsequent', 'entitled', 'valid tickets'] }, 'Everyday words']] },
  { id: 'why', label: 'Why, and what else? (at most 20 words)', rows: 2, need: [[['engine', 'curlew'], 'The reason'], [['money', 'back', 'refund'], 'The money'], [{ max: 20 }, 'At most 20 words']] }
],
check: ['I read it aloud', 'The first sentence alone would be enough'],
      solution: `first: The 14:30 to Alder isn't sailing.
next: Take the 15:45. You can use the same ticket.
why: The Curlew has engine trouble. You'd rather have your money back? Tap here.`
    },
    {
      id: 'plain-words-2',
      title: 'From the main point to the reason',
      instructions: `<p>Put the message in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The last ferry to Alder leaves at 21:00 today, not at 22:15.', 'If you can\'t make it, call us: 555 0142.', 'A storm is coming up.', 'Tomorrow everything will be sailing as usual.']
    },
    {
      id: 'plain-words-3',
      title: 'Which sentence is best?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Children under the age of four are entitled to complimentary travel."', why: 'Correct. And it takes three times as long.' },
      { text: '"Children under 4 travel free."', why: 'Five words, one numeral, nothing missing.' },
      { text: '"Kids free!"', why: 'Which ones? Jan is 9 and Marek will argue with the crew.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What comes first in a message?', options: ['A friendly greeting', 'The reason, so that people understand what follows from it', 'The result'], answer: 2, explain: 'Then what to do, then why.' },
    { q: 'Which word is better on a button?', options: ['Buy', 'Purchase', 'Proceed with the acquisition of your selected tickets'], answer: 0, explain: 'The everyday word.' },
    { q: 'Is the shortest text always the best?', options: ['Yes, because nobody reads', 'No, nothing that\'s needed may be missing', 'Yes, as long as it\'s printed large enough for everybody to read'], answer: 1, explain: '"Error." is short and useless.' }
  ],
  project:
  {
    id: 'plain-words-p',
    title: 'Cut it in half',
    instructions: `<p>Find an official text (letter, notice, terms) of at least 60 words, and rewrite it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The original, and its number of words', placeholder: '...', rows: 4 }, { label: 'The main point in one sentence', placeholder: '...', rows: 4 }, { label: 'Your version, and its number of words', placeholder: '...', rows: 4 }, { label: 'Is there anything in the original that you left out on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['The main point is at the beginning', 'No sentence has more than 15 words'],
    model: `<p><b>Notice in the stairwell, 74 words:</b> "Within the framework of the maintenance work on the drinking water installation, residents are hereby informed ..."</p>
<p><b>Main point:</b> no water on Thursday from 8 to 12.</p>
<p><b>Mine, 21 words:</b> "No water on Thursday, 8:00 to 12:00. Fill a bucket on Wednesday evening. Let the tap run for a minute afterwards."</p>
<p><b>Left out:</b> the name of the regulation. It can stand below in small print.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
