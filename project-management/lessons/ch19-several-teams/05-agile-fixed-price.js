window.LESSONS.push({
  id: 'agile-fixed-price',
  title: 'Agile with a fixed price',
  summary: 'Contracts, scope and trust.',
  sections: [
    {
      heading: 'Two wishes that quarrel',
      html: `
<p>The customer wants to know <b>what it costs</b>. The team wants to <b>learn on the way</b>. A classic fixed-price contract fixes everything: price, date <i>and</i> a list of 80 functions. Then anything learned is a change, and every change is a quarrel.</p>
<p>The solution isn't "no price". It's a question: <b>What may move?</b> If time and money are fixed, scope has to be able to breathe.</p>
`
    },
    {
      heading: 'Five ways',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>How it works</th><th>Good when</th></tr><tr><td><b>Time and material</b></td><td>You pay for hours worked, can stop at any time</td><td>there's a lot of trust</td></tr><tr><td><b>Time and material with a cap</b></td><td>The same, but never more than X</td><td>a budget limit exists</td></tr><tr><td><b>Fixed price per sprint</b></td><td>Price per two weeks, contents ordered by the customer</td><td>the team's known</td></tr><tr><td><b>Fixed price, swappable scope</b></td><td>A new thing in, something of the same size out ("change for free")</td><td>the goal is clear, the way isn't</td></tr><tr><td><b>First phase, then price</b></td><td>Six weeks to find out, then an offer for the rest</td><td>there's a lot of uncertainty</td></tr></table></div>
<p>"Money for nothing" (Jeff Sutherland) adds something clever: if the customer already has enough after 60%, they may stop, and pay 20% of the rest as compensation. Both sides win.</p>
`
    },
    {
      heading: 'What should be in it',
      html: `
<ul><li><b>The goal</b> instead of only a list: "Customers on Mill Lane order and collect".</li><li><b>What the smallest thing is</b> that has to work.</li><li><b>How swapping works,</b> in one sentence: same size, before the sprint, by e-mail.</li><li><b>What "done" means</b> (Lesson 15.8), because that's what's paid for.</li><li><b>When you look at it together,</b> and how both can <b>get out</b>.</li></ul>
<p>For anything large: have it checked by a lawyer. This lesson explains ideas, and isn't legal advice.</p>
`,
      tip: 'Say it openly in the first conversation: "You can have a fixed price, a fixed day, and a fixed list. But only two of them honestly." Whoever still wants all three is buying a risk premium, whether they know it or not.'
    }
  ],
  exercises: [
    {
      id: 'agile-fixed-price-1',
      title: 'All three fixed',
      instructions: `<p>A customer demands a fixed price of $60,000, a fixed date and all 80 functions. Your forecast: 50 to 65 functions. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Sign, and hope.', why: 'And in June there\'ll be two disappointed parties.' },
      { text: '"I\'ll guarantee price, date, and these 40. For the rest: we\'ll take them in your order, and you can swap. You\'ll see every two weeks how far we are."', why: 'Honest, and mostly better than what the others are offering.' },
      { text: 'Offer $95,000, without saying why.', why: 'Then you\'ve sold him the risk in secret. He\'ll take somebody cheaper.' },
      { text: 'Decline.', why: 'Also possible. But perhaps he\'s never heard of a better proposal.' }
    ],
      answer: 1
    },
    {
      id: 'agile-fixed-price-2',
      title: 'The swap clause',
      instructions: `<p>Write the passage of the contract that makes swapping possible, in plain language.</p>`,
      kind: 'doc',
      title: 'How we handle changes',
facts: '<b>Agreed so far</b><ul><li>Fixed price $60,000, ready by 11 June 2027.</li><li>The list has 60 stories, estimated in points.</li><li>Sprints of two weeks. Ida orders the list.</li><li>Rosa is afraid of extra bills. Mina is afraid of wishes in the middle of a sprint.</li></ul>',
parts: [
  { id: 's', label: 'The rule for swapping', rows: 3, need: [[['same size', 'equal size', 'same number', 'as large', 'equally large', 'same points'], 'Something of the same size goes out'], [['no extra', 'free', 'without extra', 'no additional', 'costs nothing', 'price stays'], 'It costs nothing extra']] },
  { id: 'w', label: 'Until when, and by whom?', rows: 2, need: [[['ida'], 'Who decides'], [['before', 'start', 'beginning'], 'Before the sprint, not in the middle of it']] },
  { id: 'm', label: 'And if something is added without anything going out?', rows: 2, need: [[['estimate', 'price', 'offer', 'cost', 'costs'], 'What happens with the price'], [['write', 'written', 'writing', 'e-mail', 'sign', 'agree', 'agreed', 'approves', 'approval'], 'Agreed in writing before work begins']] }
],
      solution: `s: A new wish may be swapped at any time for a story of the same size that has not been begun yet. The price stays at $60,000.
w: Ida decides on it, by the evening before a sprint begins. A running sprint is not changed.
m: Then we make an estimate with a price and a new date. Work begins only when Rosa has agreed in writing.`
    }
  ],
  quiz: [
    { q: 'Price and date are fixed. What has to be able to move so that it stays honest?', options: ['The quality', 'The scope', 'The working hours', 'Nothing'], answer: 1, explain: 'And whoever touches quality pays for it later.' },
    { q: 'What does "change for free" mean?', options: ['All changes are free', 'A new thing comes in, something of the same size that hasn\'t been begun goes out, at the same price', 'The customer may add whatever they like', 'Changes are forbidden'], answer: 1, explain: 'Swap instead of add.' },
    { q: 'There\'s still a lot of uncertainty. Which contract fits?', options: ['A fixed price for everything, today', 'First a short paid phase to find out, then a price', 'None', 'The cheapest'], answer: 1, explain: 'Then the number is more than a guess.' }
  ],
  project:
  {
    id: 'agile-fixed-price-p',
    title: 'Your fair agreement',
    instructions: `<p>Choose something that somebody makes for you, or you for somebody (a kitchen, a website, lessons).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s fixed, what may move?', placeholder: '...', rows: 4 }, { label: '2. The smallest thing that has to work', placeholder: '...', rows: 4 }, { label: '3. How do we swap? One sentence', placeholder: '...', rows: 4 }, { label: '4. How do we both get out if it doesn\'t fit?', placeholder: '...', rows: 4 }],
    checklist: ['At most two of price, date and scope are fixed', 'Both sides would sign', 'There\'s a kind way out'],
    model: `<p><b>Website for my sister's practice.</b> Fixed: $800 and 1 September. Movable: the number of pages.</p>
<p><b>Smallest thing:</b> opening hours, address, phone number, works on the phone.</p>
<p><b>Swapping:</b> "A new page instead of one that hasn't been begun. Tell me by Sunday."</p>
<p><b>Way out:</b> After the first page. If you don't like it, you pay $150 and keep it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
