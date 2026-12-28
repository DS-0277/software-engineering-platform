window.LESSONS.push({
  id: 'stack-interview',
  title: '"Which stack would you choose, and why?"',
  summary: 'First ask, then answer.',
  sections: [
    {
      heading: 'The question\'s a trap, and a present',
      html: `
<p>"We'd like to build an app for craftspeople. Which stack would you choose?" Whoever begins with "React Native, because ..." has already lost something. Not because it's wrong. But because nobody asked: <i>Who's building it? For whom? For how long? What must it be able to do?</i></p>
<p>It's the same work as in Chapter 3 and 15, only aloud and in ten minutes:</p>
<ol><li><b>Ask</b>, three to five questions</li><li><b>Musts:</b> "So these two things aren't up for discussion: ..."</li><li><b>Two or three candidates,</b> and what speaks against them</li><li><b>A decision</b> with a price: "I'm giving up ..."</li><li><b>The doubt:</b> "What I'd try out first is ..."</li></ol>
`
    },
    {
      heading: 'If they ask about your favourite',
      html: `
<p>"Which language do you like best?" is a friendly question. Answer it in a friendly way, with a reason, and with something it's not good for. "TypeScript, because it warns me early. For counting large amounts of data, I'd take Python." Whoever only praises has never worked with it for long.</p>
`,
      tip: 'Practise with three different clients: one who has no money, one with strict rules, one with a team that already knows something. If you give the same answer all three times, you haven\'t listened.'
    }
  ],
  exercises: [
    {
      id: 'stack-interview-1',
      title: 'They ask about a tool you\'ve never used',
      instructions: `<p>"We work with Angular here. You haven't got that in your CV."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Why don\'t you use React?"', why: 'Perhaps as a question, later. Not as an answer.' },
      { text: '"Angular\'s outdated."', why: 'Then that would be the end of the talk.' },
      { text: '"I\'ll have learned that over the weekend."', why: 'The people who\'ve been doing that for five years are smiling.' },
      { text: '"Right. I know React and have looked at how Angular deals with forms. I\'d need about four weeks until I\'m really useful, and I\'d begin with small tickets."', why: 'Honest, with a bridge and a number.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What do you do first when somebody asks for a stack?', options: ['Ask who builds it, for whom, for how long, and what it must be able to do', 'Name the most modern one', 'Draw a diagram'], answer: 0, explain: 'Without questions, it\'s a guess.' },
    { q: 'Which sentence shows that you\'ve really decided?', options: ['"Both have advantages."', '"I\'d take A. For that I\'m giving up B, and first I\'d try out C."', '"That\'s a matter of taste."'], answer: 1, explain: 'A decision without a price wasn\'t one.' },
    { q: 'The other person contradicts you. What\'s best?', options: ['Give in at once', 'Insist on it', 'Take it seriously, name your worry, and suggest how to find out'], answer: 2, explain: 'They want to know how it\'ll be with you on a Tuesday.' }
  ],
  project:
  {
    id: 'stack-interview-p',
    title: 'Ten minutes aloud',
    instructions: `<p>Have somebody ask you: "We'd like to build ... Which stack?" Then write down how it went.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The question, and the questions you asked back', placeholder: '...', rows: 4 }, { label: '2. The musts, in one sentence', placeholder: '...', rows: 4 }, { label: '3. Two candidates, each with an argument against it', placeholder: '...', rows: 4 }, { label: '4. Decision, price and the first trial', placeholder: '...', rows: 4 }, { label: '5. Where did you get stuck? What did the other person not understand?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t name a tool before the third question', 'I decided', 'I said what I\'m giving up'],
    model: `<p><b>Question:</b> Karl: "A program for the choir, who's coming when?" Asked back: how many (34), how old (up to 81), who looks after it (nobody), how do they do it today (a list goes round).</p>
<p><b>Musts:</b> without signing in, and nobody has to look after it.</p>
<p><b>Candidates:</b> a shared spreadsheet (against: four people have deleted something by accident before), a ready-made service for dates (against: costs $5 a month).</p>
<p><b>Decision:</b> the ready-made service. Price: it doesn't look like our choir. Trial: the next two rehearsals.</p>
<p><b>Stuck:</b> I was sad for a moment that there was nothing to program. Karl understood everything, and asked who's paying the $5.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
