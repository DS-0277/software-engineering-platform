window.LESSONS.push({
  id: 'doing-it-fairly',
  title: 'Doing it fairly',
  summary: 'Consent, privacy, children and payment.',
  sections: [
    {
      heading: 'People are not material',
      html: `
<p>Somebody gives you an hour, tells you about a bad day and shows you their phone, with messages on it that have nothing to do with you. That's trust. Research may only be done if the other person knows what they're getting into and <b>can say no at any time</b>.</p>
<p>Four promises:</p>
<ol><li><b>You know what it's about.</b> Who asks, what for, how long.</li><li><b>You decide.</b> Taking part is voluntary, stopping is always possible, without giving a reason, and the thank-you stays yours.</li><li><b>We take care of what you tell us.</b> Who sees it, how long it's kept, how it's deleted.</li><li><b>It doesn't harm you.</b> Bea's words don't end up on the desk of Bea's boss.</li></ol>
`
    },
    {
      heading: 'Less is safer',
      html: `
<p>What you don't collect can't get lost. Do you need the date of birth, or is "over 65" enough? The name, or is "commuter 3" enough?</p>
<p>In many places, laws protect personal data, for example the GDPR in the European Union. It asks for a reason for each piece of data, for a date of deletion, and for a way to get out. The details differ from country to country, so ask somebody who knows before the first recording. This lesson isn't legal advice.</p>
<p>Particularly careful:</p>
<ul><li><b>Health, religion, origin.</b> Leila tells you about a sick patient? Don't write it down.</li><li><b>Bystanders.</b> At the pier, there are other people in the picture.</li><li><b>AI services.</b> Don't upload recordings to a service unless people have agreed to it and your company has allowed it.</li></ul>
`
    },
    {
      heading: 'Children and people who depend on others',
      html: `
<p>Children can take part. The parents agree <b>and</b> the child does, in words it understands: "I'd like to see how you play with it. If you've had enough, tell me." And if the child turns to the window, that's a no, whatever the parents signed.</p>
<p>The same applies to everyone who can't easily say no: employees in front of their boss, patients in front of their doctor.</p>
`
    },
    {
      heading: 'Money for time',
      html: `
<p>Somebody who works for you is paid. Give an amount that says thank you without making anybody say yes who doesn't want to. $40 for 45 minutes is quite usual in many towns. People who need an expensive ride or a sign language interpreter get that paid <b>on top</b>.</p>
`,
      tip: 'Before each talk, say aloud: "We\'re testing our app, not you. There are no wrong answers. And if you want to stop, just say so."'
    }
  ],
  exercises: [
    {
      id: 'doing-it-fairly-1',
      title: 'Repair the consent form',
      instructions: `<p>The company's old form is a wall of legal words. Rewrite the four parts.</p>`,
      kind: 'doc',
      title: 'May we talk with you?',
facts: '<p><b>The old form</b></p><p>"The undersigned hereby irrevocably consents to the recording, storage and utilisation of all statements for an unlimited period for any purpose. Early termination results in forfeiture of the remuneration."</p><p><b>What\'s true</b></p><ul><li>45 minutes, $40, sound recording</li><li>Five people hear it</li><li>Deleted after three months</li><li>It\'s about: how people learn whether their ferry sails</li></ul>',
parts: [
  { id: 'why', label: 'What it\'s about', rows: 2, need: [[['ferry', 'sail', 'sails', 'sailing'], 'The real subject'], [['45'], 'How long it takes'], [{ not: ['undersigned', 'hereby', 'utilisation'] }, 'No office language']] },
  { id: 'stop', label: 'Stopping', rows: 2, need: [[['stop', 'leave', 'end'], 'People may stop'], [['any time', 'whenever', 'at any point'], 'At any time'], [['keep', 'still get', '$40', 'in any case'], 'The money doesn\'t depend on it']] },
  { id: 'data', label: 'The recording', rows: 3, need: [[['five', 'team'], 'Who hears it'], [['three months', '3 months'], 'How long it\'s kept'], [['delete', 'erase'], 'What happens then']] },
  { id: 'name', label: 'Names', rows: 2, need: [[['name', 'names'], 'What happens to the name'], [['not', "won't", 'without', 'never', 'no one'], 'That it isn\'t published']] }
],
check: ['Henrik could read it aloud and explain it to somebody else'],
      hint: 'Write as Mai would say it: "We\'d like to find out ..."',
      solution: `why: We'd like to know how you find out whether your ferry sails. It takes about 45 minutes.
stop: You can stop at any time, without giving a reason. You keep the $40.
data: We record the sound. Only our team of five hears it, and we delete it after three months.
name: Your name won't appear in any report.`
    },
    {
      id: 'doing-it-fairly-2',
      title: 'Bea tells you something',
      instructions: `<p>In a talk, Bea says: "To be honest, I sometimes let people on without a ticket if it's raining." How do you deal with it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write "staff sometimes make exceptions" without saying who', why: 'The insight is kept, the person is protected. With only one Bea at the window, think carefully whether even that gives it away.' },
      { text: 'Tell Grace in confidence', why: 'Then nobody will ever tell you anything again.' },
      { text: 'Put it in the report, with a name, because it\'s important', why: 'Bea could lose the job. That was not agreed.' }
    ],
      answer: 0
    },
    {
      id: 'doing-it-fairly-3',
      title: 'May I?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fine', 'Not fine'],
      items: [
      { text: 'Recording, after the person has ticked the box', bucket: 'Fine', why: 'That\'s what the box is for.' },
      { text: 'Filming the queue from the window "just for us"', bucket: 'Not fine', why: 'The people in the queue know nothing about it.' },
      { text: 'Noting "over 65" instead of the birthday', bucket: 'Fine', why: 'As little as necessary.' },
      { text: 'Keeping the $40 because somebody left after ten minutes', bucket: 'Not fine', why: 'Then leaving isn\'t voluntary any more.' },
      { text: 'Uploading the recordings to a free online service for typing them out', bucket: 'Not fine', why: 'Did the people agree to that? Who can read it there?' },
      { text: 'Asking a child of nine and the parents', bucket: 'Fine', why: 'Both have to agree.' }
    ]
    }
  ],
  quiz: [
    { q: 'Somebody stops after ten minutes. What about the thank-you money?', options: ['They keep all of it', 'They get a part, calculated by the minute', 'They get nothing, since the talk is of no use'], answer: 0, explain: 'Otherwise stopping isn\'t really free.' },
    { q: 'Which data do you collect?', options: ['As much as possible, because you never know', 'Only what you need to answer your question', 'Only what\'s already public'], answer: 1, explain: 'What you don\'t have can\'t get lost.' },
    { q: 'A child wants to stop, but the parents have signed. What now?', options: ['Go on, since the consent is valid', 'Offer the child something sweet and go on for a while', 'Stop'], answer: 2, explain: 'The child has to agree as well, the whole time.' },
    { q: 'Why should Bea\'s boss not be in the room?', options: ['Because there are too few chairs', 'Because Bea then can\'t speak or refuse freely', 'Because the boss knows the answers already and would get bored'], answer: 1, explain: 'Whoever depends on somebody can\'t easily say no in front of them.' }
  ],
  project:
  {
    id: 'doing-it-fairly-p',
    title: 'Half a page of trust',
    instructions: `<p>You want to watch three people using a cash machine at your bank, and record it. Write the form.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who are you, and what is it about?', placeholder: '...', rows: 4 }, { label: 'How long, and what do people get?', placeholder: '...', rows: 4 }, { label: 'What do you record, who sees it, when is it deleted?', placeholder: '...', rows: 4 }, { label: 'How can people stop or change their mind later?', placeholder: '...', rows: 4 }, { label: 'What do you deliberately not record?', placeholder: '...', rows: 4 }],
    checklist: ['No sentence has more than 20 words', 'The empty boxes ask for separate things separately'],
    model: `<p><b>Who:</b> I'm Alex and I'm learning how to design machines that are easier to use.</p>
<p><b>How long:</b> 15 minutes, and you'll get a $15 voucher for the café.</p>
<p><b>Recorded:</b> only your hands and the screen, no sound. I alone will see it. I'll delete it on 30 June.</p>
<p><b>Stop:</b> at any time, the voucher is yours. If you change your mind later: alex@example.org, then I'll delete it at once.</p>
<p><b>Not recorded:</b> your PIN. I'll turn away and cover the lens. And we'll use a practice card with no real account behind it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
