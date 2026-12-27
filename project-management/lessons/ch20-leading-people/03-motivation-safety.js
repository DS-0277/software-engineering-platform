window.LESSONS.push({
  id: 'motivation-safety',
  title: 'Motivation and safety',
  summary: 'Purpose, freedom, skill and speaking up.',
  sections: [
    {
      heading: 'What drives people',
      html: `
<p>For work that needs thinking, money isn't the strongest engine. It has to be fair, otherwise it's all people think about. Beyond that, three things count, which Daniel Pink summarised from the research of Edward Deci and Richard Ryan:</p>
<ul><li><b>Autonomy:</b> I can decide something about how I do it.</li><li><b>Mastery:</b> I'm getting better at something.</li><li><b>Purpose:</b> I know who it's good for.</li></ul>
<p>You can't "motivate" anybody the way you wind up a clock. But you can <b>stop demotivating</b>: pointless meetings, work for the drawer, never hearing what became of it.</p>
`
    },
    {
      heading: 'Psychological safety',
      html: `
<p>Amy Edmondson examined hospital teams in the 1990s and found something strange: the <b>better</b> teams reported <b>more</b> mistakes. They didn't make more. They dared to talk about them.</p>
<p><b>Psychological safety</b> means: I can ask, admit a mistake, disagree, without being made a fool of. It doesn't mean that everybody's always nice, or that nothing's demanded. High demands <i>and</i> safety: that's where people learn.</p>
<p>It's decided in a few seconds: What does your face do when somebody says "I've made a mistake"?</p>
`,
      tip: 'When somebody brings bad news, say "Thank you for telling me now" before you say anything else. Practise it, until it comes out even when you\'re frightened.'
    }
  ],
  exercises: [
    {
      id: 'motivation-safety-1',
      title: 'The mistake',
      instructions: `<p>Noor, quietly: "I've sent all customers the wrong opening day. Four hundred of them." What's your first sentence?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"How could that happen?"', why: 'A question that sounds like a sentence. Next time you\'ll hear it from a customer.' },
      { text: '"Thank you for telling me straight away. Let\'s first see what we send now."', why: 'Help first, the reasons this afternoon.' },
      { text: '"That\'s not so bad."', why: 'It is, and she knows it.' },
      { text: '"From now on, I\'ll check every mail."', why: 'Now you\'ve taken away something from her and given yourself work.' }
    ],
      answer: 1
    },
    {
      id: 'motivation-safety-2',
      title: 'What does it strengthen?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Autonomy', 'Mastery', 'Purpose'],
      items: [
      { text: '"How you do it is up to you, it just has to be there by Friday"', bucket: 'Autonomy', why: '' },
      { text: 'Lee chooses which of the three tasks he takes', bucket: 'Autonomy', why: '' },
      { text: 'Noor goes with Mina for half a day in order to learn about testing', bucket: 'Mastery', why: '' },
      { text: 'Feedback that says exactly what was good', bucket: 'Mastery', why: '' },
      { text: 'A customer tells the team what the app has changed for her', bucket: 'Purpose', why: '' },
      { text: 'Everybody was in the shop for a morning', bucket: 'Purpose', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Why did the better hospital teams report more mistakes?', options: ['They made more', 'They dared to talk about them', 'They had more forms', 'It was a mistake in the data'], answer: 1, explain: 'And whoever talks about mistakes can learn from them.' },
    { q: 'What are the three drivers for thinking work?', options: ['Money, praise, holidays', 'Autonomy, mastery, purpose', 'Pressure, competition, reward', 'Goal, plan, control'], answer: 1, explain: 'Provided the pay is fair.' },
    { q: 'Somebody confesses a mistake. What do you say first?', options: ['"Who was it?"', '"How could that happen?"', '"Thank you for telling me"', '"Never mind"'], answer: 2, explain: 'Your reaction decides whether you\'ll hear about the next one.' }
  ],
  project:
  {
    id: 'motivation-safety-p',
    title: 'What drives you?',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A task that you forgot time over. What was there: autonomy, mastery, purpose?', placeholder: '...', rows: 4 }, { label: '2. One that you dreaded. What was missing?', placeholder: '...', rows: 4 }, { label: '3. When did you last not dare to say something? What would have helped?', placeholder: '...', rows: 4 }, { label: '4. What will you do differently for others this week?', placeholder: '...', rows: 4 }],
    checklist: ['I found at least two of the three', 'I was honest with question 3', 'My step for this week takes less than ten minutes'],
    model: `<p><b>Forgot time:</b> the bird box with my nephew. Purpose (he wanted birds!), autonomy (no instructions), mastery (first dovetail joint of my life).</p>
<p><b>Dreaded:</b> the monthly report. Nobody has ever reacted to it. Purpose: zero.</p>
<p><b>Didn't dare:</b> said nothing in the meeting when the date was clearly wrong. It would have helped if somebody had asked: "Who sees it differently?"</p>
<p><b>This week:</b> exactly this sentence, on Tuesday. And then wait for five seconds.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
