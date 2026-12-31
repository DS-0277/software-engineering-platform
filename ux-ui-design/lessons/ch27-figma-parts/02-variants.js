window.LESSONS.push({
  id: 'variants',
  title: 'Variants and properties',
  summary: 'One button, all its forms.',
  sections: [
    {
      heading: 'Eleven buttons, or one?',
      html: `
<p>After a month, the library contains: "Button", "Button red", "Button small", "Button with icon", "Button small with icon red", and so on. Nobody finds anything any more. <b>Variants</b> put the relatives into one box, and <b>properties</b> are the switches on it.</p>
`
    },
    {
      heading: 'Four kinds of properties',
      html: `
<div class="tbl"><table><tr><th>Property</th><th>What it's for</th><th>Example</th></tr><tr><td><b>Variant</b></td><td>it looks different</td><td>kind, size, state</td></tr><tr><td><b>Boolean</b> (on or off)</td><td>something's there or not</td><td>icon yes/no</td></tr><tr><td><b>Text</b></td><td>the words</td><td>"Buy ticket"</td></tr><tr><td><b>Instance swap</b></td><td>exchange a part for another</td><td>ticket icon for a heart</td></tr></table></div>
<p>With these four, 60 drawings become a handful. The rule: <b>draw only what looks different.</b> Everything else is a switch.</p>
`
    },
    {
      heading: 'Names like in the code',
      html: `
<p>Theo's button has <code>variant="danger"</code> and <code>size="small"</code>. If the properties in Figma have <b>the same names</b>, you never have to translate again. So sit down together once, for half an hour, and agree on the words. It's the most valuable half hour of the whole project.</p>
`
    },
    {
      heading: 'All states, not just the pretty one',
      html: `
<p>For every part that can be operated, you need: normal, hover, pressed, focus, disabled, loading (Chapter 18). If one's missing, the developers have to invent it.</p>
<div class="home-box"><b>In Figma</b><p>Select the component, and click on the plus next to <b>Properties</b> on the right: Variant, Text, Boolean, Instance swap. Or select several components and choose "Combine as variants". In the instance, all the switches then appear on the right.</p></div>
`,
      tip: 'More than about 30 variants in one box? Then two components have probably been mixed up. "Button" and "Button, icon only" may live separately.'
    }
  ],
  exercises: [
    {
      id: 'variants-1',
      title: 'Give the danger button its own variant',
      instructions: `<p><code>btn</code> exists, <code>btn:danger</code> too. But the dangerous button "Delete account" was coloured by hand on an old copy. Use the variant instead, and take the second style for "Cancel".</p>`,
      kind: 'frame',
      design: `component btn frame pad="12 18" radius=10 fill=teal
  label text "Button" color=cream weight=700
component btn:danger frame pad="12 18" radius=10 fill=red
  label2 text "Button" color=cream weight=700
component btn:second frame pad="12 18" radius=10 fill=sand
  label3 text "Button" color=ink weight=700
s frame w=340 pad=16 gap=12 title="Delete account"
  t text "Delete your account?" size=22 weight=700
  p text "Your trips and your ten-trip card will be gone."
  a use of=btn label="Delete account" label2="Delete account" label3="Delete account"
  b use of=btn label="Keep account" label2="Keep account" label3="Keep account"`,
      can: { a: ['variant'], b: ['variant'] }, lock: ['s', 't', 'p', 'btn', 'btn:danger', 'btn:second', 'label', 'label2', 'label3'], pick: { variant: ['danger', 'second'] },
      goals: [
      { t: '"Delete account" uses the variant "danger"', f: function (s, h) { return (h.has('a/label2')); } },
      { t: '"Keep account" uses the variant "second"', f: function (s, h) { return (h.has('b/label3')); } }
    ],
      hint: 'Click on the button and choose the variant below.',
      solution: `a variant=danger
b variant=second`
    },
    {
      id: 'variants-2',
      title: 'Which property?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Variant', 'Boolean', 'Text', 'Swap'],
      items: [
      { text: 'Normal, hover, pressed', bucket: 'Variant', why: 'Looks different.' },
      { text: 'Icon in front of the word, yes or no', bucket: 'Boolean', why: 'Is there or isn\'t.' },
      { text: '"Buy ticket" or "Continue"', bucket: 'Text', why: 'Only the words.' },
      { text: 'Heart instead of ticket', bucket: 'Swap', why: 'Another part.' },
      { text: 'Large and small', bucket: 'Variant', why: 'Other distances.' },
      { text: 'The line "9 places left" in the card', bucket: 'Boolean', why: 'Sometimes there, sometimes not.' }
    ]
    },
    {
      id: 'variants-3',
      title: '144 variants',
      instructions: `<p>"Button" has 3 kinds, 4 states, 3 sizes, 2 with icon, 2 widths. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make the icon a switch and the width "fill". 36 are left. Then ask whether anybody needs the third size', why: 'Count before you draw.' },
      { text: 'Only draw the normal state', why: 'Then Theo invents the focus.' },
      { text: 'Draw all 144, to be thorough', why: 'And maintain all of them for ever.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do you make a variant?', options: ['Every new word on the button', 'What looks different, such as kind, size and state', 'Every page on which the button appears, so that it can be changed there separately'], answer: 1, explain: 'Words are a text property.' },
    { q: 'Why should the names of the properties be the same in Figma and in the code?', options: ['So that nobody has to translate, and design and code match', 'Because Figma doesn\'t allow other names', 'So that the code can be generated by itself and nobody needs to look at it any more'], answer: 0, explain: '<code>variant="danger"</code> here and there.' },
    { q: 'An icon is there sometimes, and sometimes not. What do you take?', options: ['Two separate components', 'A variant for each icon, multiplied by all of the sizes and states that exist', 'A boolean property, on or off'], answer: 2, explain: 'That halves the number of drawings.' }
  ],
  project:
  {
    id: 'variants-p',
    title: 'The table of a component',
    instructions: `<p>Plan the properties for the button or another part of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which component?', placeholder: '...', rows: 4 }, { label: 'Variants: which kinds, sizes, states?', placeholder: '...', rows: 4 }, { label: 'Switches, text, swaps', placeholder: '...', rows: 4 }, { label: 'How many drawings is that? How many would it be without the switches?', placeholder: '...', rows: 4 }, { label: 'What are the names in the code?', placeholder: '...', rows: 4 }],
    checklist: ['I only draw what looks different'],
    model: `<p><b>Day row.</b></p>
<p><b>Variants:</b> state: open, my turn, done, missed. <b>Switch:</b> note yes/no. <b>Text:</b> day, name. <b>Swap:</b> bin icon.</p>
<p><b>Drawings:</b> 4. Without switches: 4 × 2 × 4 bins = 32.</p>
<p><b>In the code:</b> <code>state="done"</code>, <code>hasNote</code>.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
