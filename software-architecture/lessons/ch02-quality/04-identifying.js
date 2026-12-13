window.LESSONS.push({
  id: 'identifying',
  title: 'Identifying Characteristics',
  summary: 'How to find the characteristics that matter: translate business concerns, read clues in requirements, add the implicit ones, and keep the list short.',
  sections: [
    {
      heading: 'Three sources',
      html: `
        <p>Characteristics rarely arrive as a neat list. Architects dig them out of three places:</p>
        <ol>
          <li><b>Domain concerns</b>: what the business worries about, in business words.</li>
          <li><b>Requirements</b>: clues hidden in the text of the brief.</li>
          <li><b>Implicit knowledge</b>: what every system like this needs, whether anyone says it or not.</li>
        </ol>`
    },
    {
      heading: 'Translating business concerns',
      html: `
        <p>Business people do not say "we need deployability". They say "our competitors ship features faster than us". Part of the job is translating:</p>
        <table class="tbl">
          <tr><th>The business says…</th><th>…which usually means</th></tr>
          <tr><td>"We need to get to market fast"</td><td>Agility, testability, deployability (and simplicity)</td></tr>
          <tr><td>"Customers are leaving because the app is slow or down"</td><td>Performance, availability, fault tolerance</td></tr>
          <tr><td>"We are buying other companies"</td><td>Interoperability, scalability, extensibility</td></tr>
          <tr><td>"We must cut costs"</td><td>Simplicity, feasibility, efficient resource use</td></tr>
          <tr><td>"Regulators will audit us"</td><td>Security, auditability, data protection, legal compliance</td></tr>
          <tr><td>"Our big day is the yearly sale"</td><td>Scalability, elasticity, performance under load</td></tr>
        </table>
        <p>Watch out for one trap: "time to market" is not just agility. A simple design that the team already knows can beat a clever, flexible one that takes months to set up.</p>`
    },
    {
      heading: 'Reading clues in a brief',
      html: `
        <p>Requirements are full of clues if you read them like a detective. Phrases about <b>numbers of users</b>, <b>timing</b>, <b>money</b>, <b>personal data</b>, <b>growth</b> and <b>other systems</b> almost always point to a characteristic:</p>
        <ul>
          <li>"thousands of students start the exam at 10:00" → scalability and elasticity (a spike at a known time)</li>
          <li>"answers must never be lost" → reliability, recoverability</li>
          <li>"works with each university's existing login" → interoperability</li>
          <li>"we plan to offer it in five more countries next year" → scalability, and maybe localisation and data residency</li>
        </ul>
        <p>Try it in the widget below: click every phrase in the brief that hints at a characteristic.</p>`
    },
    {
      heading: 'Adding the implicit ones, without overdoing it',
      html: `
        <p>Some characteristics come with the territory. A system handling payments needs security. A system people use daily needs a sensible level of availability. A system that will live for years needs maintainability.</p>
        <p>The opposite mistake is common too: listing everything "just in case". Each characteristic adds design work and running cost. A useful rule from architecture practice: aim for the <b>top three</b> that drive the design, and note the others you considered and why they are lower. Writing down what you chose <i>not</i> to prioritise is as valuable as what you chose.</p>`
    },
    {
      heading: 'A characteristics worksheet',
      html: `
        <p>Many teams capture this on one page:</p>
        <ul>
          <li><b>Top characteristics</b> (about three), each with the business reason and a measurable scenario.</li>
          <li><b>Other characteristics</b> considered, with why they are lower.</li>
          <li><b>Implicit characteristics</b> assumed (security, basic availability…).</li>
          <li><b>Open questions</b> for stakeholders.</li>
        </ul>
        <p>The worksheet becomes the reference for every later decision: "does this option help our top three, or does it optimise something we agreed is less important?"</p>`,
      tip: 'Share the worksheet with stakeholders and ask them to disagree with it. Disagreement now is far cheaper than disagreement after launch.'
    }
  ],
  mistakes: [
    'Taking business words literally instead of translating them ("fast to market" is not only "agility").',
    'Missing clues about timing, money, personal data and growth in the brief.',
    'Listing every characteristic "just in case".',
    'Not writing down what you chose not to prioritise.'
  ],
  recap: [
    'Find characteristics in domain concerns, requirement clues and implicit knowledge.',
    'Translate business language into characteristics.',
    'Clues about numbers, timing, money, personal data, growth and other systems point to characteristics.',
    'Keep the top list short (about three) and record what you left lower.',
    'A one-page worksheet keeps later decisions honest.'
  ],
  exercises: [
    {
      id: 'id-translate',
      kind: 'scenario',
      type: 'sort',
      title: 'Translate the business',
      instructions: '<p>Sort each business statement by the characteristic group it mainly points to.</p>',
      buckets: ['Agility / deployability', 'Performance / availability', 'Interoperability', 'Security / compliance'],
      items: [
        { text: '"Our rivals launch new features every week; we take months"', bucket: 'Agility / deployability', why: 'Time to market.' },
        { text: '"We want to try ideas with real users quickly and drop the bad ones"', bucket: 'Agility / deployability', why: 'Fast, safe change.' },
        { text: '"Customers leave when the checkout spins for ages"', bucket: 'Performance / availability', why: 'Latency hurts sales.' },
        { text: '"Last month\'s outage made the news"', bucket: 'Performance / availability', why: 'Availability and fault tolerance.' },
        { text: '"We just bought a company with its own customer system"', bucket: 'Interoperability', why: 'Systems must work together.' },
        { text: '"Partners want to plug their apps into our booking data"', bucket: 'Interoperability', why: 'Open, well-defined interfaces.' },
        { text: '"We handle patients\' medical records"', bucket: 'Security / compliance', why: 'Confidentiality and legal duties.' },
        { text: '"The bank regulator audits every payment change"', bucket: 'Security / compliance', why: 'Auditability and accountability.' }
      ],
      hint: 'Use the translation table in the lesson.'
    },
    {
      id: 'id-trap',
      kind: 'scenario',
      type: 'choice',
      title: 'Time to market',
      instructions: '<p>A startup must launch in 10 weeks with three developers who know one web framework well. Which characteristic choice best serves "time to market"?</p>',
      options: [
        { text: 'Maximum flexibility: a plug-in system so any feature can be swapped later.', why: 'Flexible designs take time to build; 10 weeks is tight.' },
        { text: 'Simplicity: a well-structured single application in the framework the team knows.', why: 'Yes: the fastest route is a simple design the team can build without learning new tools. Good internal structure keeps later options open.' },
        { text: 'Extreme scalability: design for 50 million users from day one.', why: 'They have no users yet; this delays launch for a problem they do not have.' },
        { text: 'Many microservices so each developer owns several.', why: 'Lots of extra operational work for three people.' }
      ],
      answer: 1,
      hint: 'Time to market is not always "agility": what is the quickest thing to build well?'
    }
  ],
  quiz: [
    { q: '"We are acquiring two companies this year." Which characteristic does this hint at?', options: ['Interoperability', 'Learnability', 'Portability of fonts', 'Safety'], answer: 0, explain: 'Their systems will need to work with yours.' },
    { q: 'Which phrase is a clue for elasticity?', options: ['"Users can change their avatar"', '"Thousands of users arrive at exactly 10:00 when sales open"', '"The logo is red"', '"Reports are in PDF"'], answer: 1, explain: 'A spike at a known time needs capacity that grows and shrinks fast.' },
    { q: 'Why record characteristics you chose NOT to prioritise?', options: ['To make the list look complete', 'So later decisions and stakeholders know it was a conscious trade-off', 'Because they are requirements', 'It is not useful'], answer: 1, explain: 'It shows the trade-off was deliberate and lets people challenge it early.' },
    { q: 'Which is usually an implicit characteristic for a payments app?', options: ['Security', 'Dark mode', 'Animated buttons', 'Printing support'], answer: 0, explain: 'Nobody needs to say it: handling money requires security.' },
    { q: 'About how many characteristics should drive the design?', options: ['All of them', 'Around three', 'Exactly ten', 'None'], answer: 1, explain: 'A short list keeps the architecture focused; support the rest well enough.' }
  ],
  project: {
    id: 'id-project',
    kind: 'decision',
    title: 'Fill in a characteristics worksheet',
    instructions: `<p>Read this brief, then fill in a worksheet.</p>
      <blockquote>"GreenRide rents e-bikes in three cities and wants to reach thirty cities in two years. Riders unlock bikes with the app; if unlocking takes more than a few seconds, they walk away. Bikes send their position and battery every 30 seconds. City councils want monthly reports on where bikes are parked. We take card payments through our bank's provider. We have eight developers."</blockquote>`,
    prompts: [
      { label: 'Top three characteristics, each with the clue from the brief', rows: 4 },
      { label: 'Other characteristics you considered, and why they are lower', rows: 3 },
      { label: 'Implicit characteristics you assume', rows: 2 },
      { label: 'Two open questions for the stakeholders', rows: 2 }
    ],
    checklist: [
      'Each top characteristic quotes or points to a clue in the brief.',
      'I covered the growth from 3 to 30 cities.',
      'I covered the unlock speed.',
      'I listed implicit characteristics such as security.',
      'My open questions would change the design depending on the answer.'
    ],
    model: `<p><b>Top three</b></p>
      <ol>
        <li><b>Performance / availability of unlocking</b>: "if unlocking takes more than a few seconds, they walk away". Scenario: 99% of unlocks complete within 2 seconds.</li>
        <li><b>Scalability</b>: "thirty cities in two years", plus position updates every 30 seconds from every bike, a steady and growing write load.</li>
        <li><b>Maintainability / deployability</b>: eight developers expanding fast city by city need to change things safely and often (city rules, prices).</li>
      </ol>
      <p><b>Considered but lower:</b> real-time reporting (monthly reports for councils can be built overnight from stored data); extreme consistency of positions (a position that is 30 seconds old is fine).</p>
      <p><b>Implicit:</b> security (payments go through the bank's provider, so card data stays out of our system), privacy of riders' trips, basic availability.</p>
      <p><b>Open questions:</b> Can bikes be unlocked when the phone has no signal? Must data for each city stay in its country?</p>`,
    hint: 'Read for numbers, timing, money, growth and outside parties.'
  }
});
