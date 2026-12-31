window.LESSONS.push({
  id: 'useful-findings',
  title: 'A finding people can use',
  summary: 'What happens, to whom, and why it matters.',
  sections: [
    {
      heading: '"Users have problems with the date"',
      html: `
<p>Mai puts this sentence on the wall. Theo asks: "Which problems? All of them? And what should I do?" So it isn't a finding yet, only a headline.</p>
<p>A usable <b>finding</b> has four parts:</p>
<ol><li><b>What happens?</b> What did you see or hear?</li><li><b>To whom?</b> Which people, how many of those you met?</li><li><b>Why?</b> What's behind it, as far as you know?</li><li><b>What does it matter?</b> For the person and for the company.</li></ol>
<p>"Three of four families stop at the price list and go to the window, because it doesn't say from which age children pay. The queue there gets longer, and one family missed the ferry."</p>
`
    },
    {
      heading: 'Be honest about how sure you are',
      html: `
<p>You spoke with six people. "Four of six" is honest. "67% of passengers" is not, though it's the same number: it sounds as if you had counted thousands.</p>
<p>Use words with care:</p>
<div class="tbl"><table><tr><th>You have</th><th>Say</th></tr><tr><td>Seen once</td><td>"One passenger ..."</td></tr><tr><td>Seen several times, in different people</td><td>"Several", "four of six"</td></tr><tr><td>Seen and counted</td><td>"34% leave there, and four of five told us why"</td></tr></table></div>
<p>And keep the finding apart from the solution. "We need a bigger font" isn't a finding. "Henrik can't read the price" is one.</p>
`,
      tip: 'Five good findings beat thirty. Which five would you tell Grace in the lift?'
    }
  ],
  exercises: [
    {
      id: 'useful-findings-1',
      title: 'Write two findings',
      instructions: `<p>Use the notes and write two complete findings.</p>`,
      kind: 'doc',
      title: 'Findings, week 23',
facts: '<p><b>Notes</b></p><ul><li>5 of 6 regulars asked Bea whether their ticket was valid for the next ferry</li><li>The ticket shows only the booking number and "Return"</li><li>Two bought a second ticket "to be on the safe side"</li><li>7 of 10 people at the machine held a hand over the screen</li><li>The machine faces west, the sun comes in the afternoon</li><li>The queue grew to 14 people</li></ul>',
parts: [
  { id: 'valid', label: 'Finding 1: is it valid?', rows: 4, need: [[['5 of 6', 'five of six'], 'Whom, with a number'], [['valid', 'next ferry'], 'What happens'], [['because', 'since', 'as the ticket', 'only shows'], 'Why'], [['second ticket', 'queue', 'pay twice', 'window', 'bought'], 'What it leads to']] },
  { id: 'sun', label: 'Finding 2: the machine in the sun', rows: 4, need: [[['7 of 10', 'seven of ten', '7 of the 10'], 'Whom, with a number'], [['hand', 'read', 'see', 'screen'], 'What happens'], [['sun', 'west', 'afternoon'], 'Why'], [['queue', '14', 'wait', 'longer'], 'What it leads to'], [{ not: ['should', 'we need', 'must'] }, 'No solution in it yet']] }
],
check: ['Somebody who wasn\'t there would believe it and would want to change something'],
      hint: '"5 of 6 regulars ..., because ... . So ..."',
      solution: `valid: 5 of 6 regulars ask Bea whether their ticket is valid for the next ferry, because it only shows a number and "Return". Two bought a second ticket to be on the safe side.
sun: 7 of 10 people at the machine hold a hand over the screen in the afternoon, because the sun shines right on it. The queue grows to 14 people.`
    },
    {
      id: 'useful-findings-2',
      title: 'Finding, headline or solution?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Finding', 'Headline', 'Solution'],
      items: [
      { text: '"Four of five cyclists look for the ramp on the wrong side, because the sign is hidden."', bucket: 'Finding', why: 'Who, what, why.' },
      { text: '"Bicycles are an issue."', bucket: 'Headline', why: 'And now?' },
      { text: '"We need a map of the pier."', bucket: 'Solution', why: 'Perhaps. For which problem?' },
      { text: '"Navigation could be improved."', bucket: 'Headline', why: 'That can be said about everything.' },
      { text: '"Two of three parents buy a ticket for a child who travels free."', bucket: 'Finding', why: 'Clear, though the why is missing.' },
      { text: '"The button has to be bigger."', bucket: 'Solution', why: 'What was observed?' }
    ]
    },
    {
      id: 'useful-findings-3',
      title: '67%',
      instructions: `<p>Priya would like to put into the presentation: "67% of our passengers rely on neighbours." You spoke with six people. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we\'d better leave it out."', why: 'It\'s one of the best findings.' },
      { text: '"Correct, four of six are 67%."', why: 'Mathematically. But it sounds like thousands.' },
      { text: '"Let\'s write: four of the six regulars we met."', why: 'Just as strong, and true.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What belongs to a complete finding?', options: ['A suggestion for how to solve it quickly', 'Who, what, why and the consequence', 'The names of the people'], answer: 1, explain: 'The solution comes afterwards. There are usually several.' },
    { q: 'You met six people, and four had the problem. How do you write it?', options: ['"67% of all the passengers we have"', '"Most people"', '"Four of the six people we met"'], answer: 2, explain: 'Then everybody knows how much they can build on it.' },
    { q: '"The button must be bigger." Why isn\'t that a finding?', options: ['It\'s a solution without what was observed', 'It\'s too short', 'Because the size of buttons can\'t be measured'], answer: 0, explain: 'Ask: what happened that made you think of it?' }
  ],
  project:
  {
    id: 'useful-findings-p',
    title: 'A finding from your life',
    instructions: `<p>Watch something that goes wrong regularly, at home or at work, for two days, and write one finding about it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What exactly happened, and how often?', placeholder: '...', rows: 4 }, { label: 'To whom, out of how many?', placeholder: '...', rows: 4 }, { label: 'What do you think is behind it? How sure are you?', placeholder: '...', rows: 4 }, { label: 'What does it lead to?', placeholder: '...', rows: 4 }, { label: 'The finding in two sentences', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no solution in it', 'The number says how many people I really watched'],
    model: `<p><b>The coffee room.</b> In two days, 9 of 14 people opened the wrong cupboard for a cup first.</p>
<p><b>Behind it:</b> the cups are on the right, and the machine is on the left. Everybody looks above the machine. I'm fairly sure, since they all looked there first.</p>
<p><b>It leads to:</b> little, five seconds each. But visitors ask, and somebody has to get up.</p>
<p><b>Finding:</b> 9 of 14 people look for cups above the coffee machine, because that's where they need them. The cups are at the other end, so visitors have to ask.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
