window.LESSONS.push({
  id: 'ai-system',
  title: 'AI and your design system',
  summary: 'Giving tools your parts and rules through MCP.',
  sections: [
    {
      heading: 'The 24th button',
      html: `
<p>Mai has an agent build a page: "A page for lost property." It's there in two minutes. It has a button. Beautiful, blue, new. Number 24.</p>
<p>The agent didn't know that there's a system. <b>You have to give it to it.</b></p>
`
    },
    {
      heading: 'How does the system get to the agent?',
      html: `
<p><b>MCP</b> (Model Context Protocol) is a common way for AI tools to ask other programs. Many design tools and systems offer an MCP server. Figma's works in <b>both directions</b>:</p>
<ul><li><b>From the design to the code:</b> the agent doesn't see a picture, but frames, components, variables and their names.</li><li><b>From the code to the design:</b> a built page comes back to Figma as frames that can be edited.</li></ul>
<p>(Checked in December 2026.)</p>
`
    },
    {
      heading: 'What you have to do for it',
      html: `
<p>Everything that helps people helps the agent too:</p>
<ol><li><b>Clear names.</b> <code>button-main</code>, not <code>Frame 4182</code>.</li><li><b>Variables</b> instead of typed-in values. It can only use what has a name.</li><li><b>Descriptions</b> on the components: "For decisions that can't be undone. For news, take <i>Message</i>."</li><li><b>Auto layout</b>, so that it can see the structure.</li><li><b>A link between design and code</b> (in Figma: <b>Code Connect</b>), so that it finds the right component instead of rebuilding it.</li><li><b>A file of rules</b> in the project: "Use only components from <code>@lantern/ui</code>. If something's missing, ask, don't invent." Agents read files such as <code>AGENTS.md</code> or <code>CLAUDE.md</code> at the beginning.</li></ol>
`
    },
    {
      heading: 'The best rule is "ask"',
      html: `
<p>Without this sentence, an agent always finds a solution, if need be an invented one. <b>"If there's no suitable part, stop and say what's missing"</b> turns the 24th button into a request to the system.</p>
`
    },
    {
      heading: 'And afterwards: check it by machine',
      html: `
<p>Rules that a program can check don't have to be watched by a person: no hex values outside the tokens, no own <code>&lt;button&gt;</code> elements, contrast. Theo can build that into the pipeline. Then it applies to agents <b>and</b> to people.</p>
`,
      tip: 'Test your guidance with an agent: give it the page about the dialog and five cases. If it decides wrongly, a new colleague would probably have, too.'
    }
  ],
  exercises: [
    {
      id: 'ai-system-1',
      title: 'The file of rules',
      instructions: `<p>Write the rules that every agent gets that builds something for Lantern Ferries.</p>`,
      kind: 'doc',
      title: 'Rules for agents', facts: '<b>Library:</b> @lantern/ui with Button, Field, Card, Message, Dialog. <b>Colours:</b> only variables, such as --accent. <b>Words:</b> "ticket", not "booking"; "sailing", not "departure event"; no "Submit". <b>Have happened:</b> a new blue button, a made-up phone number, a page without a label on the field.',
parts: [
  { id: 'parts', label: 'Parts: what must be used?', hint: 'With the name of the library.', rows: 2, need: [[['@lantern/ui'], 'the library'], [['only'], 'that only these are allowed']] },
  { id: 'miss', label: 'What to do if something\'s missing?', hint: 'The most important sentence.', rows: 2, need: [[['ask', 'stop', 'say what'], 'ask or stop'], [['invent', 'build your own', 'new'], 'don\'t invent']] },
  { id: 'values', label: 'Colours and distances', hint: 'Variables, no hex values.', rows: 2, need: [[['variable', '--accent', 'token'], 'the variables'], [['hex', 'typed', 'own values', 'no other'], 'what\'s not allowed']] },
  { id: 'words', label: 'Words', hint: 'Two examples: this way, not that way.', rows: 2, need: [[['ticket'], 'ticket'], [['not', 'never'], 'what not to write']] },
  { id: 'facts', label: 'Facts', hint: 'What about phone numbers, prices and times?', rows: 2, need: [[['price', 'phone', 'time', 'fact'], 'which facts'], [['never', 'don\'t', 'only', 'not'], 'don\'t make them up']] }
],
check: ['Every rule comes from something that really happened.', 'It fits on one page.'],
      solution: `parts: Use only components from @lantern/ui: Button, Field, Card, Message, Dialog.
miss: If no part fits, stop and say what's missing. Don't build your own.
values: Colours and distances only through variables such as --accent. No hex values.
words: Write "ticket", not "booking". Buttons say what happens, never "Submit".
facts: Take prices, times and phone numbers only from the data. Never make them up. If one is missing, write [missing].`
    },
    {
      id: 'ai-system-2',
      title: 'Does it help the agent?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Doesn\'t help'],
      items: [
      { text: 'Component with the description "At most one per page"', bucket: 'Helps', why: 'It can read that.' },
      { text: 'Layer "Rectangle 88 copy"', bucket: 'Doesn\'t help', why: 'Says nothing.' },
      { text: 'Variable accent instead of a typed-in teal', bucket: 'Helps', why: 'It has a name.' },
      { text: 'A picture of the page as a PNG', bucket: 'Doesn\'t help', why: 'It has to guess the values.' },
      { text: '"If something\'s missing, ask"', bucket: 'Helps', why: 'No 24th button.' },
      { text: '"Make it on-brand"', bucket: 'Doesn\'t help', why: 'What does that mean?' }
    ]
    },
    {
      id: 'ai-system-3',
      title: 'An agent delivers a page with a new kind of card',
      instructions: `<p>It's well made. What happens now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Forbid agents', why: 'Then the pages come about without rules.' },
      { text: 'Keep it, it\'s there now', why: 'That\'s how 23 buttons came about.' },
      { text: 'First look: does an existing card do it? If not, it goes through the same request as everybody\'s', why: 'The same rules for people and machines.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does MCP do for design systems?', options: ['It draws new components every night', 'It lets AI tools read components, variables and names directly, instead of guessing from a picture', 'It\'s a seal of quality, awarded to those systems that have been checked by an expert'], answer: 1, explain: 'Figma\'s works in both directions.' },
    { q: 'Which rule prevents invented components best?', options: ['"If no part fits, stop and say what\'s missing"', '"Be creative"', '"Please make sure that the result looks as if it had been made by one of our best designers"'], answer: 0, explain: 'Without it, an agent always finds a solution.' },
    { q: 'What helps both new colleagues and agents?', options: ['Layers called "Frame 4182"', 'A secret folder in which only the design team can find the most important rules', 'Clear names, descriptions and variables'], answer: 2, explain: 'Order is worth it twice.' }
  ],
  project:
  {
    id: 'ai-system-p',
    title: 'Make your system readable',
    instructions: `<p>Prepare your project so that a tool can use it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your rules for agents: parts, values, words, facts', placeholder: '...', rows: 4 }, { label: 'The sentence about what\'s missing', placeholder: '...', rows: 4 }, { label: 'Descriptions for your three components', placeholder: '...', rows: 4 }, { label: 'Which layers or tokens still have bad names?', placeholder: '...', rows: 4 }, { label: 'Test: a small task. What do you expect, where will it go wrong?', placeholder: '...', rows: 4 }],
    checklist: ['A new colleague could work with the same file'],
    model: `<p><b>Parts:</b> only <code>day-row</code>, <code>bin-tag</code>, <code>button-main</code>, <code>button-second</code>, <code>message</code>.</p>
<p><b>Missing?</b> "Stop and write what's missing."</p>
<p><b>Description <code>bin-tag</code>:</b> "Shows the kind of bin, with word and colour. Not a price tag, not a button."</p>
<p><b>Bad names:</b> "Frame 12", "Group copy 3".</p>
<p><b>Test:</b> "Page for guests." Expected mistake: it invents avatars.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
