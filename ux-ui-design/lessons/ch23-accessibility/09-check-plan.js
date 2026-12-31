window.LESSONS.push({
  id: 'check-plan',
  title: 'Checking and planning it in',
  summary: 'Tools find some, people the rest.',
  sections: [
    {
      heading: '"All green!"',
      html: `
<p>Theo is proud: the checking tool finds zero errors. The next day, Amara Diallo, who's blind and tests for the team, tries to buy a ticket. After four minutes, Amara's stuck: the calendar has names for all its buttons, "Button 1" to "Button 31". The tool was satisfied. There <b>is</b> a name, after all.</p>
`
    },
    {
      heading: 'What tools can and can\'t do',
      html: `
<p><b>They find:</b> missing alt texts, missing names, too little contrast, skipped heading levels. According to the study, that's <b>between a third and a bit more than half</b> of the problems. Well-known ones: axe DevTools, WAVE, Lighthouse in Chrome, and contrast checkers for Figma.</p>
<p><b>They don't find:</b> whether the alt text is <b>right</b>, whether the order makes sense, whether the error message helps, whether the calendar can be used.</p>
`
    },
    {
      heading: 'Four rounds',
      html: `
<ol><li><b>Tool:</b> five minutes, on every page, automatically with every change.</li><li><b>By hand:</b> keyboard only. Zoom to 200% and 400%. Grey view. Animations off.</li><li><b>Screen reader:</b> the most important path, with eyes closed.</li><li><b>People</b> who use aids every day, with their own device. Pay them like everybody else, better a little more. And ask beforehand what they need: ramp, sign language, large print.</li></ol>
`
    },
    {
      heading: 'Planning it in instead of repairing it',
      html: `
<p>Repairing costs far more than doing it right away (Chapter 1: the later, the more expensive). So it belongs in every step:</p>
<div class="tbl"><table><tr><th>Phase</th><th>What belongs there</th></tr><tr><td><b>Research</b></td><td>people with disabilities among the participants</td></tr><tr><td><b>Wireframe</b></td><td>headings with levels, reading order</td></tr><tr><td><b>Mockup</b></td><td>contrast, text at 200%, focus, error states</td></tr><tr><td><b>Handover</b></td><td><b>accessibility notes:</b> names, roles, order, alt texts</td></tr><tr><td><b>Building</b></td><td>real HTML elements, automatic test</td></tr><tr><td><b>"Finished" means</b></td><td>tested with the keyboard and the screen reader</td></tr></table></div>
`
    },
    {
      heading: 'Accessibility notes on a design',
      html: `
<p>What you can't see in the picture, you write next to it.</p>
`,
      tip: 'Start with <b>one</b> path and do it properly: buying a ticket. A single accessible path is worth more than ten half-accessible pages.'
    }
  ],
  exercises: [
    {
      id: 'check-plan-1',
      title: 'Write an obstacle report',
      instructions: `<p>Amara was stuck in the calendar. Write it down so that Theo can repair it tomorrow.</p>`,
      kind: 'doc',
      title: 'Obstacle report', facts: '<b>Observed on 14 March:</b> Amara, screen reader NVDA. Page "Choose a day". Every day in the calendar is read out as "Button 1", "Button 2" and so on. It\'s impossible to hear which day is full or chosen. Amara gave up after 4 minutes. <b>Rule:</b> WCAG 4.1.2, name, role, value (level A). <b>Repair:</b> name such as "Saturday, 12 June, 9 places left", state "chosen".',
parts: [
  { id: 'where', label: 'Where, and with what?', hint: 'Page and aid.', rows: 2, need: [[['Choose a day', 'calendar'], 'the page'], [['NVDA', 'screen reader'], 'the aid']] },
  { id: 'what', label: 'What happens, and what does it mean for the person?', hint: 'What you hear, and what follows.', rows: 3, need: [[['Button 1', '"Button'], 'what you hear'], [['gave up', 'stuck', 'can\'t', 'impossible'], 'the consequence']] },
  { id: 'fix', label: 'How do we repair it, and which rule is it?', hint: 'An example, and the number.', rows: 3, need: [[['12 June', 'places'], 'an example of a good name'], [['chosen'], 'the state'], [['4.1.2'], 'the number of the rule']] },
  { id: 'prio', label: 'How urgent is it?', hint: 'High, medium or low, with a reason.', rows: 2, need: [[['high', 'at once', 'first', 'blocker'], 'high'], [{ min: 6 }, 'a reason, at least 6 words']] }
],
check: ['Theo can start without asking.', 'It\'s about the page, not about Amara.'],
      solution: `where: Page "Choose a day", calendar, with the screen reader NVDA.
what: Every day is read out as "Button 1", "Button 2". Nobody can hear which day it is or whether it is full. Amara gave up after 4 minutes.
fix: The name of each day is "Saturday, 12 June, 9 places left", the state is "chosen". WCAG 4.1.2, level A.
prio: High. Without the calendar, nobody with a screen reader can buy a ticket.`
    },
    {
      id: 'check-plan-2',
      title: 'Who finds it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tool', 'Person'],
      items: [
      { text: 'A picture without an alt text', bucket: 'Tool', why: 'Missing is missing.' },
      { text: 'The alt text says "Photo 3"', bucket: 'Person', why: 'There is one, but it says nothing.' },
      { text: 'Contrast 2.9 to 1', bucket: 'Tool', why: 'Can be calculated.' },
      { text: 'The focus jumps from the date to the footer and back', bucket: 'Person', why: 'Every single step is correct.' },
      { text: '"Invalid input" helps nobody', bucket: 'Person', why: 'It takes understanding.' },
      { text: 'Heading level 2 is followed by level 4', bucket: 'Tool', why: 'Can be counted.' }
    ]
    },
    {
      id: 'check-plan-3',
      title: 'Three weeks before the launch',
      instructions: `<p>There's no budget left for a large test. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Install an overlay', why: 'See the lesson about the law.' },
      { text: 'Wait until after the launch', why: 'Then the obstacles are already in people\'s way.' },
      { text: 'Tool, keyboard and screen reader for the booking path, and one hour with two people who use aids', why: 'One path, done properly.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A checking tool reports zero errors. What do you know?', options: ['The page is accessible', 'The errors that a machine can find are gone. The rest is found by people', 'The tool is broken'], answer: 1, explain: '"Button 17" is a name too.' },
    { q: 'When does accessibility belong in the project?', options: ['At the end, as a last check before the launch, when everything\'s built and no longer changes', 'From the beginning, in every phase', 'Only if somebody complains'], answer: 1, explain: 'Repairing costs many times as much.' },
    { q: 'What belongs in the accessibility notes of a design?', options: ['The hours worked and the versions of the design that were rejected', 'The names of the people who tested it', 'Names, roles, reading order, states and alt texts'], answer: 2, explain: 'Everything that you can\'t see in the picture.' }
  ],
  project:
  {
    id: 'check-plan-p',
    title: 'Your plan',
    instructions: `<p>Plan accessibility for your project in such a way that it doesn't get forgotten.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The one path you start with', placeholder: '...', rows: 4 }, { label: 'What you check yourself, how often, with which tool', placeholder: '...', rows: 4 }, { label: 'Whom you invite, and how you pay them', placeholder: '...', rows: 4 }, { label: 'Accessibility notes for one page: names, roles, order', placeholder: '...', rows: 4 }, { label: 'What "finished" means from now on', placeholder: '...', rows: 4 }],
    checklist: ['For every phase, there\'s at least one item'],
    model: `<p><b>Path:</b> "Whose turn is it tonight?" up to "Done".</p>
<p><b>Myself:</b> axe on every page, keyboard every Friday, VoiceOver before each version.</p>
<p><b>Invited:</b> Mrs Petrov (large letters), and through the association for the blind one person with VoiceOver. $60 per hour.</p>
<p><b>Notes, page "Tonight":</b> heading 1 "Tonight". 1. "Done", button. 2. "Swap", button. After "Done": "Saved" is read out.</p>
<p><b>Finished means:</b> works with the keyboard, at 200%, and with VoiceOver.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
