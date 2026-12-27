window.LESSONS.push({
  id: 'ethics',
  title: 'Ethics',
  summary: 'Honesty, conflicts of interest and pressure to hide the truth.',
  sections: [
    {
      heading: 'It rarely begins with something large',
      html: `
<p>Nobody gets up in the morning and wants to deceive somebody. It begins with: "Just leave that number out for now." "He's my brother-in-law, he does it well and cheaply." "We'll tell them after the signature."</p>
<p>PMI's <i>Code of Ethics</i> names four values: <b>responsibility, respect, fairness, honesty</b>. In everyday life they mean, for example:</p>
<ul><li><b>Honesty:</b> I don't say anything untrue, <i>and I don't keep quiet about anything of which I know that the other person needs it</i>.</li><li><b>Conflict of interest:</b> If I (or somebody close to me) could gain something, I say so <b>beforehand</b> and don't decide on it.</li><li><b>Gifts:</b> a coffee, yes. A weekend in the mountains from the supplier, no.</li><li><b>People come before the date.</b> Nobody goes onto the roof without a harness, not even on 13 May.</li></ul>
`
    },
    {
      heading: 'Three tests',
      html: `
<ol><li><b>Newspaper:</b> would I be all right with it if it were in the newspaper tomorrow, with my name?</li><li><b>Reversed:</b> how would I feel if I were on the other side?</li><li><b>Always:</b> what if everybody did it like that?</li></ol>
<p>If one of the three hurts, it's not the right way. And then: <b>talk to somebody</b> before you do it. Ethical mistakes nearly always grow in silence.</p>
`
    },
    {
      heading: 'If nobody listens',
      html: `
<p>Sometimes a conversation isn't enough. Then: write down <b>what, when, who</b>. Go one level higher, or to the person who's responsible for it (compliance, works council, an anonymous reporting line). In many countries, people who report serious wrongdoing are protected by law, for example in the EU by the Whistleblower Directive. Get advice before you go public.</p>
`,
      tip: 'Practise a sentence that you can say even with a pounding heart: "I can\'t do that. But let\'s see what we <i>can</i> do." You won\'t have time to invent it when you need it.'
    }
  ],
  exercises: [
    {
      id: 'ethics-1',
      title: 'Say it beforehand, or no problem?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Say it, and don\'t decide', 'No problem'],
      items: [
      { text: 'Your sister works for one of the three suppliers', bucket: 'Say it, and don\'t decide', why: '' },
      { text: 'A supplier invites you to the mountains for the weekend', bucket: 'Say it, and don\'t decide', why: '' },
      { text: 'You own shares in the software company', bucket: 'Say it, and don\'t decide', why: '' },
      { text: 'A coffee during the negotiation', bucket: 'No problem', why: '' },
      { text: 'You know the supplier from an earlier project, and everybody knows about it', bucket: 'No problem', why: '' },
      { text: 'A calendar with an oven on it, at Christmas', bucket: 'No problem', why: '' }
    ]
    },
    {
      id: 'ethics-2',
      title: 'The brother-in-law',
      instructions: `<p>Your brother-in-law makes really good tables, and he'd be $300 cheaper than the others. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave him out, to be safe.', why: 'Then the project\'s perhaps losing the best offer.' },
      { text: 'Give him the job, and mention it later.', why: '"Later" is the worst of all moments.' },
      { text: 'Give him the job. It\'s best for the project, after all.', why: 'Perhaps it is. But nobody will believe you.' },
      { text: 'Tell Rosa: "That\'s my brother-in-law." Let her or Tess decide on the basis of the three offers.', why: 'Then he can win honestly.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'You\'re supposed to make a number in a report look better. What\'s the best way?', options: ['Do it, it\'s an order', 'Leave the number out', 'Say no, ask what the worry behind it is, and show the true number with a plan', 'Hand in your notice at once'], answer: 2, explain: 'No to the lie, yes to the person.' },
    { q: 'One of the bidders is a close relative of yours. What do you do?', options: ['Nothing, as long as he\'s good', 'Say so beforehand, and have others decide', 'Exclude him', 'Mention it after the contract'], answer: 1, explain: 'It\'s openness that makes it fair.' },
    { q: 'What\'s the newspaper test?', options: ['Reading the newspaper every day', 'Would I be all right with it if it were in the newspaper with my name?', 'Informing the press', 'Checking a text for mistakes'], answer: 1, explain: 'If it hurts, it\'s the wrong way.' }
  ],
  project:
  {
    id: 'ethics-p',
    title: 'Your line',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A situation in which you kept quiet about something. What held you back?', placeholder: '...', rows: 4 }, { label: '2. The three tests on it: newspaper, reversed, always', placeholder: '...', rows: 4 }, { label: '3. Your sentence for next time', placeholder: '...', rows: 4 }, { label: '4. Whom could you talk to before you decide something like that?', placeholder: '...', rows: 4 }],
    checklist: ['I chose something real, but not too painful', 'My sentence contains a no and an offer', 'I have a name for question 4'],
    model: `<p><b>Situation:</b> At the club, the treasurer put $50 "aside for later" and didn't write it down. I saw it. Held back: he's a friend, and it's only 50.</p>
<p><b>Newspaper:</b> no. <b>Reversed:</b> as a member, I'd want to know. <b>Always:</b> then in ten years nobody would know where the money is.</p>
<p><b>Sentence:</b> "I'm sure it's fine. But please write it down today, for your own sake."</p>
<p><b>Talk to:</b> Noor. She isn't in the club, and she always asks the question that I'm avoiding.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
