window.LESSONS.push({
  id: 'the-law',
  title: 'The law',
  summary: 'Who has to, since when, and what exactly.',
  sections: [
    {
      heading: 'A letter from a lawyer',
      html: `
<p>Grace holds a letter. A travel agency in Rotterdam sells tickets by Lantern Ferries to people in the Netherlands and asks: "Does your booking comply with the European Accessibility Act?" Grace asks you. You aren't a lawyer, and <b>this lesson isn't legal advice.</b> But you should know when to say: "Stop, we need to ask someone here."</p>
`
    },
    {
      heading: 'Three laws you\'ll meet',
      html: `
<div class="tbl"><table><tr><th></th><th>European Accessibility Act (EAA)</th><th>ADA Title II (US)</th><th>ADA Title III (US)</th></tr><tr><td><b>Who?</b></td><td>companies that sell certain products and services to consumers in the EU: online shops, banking, e-books, passenger transport, ticket machines</td><td>states, cities, public schools and other public bodies</td><td>private companies open to the public</td></tr><tr><td><b>Since when?</b></td><td>28 June 2025</td><td>public bodies for 50,000 people and more: 26 April 2027. Smaller ones: 26 April 2028</td><td>the law has been in force for a long time, but there's no technical rule for websites</td></tr><tr><td><b>What?</b></td><td>requirements in the law. In practice, people use the standard EN 301 549, which contains WCAG at level AA</td><td>WCAG 2.1, level AA</td><td>courts and settlements usually look at WCAG AA</td></tr><tr><td><b>Exceptions?</b></td><td>very small companies that offer services (fewer than 10 people and at most €2 million turnover or balance sheet)</td><td>some old content, for example</td><td>depends on the case</td></tr></table></div>
<p>(Checked in December 2026. The American dates were moved by a year in the spring of 2026. Dates like these change: look them up.)</p>
`
    },
    {
      heading: 'What a company has to show',
      html: `
<p>In the EU, it isn't enough to <b>be</b> accessible. You also have to <b>say</b> how: an <b>accessibility statement</b> that people can find (usually in the footer), with what works, what doesn't yet, and whom to contact.</p>
<p>> <b>Accessibility of our booking.</b> Our website largely meets WCAG 2.2, level AA. Not yet: the map of the islands can't be read by a screen reader. The same information is on the page "Islands". Something doesn't work for you? Ring 555 0142, or write to us. We answer within two working days. Tested on 12 April 2027 by an outside company.</p>
`
    },
    {
      heading: 'What about the one-line miracle cure?',
      html: `
<p>There are companies that sell an <b>overlay</b>: one line of code, and a little symbol appears that supposedly makes every page accessible. Don't believe it. Overlays don't repair missing names or a broken order of the focus. Many blind people report that they get in the way of their own screen reader. In April 2025, the American FTC ordered one seller to pay a million dollars for false promises about its tool.</p>
`,
      tip: 'The best argument to managers is often none of the laws, but the call at the window: "I wanted to buy it online, but I couldn\'t."'
    }
  ],
  exercises: [
    {
      id: 'the-law-1',
      title: 'In what order do you work after the letter?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask a lawyer whether and what applies to us', 'Test the most important path, the booking, against WCAG AA', 'Repair the obstacles that lock people out completely', 'Publish a statement with what works and what doesn\'t yet', 'Test again with every new version']
    },
    {
      id: 'the-law-2',
      title: 'The overlay salesman rings',
      instructions: `<p>"One line of code, and you're compliant tomorrow!" What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Only on the start page, please."', why: 'It doesn\'t work there either.' },
      { text: '"Great, that saves us three weeks."', why: 'And the lawsuit comes all the same.' },
      { text: '"No thank you. We\'re repairing the page itself."', why: 'Names, contrast, focus. There\'s no way around it.' }
    ],
      answer: 2
    },
    {
      id: 'the-law-3',
      title: 'Write the accessibility statement',
      instructions: `<p>Lantern Ferries needs a statement for the footer. Use the facts.</p>`,
      kind: 'doc',
      title: 'Accessibility statement', facts: '<b>Tested:</b> 12 April 2027, by an outside company, against WCAG 2.2, level AA. <b>Not yet good:</b> the safety film has no captions, they\'ll come by 1 June 2027. The PDF timetable can\'t be read aloud; the same times are on the page "Sailings". <b>Contact:</b> 555 0142, access@lantern.example, answer within two working days.',
parts: [
  { id: 'what', label: 'What works, measured by which rule?', hint: 'Name the rule and the level.', rows: 3, need: [[['WCAG 2.2'], 'the rule and its version'], [['AA'], 'the level'], [['tested', 'test', 'checked'], 'that it was tested']] },
  { id: 'gap', label: 'What doesn\'t work yet?', hint: 'Honest, and with a way around it.', rows: 4, need: [[['caption'], 'the film without captions'], [{ date: true }, 'by when it will be repaired'], [['Sailings'], 'the way around the PDF']] },
  { id: 'help', label: 'Whom can people ask?', hint: 'Two ways, and how long it takes.', rows: 3, need: [[['555 0142'], 'the phone number'], [['access@lantern.example'], 'the address'], [['two working days', '2 working days'], 'how soon there is an answer'], [{ not: ['unfortunately', 'inconvenience'] }, 'no empty phrases']] }
],
check: ['Somebody who is annoyed finds help here within ten seconds.', 'I promise nothing that isn\'t true.'],
      solution: `what: Our website meets WCAG 2.2, level AA, with two exceptions. It was tested on 12 April 2027 by an outside company.
gap: The safety film has no captions yet. They will be there by 1 June 2027. The PDF timetable can't be read aloud. You'll find the same times on the page "Sailings".
help: Something doesn't work for you? Ring 555 0142 or write to access@lantern.example. We answer within two working days.`
    }
  ],
  quiz: [
    { q: 'Since when has the European Accessibility Act applied?', options: ['Since 1 January 2030', 'Since 28 June 2025', 'It\'s only a recommendation'], answer: 1, explain: 'For many products and services sold to consumers in the EU.' },
    { q: 'What\'s the matter with overlays that promise accessibility with one line?', options: ['They\'re required by law', 'They don\'t repair the page, and often get in the way of people\'s own aids', 'They\'re the quickest correct solution and only a little more expensive than repairing the page'], answer: 1, explain: 'The page itself has to be right.' },
    { q: 'What belongs in an accessibility statement?', options: ['What works, what doesn\'t yet, and whom to contact', 'Only the logo of the testing company', 'A promise that everything\'s perfect and that no complaints are necessary'], answer: 0, explain: 'Honest, with a way around.' }
  ],
  project:
  {
    id: 'the-law-p',
    title: 'What applies to you?',
    instructions: `<p>Find out what probably applies to your project. As a first estimate.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who offers it, how many people work there, in which countries are the users?', placeholder: '...', rows: 4 }, { label: 'Which law could apply? Where did you look it up, and when?', placeholder: '...', rows: 4 }, { label: 'Which rule and level do you build by?', placeholder: '...', rows: 4 }, { label: 'What would be in your statement under "Not yet"?', placeholder: '...', rows: 4 }, { label: 'What question would you ask a lawyer?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve written down where I looked and on which day'],
    model: `<p><b>Bins app.</b> Three people, free of charge, one house in Leipzig.</p>
<p><b>Law:</b> probably none, private and free. Looked up on 30 December 2026 on the page of the federal office.</p>
<p><b>Still:</b> WCAG 2.2 AA, because Mrs Petrov is supposed to use it.</p>
<p><b>Not yet:</b> the calendar can't be used with the keyboard.</p>
<p><b>Question:</b> what changes if a housing company with 200 employees buys it?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
