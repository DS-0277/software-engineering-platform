window.LESSONS.push({
  id: 'design-brief',
  title: 'The design brief',
  summary: 'One page that says what for, for whom, within which limits, and how you\'ll know.',
  sections: [
    {
      heading: 'One page before the first sketch',
      html: `
<p>"Make the website nicer." If you start with this sentence, you'll make something nice, and Grace will say: "Hm. I had imagined something else."</p>
<p>A <b>design brief</b> prevents that. It's one page that everybody has agreed on, before anybody draws:</p>
<ul><li><b>Goal:</b> what should be different afterwards, for people and for the company?</li><li><b>People:</b> for whom, and in which situation?</li><li><b>Limits:</b> money, time, technology, law. What can't be changed?</li><li><b>Not included:</b> what are we leaving out, on purpose?</li><li><b>Success:</b> which number tells us in six months that it worked?</li></ul>
`
    },
    {
      heading: 'A goal is not a thing',
      html: `
<p>"A new app" isn't a goal. It's a thing. Ask "<b>So that ...?</b>" until a person appears.</p>
<p>A new app. So that? People can buy tickets on the way. So that? They don't stand in the queue and miss the ferry. <i>There</i> it is.</p>
<p>If the goal is a thing, you can only build that thing. If the goal is a change for people, there are many ways, and some are cheaper than an app.</p>
`
    },
    {
      heading: 'Say what you leave out',
      html: `
<p>"Not included" is the most valuable line on the page. Without it, everybody secretly adds something: freight for Ines, a shop for Priya, a new logo. Each of them sounds small.</p>
<p>Leaving out doesn't mean "never". It means "not now, and we said so aloud". That's also fair to Ines, who can then send boxes the old way without waiting for something that isn't coming.</p>
`,
      tip: 'Read the brief aloud to the person who pays. Where they breathe in to say something, there\'s still a question open.'
    }
  ],
  exercises: [
    {
      id: 'design-brief-1',
      title: 'Write the brief for the weather message',
      instructions: `<p>On windy days, 40 people call. Grace wants "something with push notifications". Use the notes and write a short brief.</p>`,
      kind: 'doc',
      title: 'Design brief: windy days',
facts: '<p><b>Notes from Monday</b></p><ul><li>40 calls a day ask "Is it sailing?"</li><li>Sunil decides at about 07:00.</li><li>The website finds out at 09:30.</li><li>Most callers are commuters from Alder and Rowan.</li><li>Money: $12,000. Ready before the autumn storms, 1 September.</li><li>Priya would like advertising in the same messages. Grace says no.</li></ul>',
parts: [
  { id: 'goal', label: 'Goal', hint: 'What is different for people afterwards?', rows: 2, need: [[['know', 'learn', 'hear', 'find out', 'told'], 'It says what people know or learn'], [{ not: ['push', 'app', 'notification'] }, 'It names no solution yet'], [{ min: 6, max: 40 }, 'One sentence']] },
  { id: 'people', label: 'People', hint: 'Who, and in which situation?', rows: 2, need: [[['commuter', 'commuters', 'alder', 'rowan'], 'It names who calls most'], [{ min: 5, max: 50 }, 'A few words about their situation']] },
  { id: 'limits', label: 'Limits', hint: 'Money and time', rows: 2, need: [[{ money: true }, 'An amount of money'], [['september'], 'A date']] },
  { id: 'out', label: 'Not included', hint: 'What do you leave out?', rows: 2, need: [[['advert', 'marketing', 'offers', 'promotion'], 'The thing Priya would like']] },
  { id: 'success', label: 'Success', hint: 'Which number, from what to what?', rows: 2, need: [[['40'], 'Today\'s number'], [function (t) { return (t.match(/\d+/g) || []).length >= 2; }, 'And the number you want']] }
],
check: ['Somebody who wasn\'t there on Monday would understand it'],
      hint: 'The goal is about knowing in time. Which numbers do you have from Monday?',
      solution: `goal: Passengers know before they leave home whether their ferry sails.
people: Commuters from Alder and Rowan, early in the morning, often already dressed and in a hurry.
limits: $12,000, ready on 1 September, before the autumn storms.
out: No advertising in these messages.
success: From 40 calls a day about the weather to fewer than 15 on a windy day.`
    },
    {
      id: 'design-brief-2',
      title: 'The missing line',
      instructions: `<p>A brief says: "Goal: families book a day trip without calling. Limits: $20,000, ten weeks. Not included: overnight stays. Success: 100 bookings a week." What's missing?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'In which situation the families book: where, when, on what', why: 'On a sofa a week before, or at the pier with a crying child? That changes everything.' },
      { text: 'A list of the screens', why: 'That comes much later. It would even close the door for better ideas.' },
      { text: 'The colours and the logo', why: 'They belong to the brand, not to the brief.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What makes "a new app" a weak goal?', options: ['It\'s too expensive for a company of 42 people', 'It names a thing and no change for people', 'It contains the word "new"'], answer: 1, explain: 'Ask "so that?" until a person appears in the sentence.' },
    { q: 'Why does a brief say what is not included?', options: ['So that nobody quietly adds things later', 'So that the text gets longer', 'To keep people from having ideas during the project'], answer: 0, explain: 'Ideas are welcome. But everyone knows what this round is about.' },
    { q: 'Which success measure could go into a brief?', options: ['Everybody is satisfied with the new website', 'The design wins a prize', 'Calls fall from 60 to 30 a day'], answer: 2, explain: 'It has a number for today and one for later, and you can count both.' },
    { q: 'Who should have read the brief before you sketch?', options: ['Only the design team, because it\'s their tool', 'Everybody who decides or builds, and above all the person who pays', 'Nobody. It\'s written at the end'], answer: 1, explain: 'The brief is an agreement. An agreement with yourself doesn\'t help much.' }
  ],
  project:
  {
    id: 'design-brief-p',
    title: 'A brief for somebody real',
    instructions: `<p>Take something small from your surroundings: a notice board, a sign-up list, the door of a club.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Goal (ask "so that?" twice)', placeholder: '...', rows: 4 }, { label: 'People and their situation', placeholder: '...', rows: 4 }, { label: 'Limits: money, time, things that can\'t be changed', placeholder: '...', rows: 4 }, { label: 'Not included', placeholder: '...', rows: 4 }, { label: 'Success: which number, today and later?', placeholder: '...', rows: 4 }],
    checklist: ['The goal is a change for people, not a thing', 'There\'s a number that can be counted today already', '"Not included" has at least one thing that somebody would like'],
    model: `<p><b>The sign-up list of our running club.</b> <i>Goal:</i> new members know on which evening they can come, so that nobody stands alone in the park.</p>
<p><i>People:</i> people who have just moved here, on the phone, a bit shy.</p>
<p><i>Limits:</i> no money, one afternoon, the club website can't be changed, but the page behind the link can.</p>
<p><i>Not included:</i> membership fees, a results list.</p>
<p><i>Success:</i> today, 2 of 10 who write to us really come. In three months it should be 5 of 10.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
