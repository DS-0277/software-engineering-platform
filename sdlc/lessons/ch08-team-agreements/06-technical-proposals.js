window.LESSONS.push({
  id: 'technical-proposals',
  title: 'Technical proposals',
  summary: 'Design proposals (RFCs), and asking to buy a tool.',
  sections: [
    {
      heading: 'Ask first, build second',
      html: `
<p>You have an idea for how photos could be stored. You could build it and show the result in two weeks. Then the others can only nod or make you sad.</p>
<p>Or you write a page before that and ask for opinions. This is called an <b>RFC</b>, a "request for comments". (The name comes from the people who built the internet. They wrote "request for comments" on their suggestions since 1969, and the most important rules of the internet are still called that.)</p>
<p>What's in it:</p>
<ol><li><b>What's it about?</b> Three sentences</li><li><b>What do we want to reach, and what not?</b></li><li><b>The suggestion</b>, with a picture</li><li><b>What else we thought of</b>, and why not</li><li><b>What could go wrong?</b></li><li><b>Open questions</b>, and <b>until when</b> you'd like answers</li></ol>
<p>If it's decided, it becomes a short <b>decision record</b> (Lesson 3.9). The RFC is the talk, the record is the result.</p>
`
    },
    {
      heading: 'Asking to buy a tool',
      html: `
<p>A tool for $29 a month isn't expensive. Six people, three years: about $6,300. And then there are the data in it. So ask five questions:</p>
<ul><li>Which problem does it solve, and how do we do it today?</li><li>What does it cost for <b>all of us, over three years</b>?</li><li>Which data go into it? Is there a data agreement? (Lesson 7.7)</li><li>How do we get out again?</li><li><b>Who looks after it?</b> And which old tool goes instead?</li></ul>
<p>Try it with one person for two weeks before you buy it for six.</p>
`,
      tip: 'Send an RFC to three people first, not to thirty. Early on you need objections, not votes.'
    }
  ],
  exercises: [
    {
      id: 'technical-proposals-1',
      title: 'Silence',
      instructions: `<p>Your RFC has been in the channel for a week. No comment. What does that mean?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing yet. Ask two people directly: "Which part worries you most?" And say: "On Friday I\'ll decide it like this if nobody objects."', why: 'A direct question, and a date.' },
      { text: 'RFCs don\'t work for us.', why: 'They do, if you invite people.' },
      { text: 'Everybody agrees.', why: 'Or nobody has read it.' },
      { text: 'The idea is bad.', why: 'Then somebody would have written that.' }
    ],
      answer: 0,
      explain: 'Silence isn\'t an answer. Ask a person, and name a date.'
    },
    {
      id: 'technical-proposals-2',
      title: 'RFC, decision record or just do it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['RFC', 'Decision record', 'Just do it'],
      items: [
      { text: 'How do the phone app and the server talk to each other?', bucket: 'RFC', why: 'Touches several people and lasts for years.' },
      { text: '"On 5 February we decided on object storage, because ..."', bucket: 'Decision record', why: 'It\'s decided, and written down.' },
      { text: 'A clearer name for a variable', bucket: 'Just do it', why: 'Changed back in a minute.' },
      { text: 'We want to change the sign-in for all customers', bucket: 'RFC', why: 'Great effect. Ask first.' },
      { text: 'Correcting a typing mistake in the help text', bucket: 'Just do it', why: 'Please don\'t write a paper about it.' },
      { text: '"We stay with PostgreSQL. Looked at: MySQL, MongoDB"', bucket: 'Decision record', why: 'So that nobody asks again in a year.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an RFC?', options: ['A written suggestion that asks others for their opinion before it\'s built', 'A finished rule', 'An error message'], answer: 0, explain: '"Request for comments" is meant literally.' },
    { q: 'What comes out of an RFC at the end?', options: ['Nothing', 'A short decision record', 'A contract with the client'], answer: 1, explain: 'The RFC is the talk, the record is the result.' },
    { q: 'A tool costs $29 a month per person. What do you work out?', options: ['$29', '$348', 'The price for everybody over several years, plus the time for looking after it'], answer: 2, explain: 'Small prices are multiplied by people and months.' }
  ],
  project:
  {
    id: 'technical-proposals-p',
    title: 'Your RFC',
    instructions: `<p>Write a request for comments about something that touches others as well.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s it about, in three sentences?', placeholder: '...', rows: 4 }, { label: '2. What do you want to reach, and what not?', placeholder: '...', rows: 4 }, { label: '3. The suggestion', placeholder: '...', rows: 4 }, { label: '4. Two other ways, and why not', placeholder: '...', rows: 4 }, { label: '5. Open questions, and until when?', placeholder: '...', rows: 4 }],
    checklist: ['The other ways are described fairly', 'There\'s a real question in it', 'There\'s a date'],
    model: `<p><b>About:</b> We share passwords in the family by message. When a phone is lost, all of them are out.</p>
<p><b>Goal:</b> one safe place for shared passwords. <b>Not:</b> changing everybody's private ones.</p>
<p><b>Suggestion:</b> a password manager for families, $4 a month.</p>
<p><b>Others:</b> a notebook in the drawer: safe from the internet, but not there on holiday. As now: free, until it goes wrong.</p>
<p><b>Open:</b> will Grandpa manage it? What if one of us forgets the main password? Answers by Sunday lunch.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
