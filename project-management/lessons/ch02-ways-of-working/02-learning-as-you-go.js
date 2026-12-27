window.LESSONS.push({
  id: 'learning-as-you-go',
  title: 'Learning as you go',
  summary: 'Iterations and increments: build a little, show it, learn, and go on from there.',
  sections: [
    {
      heading: 'Nobody knows what the app should do',
      html: `
<p>Rosa wants an ordering app. Ask ten customers what it should do, and you get fifteen answers, and most of them turn out to be wrong once people have it in their hands. You could write a 60-page plan. It would be 60 pages of guesses.</p>
<p>So you turn it around: build a small piece that works, give it to real people, watch, and decide then what comes next. This is the <b>adaptive</b> way. What you learn changes the plan, and that is not a failure but the purpose.</p>
`
    },
    {
      heading: 'Iterations and increments',
      html: `
<p>Two words that are often mixed up:</p>
<ul><li><b>Increment:</b> you add a piece. First the list of plants, then the payment, then the messages. After each step there is <i>more</i> of it.</li><li><b>Iteration:</b> you go round again and make the same thing <i>better</i>. The list of plants was confusing, so you do it again with pictures.</li></ul>
<p>Good teams do both. Only adding pieces gives you a large app that nobody likes. Only improving gives you a perfect list of plants that nobody can order from.</p>
`
    },
    {
      heading: 'Useful from the first piece on',
      html: `
<p>Each piece should help somebody, even if only a little. Not "first the database, then the screens, then the payment", because that helps nobody until month four. Better: "In the first version you can order three plants and pay in the shop." It isn't much. But on the first Saturday you find out that people want to know <i>when</i> they can collect their order, and nobody had thought of that.</p>
<p><b>It is good at</b> new ideas, software, texts, services: things that can be changed cheaply and where people only know what they want when they see it.</p>
<p><b>It costs you</b> certainty. On the first day you can't say what exactly will exist in six months. You can say how much money and time go in, what you want to achieve, and when people will see something.</p>
`,
      tip: 'Ask of every first version: "What will we know afterwards that we don\'t know now?" If the answer is "nothing", it is just a small version, not a learning step.'
    }
  ],
  exercises: [
    {
      id: 'learning-as-you-go-1',
      title: 'The first version',
      instructions: `<p>Four ideas for the first version of the app, each two weeks of work. Which one teaches you most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The database for all plants of all shops.', why: 'Nobody can see it. After two weeks you know that your database works.' },
      { text: 'One shop, 20 plants, order by phone, pay when you collect.', why: 'People really use it, and you see what they do, not what they say.' },
      { text: 'An app with all functions, but only for you to test.', why: 'Two weeks won\'t be enough, and you aren\'t the customer.' },
      { text: 'The complete design of all 40 screens, without functions.', why: 'You learn what people say about pictures. That is something, but nobody orders anything.' }
    ],
      answer: 1
    },
    {
      id: 'learning-as-you-go-2',
      title: 'Increment or iteration?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Increment (adds a piece)', 'Iteration (makes it better)'],
      items: [
      { text: 'After ordering, customers can now pay in the app', bucket: 'Increment (adds a piece)', why: '' },
      { text: 'A second shop joins', bucket: 'Increment (adds a piece)', why: '' },
      { text: 'The app sends a message when the order is ready', bucket: 'Increment (adds a piece)', why: '' },
      { text: 'The confusing plant list gets pictures and a search', bucket: 'Iteration (makes it better)', why: '' },
      { text: 'Paying takes two steps instead of five', bucket: 'Iteration (makes it better)', why: '' },
      { text: 'The message now says at which counter the order is waiting', bucket: 'Iteration (makes it better)', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an increment?', options: ['A meeting at the end of a round', 'A finished piece that adds to what is there', 'A correction of a mistake', 'A new version of the plan'], answer: 1, explain: 'After an increment there is more that works. After an iteration, the same thing works better.' },
    { q: 'Why should even the first piece help somebody?', options: ['Because it looks good in reports', 'Because only real use shows what people need', 'Because customers pay for it at once', 'Because the team would be bored otherwise'], answer: 1, explain: 'And if the project has to stop early, something useful remains.' },
    { q: 'What can\'t you promise on the first day of an adaptive project?', options: ['When people will see the first piece', 'How much money goes in', 'Exactly which functions will exist in six months', 'What you want to achieve'], answer: 2, explain: 'Money, dates and goals can be fixed. The way there stays open.' }
  ],
  project:
  {
    id: 'learning-as-you-go-p',
    title: 'Three versions of a newsletter',
    instructions: `<p>Fern & Field has no newsletter yet. Ida wants one with plant tips, offers and events. Instead of planning it for three months, plan three versions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The very first version: what is in it, who gets it, how much work is it?', placeholder: '...', rows: 4 }, { label: '2. What do you want to learn from it, and how will you see it?', placeholder: '...', rows: 4 }, { label: '3. The second version, if people like it', placeholder: '...', rows: 4 }, { label: '4. The second version, if hardly anyone reads it', placeholder: '...', rows: 4 }],
    checklist: ['The first version is finished within two weeks', 'Real readers get it, not only colleagues', 'I say what I look at to find out whether it works', 'The second version depends on what I learned'],
    model: `<p><b>First version:</b> One plain mail with one plant tip and one offer, to the 200 customers with a loyalty card on Mill Lane. Two days of work.</p>
<p><b>Learn:</b> Do people open it, and does anybody come with the offer? We count the offers at the till.</p>
<p><b>If they like it:</b> All shops, every two weeks, and we ask which tips they want.</p>
<p><b>If hardly anyone reads it:</b> Not a nicer design, but the question why. We call five customers. Perhaps a note at the till is better than any mail.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
