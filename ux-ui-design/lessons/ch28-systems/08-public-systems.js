window.LESSONS.push({
  id: 'public-systems',
  title: 'Learning from public systems',
  summary: 'Material, Carbon, GOV.UK and others.',
  sections: [
    {
      heading: 'Copying is allowed here',
      html: `
<p>Hundreds of companies have put their systems on the web, often with the code and the reasons. That's as if master carpenters left their workshops unlocked at night, with a note: "Do come in, the light's on the left." Go in.</p>
`
    },
    {
      heading: 'What you learn from which one',
      html: `
<div class="tbl"><table><tr><th>System</th><th>Look there for</th></tr><tr><td><b>GOV.UK</b></td><td>forms, error messages, words, research</td></tr><tr><td><b>Material 3</b></td><td>Android, colour roles, layout by window size</td></tr><tr><td><b>Apple HIG</b></td><td>iPhone, iPad, watch</td></tr><tr><td><b>Carbon</b> (IBM)</td><td>tables, data, density</td></tr><tr><td><b>Atlassian</b></td><td>tokens with clear names, tone of the texts</td></tr><tr><td><b>Polaris</b> (Shopify)</td><td>shops, admin pages, help with content</td></tr><tr><td><b>USWDS</b> (US government)</td><td>accessibility for public bodies</td></tr></table></div>
<p>(Checked in December 2026.) A collection of them, sorted by components: <b>component.gallery</b>. A look at five solutions to the same problem takes ten minutes, and nobody starts from zero any more.</p>
`
    },
    {
      heading: 'Take it over, adapt it, or build your own?',
      html: `
<ul><li><b>Take over:</b> an internal tool, little time. Take a finished system including the code.</li><li><b>Adapt:</b> finished, accessible behaviour with <b>your own tokens</b>. For most companies, the best way. (How that works with libraries such as Radix or shadcn is described in the Frameworks course, Chapter 13.)</li><li><b>Build your own:</b> large product, many teams, special needs such as the ticket machine with gloves.</li></ul>
`
    },
    {
      heading: 'What you mustn\'t copy',
      html: `
<p><b>Look:</b> Material's or Apple's look makes you look like Google or Apple. <b>Licences:</b> many are free for commercial use (Apache, MIT), others only for certain platforms. San Francisco, Apple's font, may only be used for Apple platforms, for example. <b>Decisions without the reasons:</b> IBM's dense table is made for people who sit at it for eight hours a day. Marek isn't one of them.</p>
`,
      tip: 'When you\'re unsure, look at GOV.UK first. Not because it\'s the most beautiful, but because it says <b>why</b>, and what went wrong.'
    }
  ],
  exercises: [
    {
      id: 'public-systems-1',
      title: 'Which approach for Lantern Ferries?',
      instructions: `<p>Two designers, two developers, 14 weeks. Website, app, machine, staff screens.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everything our own, right down to the date picker', why: '14 weeks are just about enough for that alone.' },
      { text: 'A finished library with accessible behaviour, with our tokens. Only the ticket machine gets parts of its own', why: 'Time for what\'s special.' },
      { text: 'Take over Material unchanged', why: 'Then the ferry looks like a Google app.' }
    ],
      answer: 1
    },
    {
      id: 'public-systems-2',
      title: 'Where do you look it up?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['GOV.UK', 'Material', 'Carbon', 'Apple HIG'],
      items: [
      { text: 'How do I write an error message for a missing date?', bucket: 'GOV.UK', why: 'Words and research.' },
      { text: 'What happens to the navigation on a folding phone?', bucket: 'Material', why: 'Window sizes.' },
      { text: 'How do I sort a table with 12 columns?', bucket: 'Carbon', why: 'Data.' },
      { text: 'Which height does a sheet have on the iPhone?', bucket: 'Apple HIG', why: 'Platform.' },
      { text: 'One question per page, or all of them?', bucket: 'GOV.UK', why: 'Forms.' },
      { text: 'How dense may a list for professionals be?', bucket: 'Carbon', why: 'Density.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which system is best known for forms, plain language and openly explained research?', options: ['GOV.UK', 'Material', 'Carbon, which was made by IBM for offices in which people work with large amounts of data'], answer: 0, explain: 'It also says what didn\'t work.' },
    { q: 'What\'s the best way for most small companies?', options: ['Building everything themselves, from the button to the date picker', 'Finished, accessible behaviour with their own tokens', 'Copying the look of the largest companies exactly'], answer: 1, explain: 'Time for what\'s special.' },
    { q: 'Why shouldn\'t you simply take over IBM\'s dense table for Marek?', options: ['It\'s protected by a licence for which a small company would have to pay a lot of money', 'It has the wrong font', 'It was made for people who work with it for hours every day'], answer: 2, explain: 'Always copy the reason as well.' }
  ],
  project:
  {
    id: 'public-systems-p',
    title: 'Five solutions, one problem',
    instructions: `<p>Compare how five systems solve the same component.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which component?', placeholder: '...', rows: 4 }, { label: 'Five systems, with one line each: what\'s special?', placeholder: '...', rows: 4 }, { label: 'Where do they agree?', placeholder: '...', rows: 4 }, { label: 'Where do they differ, and why do you think that is?', placeholder: '...', rows: 4 }, { label: 'What do you take for your project, and what not?', placeholder: '...', rows: 4 }],
    checklist: ['For at least one difference, I\'ve found the reason in the guidance'],
    model: `<p><b>Message at the top.</b></p>
<p>GOV.UK: large blue box, only one per page. Carbon: narrow, with a close button. Material: at the bottom, disappears. Atlassian: across the whole page. USWDS: with a thick edge on the left.</p>
<p><b>They agree:</b> icon plus word, four kinds, short.</p>
<p><b>They differ:</b> does it go away by itself? Material yes, GOV.UK never, "because people read at different speeds".</p>
<p><b>I take:</b> GOV.UK's staying, Carbon's close button.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
