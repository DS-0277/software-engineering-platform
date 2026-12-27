window.LESSONS.push({
  id: 'case-interviews',
  title: 'Case interviews',
  summary: '"Sales fell by 10%. What do you do?", step by step.',
  sections: [
    {
      heading: 'A conversation, not an exam',
      html: `
<p>In a case interview, you're given a situation: "Our app has 10% fewer orders than last month. What do you do?" There is no hidden solution that you have to guess. The interviewer has some facts up their sleeve and gives them to you <b>if you ask</b>.</p>
<p>Whoever answers at once ("It's probably the prices!") has already lost. Whoever asks and orders gets further with each question.</p>
`
    },
    {
      heading: 'The frame',
      html: `
<div class="tbl"><table><tr><th>Step</th><th>What you say</th><th>Chapter</th></tr><tr><td>1. Clarify</td><td>"What exactly fell: orders or dollars? Compared with what? Since when?"</td><td>2</td></tr><tr><td>2. Is it real?</td><td>"Can it be the season, holidays, a change in the counting?"</td><td>16, 17</td></tr><tr><td>3. Divide</td><td>"Sales are customers × orders × average order. Which of them fell?"</td><td>14, 17</td></tr><tr><td>4. Break down</td><td>"Is it everywhere, or in one country, one device, one channel?"</td><td>17</td></tr><tr><td>5. Suspect and test</td><td>"If it's the new checkout, we should see it on phones since the 12th"</td><td>11, 17</td></tr><tr><td>6. Recommend</td><td>"I'd do ..., because ... I'm fairly sure. I'd check ... as well"</td><td>24</td></tr></table></div>
<p>Say the frame at the beginning: "I'd first check whether it's real, then where it is, then why." After that, everyone in the room can follow.</p>
`
    },
    {
      heading: 'Sizes from the head',
      html: `
<p>Sometimes there is an estimate: "How many potted plants are sold in a city of 200,000 people in a year?" Nobody knows. They want to see how you take it apart.</p>
<p><i>200,000 people, about 90,000 households. Say half of them buy plants, about four a year. That makes 180,000. Plus offices and restaurants, perhaps 10% more. So around 200,000.</i></p>
<p>Say each assumption aloud, calculate with round numbers, and at the end check: is one plant per person and year plausible? Yes.</p>
`,
      tip: 'When you\'re given a new fact, say what it changes. "Ah, only on phones. Then it isn\'t the prices, since they are the same everywhere." This is the moment that interviewers wait for.'
    }
  ],
  exercises: [
    {
      id: 'case-interviews-1',
      title: 'Which step is this?',
      instructions: `<p>A sentence from an interview. Which step of the frame does it belong to?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Clarify', 'Is it real?', 'Divide and break down', 'Suspect and test', 'Recommend'],
      items: [
      { text: '"By \'active\', do you mean opened the app or bought something?"', bucket: 'Clarify', why: 'The word needs a definition first.' },
      { text: '"Compared with last month, or with the same month a year ago?"', bucket: 'Clarify', why: 'A fall against what?' },
      { text: '"Was there a public holiday in one of the two weeks?"', bucket: 'Is it real?', why: 'Calendar before causes.' },
      { text: '"Has the tracking been changed lately?"', bucket: 'Is it real?', why: 'Perhaps only the counting is broken.' },
      { text: '"Are there fewer customers, or does each one buy less?"', bucket: 'Divide and break down', why: 'The number is taken apart.' },
      { text: '"How does it look for new and for existing customers?"', bucket: 'Divide and break down', why: 'Where is it?' },
      { text: '"If it\'s the delivery fee, small orders should have fallen most."', bucket: 'Suspect and test', why: 'A prediction that can fail.' },
      { text: '"I\'d bring back the old form for phones today and look again on Friday."', bucket: 'Recommend', why: 'What, when, and how one notices.' }
    ]
    },
    {
      id: 'case-interviews-2',
      title: '"Sales fell by 10%"',
      instructions: `<p>The interviewer looks at you. What is your first sentence?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Before I look for causes: what do we compare with, and has the definition or the counting changed?"', why: 'Clarified in one sentence, and the direction is set.' },
      { text: '"10% is within the normal range"', why: 'Perhaps. How large are the changes otherwise?' },
      { text: '"I\'d build a dashboard"', why: 'For what? You don\'t know yet what has happened.' },
      { text: '"It\'s probably the competition"', why: 'Possible, but there\'s nothing to support it.' }
    ],
      answer: 0,
      explain: 'First whether, then where, then why.'
    },
    {
      id: 'case-interviews-3',
      title: '"Which number would you look at every morning?"',
      instructions: `<p>A company rents out e-scooters. They ask for one number.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rides per available scooter and day, and I say what it doesn\'t show: broken scooters and unhappy customers', why: 'Use in relation to what is there, plus the honest limit.' },
      { text: 'Profit', why: 'Important, but not every morning: it moves too slowly and has too many causes.' },
      { text: 'Number of downloads of the app', why: 'It rises even if nobody rides.' },
      { text: 'Number of scooters', why: 'Says nothing about their use.' }
    ],
      answer: 0,
      explain: 'One number, a reason, and what one would overlook with it.'
    }
  ],
  quiz: [
    { q: 'What does the interviewer want to see in a case?', options: ['The right solution as fast as possible', 'An orderly way: clarify, check, divide, test, recommend', 'As many technical terms as possible', 'That you ask nothing'], answer: 1, explain: 'Often there is no single right solution at all.' },
    { q: 'You name a suspicion. What must follow?', options: ['The next suspicion', 'What one would have to see if it were true', 'A solution', 'An apology'], answer: 1, explain: 'Only then can it be tested.' },
    { q: 'In the middle of the case, you get a fact that contradicts your idea. What do you do?', options: ['Hold on to the idea', 'Say aloud that it is out, and which possibility remains', 'Doubt the fact', 'Change the topic'], answer: 1, explain: 'Dropping an idea at the right moment is a strength, not a defeat.' }
  ],
  project:
  {
    id: 'case-interviews-p',
    title: 'Your own case',
    instructions: `<p>Write a complete answer to this case, as you'd say it: <b>"A library lends 15% fewer books than last year. The city wants to know what to do."</b></p>`,
    kind: 'decision',
    prompts: [{ label: 'Three questions with which you clarify', placeholder: '...', rows: 4 }, { label: 'How you check whether it is real', placeholder: '...', rows: 4 }, { label: 'How you take the number apart', placeholder: '...', rows: 4 }, { label: 'Two suspicions, and how you\'d test each', placeholder: '...', rows: 4 }, { label: 'An assumed result, and what you\'d recommend', placeholder: '...', rows: 4 }],
    checklist: ['The questions come before the causes', 'The number is broken down into parts that multiply or add up', 'Each suspicion comes with something you\'d have to see', 'The recommendation names what is uncertain', 'Read aloud, it takes three to four minutes'],
    model: `<p><b>Clarify.</b> Does "lend" include e-books and renewals? Which period, and which one is it compared with? Do all branches count, and were all of them open?</p>
<p><b>Is it real?</b> I look at whether a branch was closed, whether opening hours changed, and whether loans are counted as before. One example: if books are now renewed automatically, each renewal may no longer count.</p>
<p><b>Take it apart.</b> Loans = active readers × visits per reader × books per visit. And each of them by branch, age group and type of book.</p>
<p><b>Two suspicions.</b> 1. <i>People switch to e-books.</i> Then e-book loans should have risen by about as many, mainly among adults. 2. <i>Shorter opening hours.</i> Then the fall should be concentrated in the branches and the hours concerned.</p>
<p><b>Assumed result.</b> Nearly the whole fall comes from children's books in two branches that have been closed on Saturdays since autumn. I'd recommend opening one of them on Saturdays again for three months and comparing it with the other. I'm fairly sure about the place, less sure about the reason: the reading club also ended there in autumn. So I'd ask the parents.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
