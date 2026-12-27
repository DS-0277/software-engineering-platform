window.LESSONS.push({
  id: 'team-dependencies',
  title: 'Dependencies between teams',
  summary: 'Seeing them, reducing them, planning around them.',
  sections: [
    {
      heading: 'The third team is the expensive one',
      html: `
<p>Two teams don't do twice as much work as one. Part of their time goes on agreeing with each other: "When will you be finished?", "Did you change that?", "We're waiting for you." Every wait between two teams is a <b>dependency</b>.</p>
<p>What's treacherous: it doesn't add up, it <b>multiplies</b>. If a team delivers on time in 80% of cases, and your release needs four teams that don't depend on each other, then everybody's on time in 0.8 × 0.8 × 0.8 × 0.8 = <b>41%</b> of cases.</p>
`
    },
    {
      heading: 'Four kinds',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Example</th></tr><tr><td><b>Knowledge</b></td><td>Only Sam knows how the till works</td></tr><tr><td><b>Work</b></td><td>The app team needs an interface that the till team builds</td></tr><tr><td><b>Decision</b></td><td>Nobody goes on until Rosa has chosen the prices</td></tr><tr><td><b>Thing</b></td><td>One test tablet for three teams</td></tr></table></div>
<p>Make them visible: every team on one wall, a string for every "we need something from you", with a date on it.</p>
`
    },
    {
      heading: 'First cut, then plan',
      html: `
<p>The best dependency is the one that doesn't exist any more. In this order:</p>
<ol><li><b>Remove it:</b> cut the teams so that each can deliver something whole by itself (order <i>and</i> collect), instead of by layers (screen team, database team).</li><li><b>Loosen it:</b> agree early on what the interface looks like. Then both can begin, with an invented counterpart.</li><li><b>Bring it forward:</b> do the shared part first.</li><li><b>Manage it:</b> a name on both sides, a date, a weekly look.</li></ol>
<p>Conway noticed in 1967 that systems come to look like the organisation that builds them. So if you want something that can be delivered separately, you need teams that can deliver separately.</p>
`,
      tip: 'Count the strings instead of only planning them. If there are more in three months than today, then the way your teams are cut is the problem, not their diligence.'
    }
  ],
  exercises: [
    {
      id: 'team-dependencies-1',
      title: 'On time together',
      instructions: `<p>Each team is on time with a certain probability, and they don't depend on each other. Calculate how probable it is that all are.</p>`,
      kind: 'sheet',
      sheet: `Team | On time | All up to here
App | 80% | .
Till | 80% | .
Shop | 90% | .
Server | 80% | .
!format B2:B5 0%
!format C2:C5 0%
!width C 170
!input C2:C5`,
      goals: [
      { t: 'C2 is the first team alone. From C3 on: the row above times this team', f: function (s, h) { return (Math.abs(h.v('C2') - 0.8) < 1e-9 && Math.abs(h.v('C3') - 0.64) < 1e-9 && Math.abs(h.v('C4') - 0.576) < 1e-9); } },
      { t: 'C5: all four', f: function (s, h) { return (Math.abs(h.v('C5') - 0.4608) < 1e-6); } }
    ],
      ask: [
      { q: 'Every single team says: "We\'re reliable!" Why does it still go wrong more often than not?', options: [['Because four quite good chances multiplied make a bad one', 'Improve each a little, or better: need fewer.'], ['Because of the server', 'Without it, it\'d still be only 58%.'], ['Somebody\'s lying', 'All of them are telling the truth.']], answer: 0 }
    ],
      solution: `C2: =B2
C3: =C2*B3
fill C3 to C4:C5`
    },
    {
      id: 'team-dependencies-2',
      title: 'Waiting for the till team',
      instructions: `<p>Your team needs an interface from the till team, "in three weeks, probably". What do you do today?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go to their boss.', why: 'Then you\'ll get it one week earlier, and nothing ever again.' },
      { text: 'Build it yourself, without saying anything.', why: 'Then there\'ll be two.' },
      { text: 'Wait and do something else in the meantime.', why: 'In three weeks it\'ll be "probably two more".' },
      { text: 'Spend an hour together writing down what the interface will look like, build against an invented one, and agree on a day for trying it out.', why: 'Both can begin, and mistakes turn up early.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Four teams that don\'t depend on one another are each on time in 80% of cases. How probable is it that all are?', options: ['80%', '320%', 'About 41%', '60%'], answer: 2, explain: '0.8 to the power of 4.' },
    { q: 'What\'s the best thing to do about a dependency?', options: ['Enter it into a tool', 'Remove it, for example by cutting teams so that each can deliver something whole', 'Escalate it', 'Wait'], answer: 1, explain: 'Then loosen, bring forward, manage.' },
    { q: 'What does Conway\'s law say?', options: ['Large teams are slower', 'Systems come to look like the organisation that builds them', 'Every meeting takes as long as it\'s planned', 'What gets measured gets done'], answer: 1, explain: 'That\'s why the shape of the teams matters so much.' }
  ],
  project:
  {
    id: 'team-dependencies-p',
    title: 'Your strings',
    instructions: `<p>Take a project or an event with several groups.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who needs what from whom? At least five strings', placeholder: '...', rows: 4 }, { label: '2. Which kind is each: knowledge, work, decision, thing?', placeholder: '...', rows: 4 }, { label: '3. Which can you cut completely?', placeholder: '...', rows: 4 }, { label: '4. For the rest: a name on both sides, and a date', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve found more than I thought', 'At least one is cut', 'Every remaining one has two names'],
    model: `<p><b>School festival, three groups.</b> (1) Music needs power from the caretaker (thing). (2) Kitchen needs the number of guests from the office (knowledge). (3) Everybody's waiting for the headteacher: indoors or outdoors? (decision). (4) Kitchen and lottery need the same tables (thing). (5) Only Noor knows how the sound system works (knowledge).</p>
<p><b>Cut:</b> (4) the lottery uses the window sills. (5) Noor shows Lee on Tuesday.</p>
<p><b>Remain:</b> (3) headteacher and me, by 2 May, otherwise indoors. (1) caretaker and Sam. (2) office and Omar, 6 May.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
