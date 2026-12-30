window.LESSONS.push({
  id: 'data-model',
  title: 'A data model to agree on',
  summary: 'Before code: things, links and rules on one page.',
  sections: [
    {
      heading: 'Code can be thrown away, data can\'t',
      html: `
<p>An agent has rewritten a page in five minutes. But if 2,000 orders are stored in the wrong form, you've got a different kind of problem. So for data, the order is the other way round: <b>first agree, then build.</b></p>
<p>The model fits on one page, and it doesn't need code:</p>
<ul><li><b>Things:</b> stall, product, order, order line, customer</li><li><b>Links:</b> a stall <i>has many</i> products. An order <i>has many</i> lines</li><li><b>Rules:</b> a price is whole cents. A phone number is text. An order belongs to exactly one market day</li><li><b>Numbers:</b> how many are there? 12 stalls, 300 products, 200 orders a week</li></ul>
`
    },
    {
      heading: 'Questions that an agent asks you',
      html: `
<p>Have it ask before it draws: "Ask me five questions about the data before you suggest a model." They're usually good:</p>
<p>> Can an order contain things from several stalls? What happens to old orders if the price changes? May a product vanish that's been ordered? Is a customer the same person with two phone numbers?</p>
<p>The second one is the classic. If an order line only points to the product, <b>the price of last month's order changes when Abel raises his prices.</b> So the price at the time gets saved along with it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'data-model-1',
      title: 'The model on one page',
      instructions: `<p>Write down the data model for orders. Mara has to understand it, and so does the agent.</p>`,
      kind: 'doc',
      title: 'docs/data.md',
facts: '<b>What Mara says</b><ul><li>"An order can have bread from Abel and cheese from Tomas in it"</li><li>"If Abel gets more expensive, the old orders stay as they were!"</li><li>"Cheese is by the gram, bread by the piece"</li><li>"Customers only have a phone number and a name"</li></ul>',
parts: [
  { id: 'things', label: 'Things', rows: 3, need: [[['stall'], 'Stalls'], [['product'], 'Products'], [['line'], 'The lines of an order']] },
  { id: 'links', label: 'Links', rows: 3, need: [[['has many', 'several', 'belongs to', 'each', 'many'], 'Who has how many of what?'], [['order'], 'The order in the middle']] },
  { id: 'rules', label: 'Rules', rows: 4, need: [[['cent'], 'Amounts'], [['at the time', 'when it was ordered', 'price of that', 'copied', 'price is saved', 'moment', 'saves the price'], 'What happens with old prices?'], [['gram'], 'Quantities'], [['text'], 'Phone numbers']] },
  { id: 'open', label: 'Open questions', rows: 2, need: [[['?'], 'At least one real question']] }],
      solution: `things: Stall, product, customer, order, order line, market day.
links: A stall has many products. An order belongs to one customer and one market day, and has many lines. Each line belongs to one product, and so also to a stall.
rules: Amounts are whole cents. Quantities are whole numbers: pieces, or grams for things sold by weight.
+ Each line saves the price at the time of ordering. A new price never changes old orders.
+ Phone numbers are text, with the zero.
open: How long do we keep orders? What happens to the lines if a stall gives up?`
    }
  ],
  quiz: [
    { q: 'Why does the data model come before the code?', options: ['Code is quickly rewritten, stored data isn\'t', 'Because agents are bad at code', 'Because it\'s shorter'], answer: 0, explain: 'That\'s why you agree here first.' },
    { q: 'Abel raises the price. What should happen to last month\'s orders?', options: ['They get the new price, so that all the numbers fit together', 'Nothing: the price at the time was saved with them', 'They get deleted'], answer: 1, explain: 'Otherwise, old bills change.' },
    { q: 'What\'s a good first step with the agent?', options: ['"Create all the tables that a shop like this normally needs, please"', '"Choose the best database"', '"Ask me five questions about the data before you suggest a model"'], answer: 2, explain: 'The questions are worth more than the first draft.' }
  ],
  project:
  {
    id: 'data-model-p',
    title: 'Your model',
    instructions: `<p>Write down the data model of your project on one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Things, with a rough number', placeholder: '...', rows: 4 }, { label: '2. Links in words', placeholder: '...', rows: 4 }, { label: '3. Rules', placeholder: '...', rows: 4 }, { label: '4. What happens to old entries if something changes?', placeholder: '...', rows: 4 }, { label: '5. Which question did the agent ask that you hadn\'t thought of?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody without programming knowledge has read it and corrected something'],
    model: `<p><b>Things:</b> concert (143), piece (900), singer (60), poster.</p>
<p><b>Links:</b> a concert has many pieces, a piece can turn up in many concerts.</p>
<p><b>Rules:</b> the time is the beginning. The place is text, because halls get renamed.</p>
<p><b>Old ones:</b> if a hall is renamed, the old poster still says the old name.</p>
<p><b>Question:</b> "Can one piece be sung twice in a concert?" Yes! As an encore.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
