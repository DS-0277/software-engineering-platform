window.LESSONS.push({
  id: 'user-stories',
  title: 'User stories',
  summary: 'From a finding to who, what and why, and how to know it\'s done.',
  sections: [
    {
      heading: 'A sentence for the whole team',
      html: `
<p>Findings and problem statements hang on the design wall. Theo works with a list of tasks. The bridge between the two is the <b>user story</b>, one short sentence:</p>
<p>> <b>As a</b> (who), <b>I want</b> (what), <b>so that</b> (why).</p>
<p><i>As a commuter, I want to know by 7:15 whether my ferry sails, so that I don't go to the pier for nothing.</i></p>
<p>A story isn't a specification. It's a <b>reminder to talk</b>. Its inventors around Ron Jeffries spoke of three Cs: the <b>card</b> (the sentence), the <b>conversation</b> about it, and the <b>confirmation</b>: how do we know that it's done?</p>
`
    },
    {
      heading: 'From the finding to the story',
      html: `
<div class="tbl"><table><tr><th>Finding</th><th>Weak story</th><th>Good story</th></tr><tr><td>4 of 6 regulars hear of cancellations from neighbours</td><td>As a user, I want push messages, so that I have push messages</td><td>As a commuter, I want to hear about a cancellation before I leave home, so that I can wait where it's warm</td></tr></table></div>
<p>Three common weaknesses:</p>
<ul><li><b>"As a user"</b> says nothing. Which one? You've got personas for that.</li><li><b>The what is a solution</b> ("a blue button"). Then nobody needs to think along any more.</li><li><b>The why repeats the what.</b> The why is the most important part: it lets Theo suggest something better.</li></ul>
`
    },
    {
      heading: 'How do we know it\'s done?',
      html: `
<p>Below the sentence stand the <b>acceptance criteria</b>: a few checks that can be answered with yes or no. A common form is <b>Given, When, Then</b>:</p>
<ul><li><b>Given</b> a cancelled 10:15, <b>when</b> Leila opens the app, <b>then</b> the cancellation is the first thing on the screen.</li><li><b>Given</b> no signal, <b>when</b> Leila opens the app, <b>then</b> it says how old the information is.</li><li><b>Given</b> a valid ticket, <b>when</b> the ferry is cancelled, <b>then</b> the ticket says "valid for the 11:30".</li></ul>
<p>As a designer, you contribute above all the unpleasant cases: no signal, no ticket, very large letters. Developers are grateful for them, <b>before</b> they begin.</p>
`
    },
    {
      heading: 'And where do they go?',
      html: `
<p>Stories live in the backlog of the team, where they're ordered, estimated and divided up. How that works is the subject of the <a href="../project-management/index.html">Project Management course</a>. For you, what counts is: keep the link to the finding. Write below each story where it comes from: "Finding 3, R1 to R4".</p>
`,
      tip: 'If a story has "and" in the middle, there are two stories in it. "I want to see the price and choose a seat" can be built separately.'
    }
  ],
  exercises: [
    {
      id: 'user-stories-1',
      title: 'Two stories with checks',
      instructions: `<p>Write two stories from the findings, with acceptance criteria.</p>`,
      kind: 'doc',
      title: 'Stories for the first release',
facts: '<ul><li><b>Finding 1:</b> 5 of 6 regulars ask Bea whether their ticket is valid for the next ferry, because it only shows a number. Two bought a second one.</li><li><b>Finding 2:</b> Day trippers look at the clock all the time, for fear of missing the last ferry back.</li></ul>',
parts: [
  { id: 's1', label: 'Story 1', hint: 'As a ..., I want ..., so that ...', rows: 3, need: [[['as a', 'as an'], 'Who'], [['i want'], 'What'], [['so that'], 'Why'], [{ not: ['user', 'button', 'icon'] }, 'Neither "user" nor a finished solution'], [['valid', 'which ferry', 'this ferry', 'next ferry'], 'It comes from finding 1']] },
  { id: 'c1', label: 'Checks for story 1', hint: 'Given ..., when ..., then ...', rows: 4, need: [[['given'], 'Given'], [['when'], 'When'], [['then'], 'Then'], [function (t) { return (t.match(/then/gi) || []).length >= 2; }, 'At least two checks']] },
  { id: 's2', label: 'Story 2', rows: 3, need: [[['as a', 'as an'], 'Who'], [['i want'], 'What'], [['so that'], 'Why'], [['last ferry', 'back', 'return'], 'It comes from finding 2'], [{ not: ['user', 'button', 'push'] }, 'Neither "user" nor a finished solution']] },
  { id: 'c2', label: 'One check for story 2, for an unpleasant case', hint: 'No signal? Ferry full?', rows: 3, need: [[['given'], 'Given'], [['when'], 'When'], [['then'], 'Then'], [['signal', 'offline', 'connection', 'cancelled', 'full', 'battery', 'changed', 'missed', 'large'], 'Something goes wrong in it']] }
],
check: ['The "so that" says something that isn\'t in the "I want" already'],
      hint: 'Who are they? A commuter and a day tripper. What do they get out of it?',
      solution: `s1: As a commuter, I want to see which ferries my ticket is valid for, so that I don't have to ask at the window.
c1: Given a day return, when I open the ticket, then it says "valid today on every ferry".
+ Given the 10:15 is cancelled, when I open the ticket, then it says that it's valid for the 11:30.
s2: As a day tripper, I want to know at any moment when the last ferry goes back, so that I can enjoy the day.
c2: Given there's no signal on Tern, when I look at my ticket, then the time of the last ferry back is still there.`
    },
    {
      id: 'user-stories-2',
      title: 'Which part is weak?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The who', 'The what', 'The why'],
      items: [
      { text: '"As a user, I want to pay with my phone, so that I don\'t have to look for coins."', bucket: 'The who', why: 'Otherwise it\'s good. But who? Someone in a hurry or somebody who sees badly?' },
      { text: '"As a cyclist, I want a green icon of a bicycle on the right, so that I find the ramp."', bucket: 'The what', why: 'A finished solution. "I want to know where to go" leaves room.' },
      { text: '"As a commuter, I want a favourites list, so that I have favourites."', bucket: 'The why', why: 'It goes round in a circle.' },
      { text: '"As the marketing department, I want people to read our news."', bucket: 'The who', why: 'That\'s a wish of the company and no user story.' },
      { text: '"As a parent, I want to see the price for children."', bucket: 'The why', why: 'The "so that" is missing completely.' },
      { text: '"As a tourist, I want a pop-up with a map, so that I find the pier."', bucket: 'The what', why: 'The pop-up is one solution of many.' }
    ]
    },
    {
      id: 'user-stories-3',
      title: 'Too big for one card',
      instructions: `<p>"As a passenger, I want to buy, change and give back tickets, so that I'm flexible." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Three stories: buy, change, give back', why: 'Each one is useful on its own and can be tried out by itself.' },
      { text: 'Divide it up into "database", "screen" and "design"', why: 'None of these is of any use to a passenger alone.' },
      { text: 'Leave it like that, everything belongs together', why: 'Theo couldn\'t show anything for weeks.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does the "so that" in a user story do?', options: ['It makes the sentence sound complete', 'It lets the team find a better way to the same goal', 'It tells the developers how to build it, step by step'], answer: 1, explain: 'If Theo knows the reason, Theo can suggest something simpler.' },
    { q: 'What are acceptance criteria?', options: ['Checks that can be answered with yes or no', 'A list of colours and sizes', 'The signature of the managing director below the story'], answer: 0, explain: 'They\'re agreed on before the building begins.' },
    { q: '"As a user, I want a pop-up." How many of the three parts are weak?', options: ['One', 'Two', 'All three'], answer: 2, explain: 'Nobody in particular, a finished solution, and no reason at all.' },
    { q: 'What\'s a designer\'s most valuable contribution to the acceptance criteria?', options: ['The exact names of the colours', 'The unpleasant cases: no signal, cancelled, large letters', 'An estimate of the hours that the work will probably take'], answer: 1, explain: 'These cases are cheap to think of early, and expensive to forget.' }
  ],
  project:
  {
    id: 'user-stories-p',
    title: 'Three stories from your findings',
    instructions: `<p>Go back to one of your projects in this chapter (the wall, the finding, the journey).</p>`,
    kind: 'decision',
    prompts: [{ label: 'The finding, in one sentence', placeholder: '...', rows: 4 }, { label: 'Three stories from it: as a ..., I want ..., so that ...', placeholder: '...', rows: 4 }, { label: 'For the most important one: two checks with given, when, then', placeholder: '...', rows: 4 }, { label: 'A check for an unpleasant case', placeholder: '...', rows: 4 }, { label: 'Which one comes first, and why?', placeholder: '...', rows: 4 }],
    checklist: ['No story begins with "As a user"', 'Every "so that" says something new', 'Another person could decide yes or no for each check'],
    model: `<p><b>Finding:</b> 9 of 14 people look for cups above the coffee machine.</p>
<p><b>Stories:</b> As a visitor, I want to find a cup without asking, so that I don't disturb anybody. As somebody in a hurry, I want everything for a coffee in one place, so that I'm back before the meeting starts. As the person who washes up, I want to see where cups go, so that I don't need to guess.</p>
<p><b>Checks:</b> given a visitor who's never been here, when they stand in front of the machine, then they have a cup in 10 seconds. Given a full dishwasher, when somebody clears it, then there's room for all the cups.</p>
<p><b>Unpleasant:</b> given there are no clean cups, when I open the cupboard, then I can see where the paper ones are.</p>
<p><b>First:</b> the visitor. That one solves the other two along with it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
