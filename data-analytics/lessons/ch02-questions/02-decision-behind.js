window.LESSONS.push({
  id: 'decision-behind',
  title: 'What would you do with the answer?',
  summary: 'Finding the decision behind a request, and saying no to work that nobody will use.',
  sections: [
    {
      heading: 'The most useful question you own',
      html: `
<p>Milo writes: "I need the sales of every product per week, for the last two years." That is 37 products times 130 weeks. You could build it in an hour, and nobody would read it.</p>
<p>So you ask: <b>"What will you do with it?"</b> Milo: "I have to choose ten products for the small table by the door." Now the job is something else: a list of ten names, sorted by how often people buy them without planning to. It takes twenty minutes, and it will be used tomorrow.</p>
<p>People ask for data, but they need a decision. They describe the table that they think would help. You know better what the data can do.</p>
`
    },
    {
      heading: 'How to ask without sounding rude',
      html: `
<p>"Why do you need that?" sounds like a customs officer. These work better:</p>
<ul><li>"Happy to. What are you deciding with it? Then I can leave out what you don't need."</li><li>"If the number is high, what would you do? And if it's low?"</li><li>"When does the decision have to be made?"</li><li>"What do you expect to see?"</li></ul>
<p>The second is the strongest. If both answers lead to the same action, the number doesn't matter, and both of you save the time. The last one is a gift: if somebody expects 10% and you find 40%, you know that you have to check twice, and explain well.</p>
`
    },
    {
      heading: 'Saying no, and saying "not like this"',
      html: `
<p>Not every request is worth the work. Three kinds of answer help:</p>
<ol><li><b>The smaller version.</b> "I can't do all products by Friday, but I can do the ten best. Would that be enough for the decision?"</li><li><b>The trade.</b> "I can do it this week. Then the report for Tess moves to next week. Is that all right for both of you?"</li><li><b>The honest no.</b> "We don't record why people leave the shop without buying. No analysis will find it. We could ask them for two Saturdays."</li></ol>
<p>An honest no with a suggestion behind it builds more trust than ten tables.</p>
`,
      tip: 'Keep a list of requests with three columns: who, what for, by when. If the second column is empty, don\'t start yet.'
    }
  ],
  exercises: [
    {
      id: 'decision-behind-1',
      title: '"Just a quick export"',
      instructions: `<p>Ida writes: "Can you quickly export all customers with their e-mail address, town and everything they bought? By noon would be great." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Sure!" and you send the file.', why: 'Names, addresses and shopping habits of nearly 3,000 people are now in a mailbox. For this you will find a whole lesson in Chapter 28.' },
      { text: '"No, that\'s private data."', why: 'Correct, but Ida still has a problem and now a bad mood too.' },
      { text: '"What is it for? If you want to write to people who bought roses, I can give you the number of them and a list inside the newsletter tool, without the rest."', why: 'You ask for the purpose and offer a smaller, safer version.' },
      { text: '"I\'ll put it on the list for next week."', why: 'Polite, but it helps neither Ida nor the customers.' }
    ],
      answer: 2,
      explain: 'The purpose decides how much data is needed. Usually it is far less than what was asked for.'
    },
    {
      id: 'decision-behind-2',
      title: 'If yes, and if no?',
      instructions: `<p>Rosa wants to know whether customers from Westbury spend more than customers from Elmhurst. You ask: "What would you do if they do?" Rosa thinks. "Nothing, really. I was just wondering." What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then I\'d look it up in five minutes and not write a report. Is there something about the towns that you have to decide?"', why: 'Curiosity is fine and gets five minutes. And the question behind the question may still come out.' },
      { text: 'You refuse, because the question is useless.', why: 'A curious boss is good news. Don\'t punish it.' },
      { text: 'You explain statistics to Rosa.', why: 'Not what Rosa needs right now.' },
      { text: 'You do the analysis very carefully, because Rosa owns the company.', why: 'Careful work for no decision is still wasted.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is the strongest question to find out whether an analysis is worth it?', options: ['"How large is the data?"', '"What would you do if the number is high, and what if it is low?"', '"Which chart do you like?"', '"Can it wait?"'], answer: 1, explain: 'If both answers lead to the same action, nobody needs the number.' },
    { q: 'Why is it useful to ask what somebody expects to see?', options: ['So that you can deliver that number', 'Because expectations are usually right', 'Because a result far away from it must be checked twice and explained well', 'So that the report gets longer'], answer: 2, explain: 'A surprise is either a finding or a mistake. You want to know which before anybody else does.' },
    { q: 'You can\'t finish what was asked by Friday. What do you offer?', options: ['A longer deadline without a reason', 'A smaller version that is still enough for the decision', 'All of the data without an analysis', 'Nothing, until it is complete'], answer: 1, explain: 'The decision has a date. A smaller answer in time beats a complete one too late.' }
  ],
  project:
  {
    id: 'decision-behind-p',
    title: 'From table to decision',
    instructions: `<p>Tess writes: <b>"Please send me every month a list of all orders with a discount, with the name of the customer, the amount and the reason. Tess"</b></p>
<p>There are about 45 such orders a month. Write what you answer, and what you think is behind it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which decision could be behind this? Name two', placeholder: 'Perhaps Tess wants to ...', rows: 4 }, { label: '2. What would you ask, in one friendly sentence?', placeholder: '...', rows: 4 }, { label: '3. What smaller or better version could you offer?', placeholder: 'Instead of a list ...', rows: 4 }, { label: '4. When would you say no?', placeholder: '...', rows: 4 }],
    checklist: ['I named two different decisions that could be behind the list', 'My question is about the purpose and doesn\'t sound like a refusal', 'My version is shorter than 45 lines', 'I thought about whether the names are needed', 'I know in which case I would not do it'],
    model: `<p><b>1. What could be behind it?</b> Tess may want to know whether somebody gives too many discounts without a reason. Or she needs a total for the tax office. Or she wonders whether the discounts pay off.</p>
<p><b>2. The question.</b> "Gladly. What do you check with the list? Then I'll build it so that you see it at once."</p>
<p><b>3. The better version.</b> If it is about control: one line per shop with the number and the amount, and below it only the orders over 20% or without a reason. If it is for the tax office: one total per month, calculated the same way every time. In both cases without the names of the customers, since the order number is enough to look one up.</p>
<p><b>4. No.</b> If nobody can say what happens with the list. Then I'd offer to look at it once together, and to build something regular only if we found something.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
