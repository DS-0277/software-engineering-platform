window.LESSONS.push({
  id: 'guidance',
  title: 'Writing guidance',
  summary: 'When to use it, when not, with examples.',
  sections: [
    {
      heading: 'The question that comes every week',
      html: `
<p>"Noor, do I use the dialog or the message here?" Noor has now answered it 31 times. Every answer took five minutes and helped one person. A <b>page of guidance</b> takes an hour and helps everybody who comes after.</p>
`
    },
    {
      heading: 'The structure of a page',
      html: `
<ol><li><b>One sentence:</b> what's it for?</li><li><b>Use it when ... / Rather not when ...</b>, with a pointer to what's better then.</li><li><b>A picture:</b> right and wrong, side by side, with a reason.</li><li><b>Words:</b> how do you write in it?</li><li><b>Behaviour and accessibility:</b> what does the component do by itself, what do <b>you</b> have to do?</li><li><b>Code and Figma link.</b></li><li><b>Why like this?</b> Two sentences and a date. It saves the same discussion next year.</li></ol>
`
    },
    {
      heading: 'Rules that are followed',
      html: `
<ul><li><b>Say the reason:</b> "Only one main button per page, otherwise nobody knows where to look first." People follow reasons, not commands.</li><li><b>"Always" and "never" only if it's true.</b> "Usually" is honest.</li><li><b>Real examples</b> from your own product, not "Lorem ipsum".</li><li><b>Short.</b> Whoever reads it is in the middle of work.</li><li><b>Where the work is:</b> link it from Figma and from the code. Nobody goes to a separate website by chance.</li></ul>
`,
      tip: 'The best source for guidance is the chat. Search for the questions of the last three months. The five most common ones are your first five pages.'
    }
  ],
  exercises: [
    {
      id: 'guidance-1',
      title: 'Write the page for "Message"',
      instructions: `<p>Use the facts, and write it so that Mai can decide in ten seconds.</p>`,
      kind: 'doc',
      title: 'Guidance: Message', facts: '<b>Component:</b> Message. Appears at the top of the page or directly at the spot. Four kinds: info, success, warning, error. <b>Good for:</b> a cancelled sailing, a saved change, a payment that didn\'t work. <b>Not good for:</b> decisions (dialog), a wrong entry in a field (error at the field), advertising. <b>Rule:</b> at most one action. <b>Reason:</b> two buttons make it a decision, and that belongs in a dialog.',
parts: [
  { id: 'one', label: 'One sentence: what\'s it for?', hint: 'At most 15 words.', rows: 2, need: [[{ max: 15 }, 'at most 15 words'], [{ min: 5 }, 'at least 5 words'], [{ not: ['component', 'modal', 'overlay'] }, 'no technical terms']] },
  { id: 'use', label: 'Use it when ...', hint: 'Two real examples.', rows: 3, need: [[['cancel', 'saved', 'payment', 'sailing'], 'an example from the ferry']] },
  { id: 'not', label: 'Rather not when ... (and what instead?)', hint: 'Point to the right component.', rows: 3, need: [[['dialog'], 'the dialog for decisions'], [['field'], 'the error at the field']] },
  { id: 'rule', label: 'The rule about buttons, with a reason', hint: 'Because ...', rows: 3, need: [[['one'], 'at most one'], [['because', 'otherwise', 'since', 'so that'], 'the reason']] }
],
check: ['Mai doesn\'t have to ask anybody afterwards.', 'Every "not" says what to take instead.'],
      solution: `one: Tells people that something has happened that affects them.
use: The 10:15 is cancelled. A change has been saved. A payment didn't work.
not: For decisions, take the dialog. For a wrong entry, take the error directly at the field. Never for advertising.
rule: At most one button, because two buttons make it a decision, and that belongs in a dialog.`
    },
    {
      id: 'guidance-2',
      title: '"Never use red!"',
      instructions: `<p>That's in the guidance for buttons. How do you improve it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the sentence', why: 'Then there\'ll soon be four red buttons on one page.' },
      { text: '"NEVER use red!!!"', why: 'Louder isn\'t clearer.' },
      { text: '"Red only for what destroys something, such as \'Delete account\'. Otherwise people no longer notice the danger."', why: 'When, and why.' }
    ],
      answer: 2
    },
    {
      id: 'guidance-3',
      title: 'Does it belong on the page?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: '"Rather not for forms, take a page"', bucket: 'Yes', why: 'When not, and what instead.' },
      { text: '"Was drawn by three designers in spring"', bucket: 'No', why: 'Helps nobody at 16:55.' },
      { text: 'Two pictures: right and wrong', bucket: 'Yes', why: 'Understood faster than text.' },
      { text: '"You have to write the name of the button yourself, the rest is done by the component"', bucket: 'Yes', why: 'Who does what.' },
      { text: '"Our dialog is innovative and user-centred"', bucket: 'No', why: 'Praise.' },
      { text: '"Decided in March 2027, because two buttons got mixed up in the test"', bucket: 'Yes', why: 'Saves the next discussion.' }
    ]
    }
  ],
  quiz: [
    { q: 'What should be at the top of a page of guidance?', options: ['The history of the component', 'What it\'s for, in one sentence', 'The technical data, such as corners, shadow and distance to the edge in all sizes'], answer: 1, explain: 'Then: when, when not, what instead.' },
    { q: 'What makes people follow a rule?', options: ['A comprehensible reason', 'Capital letters', 'A threat that their work will be sent back if they don\'t stick to it from now on'], answer: 0, explain: '"Otherwise nobody knows where to look first."' },
    { q: 'Where do you find the topics for the first pages of guidance?', options: ['In the systems of the largest companies, since they\'ve certainly thought of everything', 'In the alphabet, from A to Z', 'In the questions that keep coming up in the chat'], answer: 2, explain: 'Five questions, five pages.' }
  ],
  project:
  {
    id: 'guidance-p',
    title: 'A page of guidance',
    instructions: `<p>Write one for a component of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The sentence', placeholder: '...', rows: 4 }, { label: 'Use it when / rather not when, with what instead', placeholder: '...', rows: 4 }, { label: 'Right and wrong: two examples', placeholder: '...', rows: 4 }, { label: 'Words: how do you write in it?', placeholder: '...', rows: 4 }, { label: 'Why like this? Reason and date', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else read it and then decided correctly in a test case'],
    model: `<p><b>Swap note.</b> Asks somebody to take over your turn.</p>
<p><b>When:</b> you can't on a day. <b>Rather not:</b> you've forgotten it (take "still outside").</p>
<p><b>Right:</b> "Can you do Thursday? I'm away." <b>Wrong:</b> "Request No. 14 pending."</p>
<p><b>Words:</b> as you'd say it on the stairs.</p>
<p><b>Why:</b> in the test, "request" sounded like an office (November).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
