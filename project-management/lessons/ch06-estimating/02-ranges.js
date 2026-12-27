window.LESSONS.push({
  id: 'ranges',
  title: 'Ranges, not single numbers',
  summary: 'How uncertainty shrinks as you learn more, and how to give a number that isn\'t a lie.',
  sections: [
    {
      heading: '"Five weeks" is almost never true',
      html: `
<p>If you say "five weeks", the chance that it takes <i>exactly</i> five weeks is close to zero. What you mean is: "probably between four and eight, and I would bet on five." So say that. A range isn't cowardly. It contains more truth than a single number.</p>
<p>> Kitchen: 4 to 8 weeks. It depends mostly on when the extractor arrives. I'll know that on Friday.</p>
<p>Look what's in it: the range, <b>what it depends on</b>, and <b>when you will know more</b>. With these three, the other person can work.</p>
`
    },
    {
      heading: 'The cone',
      html: `
<p>At the very beginning, a café may cost $60,000 or $150,000. Nobody knows. With the drawings it's $80,000 to $110,000. With the offers from the companies on the table it's $87,000 to $94,000. Each piece of information makes the range narrower. This is called the <b>cone of uncertainty</b>.</p>
<p>Two things follow from it:</p>
<ul><li><b>Don't demand an exact number too early.</b> You get one, but it's invented.</li><li><b>The cone doesn't get narrower by waiting.</b> It gets narrower by finding out: asking for prices, trying things, deciding. If after two months you still have the same range, nobody has learned anything.</li></ul>
`
    },
    {
      heading: 'How wide?',
      html: `
<p>A useful range is one in which you would be right in about <b>eight of ten cases</b>. Too narrow, and you are wrong half of the time. Too wide ("between one day and one year"), and nobody can do anything with it. If yours gets very wide, that's no disgrace. It's a message: here is something we should find out first.</p>
`,
      tip: 'If somebody says "I don\'t want a range, I want a number", give them the upper end as the number and the range as an explanation.'
    }
  ],
  exercises: [
    {
      id: 'ranges-1',
      title: 'A number for the bank',
      instructions: `<p>In January, the bank wants to know what the café costs. There is only a sketch. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We can\'t say anything yet."', why: 'You can. Cafés of this size cost something.' },
      { text: '"Between $75,000 and $115,000, judging by three similar buildings. On 20 February, when we have the offers, it will be plus or minus 5%."', why: 'A range, where it comes from, and when it gets narrower.' },
      { text: '"At most $115,000."', why: 'Now you have made a promise that nobody can keep in January.' },
      { text: '"$90,000."', why: 'Exactly, and invented.' }
    ],
      answer: 1
    },
    {
      id: 'ranges-2',
      title: 'What makes the range narrower?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Narrower', 'Doesn\'t help'],
      items: [
      { text: 'Getting three offers in writing', bucket: 'Narrower', why: '' },
      { text: 'Digging a test hole in the garden', bucket: 'Narrower', why: '' },
      { text: 'Deciding: 30 seats, not "30 to 40"', bucket: 'Narrower', why: '' },
      { text: 'Trying out the ordering page with five customers', bucket: 'Narrower', why: '' },
      { text: 'Waiting for a month', bucket: 'Doesn\'t help', why: '' },
      { text: 'Asking everybody to estimate more carefully', bucket: 'Doesn\'t help', why: '' },
      { text: 'Writing the number with two decimal places', bucket: 'Doesn\'t help', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What belongs to a good range?', options: ['A decimal place', 'What it depends on, and when you will know more', 'An apology', 'The average'], answer: 1, explain: 'Then the listener can plan and knows when to ask again.' },
    { q: 'What makes the cone of uncertainty narrower?', options: ['Time', 'Experience alone', 'Finding something out, and deciding', 'A better tool'], answer: 2, explain: 'Two months of waiting change nothing.' },
    { q: 'Your range is "2 to 20 weeks". What does that tell you?', options: ['You can\'t estimate', 'You should say 11', 'There is something large that you don\'t know, and you should find it out first', 'The project is impossible'], answer: 2, explain: 'A wide range is a signpost.' }
  ],
  project:
  {
    id: 'ranges-p',
    title: 'Three ranges',
    instructions: `<p>Give ranges for three things in the app test, or in a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many orders will there be in the first month?', placeholder: 'From ... to ...', rows: 4 }, { label: '2. How long will Mina need for the first version?', placeholder: 'From ... to ... It depends on ...', rows: 4 }, { label: '3. What will the whole thing cost?', placeholder: '...', rows: 4 }, { label: '4. For each one: what would you have to find out to make it narrower?', placeholder: '...', rows: 4 }],
    checklist: ['I would be right in about 8 of 10 cases', 'I say what it depends on', 'I say when I will know more', 'Something can be found out this week'],
    model: `<p><b>Orders:</b> 40 to 200 in the first month. It depends on whether the people at the till point it out. After the first Saturday I'll know more.</p>
<p><b>First version:</b> 3 to 6 weeks. It depends on whether we get the stock figures from the till system automatically or type them in. Mina tries it for one day on Tuesday.</p>
<p><b>Cost:</b> $6,500 to $9,500. Limit: $8,000. So we have to talk about what gives way if it gets tight.</p>
<p><b>Narrower:</b> Mina's day on Tuesday. It turns two of the three ranges into smaller ones.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
