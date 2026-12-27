window.LESSONS.push({
  id: 'remote-teams',
  title: 'Remote and mixed teams',
  summary: 'Time zones, culture, writing and fairness.',
  sections: [
    {
      heading: 'What gets lost, and what you gain',
      html: `
<p>Without a shared room, what's missing is the corridor: overhearing something, a quick look, the coffee. What you gain: quiet, people from everywhere, and the need to write things down. That's something every team should do anyway.</p>
<p>Three rules that carry a long way:</p>
<ol><li><b>Written first.</b> Decisions, plans and questions are in a place where everybody can find them, not in somebody's memory of a call.</li><li><b>Talk when it's emotional or complicated.</b> After the third reply in the chat, pick up the phone.</li><li><b>Say what you're used to.</b> "I answer within a day. If it's burning, call me."</li></ol>
`
    },
    {
      heading: 'Fair for everybody',
      html: `
<p>The hardest case is <b>mixed</b>: four in the room, two on the screen. The four look at one another, laugh, and decide something while putting on their coats. The two find out on Thursday.</p>
<ul><li><b>One remote, all remote:</b> everybody at their own screen, or the ones on the screen speak first.</li><li><b>What wasn't written down wasn't decided.</b></li><li><b>Take turns with the bad times.</b> Not always the same person in Chennai at 22:30.</li></ul>
`
    },
    {
      heading: 'Different habits',
      html: `
<p>In some places, "That could be difficult" means no. In others, it means that it's difficult. Some people say straight out what's wrong, others hint at it, and both think that the other is strange. Erin Meyer's <i>The Culture Map</i> describes such differences on scales, for example how directly people criticise and how decisions are made.</p>
<p>But careful: a person isn't a country. The best question is to the individual: <b>"How would you like me to tell you if something's wrong?"</b></p>
`,
      tip: 'Make your deadlines unmistakable: "Friday, 9 April, 17:00, Berlin time". "End of Friday" lasts for about 48 hours, seen worldwide.'
    }
  ],
  exercises: [
    {
      id: 'remote-teams-1',
      title: 'Who bears the bad times?',
      instructions: `<p>For six meetings, it's been noted how late or early it was for whom. Count per person how often it was outside 8:00 to 18:00.</p>`,
      kind: 'sheet',
      sheet: `Meeting | Berlin | Chennai | Toronto
1 | 15 | 18.5 | 9
2 | 15 | 18.5 | 9
3 | 16 | 19.5 | 10
4 | 15 | 18.5 | 9
5 | 17 | 20.5 | 11
6 | 15 | 18.5 | 9
.
Before 8 or after 18 | . | . | .
!width A 200
!input B9:D9`,
      goals: [
      { t: 'B9:D9: the count for each city', f: function (s, h) { return (h.v('B9') === 0 && h.v('C9') === 6 && h.v('D9') === 0 && ['B','C','D'].every(c => /COUNTIF/i.test(h.f(c + '9') || ''))); } }
    ],
      ask: [
      { q: 'What do you do with this?', options: [['Leave Chennai out of it', 'They\'ll find out on Thursday.'], ['Nothing, there\'s no perfect time', 'That\'s true, but it\'s always the same person who pays for it.'], ['Take turns: every second meeting at a time that suits Chennai. And ask whether it has to be a meeting at all', 'The burden is shared, and half of it goes into writing.']], answer: 2 }
    ],
      hint: '<code>=COUNTIF(C2:C7,"&gt;18")+COUNTIF(C2:C7,"&lt;8")</code>',
      solution: `B9: =COUNTIF(B2:B7,">18")+COUNTIF(B2:B7,"<8")
C9: =COUNTIF(C2:C7,">18")+COUNTIF(C2:C7,"<8")
D9: =COUNTIF(D2:D7,">18")+COUNTIF(D2:D7,"<8")`
    },
    {
      id: 'remote-teams-2',
      title: 'Silence on the screen',
      instructions: `<p>In every meeting, the two on the screen say nothing. The four in the room talk a lot. What do you change first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Hold meetings without them.', why: 'Then you\'ll have two teams.' },
      { text: '"You need to speak up more!"', why: 'They\'ve tried. Somebody in the room was quicker.' },
      { text: 'The screen goes first: "Asha, what do you think?" Send the question the day before, and everybody has their own microphone.', why: 'You change the room, not the people.' },
      { text: 'Ask them to turn on their cameras.', why: 'Then they\'ll be silent with a picture.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What helps most in a mixed meeting (some in the room, some on the screen)?', options: ['A larger screen', 'The people on the screen speak first, and everything\'s written down', 'Shorter breaks', 'Everybody has to come to the office'], answer: 1, explain: 'Otherwise there are two classes.' },
    { q: 'When is it better to call than to write?', options: ['Always', 'When it\'s emotional or complicated, or after the third reply in the chat', 'Never, everything has to be in writing', 'Only on Fridays'], answer: 1, explain: 'And afterwards, write down in two sentences what came of it.' },
    { q: '"Please by the end of Friday" to a team in three countries. What\'s wrong?', options: ['Too polite', 'It\'s unclear which time zone, and what "end" means', 'Friday\'s a bad day', 'Nothing'], answer: 1, explain: 'Day, date, time, place.' }
  ],
  project:
  {
    id: 'remote-teams-p',
    title: 'Rules for being apart',
    instructions: `<p>For a team or a family spread over several places:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do we write, where, and what do we talk about?', placeholder: '...', rows: 4 }, { label: '2. How quickly do we answer? What do we do if it\'s urgent?', placeholder: '...', rows: 4 }, { label: '3. A time that\'s fair, or how we take turns', placeholder: '...', rows: 4 }, { label: '4. What replaces the corridor?', placeholder: '...', rows: 4 }],
    checklist: ['Everybody knows where a decision is written down', 'The bad times are shared out', 'There\'s something that has nothing to do with work'],
    model: `<p><b>My mother in Lisbon, my brother in Toronto, me in Berlin, and Dad's house to sell.</b></p>
<p><b>Written:</b> everything about the house in one shared document, date and name beside it. <b>Talked about:</b> anything about Dad.</p>
<p><b>Answering:</b> within two days. Urgent: call, no matter what time.</p>
<p><b>Time:</b> Sundays, 16:00 Berlin, 15:00 Lisbon, 10:00 Toronto. Works for everybody, luckily.</p>
<p><b>Corridor:</b> Everyone sends one photo a week, without any text. The best thing about the whole project.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
