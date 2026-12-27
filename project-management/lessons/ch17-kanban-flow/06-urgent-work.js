window.LESSONS.push({
  id: 'urgent-work',
  title: 'Urgent work',
  summary: 'Classes of service and expedite lanes.',
  sections: [
    {
      heading: 'When everything\'s urgent',
      html: `
<p>"Urgent!" is written on nine of twelve cards. So nothing is urgent. Then what gets done is what was said last, or loudest.</p>
<p>Kanban knows <b>classes of service</b>: agreements about how different things are treated.</p>
<div class="tbl"><table><tr><th>Class</th><th>What it's for</th><th>Rule</th></tr><tr><td><b>Expedite</b></td><td>The shop is standing still, money or safety at stake</td><td>At once, everybody helps. <b>One at a time at most</b></td></tr><tr><td><b>Fixed date</b></td><td>After the day it's worthless or expensive</td><td>Begin early enough, calculated backwards</td></tr><tr><td><b>Standard</b></td><td>The normal case</td><td>In order, first in, first out</td></tr><tr><td><b>Intangible</b></td><td>Not urgent now, but important some day</td><td>A fixed share, so that it never becomes urgent</td></tr></table></div>
`
    },
    {
      heading: 'What the fast lane costs',
      html: `
<p>An ambulance is quick because the others stop. Every urgent card makes all others slower. If there's one per month, that's fine. If there are three a day, then all of them are standing in a jam, with a blue light.</p>
<p>So the fast lane needs a <b>clear entrance</b>: who may put something in it, and by what sign? For example: <i>"Customers can't order, or somebody could get hurt."</i> Not: <i>"Rosa asked twice."</i></p>
`
    },
    {
      heading: 'Leave room',
      html: `
<p>If something urgent comes <i>every</i> week, then it's not a surprise but part of the work. Count: how many hours a week does it take? Plan exactly that. A team that's planned to 100% has to break a promise with every emergency. One that's planned to 80% only smiles.</p>
`,
      tip: 'When somebody says "urgent", ask: "What happens if it\'s only finished on Friday?" Often there\'s a pause, and then: "Actually ... nothing."'
    }
  ],
  exercises: [
    {
      id: 'urgent-work-1',
      title: 'Which class?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Expedite', 'Fixed date', 'Standard', 'Intangible'],
      items: [
      { text: 'The till can\'t be opened, queue in the shop', bucket: 'Expedite', why: '' },
      { text: 'Tax return by 31 May', bucket: 'Fixed date', why: '' },
      { text: 'Christmas trees in the app by 25 November', bucket: 'Fixed date', why: '' },
      { text: 'Sort the list by name', bucket: 'Standard', why: '' },
      { text: 'Clean up old code', bucket: 'Intangible', why: '' },
      { text: 'Show Noor how the backup works', bucket: 'Intangible', why: '' }
    ]
    },
    {
      id: 'urgent-work-2',
      title: 'The third "emergency" today',
      instructions: `<p>Omar comes with the third urgent thing today. The fast lane is occupied. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Everything\'s urgent with you!"', why: 'Perhaps true, but now you\'re quarrelling.' },
      { text: '"Talk to Ida."', why: 'Then she has the same conversation.' },
      { text: '"All right, that one too."', why: 'Now all three are slow.' },
      { text: '"There\'s one in the fast lane at the moment. Is yours worse than that one? Then we\'ll swap. If not, it\'s the next one."', why: 'The limit does the talking, and he decides with you.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'How many cards should be in the fast lane at the same time?', options: ['As many as are urgent', 'One', 'One per person', 'Three'], answer: 1, explain: 'Otherwise it\'s not a fast lane any more.' },
    { q: '"The certificate runs out on 30 April." Which class?', options: ['Expedite', 'Fixed date', 'Standard', 'Intangible'], answer: 1, explain: 'Begin in time, and it never becomes an emergency.' },
    { q: 'Something urgent comes up every week. What follows?', options: ['Bad luck', 'Do more overtime', 'It\'s part of the work: count it and keep that share free', 'Forbid it'], answer: 2, explain: 'What comes regularly is no surprise.' }
  ],
  project:
  {
    id: 'urgent-work-p',
    title: 'Your fast lane',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was "urgent" in the last two weeks? List it', placeholder: '...', rows: 4 }, { label: '2. What would have happened if it had come three days later?', placeholder: '...', rows: 4 }, { label: '3. Your rule: what may go into the fast lane? One sentence with a visible sign', placeholder: '...', rows: 4 }, { label: '4. How many hours a week do you keep free for it?', placeholder: '...', rows: 4 }],
    checklist: ['Less than half was really urgent', 'My rule would also apply to the boss', 'The free hours are in the calendar'],
    model: `<p><b>Urgent things:</b> 11. Burst pipe, a birthday present, a form, eight mails with "URGENT" in the subject.</p>
<p><b>Three days later:</b> pipe: catastrophe. Present: embarrassing. Form: $25. Mails: nothing, twice somebody had solved it themselves.</p>
<p><b>Rule:</b> "Water, blood, or a person standing outside the door." Everything else gets a place on the list.</p>
<p><b>Free:</b> Tuesdays and Thursdays, 16:00 to 17:00.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
