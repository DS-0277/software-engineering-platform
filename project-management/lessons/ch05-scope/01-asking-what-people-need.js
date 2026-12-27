window.LESSONS.push({
  id: 'asking-what-people-need',
  title: 'Asking what people need',
  summary: 'Interviews, watching, workshops and prototypes: which one tells you what.',
  sections: [
    {
      heading: 'People don\'t know what they want',
      html: `
<p>That isn't an insult. Ask yourself: what do you need in a kitchen? You'd say "a stove, a sink". You wouldn't say "a place to put down a hot pan", because it goes without saying for you. Exactly these things are missing in the end.</p>
<p>So don't only ask. Use several ways, because each one shows something else:</p>
<div class="tbl"><table><tr><th>Way</th><th>Good for</th><th>What it doesn't show</th></tr><tr><td><b>Interview</b></td><td>Reasons, worries, exceptions</td><td>What people do without noticing it</td></tr><tr><td><b>Watching</b></td><td>Real steps, detours, tricks</td><td>Why they do it</td></tr><tr><td><b>Workshop</b></td><td>Contradictions between groups</td><td>What quiet people think</td></tr><tr><td><b>Prototype</b></td><td>Whether an idea is understood</td><td>What is missing from the idea</td></tr><tr><td><b>Numbers and documents</b></td><td>How often something happens</td><td>Everything that isn't written down</td></tr></table></div>
`
    },
    {
      heading: 'A good interview',
      html: `
<p><b>Ask about yesterday, not about tomorrow.</b> "Tell me how the last order went" gives you facts. "Would you use an app?" gives you politeness.</p>
<p><b>Ask for the exception.</b> "When does it not work like that?" This is where the requirements live.</p>
<p><b>Be quiet for three seconds</b> after an answer. The best sentence often comes after the pause.</p>
<p><b>Repeat it.</b> "So you write the order on a slip, and in the evening Omar types it in. Right?" If you misunderstood something, it comes out now.</p>
`,
      tip: 'Never go to an interview without having seen the place. Ten minutes of watching gives you better questions than an hour of preparing.'
    }
  ],
  exercises: [
    {
      id: 'asking-what-people-need-1',
      title: 'Which way fits?',
      instructions: `<p>You want to know why customers in the shop don't find the potting soil, although it is on a large sign. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A workshop with the shop team.', why: 'They know where the soil is. That is exactly why they don\'t see the problem.' },
      { text: 'You make the sign larger.', why: 'That is a solution to a question that nobody has answered.' },
      { text: 'A questionnaire with ten questions at the exit.', why: 'People will say that they didn\'t see the sign. Why not, they don\'t know.' },
      { text: 'You stand near it for half an hour and watch where people look and walk.', why: 'You see that the sign hangs above the door and people look at the plants on their right.' }
    ],
      answer: 3
    },
    {
      id: 'asking-what-people-need-2',
      title: 'Good question or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Not so good'],
      items: [
      { text: '"Show me how you did that yesterday"', bucket: 'Good', why: '' },
      { text: '"When does it not work like that?"', bucket: 'Good', why: '' },
      { text: '"What do you do if the card reader fails?"', bucket: 'Good', why: '' },
      { text: '"Would you use an app if it were free?"', bucket: 'Not so good', why: 'Everybody says yes to that.' },
      { text: '"Don\'t you think that the list is annoying?"', bucket: 'Not so good', why: 'You put the answer into their mouth.' },
      { text: '"What do you need?"', bucket: 'Not so good', why: 'Too large. The answer is "nice and big".' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is watching often better than asking?', options: ['It\'s faster', 'It shows what people do without noticing or mentioning it', 'People like it better', 'It costs nothing'], answer: 1, explain: 'But it doesn\'t tell you why. So do both.' },
    { q: 'Which question gives you the most reliable answer?', options: ['"Would you buy this?"', '"Do you like the idea?"', '"How did you do it the last time?"', '"How much would you pay?"'], answer: 2, explain: 'Memories of real events are better than guesses about the future.' },
    { q: 'What is a prototype good for?', options: ['It replaces the interview', 'It shows how much the result will cost', 'People see what you mean, and you see what they misunderstand', 'It proves that the technology works, always'], answer: 2, explain: 'A sketch on paper can be enough.' }
  ],
  project:
  {
    id: 'asking-what-people-need-p',
    title: 'Ask somebody',
    instructions: `<p>Choose a small thing that somebody does regularly: a colleague, a parent, a friend. Packing a school bag, planning a week's meals, booking a room. Find out what this person would need to do it more easily.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five questions that you ask', placeholder: '...', rows: 4 }, { label: '2. What you saw when you watched', placeholder: '...', rows: 4 }, { label: '3. An exception that you didn\'t know about', placeholder: '...', rows: 4 }, { label: '4. Three needs, in the person\'s words. Which one did they not say themselves?', placeholder: '...', rows: 4 }],
    checklist: ['My questions are about something that really happened', 'I watched, at least for ten minutes', 'I repeated what I understood', 'At least one need surprised me'],
    model: `<p><b>My father packs his fishing bag.</b> Questions: Tell me about the last time. What did you look for? What was missing when you got there? When do you pack differently? What do you do first?</p>
<p><b>Watching:</b> He walks four times between the cellar and the car.</p>
<p><b>Exception:</b> When my nephew comes along, he takes a completely different bag.</p>
<p><b>Needs:</b> "I don't want to go down twice." "I want to see what's in there." And the one he didn't say: the lamp is broken in the corner where the bag stands. He packs by feeling.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
