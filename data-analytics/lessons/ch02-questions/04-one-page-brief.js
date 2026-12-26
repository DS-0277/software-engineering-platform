window.LESSONS.push({
  id: 'one-page-brief',
  title: 'The one-page brief',
  summary: 'Question, definitions, deadline and what is left out, on one page that everybody has agreed to.',
  sections: [
    {
      heading: 'Before you start, write it down',
      html: `
<p>You have asked, sharpened and split the question. Now put it on one page and send it to the person who asked. Two minutes of reading save two weeks of misunderstanding.</p>
<p>A brief has seven parts:</p>
<ol><li><b>Decision.</b> What will be decided, by whom, and when?</li><li><b>Question.</b> One sentence, with all five gaps filled.</li><li><b>Definitions.</b> What counts as a sale, a customer, a month?</li><li><b>Data.</b> Which tables, from when to when, and what is known to be wrong with them?</li><li><b>Not included.</b> What you will not look at.</li><li><b>Result.</b> A message of ten lines? A dashboard? By when?</li><li><b>Done when.</b> How do both of you see that it is finished?</li></ol>
`
    },
    {
      heading: 'The part that people forget',
      html: `
<p>"Not included" is the shortest and most valuable part. Without it, every analysis grows. Someone looks at the shops and asks: "And online? And last Christmas? And by customer age?" All good questions, all for next time.</p>
<p>Write it kindly: "Not in this round: Online, products under $5, reasons why people didn't buy. If you need one of these for the decision, tell me now."</p>
<p>The same goes for definitions. If the brief says "sales without returns and after discounts", nobody can say afterwards that the number is wrong. They can only say that they would have liked another one.</p>
`
    },
    {
      heading: 'A brief is allowed to change',
      html: `
<p>Sometimes the data shows on day two that the question was the wrong one. Then don't stretch the old one. Write a new sentence, send it, and say what has changed: "Orders without a town turned out to be half of all orders. So I can compare shops, but not towns. Is that still useful for you?"</p>
<p>You find a template for this in every company. If there is none, the seven lines above are your template.</p>
`,
      tip: 'Send the brief as text in the message itself, not as an attachment. Then people really read it.'
    }
  ],
  exercises: [
    {
      id: 'one-page-brief-1',
      title: 'Which definition belongs in the brief?',
      instructions: `<p>The question is: "How many customers did we win back this spring?" Which sentence do you put under Definitions?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Won back: at least one order from March to May 2026, after 12 months or more without any.', why: 'Somebody else would get the same number with this sentence.' },
      { text: 'See the table customers.', why: 'The table doesn\'t know what you mean by winning back.' },
      { text: 'A customer is a person who is important to us.', why: 'Friendly, but nobody can count it.' },
      { text: 'Won back means what it always means.', why: 'Everybody has another "always".' }
    ],
      answer: 0
    },
    {
      id: 'one-page-brief-2',
      title: 'Which part of the brief?',
      instructions: `<p>Where does each sentence go?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Decision', 'Definitions', 'Data', 'Not included', 'Result', 'Done when'],
      items: [
      { text: 'Rosa chooses on 15 July between a third parcel company and a pick-up point', bucket: 'Decision', why: 'Who, when, what.' },
      { text: 'Late means that the parcel arrived more than 4 days after the order', bucket: 'Definitions', why: 'Now "late" can be counted.' },
      { text: 'orders from January 2025 on; before that, the delivery day wasn\'t recorded', bucket: 'Data', why: 'Tables, period, known gaps.' },
      { text: 'Damaged parcels, and the reasons of the parcel company', bucket: 'Not included', why: 'Said early, so nobody is disappointed.' },
      { text: 'Ten lines by e-mail and one chart, by 10 July', bucket: 'Result', why: 'Form and date.' },
      { text: 'We know for each town how many of 100 parcels were late, and what the three worst have in common', bucket: 'Done when', why: 'Both sides can see when this is reached.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which part of a brief keeps the work from growing?', options: ['The decision', 'The data', '"Not included"', 'The name of the author'], answer: 2, explain: 'It says early and kindly what won\'t be looked at. Then new wishes are new requests.' },
    { q: 'Half of the orders have no town, but the question compares towns. What do you do?', options: ['Leave the empty ones out without a word', 'Guess the towns', 'Tell the person now, and suggest a question that the data can answer', 'Finish the report and mention it at the end'], answer: 2, explain: 'The brief is allowed to change, but both sides have to know.' },
    { q: 'When is a definition good enough?', options: ['When it sounds professional', 'When another person would get the same number with it', 'When it is shorter than one line', 'When the boss has signed it'], answer: 1, explain: 'That is the test for every definition, from "customer" to "late".' }
  ],
  project:
  {
    id: 'one-page-brief-p',
    title: 'Your first brief',
    instructions: `<p>Write the brief for this request from Omar: <b>"I have the feeling that we throw away too many ferns in summer. Can you look into it? The new contract with the supplier must be signed by the end of July."</b></p>
<p>The company has a table <code>stock</code> with the number of pieces of every product at the end of each month, and <code>order_lines</code> with everything that was sold. Deliveries are only on paper.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Decision and date', placeholder: 'Omar decides ...', rows: 4 }, { label: 'The question in one sentence', placeholder: 'Measure, what, time, comparison', rows: 4 }, { label: 'Definitions', placeholder: '"Thrown away" means ...', rows: 4 }, { label: 'Data, and what is wrong with it', placeholder: '...', rows: 4 }, { label: 'Not included', placeholder: '...', rows: 4 }, { label: 'Result, and done when', placeholder: '...', rows: 4 }],
    checklist: ['The decision and its date are at the top', 'The question names product, period and comparison', '"Thrown away" is defined so that it can be calculated', 'I noticed that the deliveries are missing in the data', 'I say what I will not look at', 'Omar can see when I am finished'],
    model: `<p><b>Decision.</b> Omar signs the new contract by 31 July and decides how many Boston ferns come per month.</p>
<p><b>Question.</b> Of all Boston ferns delivered from June to August 2025, which share was neither sold nor still there at the end of the month, compared with March to May 2025?</p>
<p><b>Definitions.</b> Thrown away = stock at the end of last month + deliveries − sold − stock at the end of this month. Returned plants count as thrown away.</p>
<p><b>Data.</b> <code>stock</code> and <code>order_lines</code> for March to August 2025. Deliveries are only on paper: I need the delivery notes of these six months from Omar by Friday, otherwise the share can't be worked out.</p>
<p><b>Not included.</b> Other houseplants, the reasons why ferns die, differences between the shops, since stock isn't recorded per shop.</p>
<p><b>Result.</b> Five lines and one chart by 14 July. <b>Done when</b> Omar can write a number of ferns per month into the contract, and knows how sure we are.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
