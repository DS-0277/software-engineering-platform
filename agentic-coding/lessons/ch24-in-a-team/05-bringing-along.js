window.LESSONS.push({
  id: 'bringing-along',
  title: 'Bringing a team along',
  summary: 'Pilots, champions, honest limits.',
  sections: [
    {
      heading: '"From Monday on, everybody uses agents"',
      html: `
<p>That's how it usually fails. After four weeks, a third is enthusiastic, a third secretly does it the old way, and a third is annoyed about the pull requests of the first. How it works better:</p>
<ul><li><b>Begin with a problem, not with a tool.</b> "Our tests are missing" instead of "we need AI"</li><li><b>A small pilot.</b> Two or three people who want to, four weeks, one question, one number (Lesson 25.3)</li><li><b>Show it, don't preach.</b> Half an hour on Fridays: somebody does a real task, live, <b>including what goes wrong</b></li><li><b>Champions:</b> one person per team whom you can ask. With time for it, not on the side</li><li><b>Doubts are information.</b> "It got the closing time wrong" is a valuable test case, not resistance</li><li><b>Nobody's forced,</b> and nobody's measured by tokens</li></ul>
`
    },
    {
      heading: 'Being honest',
      html: `
<p>Say what's not known. "It'll make us faster" is a hope for as long as nobody's measured it. And answer the question that nobody asks aloud: <b>"Am I going to lose my job?"</b> If you don't know, say so. If you promise something, keep it. A team that's afraid will hide mistakes, and then you'll really have a problem with agents.</p>
`
    }
  ],
  exercises: [
    {
      id: 'bringing-along-1',
      title: 'The first month',
      instructions: `<p>You're supposed to introduce agents to the team. Bo's sceptical, Ana's thrilled, Cleo's quiet.</p>`,
      kind: 'sim',
      who: 'you',
meters: { trust: ['Trust in the team', 55], use: ['Useful work with agents', 10], harm: ['Damage', 0, '', 0, 5] },
scenes: {
  a: { t: 'Week 1', p: 'The management wants to see something. How do you begin?', c: [ { a: 'Two volunteers, four weeks, one question: "Do we get the missing tests this way?"', e: 'trust+12 use+15', r: 'Ana and Bo. Bo only says yes on one condition: everything that goes wrong gets written down as well.', f: 'pilot' }, { a: 'Licences for everybody, and a table of who uses the most', e: 'trust-25 use+20 harm+1', r: 'Ana gets first place with 90 million tokens. Nobody knows what for.' }, { a: 'Wait until it\'s mature', e: 'trust-5', r: 'Meanwhile, three people are using private accounts. You find that out in week 3.' }] },
  b: { t: 'Week 2', p: 'Bo in the meeting: "It built the closing time wrong. I knew it."', c: [ { a: '"Show us, please. We\'ll turn it into a test and a line in AGENTS.md"', e: 'trust+18 use+12', r: 'Bo shows it. Two others say: "That happened to me, too." From then on, Bo is the best source for rules.', f: 'bo' }, { a: '"You have to brief it better"', e: 'trust-15', r: 'It may even be true. Bo won\'t say anything any more.' }, { a: '"The next model will be able to do that"', e: 'trust-8', r: 'Perhaps. But the closing time\'s this Friday.' }] },
  c: { t: 'Week 3', p: 'Cleo comes up to you quietly: "Will you still need me when this works?"', c: [ { a: 'Honestly: what you know, what you don\'t, and what Cleo\'s going to learn next', e: 'trust+15', r: 'It isn\'t a promise. But it\'s true, and Cleo can tell.', f: 'honest' }, { a: '"Of course! Nothing will change!"', e: 'trust-12', r: 'You don\'t know that. Cleo knows that you don\'t know it.' }, { a: '"That\'s a question for the management"', e: 'trust-15', r: 'By lunchtime, everybody\'s heard about it.' }] },
  d: { t: 'Week 4', p: 'The report\'s due. The pilot: 41 tests written, two real faults found, reviews took longer.', c: [ { a: 'Report all three, and suggest smaller pull requests', e: 'trust+12 use+15', r: 'The management asks why it\'s not only good news. And then believes the rest as well.', f: 'report' }, { a: 'Only mention the tests and the faults', e: 'trust-18 use+10 harm+1', r: 'Two weeks later, everybody has licences and nobody has time for reviews.' }, { a: '"80% faster!"', e: 'trust-30 harm+2', r: 'Where\'s that number from? Bo asks exactly that, in front of everybody.' }] },
  end: { t: 'After a month', p: 'How\'s the team?' } },
ends: [[function (m, f) { return f.pilot && f.bo && f.honest && f.report; }, 'good', 'It spreads by itself', 'Five more people want to join in. Bo writes the rules, Cleo runs the Friday half hour.'], [function (m) { return m.trust < 40; }, 'bad', 'Officially introduced', 'Everybody has a licence. Half of them say in the coffee break what they really think.'], [function () { return true; }, 'mixed', 'It\'s moving, jerkily', 'Some of it works. Where did somebody stop talking to you?']],
      goals: [
      { t: 'Win over the team without fooling anybody', f: function (s, h) { return (h.end === 'good'); } }
    ],
      hint: 'Small, open, honest. Every time.',
      solution: `1 1 1 1`
    }
  ],
  quiz: [
    { q: 'What do you begin with?', options: ['A real problem and two or three volunteers', 'Licences for everybody', 'A table of who uses the most'], answer: 0, explain: 'Small, with a question and a number.' },
    { q: 'Somebody sceptical shows a serious error by the agent. What\'s that?', options: ['Resistance: they never wanted to work with agents', 'Valuable: a test case and perhaps a new rule', 'Bad luck'], answer: 1, explain: 'Doubts are information.' },
    { q: 'What do you report after the pilot?', options: ['Only the good things', 'Only the time saved, because that\'s what the management asked about', 'What got better, what got worse, and what you don\'t know'], answer: 2, explain: 'Then people will believe the rest as well.' }
  ],
  project:
  {
    id: 'bringing-along-p',
    title: 'Your pilot',
    instructions: `<p>Plan the first month for a team that you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which problem (not: which tool)?', placeholder: '...', rows: 4 }, { label: '2. Who\'s in, and does somebody sceptical have a place?', placeholder: '...', rows: 4 }, { label: '3. The one question and the one number', placeholder: '...', rows: 4 }, { label: '4. What\'s shown on Fridays?', placeholder: '...', rows: 4 }, { label: '5. What will you say if somebody asks about their job?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s an end date with a decision', '"We\'re stopping it" is a possible result'],
    model: `<p><b>Problem:</b> nobody dares to touch the old booking module.</p>
<p><b>In:</b> two who want to, and Karl, who thinks it's nonsense.</p>
<p><b>Question:</b> do we understand it better after four weeks? Number: tests for the 10 most frequent cases.</p>
<p><b>Friday:</b> one real case each, the failed ones as well.</p>
<p><b>Job:</b> "I don't know what it'll be like in three years. This year, nobody's going. What do you want to learn?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
