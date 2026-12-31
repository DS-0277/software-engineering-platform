window.LESSONS.push({
  id: 'need-to-know',
  title: 'What do we need to know?',
  summary: 'Opinions, guesses and facts, and how to turn them into good questions.',
  sections: [
    {
      heading: 'Everybody knows something',
      html: `
<p>On Monday, Grace, Priya, Theo and Bea sit around one table. Each sentence sounds equally certain:</p>
<ul><li>"Older people don't use the app."</li><li>"46 of 100 finish their booking."</li><li>"Passengers want a loyalty card."</li></ul>
<p>The second one is a <b>fact</b>: somebody counted. The other two are <b>guesses</b>. They may be right! But nobody has checked. If you build on them, you may be building on sand.</p>
<p>Mai Sok, the researcher, writes everything on notes and sorts them into three piles. Every project should begin like that.</p>
`
    },
    {
      heading: 'Which guess is dangerous?',
      html: `
<p>You can't check everything. For each guess, ask two questions:</p>
<ol><li><b>How bad is it if it's wrong?</b> "People like teal" is harmless. "Everybody has a connection at the pier" sinks the whole app.</li><li><b>How little do we know?</b></li></ol>
<p>What's important and unknown comes first. That's all there is to it, and it takes twenty minutes.</p>
`
    },
    {
      heading: 'Turn a guess into a question',
      html: `
<p>A good research question asks about <b>people and what they do</b>, not about your solution:</p>
<div class="tbl"><table><tr><th>Guess</th><th>Weak question</th><th>Good question</th></tr><tr><td>They want a loyalty card</td><td>Would you like a loyalty card?</td><td>How do regular passengers pay today, and what bothers them?</td></tr><tr><td>Families book at home</td><td>Do you book at home?</td><td>When and where do families decide on a day trip?</td></tr><tr><td>The app is too complicated</td><td>Is the app complicated?</td><td>Where do people get stuck when buying a ticket?</td></tr></table></div>
<p>You don't put the good question to the passengers in these words. It's the question that <b>you</b> want to answer. How you ask is the subject of the next chapter.</p>
`,
      tip: 'Three questions per round of research are plenty. With ten, you answer none of them properly.'
    }
  ],
  exercises: [
    {
      id: 'need-to-know-1',
      title: 'Which question first?',
      instructions: `<p>You have one week. Which question do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Do passengers like our company?', why: 'And if so? The answer helps nobody to decide anything.' },
      { text: 'Which shade of teal do passengers prefer?', why: 'Whatever comes out, hardly anything changes.' },
      { text: 'What do passengers do between waking up and the pier on a windy day?', why: 'Nobody knows it, 40 calls a day depend on it, and it decides what you build.' }
    ],
      answer: 2
    },
    {
      id: 'need-to-know-2',
      title: 'From opinion to question',
      instructions: `<p>Three opinions from the meeting. Turn each into a question about what people do, without a solution in it.</p>`,
      kind: 'doc',
      title: 'Research questions',
facts: '<ul><li>"People need push messages about the weather."</li><li>"Tourists don\'t understand our prices."</li><li>"Nobody uses the ticket machine because it\'s ugly."</li></ul>',
parts: [
  { id: 'push', label: 'About the weather', rows: 2, need: [[['how', 'what', 'when', 'where'], 'An open question word'], [{ not: ['push', 'message', 'messages', 'notification', 'app'] }, 'No solution in it'], [function (t) { return /\?/.test(t); }, 'A question mark']] },
  { id: 'price', label: 'About the prices', rows: 2, need: [[['how', 'what', 'when', 'where', 'which'], 'An open question word'], [['price', 'pay', 'cost', 'ticket'], 'It\'s about paying or tickets'], [function (t) { return /\?/.test(t); }, 'A question mark']] },
  { id: 'machine', label: 'About the machine', rows: 2, need: [[['how', 'what', 'when', 'where', 'who', 'why'], 'An open question word'], [{ not: ['ugly', 'design'] }, 'The guess about the reason is gone'], [function (t) { return /\?/.test(t); }, 'A question mark']] }
],
check: ['I could answer each question by watching or listening'],
      hint: 'Ask what people do today: "How do passengers find out ...?"',
      solution: `push: How do passengers find out today whether their ferry sails, and when?
price: What do first-time visitors look at before they decide on a ticket, and where do they hesitate?
machine: Who uses the ticket machine, who walks past it, and what do they do instead?`
    }
  ],
  quiz: [
    { q: 'What makes a sentence a fact?', options: ['The managing director said it', 'Somebody counted or saw it, and you can check', 'Everybody in the meeting agrees with it, without exception'], answer: 1, explain: 'Agreement is pleasant. It isn\'t evidence.' },
    { q: 'Which guess do you check first?', options: ['The one that\'s easiest to check', 'The one that came up first', 'Unknown, and bad if it\'s wrong'], answer: 2, explain: 'Everything else may wait or never be checked at all.' },
    { q: '"Would you like a loyalty card?" Why is that a weak research question?', options: ['It asks about a solution instead of the life of the people', 'It\'s too short', 'People don\'t know what loyalty cards are'], answer: 0, explain: 'Most will say "yes, why not". You learn nothing from it.' }
  ],
  project:
  {
    id: 'need-to-know-p',
    title: 'Your three piles',
    instructions: `<p>Take a plan you have, private or at work, and sort what you believe about it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The plan', placeholder: '...', rows: 4 }, { label: 'Facts: what has been counted or seen?', placeholder: '...', rows: 4 }, { label: 'Guesses: what do you believe without having checked?', placeholder: '...', rows: 4 }, { label: 'The most dangerous guess: what happens if it\'s wrong?', placeholder: '...', rows: 4 }, { label: 'A question about people\'s behaviour that would check it', placeholder: '...', rows: 4 }],
    checklist: ['Each fact has a source', 'My question contains no solution'],
    model: `<p><b>A flea market in our street in May.</b></p>
<p><i>Facts:</i> last year, 41 households took part in the summer party. The street may be closed on Sundays, says the town.</p>
<p><i>Guesses:</i> people have things to sell. They'd rather sell than give away. May is dry.</p>
<p><i>Most dangerous:</i> that anybody will come to buy. If not, 40 people sit at tables and look at each other.</p>
<p><i>Question:</i> where did people who live nearby last go to a flea market, and how did they hear about it?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
