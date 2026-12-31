window.LESSONS.push({
  id: 'boss-blue',
  title: 'When the boss wants it blue',
  summary: 'Finding the worry behind the request.',
  sections: [
    {
      heading: '"Make it blue"',
      html: `
<p>Grace stands behind Noor's chair. "Can you make it blue? A nice, strong blue." Noor sees three ways: <i>(a)</i> make it blue. <i>(b)</i> explain for ten minutes why teal is right. <i>(c)</i> find out what's behind it.</p>
<p>Grace isn't unreasonable. Grace has seen something, and "blue" is the word for it. <b>A wish is a problem in the clothes of a solution.</b></p>
`
    },
    {
      heading: 'Questions that open the door',
      html: `
<ul><li>"What made you think of it?"</li><li>"What should be different afterwards?"</li><li>"What happens if we leave it as it is?"</li><li>"Whom have you been thinking of?"</li></ul>
<p>And <b>what never helps</b>: "The design rules say ...", "Trust me", rolling your eyes.</p>
`
    },
    {
      heading: 'Three kinds of wishes',
      html: `
<div class="tbl"><table><tr><th>Behind it is ...</th><th>What you do</th></tr><tr><td><b>a real problem</b> ("nobody recognises us")</td><td>solve the problem, perhaps differently</td></tr><tr><td><b>knowledge that you're missing</b> ("the harbour authority demands it")</td><td>say thank you, take it over</td></tr><tr><td><b>taste or fear</b> ("the chairman likes blue")</td><td>show the cost, offer something small</td></tr></table></div>
`
    },
    {
      heading: 'Saying no without saying "no"',
      html: `
<p><b>"Yes, if ..."</b>: "Yes, if we take out the opening times instead." · <b>"Yes, and it costs ..."</b>: "We can do that. It'll take the week that was meant for the error messages. Which is more important to you?" · <b>"Let's try it out"</b>: often quicker than any discussion.</p>
<p>And sometimes, somebody decides differently from you after having heard everything. That's their right, if it's <b>about taste or risk</b>. Write down in two sentences what you advised, and do it well. Stay firm where people are deceived or excluded.</p>
`,
      tip: 'Bring Grace along to a test before you need something. Whoever has seen Henrik fail at the machine no longer talks about blue.'
    }
  ],
  exercises: [
    {
      id: 'boss-blue-1',
      title: 'Problem, knowledge or taste?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A real problem', 'Knowledge that\'s missing', 'Taste'],
      items: [
      { text: '"Customers ring and ask whether we still exist"', bucket: 'A real problem', why: 'Something happened.' },
      { text: '"Our contract says that the town\'s coat of arms has to be on it"', bucket: 'Knowledge that\'s missing', why: 'A fact.' },
      { text: '"I\'d find a sunset nice"', bucket: 'Taste', why: 'A liking.' },
      { text: '"In sunshine, I couldn\'t read anything"', bucket: 'A real problem', why: 'Something happened.' },
      { text: '"My daughter thinks round is better"', bucket: 'Taste', why: 'A liking.' },
      { text: '"From May on, Pier 2 will be called Pier A"', bucket: 'Knowledge that\'s missing', why: 'A fact.' }
    ]
    },
    {
      id: 'boss-blue-2',
      title: '"The start page needs our company history. Quite at the top."',
      instructions: `<p>How do you react?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Nobody reads that."', why: 'Probably true, and unwise.' },
      { text: '"What should people think when they\'ve seen it?"', why: 'Perhaps: "They\'ve been doing this for 60 years, I trust them." One line can do that.' },
      { text: 'Put 400 words at the top', why: 'And the timetable disappears.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '"Make it blue." What do you do first?', options: ['Ask what made the person think of it', 'Make it blue', 'Explain in detail which rules of colour theory speak against it, with three examples'], answer: 0, explain: 'There\'s nearly always a worry behind a wish.' },
    { q: 'What does "Yes, and it costs ..." achieve?', options: ['It frightens off the person who asked', 'It shows the price, and the other person decides with you', 'It makes sure that you can write a higher bill at the end of the month without a quarrel'], answer: 1, explain: '"It\'ll take the week for the error messages."' },
    { q: 'The management decides differently from you on a question of taste. What now?', options: ['Secretly do it your way', 'Hand in your notice, because otherwise nobody will ever take you seriously again as a designer', 'Note briefly what you advised, and then do it well'], answer: 2, explain: 'But stay firm if people are deceived or excluded.' }
  ],
  project:
  {
    id: 'boss-blue-p',
    title: 'From the wish to the worry',
    instructions: `<p>Take three wishes, from your life or thought up.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Wish 1, possible worry behind it, your question', placeholder: '...', rows: 4 }, { label: 'Wish 2, possible worry behind it, your question', placeholder: '...', rows: 4 }, { label: 'Wish 3, possible worry behind it, your question', placeholder: '...', rows: 4 }, { label: 'One "Yes, if ..." and one "Yes, and it costs ..."', placeholder: '...', rows: 4 }, { label: 'Where would you stay firm, even against the boss?', placeholder: '...', rows: 4 }],
    checklist: ['None of my questions begins with "But"'],
    model: `<p><b>1. "Put a siren in the app."</b> Worry: it'll be forgotten again. "When did it go wrong last time?"</p>
<p><b>2. "Everybody should see who forgot."</b> Worry: I do most of it. "How would you notice that it's fair?"</p>
<p><b>3. "Make it pink."</b> Taste. "Gladly for the glass bin, that hasn't got a colour yet."</p>
<p><b>Yes, if</b> we take out the statistics. <b>Yes, and it costs</b> the swapping until March.</p>
<p><b>Firm:</b> no public list of who forgot something.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
