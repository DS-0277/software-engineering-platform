window.LESSONS.push({
  id: 'watch-voice',
  title: 'Watch and voice',
  summary: 'One glance, or no screen at all.',
  sections: [
    {
      heading: 'Two seconds on the wrist',
      html: `
<p>Leila is running along the quay, a coffee in one hand, the bag in the other. A tap on the wrist: <b>"Pier 1 today, not 2."</b> Leila turns right. The whole interaction took two seconds.</p>
<p>The smaller the screen, the clearer the question: <b>what's the one thing that counts now?</b></p>
`
    },
    {
      heading: 'Rules for the watch',
      html: `
<ul><li><b>2 to 5 seconds</b> per interaction.</li><li><b>One number, one word, one sign.</b> Letters even larger than on the phone in proportion.</li><li><b>It taps you:</b> the vibration is the real strength. Different for "all well" and "attention".</li><li><b>Bring it to the front by itself:</b> 30 minutes before departure, the ticket is there (on Apple Watch in the Smart Stack, on Wear OS as a tile).</li></ul>
`
    },
    {
      heading: 'Rules for voice',
      html: `
<ul><li><b>Answer first,</b> then details, then perhaps a question: "Would you like to change it?"</li><li><b>Short.</b> What takes 5 seconds to read takes 15 to listen to.</li><li><b>Say what you've understood:</b> "To Tern, on Saturday." So mistakes come to light early.</li><li><b>At most three choices</b> in one go.</li><li><b>A way out:</b> "You can also say: talk to a person."</li><li><b>Not everything's fit for voice:</b> on the train, no card number. And accents, noise and languages still make trouble. There must always be another way.</li></ul>
<p>Today, many voice services run on AI models and understand free sentences. The rules stay the same. <b>What sounds right isn't automatically right:</b> times and prices come from the timetable, never from the model.</p>
`
    },
    {
      heading: 'What does that do for the phone?',
      html: `
<p>Designing for the watch is the best exercise for <b>every</b> screen. If you know the one line for the watch, you know what must be largest on the phone.</p>
`,
      tip: 'Read your voice dialogue aloud with somebody, back to back. You\'ll notice at once which sentences are too long.'
    }
  ],
  exercises: [
    {
      id: 'watch-voice-1',
      title: 'Watch and voice',
      instructions: `<p>Bring the storm day to the wrist and into the ear.</p>`,
      kind: 'doc',
      title: 'Two seconds, ten seconds',
facts: '<p>Leila\'s 17:05 back to Alder is cancelled because of wind. The next one with places is the <b>17:40 from pier 1</b>. Leila can change by tapping, free of charge. It\'s 16:20.</p>',
parts: [
  { id: 'watch', label: 'On the watch: at most 8 words', hint: 'What counts?', rows: 1, need: [[{ max: 8 }, 'at most 8 words'], [['17:05', '17:40'], 'a time'], [['cancel', 'not', 'instead'], 'what has changed']] },
  { id: 'btn', label: 'One button on the watch', hint: 'At most 3 words', rows: 1, need: [[{ max: 3 }, 'at most 3 words'], [['take', 'change', '17:40'], 'what happens']] },
  { id: 'voice', label: 'The spoken answer to "Is my ferry sailing?"', hint: 'Answer first, at most 35 words', rows: 3, need: [[{ max: 35 }, 'at most 35 words'], [['no', 'cancel', 'isn\'t'], 'the answer to the question'], [['17:40', '5:40', 'twenty to six'], 'the next possibility'], [['pier 1', 'pier one'], 'the pier'], [['?'], 'a question that leads on']] },
  { id: 'repeat', label: 'Leila says: "Yes, please." The answer?', hint: 'Repeat what has been understood', rows: 2, need: [[['17:40', '5:40', 'twenty to six'], 'the time, repeated'], [['free', 'no charge', 'nothing', 'cost'], 'that it costs nothing'], [{ max: 25 }, 'at most 25 words']] }
],
check: ['I read the spoken answers aloud', 'No sentence has more than one "and"'],
      solution: `watch: 17:05 cancelled. Next: 17:40, pier 1
btn: Take the 17:40
voice: No, the 17:05 is cancelled because of the wind. The next one leaves at 17:40 from pier 1, and it still has places. Shall I change your ticket?
repeat: Done. You're on the 17:40 to Alder from pier 1. The change is free.`
    },
    {
      id: 'watch-voice-2',
      title: 'Fit for the watch, for voice, or neither?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Watch', 'Voice', 'Neither'],
      items: [
      { text: '"Pier 1 today, not 2"', bucket: 'Watch', why: 'One fact, urgent.' },
      { text: '"When\'s the next one to Rowan?" with both hands full', bucket: 'Voice', why: 'One question, one answer.' },
      { text: 'Compare three islands with photos', bucket: 'Neither', why: 'Phone or larger.' },
      { text: 'Holding the ticket to the gate', bucket: 'Watch', why: 'Hands full, two seconds.' },
      { text: 'Entering card details in the waiting hall', bucket: 'Neither', why: 'Neither spoken nor tiny.' },
      { text: 'Henrik at home, asking whether it\'s sailing', bucket: 'Voice', why: 'No small letters.' }
    ]
    },
    {
      id: 'watch-voice-3',
      title: 'The voice service: "You can go at 9:40, 10:15, 11:30, 12:00, 13:10, 14:00 ..."',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The next one leaves at 11:30. Or would you prefer the afternoon?"', why: 'One proposal, one question.' },
      { text: 'Read them out faster', why: 'Oh dear.' },
      { text: 'Good, complete', why: 'At "13:10", 9:40 is forgotten.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How long is a good interaction on the watch?', options: ['About a minute', 'Two to five seconds', 'As long as on the phone, only with smaller letters and fewer pictures'], answer: 1, explain: 'One look, on you go.' },
    { q: 'What comes first in a spoken answer?', options: ['The answer', 'A friendly greeting and the name of the company', 'A summary of all the possibilities that there are at the moment'], answer: 0, explain: 'Details after it.' },
    { q: 'Where do times and prices come from in an AI voice service?', options: ['From the model, it has learned a great deal', 'From the last conversation with the same person', 'From the real timetable'], answer: 2, explain: 'What sounds right isn\'t automatically right.' }
  ],
  project:
  {
    id: 'watch-voice-p',
    title: 'One look, one sentence',
    instructions: `<p>Bring your project onto the watch and into the ear.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What\'s the one thing that counts at the right moment?', placeholder: '...', rows: 4 }, { label: 'Watch: at most 8 words', placeholder: '...', rows: 4 }, { label: 'When does it come by itself?', placeholder: '...', rows: 4 }, { label: 'Voice: question and answer, three times', placeholder: '...', rows: 4 }, { label: 'What do you deliberately not offer there?', placeholder: '...', rows: 4 }],
    checklist: ['I read the dialogue aloud with somebody'],
    model: `<p><b>One thing:</b> "It's your turn, tonight."</p>
<p><b>Watch:</b> "Bins tonight: green, paper". Button "Done".</p>
<p><b>By itself:</b> 6 pm, on the evening before.</p>
<p><b>Voice:</b> "Whose turn is it?" "Jo, tomorrow morning." "Which bins?" "Green and paper." "Can you swap me?" "With whom?"</p>
<p><b>Not:</b> setting up the house, history.</p>
<p><b>Read aloud:</b> "It is your turn to put out ..." was too long. "It's you tonight."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
