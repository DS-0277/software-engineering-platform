window.LESSONS.push({
  id: 'fix-client-papers',
  title: 'Fix-it set: proposals and agreements',
  summary: 'Five papers with costly gaps.',
  sections: [
    {
      heading: 'Five drafts on the table',
      html: `
<p>Friends of the studio have asked you to look over their papers. In each of them there's a gap that would have cost somebody money, sleep or a friendship.</p>
<p>Read each paper with <b>three questions</b>:</p>
<ol><li>Would two strangers understand the same thing?</li><li>What happens if it goes wrong?</li><li>What isn't in it?</li></ol>
<p>And remember: you improve the content. A lawyer checks whether it holds.</p>
`,
      tip: 'Read a contract backwards once: last paragraph first. By the time people reach the end, they\'re tired. That\'s where the surprises are.'
    }
  ],
  exercises: [
    {
      id: 'fix-client-papers-1',
      title: 'Paper 1: the friendly quote',
      instructions: `<p>A designer writes: "I'll make your web page for about $2,000, with everything you need." Repair the offer. The facts are on the left.</p>`,
      kind: 'doc',
      title: 'Offer for the bakery',
facts: '<p>What she means: <b>5 pages</b>, <b>two rounds</b> of changes. Fixed at <b>$2,000</b>. Texts and photos come from the bakery. Hosting costs extra, <b>$9 a month</b>. Payment: half at the start, half when it\'s online. Valid until <b>31 March</b>.</p>',
parts: [
  { id: 'what', label: 'What you get', hint: 'Countable', rows: 2, need: [[{ all: [['5', 'five']] }, 'How many pages'], [['two rounds', '2 rounds'], 'How many rounds of changes'], [{ not: ['everything'] }, 'Without "everything"']] },
  { id: 'price', label: 'Price', hint: 'Fixed or estimated? When is it paid?', rows: 2, need: [[{ all: [['2,000', '2000']] }, 'The sum'], [{ not: ['about', 'around', 'roughly'] }, 'Without "about"'], [['half', '50%'], 'When it\'s paid']] },
  { id: 'not', label: 'Not included', hint: 'What else will cost something?', rows: 2, need: [[['hosting'], 'Hosting'], [['texts', 'photos'], 'Texts and photos']] },
  { id: 'until', label: 'Valid until', rows: 1, need: [[{ date: true }, 'A date']] }
],
      solution: `what: Five pages, with two rounds of changes.
price: A fixed price of $2,000. Half at the start, half when the page is online.
not: Texts and photos, which come from you, and hosting ($9 a month).
until: 31 March 2027`
    },
    {
      id: 'fix-client-papers-2',
      title: 'Paper 2: the NDA for ever',
      instructions: `<p>"The Freelancer shall keep all information secret for ever and shall not work for any other sports club." Suggest a fair version.</p>`,
      kind: 'doc',
      title: 'Confidentiality, in plain words',
facts: '<p>What the club really wants: nobody should see the <b>member list</b> and the <b>contracts of the players</b>. The freelancer builds pages for <b>four other clubs</b> and lives from it. <b>Three years</b> would be enough for the club.</p>',
parts: [
  { id: 'what', label: 'What is secret?', rows: 2, need: [[{ all: ['member', 'player'] }, 'The two things it\'s about'], [{ not: ['all information', 'everything'] }, 'Not "everything"']] },
  { id: 'ex', label: 'What isn\'t?', rows: 2, need: [[['public', 'known'], 'What\'s already public or known']] },
  { id: 'long', label: 'For how long?', rows: 1, need: [[{ all: [['three years', '3 years']] }, 'A time'], [{ not: ['for ever', 'forever', 'without limit'] }, 'Not for ever']] },
  { id: 'work', label: 'Work for others', rows: 2, need: [[['may', 'allowed', 'can', 'free to'], 'The freelancer may go on working for others'], [{ not: ['may not', 'must not', 'not allowed', 'cannot'] }, 'Without a ban']] }
],
      solution: `what: The list of members and the contracts of the players.
ex: Whatever is public already or was known before.
long: Until three years after the end of the work.
work: The freelancer may work for other clubs, as long as nothing secret is passed on.`
    },
    {
      id: 'fix-client-papers-3',
      title: 'Paper 3: finished when?',
      instructions: `<p>"The app is finished as soon as the client is satisfied. The rest is paid then." The two haven't talked to each other for six weeks.</p>`,
      kind: 'doc',
      title: 'Acceptance',
facts: '<p>Both would agree to: <b>9 test cases</b> from the appendix, <b>10 working days</b> for checking. Small faults go onto a list and are repaired within <b>3 weeks</b>. If nobody answers, it counts as accepted.</p>',
parts: [
  { id: 'how', label: 'How is it checked?', rows: 2, need: [[{ all: [['9', 'nine']] }, 'Something countable'], [{ not: ['satisfied', 'happy'] }, 'No feelings']] },
  { id: 'time', label: 'How long is there time, and what if nobody answers?', rows: 2, need: [[{ all: [['10', 'ten']] }, 'The number of days'], [['counts as', 'accepted'], 'What silence means']] },
  { id: 'small', label: 'And with small faults?', rows: 2, need: [[['list'], 'They\'re written down'], [{ all: [['3 weeks', 'three weeks']] }, 'Until when they\'re repaired']] }
],
      solution: `how: The nine test cases in the appendix pass.
time: The client has 10 working days. If no fault is reported by then, it counts as accepted.
small: Small faults don't stop the acceptance. They go onto a list and are repaired within three weeks.`
    },
    {
      id: 'fix-client-papers-4',
      title: 'Paper 4: the lost web address',
      instructions: `<p>The studio "Pixelhaus" has closed. The hairdresser's web address was registered in its name. Now somebody else has it. Write the paragraph that would have prevented it.</p>`,
      kind: 'doc',
      title: 'Accounts and handover',
facts: '<p>What is needed: the <b>web address</b>, the <b>hosting</b> and the <b>code</b>. The hairdresser should own everything <b>from the first day</b>. At the end: hand over within <b>10 days</b>, then change the passwords.</p>',
parts: [
  { id: 'own', label: 'Who owns the accounts?', rows: 2, need: [[{ all: [['web address', 'domain'], 'hosting'] }, 'Both accounts by name'], [['client', 'hairdresser'], 'Who they belong to'], [['first day', 'from the start', 'beginning'], 'From when']] },
  { id: 'access', label: 'What does the studio have?', rows: 1, need: [[['access'], 'Access, not ownership']] },
  { id: 'end', label: 'What happens at the end?', rows: 3, need: [[['code'], 'The code is handed over'], [{ all: [['10', 'ten']] }, 'Until when'], [['password'], 'The passwords']] }
],
      solution: `own: The web address and the hosting belong to the client, the hairdresser, from the first day.
access: The studio only has access to them.
end: Within ten days after the end, the studio hands over the code and all documents. After that the client changes the passwords.`
    },
    {
      id: 'fix-client-papers-5',
      title: 'Paper 5: the SLA that nobody can keep',
      instructions: `<p>A studio of three people writes: "100% uptime, every fault is repaired within 30 minutes, day and night." Price: $80 a month. Make an honest offer out of it.</p>`,
      kind: 'doc',
      title: 'Support',
facts: '<p>What three people can do: Monday to Friday, <b>9 to 17</b>. First answer to a standstill within <b>2 hours</b>. The hosting company promises <b>99.5%</b>. The client is a <b>library</b> that\'s open on weekdays.</p>',
parts: [
  { id: 'up', label: 'Uptime', rows: 1, need: [[(t) => { const m = /(\d\d(?:\.\d+)?)\s?%/.exec(t); return !!m && +m[1] >= 95 && +m[1] <= 99.5; }, 'A number that isn\'t above the hosting company\'s']] },
  { id: 'when', label: 'When is somebody there?', rows: 1, need: [[{ all: ['9', '17'] }, 'The hours'], [{ not: ['day and night', '24/7', 'always'] }, 'Not day and night']] },
  { id: 'how', label: 'What do we promise when everything stands still?', rows: 2, need: [[{ all: [['2 hours', 'two hours']] }, 'The time'], [['answer', 'begin', 'start', 'respond', 'look at'], 'A first answer, not the repair']] }
],
      solution: `up: 99.5% a month, without announced maintenance.
when: Monday to Friday from 9 to 17.
how: Within two hours in this time, somebody answers and begins to look for the fault.`
    }
  ],
  quiz: [
    { q: 'Which word in an offer is the most expensive?', options: ['"Everything"', '"Monday"', '"Please"'], answer: 0, explain: 'Everybody understands something else by it.' },
    { q: 'A studio of three promises help day and night. What will happen?', options: ['It works well', 'They\'ll break the promise, or themselves', 'Nobody will ever call'], answer: 1, explain: 'Promise what you can keep on holiday too.' },
    { q: 'What helps against a lost web address?', options: ['A reminder in the studio\'s calendar', 'Paying for ten years', 'The account belongs to the client from the first day'], answer: 2, explain: 'Then the studio can close without anything getting lost.' }
  ],
  project:
  {
    id: 'fix-client-papers-p',
    title: 'Your list for reading contracts',
    instructions: `<p>Write your own list of questions for proposals and contracts.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Seven questions that you put to every paper', placeholder: '...', rows: 4 }, { label: '2. Three sentences at which you become careful', placeholder: '...', rows: 4 }, { label: '3. When do you call a lawyer?', placeholder: '...', rows: 4 }],
    checklist: ['One question is about the end', 'One question is about silence', 'I know my limits'],
    model: `<ol><li>What exactly is delivered? 2. What isn't? 3. Who decides that it's finished, and how? 4. What if nobody answers? 5. Who owns what, from when on? 6. Who pays when? 7. How does it end?</li></ol>
<p><b>Careful at:</b> "everything", "until satisfied", "for ever".</p>
<p><b>A lawyer:</b> when it's about more money than I could lose, about rights to the work, about liability, or about a client in another country.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
