window.LESSONS.push({
  id: 'security-rules',
  title: 'Rules and standards',
  summary: 'Who demands what, and what helps even if nobody demands it.',
  sections: [
    {
      heading: 'A law, a standard, a list: not the same thing',
      html: `
<ul><li><b>A law</b> has to be followed, otherwise there are fines: GDPR, Cyber Resilience Act, NIS2</li><li><b>A contract</b> has to be followed because you signed it: the card companies' rules (PCI DSS), the client's demands</li><li><b>A standard</b> can be certified, and clients ask for it: ISO/IEC 27001, SOC 2 reports</li><li><b>A guide</b> helps you do it well: OWASP ASVS and Top 10, NIST SSDF</li></ul>
`
    },
    {
      heading: 'Three that you should know',
      html: `
<p>Checked in December 2026.</p>
<p><b>EU Cyber Resilience Act (CRA).</b> For products with digital parts that are sold in the EU: devices, programs, apps. Since <b>11 September 2026</b>, makers have had to report holes that are being actively exploited, and serious incidents: a first warning within <b>24 hours</b>, details within <b>72 hours</b>, a final report later. From <b>11 December 2027</b>, everything else applies: security built in, updates during the support period, an SBOM, a declaration, the CE mark. Pure web services usually fall under other rules. Hobby projects without a business behind them are exempt.</p>
<p><b>NIST SSDF.</b> A guide from the USA for developing safely, with four groups: prepare the organisation, protect the software, produce well-secured software, respond to vulnerabilities. Version 1.1 is in force, a draft of 1.2 was published at the end of 2025. Whoever sells software to US authorities will meet it.</p>
<p><b>OWASP ASVS.</b> A list of checkable requirements in three levels. Very handy: take level 1 as your list for tests, and as an answer when a client asks, "Is it secure?"</p>
`
    },
    {
      heading: 'What applies to Plant Clinic?',
      html: `
<p>GDPR: yes. Card rules: hardly anything, because the payment service has the card numbers. CRA: the phone app and the desk program are products, so have it checked by somebody who knows. NIS2: a small plant shop, no. And the European Accessibility Act isn't about security, but applies to shops with online sales, with exceptions for very small businesses.</p>
<p>This isn't legal advice. It's meant to help you ask the right questions.</p>
`,
      tip: 'Put a file called <code>security.txt</code> on your page, and a line in the README: "Found a hole? Write to ... We answer within two days." Otherwise people who mean well won\'t know whom to tell, and those who don\'t mean well won\'t ask.'
    }
  ],
  exercises: [
    {
      id: 'security-rules-1',
      title: 'Must you, or should you?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must', 'Should'],
      items: [
      { text: 'GDPR, with customers in the EU', bucket: 'Must', why: 'A law' },
      { text: 'OWASP Top 10', bucket: 'Should', why: 'A list that helps, nobody checks it by law' },
      { text: 'Card rules, if card numbers pass through your server', bucket: 'Must', why: 'In the contract with the card companies' },
      { text: 'Threat model for a hobby project', bucket: 'Should', why: 'Useful, one hour' },
      { text: 'Report an actively exploited hole in your product sold in the EU within 24 hours', bucket: 'Must', why: 'CRA, since September 2026' },
      { text: 'ISO 27001 for a studio with nine people', bucket: 'Should', why: 'Only if clients ask for it' }
    ]
    }
  ],
  quiz: [
    { q: 'What must makers do under the CRA since September 2026?', options: ['Register each app', 'Report actively exploited holes, with a first warning within 24 hours', 'Print the source code'], answer: 1, explain: 'The rest applies from December 2027.' },
    { q: 'What\'s the difference between OWASP ASVS and a law?', options: ['ASVS is a guide that you choose yourself', 'ASVS is stricter than any law', 'There isn\'t one'], answer: 0, explain: 'But clients can write it into a contract.' },
    { q: 'Why does Plant Clinic hardly have anything to do with the card rules?', options: ['Because plants don\'t have cards', 'Because it\'s so small', 'Because the card numbers never pass through its own server'], answer: 2, explain: 'Another reason for buying payment instead of building it.' }
  ],
  project:
  {
    id: 'security-rules-p',
    title: 'Which rules apply to you?',
    instructions: `<p>Go through your product, from the outside in.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where are your users? Which countries?', placeholder: '...', rows: 4 }, { label: '2. What do you sell: a product, a service, nothing?', placeholder: '...', rows: 4 }, { label: '3. Which laws probably apply? Whom would you ask?', placeholder: '...', rows: 4 }, { label: '4. What do your clients or partners demand?', placeholder: '...', rows: 4 }, { label: '5. Which guide do you use voluntarily, and which part of it?', placeholder: '...', rows: 4 }],
    checklist: ['For each law it says why it applies, or why it doesn\'t', 'There\'s an address for reporting holes', 'One question goes to a professional'],
    model: `<p><b>Users:</b> our town.</p>
<p><b>Sell:</b> nothing. An association.</p>
<p><b>Laws:</b> data protection, because of the members. I'd ask the town's data protection officer, it's free.</p>
<p><b>Partners:</b> the town wants us to have a backup.</p>
<p><b>Voluntary:</b> OWASP ASVS level 1, the chapter about access. 14 points, 9 are done.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
