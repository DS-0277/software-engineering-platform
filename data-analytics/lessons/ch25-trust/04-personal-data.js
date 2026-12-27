window.LESSONS.push({
  id: 'personal-data',
  title: 'Personal data',
  summary: 'Collecting less, masking, small groups that reveal people.',
  sections: [
    {
      heading: 'Data about people',
      html: `
<p>A sale of a pot is a sale. "Jana Jones, Saltmarsh, bought a palm on 12 May" is a statement about a person. In the EU and in many other countries, laws such as the GDPR apply to this. The details are the lawyers' business. For your everyday work, five habits go a long way:</p>
<ol><li><b>Ask what for.</b> Data collected for deliveries isn't automatically allowed for advertising.</li><li><b>Take less.</b> Do you need the birthday, or is the age group enough? The name, or a number?</li><li><b>Keep it for a shorter time.</b> What isn't there can't leak.</li><li><b>Show it to fewer.</b> Rights by role, Lesson 25.2.</li><li><b>Think of the copies.</b> The export in your download folder is personal data, too.</li></ol>
`
    },
    {
      heading: 'Removing the name isn\'t enough',
      html: `
<p>"I deleted the names, now it's anonymous." It isn't. Often three harmless columns are enough to find a person: <b>town, year of birth, profession</b>. How many beekeepers born in 1958 live in Elmhurst?</p>
<p>Replacing a name with a number is called <b>pseudonymous</b>: whoever has the list can turn it back. Only what can't be traced back to a person with reasonable effort is <b>anonymous</b>. That is a high bar.</p>
`
    },
    {
      heading: 'Small groups',
      html: `
<p>A chart shows the average income per village. In one village, exactly one person answered. Now the whole village knows their income.</p>
<p>So set a <b>smallest group size</b>: groups with fewer than, say, 10 people are combined or not shown. And beware of the calculation backwards: if the total is 540 and all groups but one are shown, everyone can work out the last one by subtraction.</p>
`
    },
    {
      heading: 'Special care',
      html: `
<p>Some data needs more than care: health, religion, politics, origin, sexual orientation, fingerprints, and children. As a rule: <b>don't touch it without a clear legal basis and someone who is responsible.</b> Even purchases can say something of the kind. Whoever derives a pregnancy from a shopping basket knows more than a family.</p>
`,
      tip: 'Before each export, ask: "What if this file were in the newspaper tomorrow?" If you feel queasy, remove columns until you don\'t.'
    }
  ],
  exercises: [
    {
      id: 'personal-data-1',
      title: 'A list you may pass on',
      instructions: `<p>A partner wants to know from which towns and channels the active subscribers come. Give them no people, and no small groups.</p>
<p>Return <code>town</code>, <code>channel</code>, <code>subscribers</code> (different customers with <code>ended IS NULL</code>) and <code>avg_fee</code> (average <code>monthly_fee</code>, 2 decimals). Only groups with <b>at least 10</b> subscribers, largest first, then by town and channel.</p>`,
      kind: 'sql',
      start: "SELECT c.name, c.email, c.town, c.channel, s.monthly_fee\nFROM subscriptions s\nJOIN customers c ON c.customer_id = s.customer_id\nWHERE s.ended IS NULL;", tables: ['subscriptions', 'customers'],
      goals: [
      { t: 'Only groups of 10 or more', sql: `SELECT c.town, c.channel,
       COUNT(DISTINCT s.customer_id) AS subscribers,
       ROUND(AVG(s.monthly_fee), 2) AS avg_fee
FROM subscriptions s
JOIN customers c ON c.customer_id = s.customer_id
WHERE s.ended IS NULL
GROUP BY c.town, c.channel
HAVING COUNT(DISTINCT s.customer_id) >= 10
ORDER BY subscribers DESC, c.town, c.channel;`, ordered: true, columns: true }
    ],
      ask: [
      { q: 'Some groups are missing now. What do you write below the table?', options: [['Nothing', 'Then the partner thinks they don\'t exist.'], ['"Groups with fewer than 10 people aren\'t shown"', 'Honest, and nobody can be recognised.'], ['The names of the missing towns with their numbers', 'Then you could have shown them right away.']], answer: 1 }
    ],
      hint: '<code>HAVING</code> checks groups after the counting.',
      solution: `SELECT c.town, c.channel,
       COUNT(DISTINCT s.customer_id) AS subscribers,
       ROUND(AVG(s.monthly_fee), 2) AS avg_fee
FROM subscriptions s
JOIN customers c ON c.customer_id = s.customer_id
WHERE s.ended IS NULL
GROUP BY c.town, c.channel
HAVING COUNT(DISTINCT s.customer_id) >= 10
ORDER BY subscribers DESC, c.town, c.channel;`
    },
    {
      id: 'personal-data-2',
      title: 'How personal is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Identifies directly', 'Identifies in combination', 'Harmless'],
      items: [
      { text: 'Email address', bucket: 'Identifies directly', why: 'Belongs to one person.' },
      { text: 'Year of birth and postcode', bucket: 'Identifies in combination', why: 'Together with a third column often unique.' },
      { text: 'Sales per shop and month', bucket: 'Harmless', why: 'As long as enough people are in it.' },
      { text: 'Customer number, if you have the customer list', bucket: 'Identifies directly', why: 'Pseudonymous, not anonymous.' },
      { text: 'Exact time of a purchase in a small shop', bucket: 'Identifies in combination', why: 'Whoever stood next to it knows who it was.' },
      { text: 'Number of parcels per week', bucket: 'Harmless', why: 'No person in it.' }
    ]
    }
  ],
  quiz: [
    { q: 'Names were replaced by numbers. Is the table anonymous now?', options: ['Yes', 'No, whoever has the list, or combines other columns, can find the people', 'Only at night', 'Yes, if there are more than 100 rows'], answer: 1, explain: 'That is called pseudonymous.' },
    { q: 'Why aren\'t groups with three people shown?', options: ['They are unimportant', 'The chart gets too wide', 'One could conclude something about single people', 'They are always wrong'], answer: 2, explain: 'Combine them, or leave them out with a note.' },
    { q: 'What is the safest protection for a column that you don\'t need?', options: ['White text', 'A password', 'Not collecting it, or removing it', 'Hiding it'], answer: 2, explain: 'What isn\'t there can\'t leak.' }
  ],
  project:
  {
    id: 'personal-data-p',
    title: 'The newsletter agency',
    instructions: `<p>Ida wants to work with an agency. It asks for: "a complete export of your customers, please (name, email, address, birthday, all purchases), so that we can write personally."</p>
<p>Answer it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does the agency really need?', placeholder: '...', rows: 4 }, { label: 'What do they get, what not, and why?', placeholder: '...', rows: 4 }, { label: 'How is it handed over?', placeholder: '...', rows: 4 }, { label: 'What must be agreed beforehand?', placeholder: '...', rows: 4 }],
    checklist: ['Only customers who agreed to advertising', 'No birthdays, no complete purchase history', 'Not as an attachment to a mail', 'A contract, and a date on which the data is deleted'],
    model: `<p><b>Really needs:</b> an email address and a first name to send to, and perhaps a rough group ("buys mainly garden plants").</p>
<p><b>They get:</b> email, first name, one of four groups. Only people who agreed to the newsletter. <b>Not:</b> address, birthday, single purchases. Not needed for the letter.</p>
<p><b>Handover:</b> by a protected upload with a time limit, not by mail.</p>
<p><b>Beforehand:</b> a contract about data processing, checked by someone who knows about it. Deletion 30 days after the campaign, confirmed in writing. Whoever unsubscribes is removed at both ends.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
