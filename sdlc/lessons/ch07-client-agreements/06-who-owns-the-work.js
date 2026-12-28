window.LESSONS.push({
  id: 'who-owns-the-work',
  title: 'Who owns the work',
  summary: 'Code ownership, reused parts, open source, freelancers, and handing over the accounts.',
  sections: [
    {
      heading: 'Paid isn\'t the same as owned',
      html: `
<p>"I paid for it, so it's mine." In many countries that's <b>not automatically so</b>. Whoever writes code usually has the copyright first. If a company pays a studio or a freelancer, the rights must be <b>transferred in writing</b>. With employees it's often different: what they write for their job usually belongs to the company.</p>
<p>So it has to be in the contract. This is one of the places where a lawyer is worth the money.</p>
`
    },
    {
      heading: 'Four piles',
      html: `
<ol><li><b>Made new for this client:</b> usually goes over completely, often <b>when the last bill is paid</b>.</li><li><b>The studio's own parts:</b> a sign-in form that you use in every project. You keep it, and the client gets a <b>licence</b> to use it for ever.</li><li><b>Open source:</b> belongs to its authors. The client gets a list with the licences (Lesson 3.5).</li><li><b>Bought:</b> fonts, photos, services. In whose name was it bought?</li></ol>
<p>Write a list of all four from the first day. At the end nobody knows any more where the date picker came from.</p>
`
    },
    {
      heading: 'Freelancers and AI',
      html: `
<p>If a freelancer works for the studio, the studio can only pass on what it <b>has got from the freelancer</b>. If that contract is missing, there's a hole in the chain.</p>
<p>For code made with <b>AI tools</b>, the law isn't settled everywhere. In several countries, works without human creation have no copyright protection. Agree in the contract whether such tools may be used, and keep a person responsible for every change (Lesson 28.6).</p>
`
    },
    {
      heading: 'The keys',
      html: `
<p>Rights aren't enough. The client also needs the <b>accounts</b>: the web address, the hosting, the app stores, the payment service. The best rule: <b>all accounts belong to the client from the first day</b>, and the studio gets access. Otherwise a company loses its web address one day because somebody forgot a bill.</p>
`,
      tip: 'Put the list of accounts into the contract: name, who owns it, who has access, who pays. Ten lines, and the handover is half done.'
    }
  ],
  exercises: [
    {
      id: 'who-owns-the-work-1',
      title: 'The app store account',
      instructions: `<p>Jonas could quickly put the app into the store under his own account. "We can move it later." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Better under the studio\'s account."', why: 'Better, but still not the client\'s.' },
      { text: '"We don\'t need a store."', why: 'Then there\'s no phone app.' },
      { text: '"Good, then we save a day."', why: 'And if Jonas leaves?' },
      { text: '"No. The account belongs to Fern & Field. Rosa opens it, and we get access."', why: 'Then the reviews, the name and the income are where they belong.' }
    ],
      answer: 3,
      explain: 'Moving is possible, but it takes time and nerves. Do it right from the first day.'
    },
    {
      id: 'who-owns-the-work-2',
      title: 'What happens to it at the end?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Goes to the client', 'Studio keeps it, client may use it', 'Belongs to others'],
      items: [
      { text: 'The booking rules that were written for the clinic', bucket: 'Goes to the client', why: 'Made for them, paid by them.' },
      { text: 'The sign-in form that Little Oak uses everywhere', bucket: 'Studio keeps it, client may use it', why: 'A licence for ever.' },
      { text: 'The React framework', bucket: 'Belongs to others', why: 'Open source, under its own licence.' },
      { text: 'The design of the pages for the clinic', bucket: 'Goes to the client', why: 'Made new.' },
      { text: 'A photo from an agency', bucket: 'Belongs to others', why: 'Look at the licence: for which use, in whose name?' },
      { text: 'A small tool for making photos smaller, brought along from an older project', bucket: 'Studio keeps it, client may use it', why: 'Existed before.' }
    ]
    }
  ],
  quiz: [
    { q: 'The client has paid. Do they automatically own the code?', options: ['Yes, always', 'Not everywhere. The transfer of rights belongs in the contract', 'No, never'], answer: 1, explain: 'In many countries the author has the rights until they\'re transferred.' },
    { q: 'Who should own the web address and the store accounts?', options: ['The developer who set them up', 'The studio', 'The client, from the first day'], answer: 2, explain: 'The studio gets access, and gives it back at the end.' },
    { q: 'What is a licence for the studio\'s own parts?', options: ['The client may use them, although the studio keeps them', 'A bill', 'A ban on using them'], answer: 0, explain: 'So the studio needn\'t write everything again for the next client.' }
  ],
  project:
  {
    id: 'who-owns-the-work-p',
    title: 'The list of ownership',
    instructions: `<p>Make a list for Plant Clinic, or for a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Made new: what, and when does it change hands?', placeholder: '...', rows: 4 }, { label: '2. Brought along: what, and what may the client do with it?', placeholder: '...', rows: 4 }, { label: '3. From others: what, with which licence?', placeholder: '...', rows: 4 }, { label: '4. Accounts: name, who owns it, who has access', placeholder: '...', rows: 4 }, { label: '5. Where could there be a hole in the chain?', placeholder: '...', rows: 4 }],
    checklist: ['No account is in the name of a single developer', 'There\'s a sentence about freelancers', 'The moment of handover is clear'],
    model: `<p><b>New:</b> booking rules, pages, texts, front desk program. Goes to Fern & Field when the last bill is paid.</p>
<p><b>Brought along:</b> sign-in form, photo tool. The studio keeps them. Fern & Field may use and change them for ever, but not sell them separately.</p>
<p><b>From others:</b> 212 packages, nearly all MIT, 3 Apache. The list is in the repository.</p>
<p><b>Accounts:</b> web address, hosting, both app stores, payments: all in the name of Fern & Field. Access: Kofi and Priya.</p>
<p><b>Hole:</b> Theo's sister drew the leaf icons, as a favour. We need two lines in writing.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
