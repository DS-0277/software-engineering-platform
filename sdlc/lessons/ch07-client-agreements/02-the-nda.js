window.LESSONS.push({
  id: 'the-nda',
  title: 'The confidentiality agreement (NDA)',
  summary: 'One-way or mutual, what\'s secret, for how long, and the exceptions.',
  sections: [
    {
      heading: 'What it does',
      html: `
<p>An <b>NDA</b> (non-disclosure agreement) says: what you learn from me in this matter, you don't tell others, and you use it only for this purpose.</p>
<ul><li><b>One-way:</b> only one side shows secrets. Rosa shows sales figures, the studio has nothing secret.</li><li><b>Mutual:</b> both show something. The fairer form, if you talk about working together.</li></ul>
`
    },
    {
      heading: 'What has to be in it',
      html: `
<ol><li><b>What is secret?</b> Clear enough that you know it when you see it.</li><li><b>For what may it be used?</b> "Only for judging and carrying out the project Plant Clinic."</li><li><b>Who may see it?</b> The people in the team who need it.</li><li><b>The exceptions:</b> what's already public, what you knew before, what you found out on your own, what a court demands.</li><li><b>For how long?</b> Often two to five years.</li><li><b>What happens at the end?</b> Give back or delete.</li></ol>
`
    },
    {
      heading: 'What you should watch out for',
      html: `
<ul><li><b>"Everything is secret, for ever."</b> Nobody can keep that. You'd have to forget what you've learned.</li><li><b>A ban on working hidden inside:</b> "The studio doesn't work for other garden companies for three years." That isn't confidentiality any more.</li><li><b>Ideas change hands:</b> "Everything that comes up in the talks belongs to the client."</li><li><b>A fixed penalty</b> of a high sum for any slip.</li></ul>
<p>And the other way round: some investors and large companies don't sign NDAs before a first talk. Then tell the idea without the secret part. An idea is worth little anyway, and carrying it out is worth much.</p>
`,
      tip: 'Before you sign, ask yourself: "What do we have to do differently from tomorrow on because of this?" If you can\'t say it, the paper isn\'t clear enough.'
    }
  ],
  exercises: [
    {
      id: 'the-nda-1',
      title: 'Asking for a change',
      instructions: `<p>In the NDA you find: "All information, spoken or written, is confidential without limit of time." You'd like to work with this client. What do you write?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We\'re happy to protect your information. Could we limit it to what\'s marked as confidential or clearly recognisable as such, for three years after the project? Otherwise we couldn\'t honestly keep the promise."', why: 'A yes to the aim, and a suggestion that both can live with.' },
      { text: 'Cross it out and send it back without a word', why: 'That looks like a trick.' },
      { text: 'Nothing, and sign. Nobody checks it anyway.', why: 'Until somebody does.' },
      { text: '"We don\'t sign that."', why: 'Right in the matter, but the talk is over.' }
    ],
      answer: 0,
      explain: 'Say yes to the purpose, and suggest a wording.'
    },
    {
      id: 'the-nda-2',
      title: 'Covered by the NDA?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Secret', 'Not secret'],
      items: [
      { text: 'Rosa\'s sales of the last three years, shown in the meeting', bucket: 'Secret', why: 'Exactly what it\'s for.' },
      { text: 'The addresses of the three shops', bucket: 'Not secret', why: 'They\'re on the web page.' },
      { text: 'How to make a photo smaller in JavaScript', bucket: 'Not secret', why: 'You knew that before.' },
      { text: 'The plan to open a fourth shop in the autumn', bucket: 'Secret', why: 'Not public.' },
      { text: 'The list of customers with their phone numbers', bucket: 'Secret', why: 'And data protection law covers it as well.' },
      { text: 'What the newspaper wrote about Fern & Field on Saturday', bucket: 'Not secret', why: 'Public.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between a one-way and a mutual NDA?', options: ['With one, only one side has to keep secrets, with the other both', 'One is valid, the other isn\'t', 'One is for companies, the other for people'], answer: 0, explain: 'If both show something, both should have the same duties.' },
    { q: 'Which exception belongs in every NDA?', options: ['What the boss finds unimportant', 'What was already public or known before', 'What was said on the phone'], answer: 1, explain: 'Nobody can keep secret what everybody knows.' },
    { q: '"The studio doesn\'t work for other garden companies for three years." What is that?', options: ['A normal part of an NDA', 'A present', 'A ban on working that has nothing to do with confidentiality'], answer: 2, explain: 'Ask for it to be removed, or for it to be paid.' }
  ],
  project:
  {
    id: 'the-nda-p',
    title: 'Your NDA in plain words',
    instructions: `<p>Write down the content of a mutual NDA between Little Oak and Fern & Field, without legal language. A lawyer could make a contract out of it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who, and for what purpose?', placeholder: '...', rows: 4 }, { label: '2. What\'s secret, with two examples from each side?', placeholder: '...', rows: 4 }, { label: '3. The exceptions', placeholder: '...', rows: 4 }, { label: '4. How long, and what happens at the end?', placeholder: '...', rows: 4 }, { label: '5. What is explicitly *not* agreed in it?', placeholder: '...', rows: 4 }],
    checklist: ['Both sides have the same duties', 'I could keep all of it', 'There\'s no hidden ban on working'],
    model: `<p><b>Who and for what:</b> Little Oak Studio and Fern & Field, to talk about Plant Clinic and to build it.</p>
<p><b>Secret:</b> from the shop: sales figures, customer lists. From the studio: prices for other clients, code from other projects.</p>
<p><b>Not secret:</b> what's public, what somebody already knew, what a court demands.</p>
<p><b>How long:</b> until three years after the last day of work. Then papers are deleted. One copy may be kept for the tax office.</p>
<p><b>Not agreed:</b> that the studio may not work for other garden shops.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
