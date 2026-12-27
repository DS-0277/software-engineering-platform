window.LESSONS.push({
  id: 'working-with-suppliers',
  title: 'Working with suppliers',
  summary: 'Checks, changes, disputes and ending well.',
  sections: [
    {
      heading: 'The contract is in the drawer',
      html: `
<p>A signed contract doesn't build a kitchen. From now on, it's about people who work for you but not under you. Three habits make most of the difference:</p>
<ul><li><b>Look early.</b> Not only at the end. Agree on two or three intermediate results that you can see: "On 1 April, we'll look at the cupboards in the workshop."</li><li><b>Write short notes.</b> After every phone call two lines: "As agreed: ..." It isn't mistrust. It's a memory for both of you.</li><li><b>Pay on time.</b> Whoever pays punctually gets the better people the next time it gets tight.</li></ul>
`
    },
    {
      heading: 'When something goes wrong',
      html: `
<p>In this order, and not in any other:</p>
<ol><li><b>Ask what happened.</b> "What's going on, and what do you need?" Often half of it lies with you: a missing drawing, a late answer.</li><li><b>Look at the contract</b> by yourself. What was agreed?</li><li><b>Agree on something concrete,</b> with a date, in writing.</li><li><b>Go one step higher:</b> their boss, your boss. Say so beforehand.</li><li><b>Mediation, then a lawyer.</b> By then, you've both lost already.</li></ol>
<p>Whoever begins with 5 gets a letter back, but no kitchen.</p>
`
    },
    {
      heading: 'Ending well',
      html: `
<p>At the end: a list of what's still open, with dates. The last payment only after that, but in proportion. Hand over drawings, manuals and guarantees. And ask each other two questions: "What should we do again? What not?" Good suppliers are rare. You keep them by the way in which you say goodbye.</p>
`,
      tip: 'Once a month, ask your most important supplier: "What do we do that makes your work harder?" The answers save you more than any negotiation.'
    }
  ],
  exercises: [
    {
      id: 'working-with-suppliers-1',
      title: 'Trouble with a supplier',
      instructions: `<p>Put the steps in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask what has happened, and what the other side needs', 'Look up what was agreed', 'Agree on something concrete with a date, in writing', 'Involve the bosses of both sides, after saying so', 'Mediation', 'Lawyer']
    },
    {
      id: 'working-with-suppliers-2',
      title: '"Just quickly"',
      instructions: `<p>The painter on site asks you: "Shall I just quickly do the outside of the shed as well?" You think it's a good idea. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, that isn\'t in the contract."', why: 'Perhaps it was a good offer.' },
      { text: '"Ask Rosa."', why: 'And who\'s managing the project?' },
      { text: '"Yes, please!"', why: 'Three weeks later: $640, "as discussed".' },
      { text: '"What would it cost?" "About $600." "I\'ll check and send you two lines by noon."', why: 'Every change gets a price before the work, even the friendly ones.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'A supplier is late. What\'s your first step?', options: ['The letter from the lawyer', 'Reminding them of the penalty', 'Asking what has happened and what they need', 'Looking for another one'], answer: 2, explain: 'Often a part of the cause lies with you.' },
    { q: 'Why two lines after each phone call?', options: ['Out of mistrust', 'So that both remember the same thing', 'Because the law demands it', 'For the archive'], answer: 1, explain: 'Half of all quarrels are two honest memories.' },
    { q: 'When do you make the last payment?', options: ['At the beginning', 'On delivery', 'After acceptance, with a small, fitting part kept back for open points', 'Never entirely'], answer: 2, explain: 'In proportion: $200 for a strip, not $4,300.' }
  ],
  project:
  {
    id: 'working-with-suppliers-p',
    title: 'Your rules of the game',
    instructions: `<p>For working with a supplier (or craftsperson, freelancer) in your project:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which intermediate results do you look at, and when?', placeholder: '...', rows: 4 }, { label: '2. How do you keep agreements?', placeholder: '...', rows: 4 }, { label: '3. Who may order extras, and how?', placeholder: '...', rows: 4 }, { label: '4. The two-line note after a phone call, as an example', placeholder: '...', rows: 4 }, { label: '5. How do you end it well?', placeholder: '...', rows: 4 }],
    checklist: ['I see something before it\'s finished', 'Extras need a price and a yes in writing', 'I know what the other side needs from me, and by when'],
    model: `<p><b>Website by a freelancer. Looking:</b> first page as a sketch on 5 May, clickable on 19 May, everything on 2 June.</p>
<p><b>Agreements:</b> a shared page with date and decision.</p>
<p><b>Extras:</b> only I, only by mail, with hours.</p>
<p><b>Note:</b> "Hi Noor, as discussed: the contact form comes without photo upload, that saves three hours. You'll get the texts from me by Friday."</p>
<p><b>What Noor needs from me:</b> texts by 14 May. That's <i>my</i> deadline.</p>
<p><b>End:</b> a list of open points, passwords handed over, the bill paid within a week, and a recommendation.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
