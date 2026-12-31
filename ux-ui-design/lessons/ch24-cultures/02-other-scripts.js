window.LESSONS.push({
  id: 'other-scripts',
  title: 'Right to left, and other scripts',
  summary: 'Mirroring, and scripts such as Khmer.',
  sections: [
    {
      heading: 'The page in the mirror',
      html: `
<p>Arabic, Hebrew, Persian and Urdu are read from <b>right to left</b>. More than half a billion people read like that. For them, "forwards" is on the left. So it isn't enough to translate the words: the whole <b>layout is mirrored</b>. The menu, the arrows, the progress bar.</p>
`
    },
    {
      heading: 'What\'s mirrored, and what isn\'t?',
      html: `
<div class="tbl"><table><tr><th>Mirrored</th><th>Stays</th></tr><tr><td>layout, menus, tabs, order of the columns</td><td>photos, maps, logos</td></tr><tr><td>arrows "back" and "next", progress bars</td><td>the play button and the timeline of a video</td></tr><tr><td>icons with a direction: list, speech bubble, walking person</td><td>tick, magnifying glass, clock (it runs clockwise everywhere)</td></tr><tr><td></td><td>numbers, phone numbers, "09:40"</td></tr></table></div>
<p>In CSS, you hardly have to do anything twice if you say <b>"start" and "end"</b> instead of left and right: <code>margin-inline-start</code>, <code>padding-inline-end</code>, <code>text-align: start</code>. Then <code>dir="rtl"</code> on the page is enough. In Figma, auto layout does much of the work.</p>
`
    },
    {
      heading: 'Sophea\'s grandmother reads Khmer',
      html: `
<p>Sophea Chan books for the whole family. Khmer, the script of Cambodia, teaches a designer a lot, because it's different in so many ways:</p>
<ul><li><b>Signs above and below the letters,</b> sometimes two storeys down. Line spacing of 1.6 to 1.8 instead of 1.4.</li><li><b>No spaces between words.</b> Spaces stand between phrases. The browser needs to know the language (<code>lang="km"</code>) so that it breaks lines in the right places.</li><li><b>No capital letters.</b> Emphasis through size and weight, not with BLOCK LETTERS.</li><li><b>It needs a font that contains it.</b> Otherwise little boxes appear: ▯▯▯. "Noto Sans Khmer" is free, and so are the Noto fonts for nearly every script in the world.</li><li><b>Fine details</b> need larger letters: 18 rather than 16 pixels.</li></ul>
<p>The same questions help with <b>every</b> script: How high? Where may it break? Are there capitals, italics, bold? Which font? How large?</p>
`,
      tip: 'Never judge a script that you can\'t read by its looks. Show it to somebody who grew up with it. "That looks like a wedding invitation" is a sentence you\'ll never get from a tool.'
    }
  ],
  exercises: [
    {
      id: 'other-scripts-1',
      title: 'One stylesheet for both directions',
      instructions: `<p>Card 2 is in Arabic (<code>dir="rtl"</code>). But the coloured edge, the distances and the text alignment are nailed to the left. Replace left and right with start and end.</p>`,
      kind: 'live',
      files: {
      'index.html': `<article class="card" id="en" lang="en"><b>Alder</b><span class="time">09:40</span><p>Pier 2</p></article>
<article class="card" id="ar" lang="ar" dir="rtl"><b>ألدر</b><span class="time">09:40</span><p>الرصيف 2</p></article>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 18px system-ui, sans-serif; padding: 16px; margin: 0; }
.card { background: #e8d9ba; border-radius: 8px; border-left: 6px solid #17695f; padding: 12px 12px 12px 18px; margin-bottom: 14px; text-align: left; }
.time { margin-left: 24px; }
p { margin: 4px 0 0; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 240,
      goals: [
      { t: 'English: the green edge is on the left', js: `return num('#en', 'border-left-width') >= 5 && num('#en', 'border-right-width') === 0;`, keep: true },
      { t: 'Arabic: the green edge is on the right, and only there', js: `return num('#ar', 'border-right-width') >= 5 && num('#ar', 'border-left-width') === 0;` },
      { t: 'Arabic: more room on the side of the edge', js: `return num('#ar', 'padding-right') > num('#ar', 'padding-left') && num('#en', 'padding-left') > num('#en', 'padding-right');` },
      { t: 'Arabic text begins on the right', js: `var a = css('#ar', 'text-align'); return a === 'start' || a === 'right';` },
      { t: 'The time keeps its distance from the name in both languages', js: `return num('#ar .time', 'margin-right') >= 16 && num('#ar .time', 'margin-left') === 0 && num('#en .time', 'margin-left') >= 16;` },
      { t: 'There\'s only one rule for both, with "inline" instead of left and right', js: `return has(/inline-start/) && !has(/#ar|rtl/) && !has(/(margin|border|padding)-(left|right)/);` }
    ],
      hint: '<code>border-inline-start: 6px solid #17695f; padding: 12px; padding-inline-start: 18px; text-align: start;</code> and <code>margin-inline-start: 24px</code>.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font: 18px system-ui, sans-serif; padding: 16px; margin: 0; }
.card { background: #e8d9ba; border-radius: 8px; border-inline-start: 6px solid #17695f; padding: 12px; padding-inline-start: 18px; margin-bottom: 14px; text-align: start; }
.time { margin-inline-start: 24px; }
p { margin: 4px 0 0; }`
    },
    {
      id: 'other-scripts-2',
      title: 'Mirror it for Arabic?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Mirror', 'Leave'],
      items: [
      { text: 'The arrow "back"', bucket: 'Mirror', why: 'Back is on the right.' },
      { text: 'The tick', bucket: 'Leave', why: 'It has no direction of reading.' },
      { text: 'The progress bar of the booking', bucket: 'Mirror', why: 'It fills up from the right.' },
      { text: 'The map of the islands', bucket: 'Leave', why: 'Rowan doesn\'t move to the east.' },
      { text: 'The phone number 555 0142', bucket: 'Leave', why: 'Digits run from left to right.' },
      { text: 'The order of the tabs', bucket: 'Mirror', why: 'The first one is on the far right.' }
    ]
    },
    {
      id: 'other-scripts-3',
      title: 'Khmer text on the display looks cramped, and signs are cut off',
      instructions: `<p>What do you change first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A narrower font', why: 'Then it gets even tighter.' },
      { text: 'Set everything in capital letters', why: 'There aren\'t any.' },
      { text: 'More line height and slightly larger letters', why: 'Signs above and below need room.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which of these isn\'t mirrored in an Arabic layout?', options: ['The back arrow', 'The progress bar', 'The time "09:40" and the photo'], answer: 2, explain: 'Only what has to do with the direction of reading.' },
    { q: 'What does <code>margin-inline-start</code> do better than <code>margin-left</code>?', options: ['It\'s faster', 'It follows the direction of reading: left in English, right in Arabic', 'It adds the distance on both sides at once, which saves one line for each element on the page'], answer: 1, explain: 'One stylesheet for both.' },
    { q: 'Little empty boxes appear instead of Khmer letters. Why?', options: ['The font doesn\'t contain the script', 'The text is too long for the box', 'The translation is wrong'], answer: 0, explain: 'The Noto fonts help with nearly every script.' }
  ],
  project:
  {
    id: 'other-scripts-p',
    title: 'A second script',
    instructions: `<p>Prepare a page of your project for a script that you don't usually use.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which script and why? Who\'d need it?', placeholder: '...', rows: 4 }, { label: 'Direction, height, line breaks, capitals: what\'s different?', placeholder: '...', rows: 4 }, { label: 'Which font, and where do you get it?', placeholder: '...', rows: 4 }, { label: 'What\'s mirrored, what isn\'t?', placeholder: '...', rows: 4 }, { label: 'Who could check it for you?', placeholder: '...', rows: 4 }],
    checklist: ['I asked at least one person who reads this script, or I know whom I\'d ask'],
    model: `<p><b>Ukrainian</b> for the third floor.</p>
<p><b>Direction:</b> as before. <b>Height:</b> as before. <b>Breaks:</b> long words. <b>Capitals:</b> yes, fewer than in German.</p>
<p><b>Font:</b> "Inter" contains Cyrillic, tested with ґ, є, ї.</p>
<p><b>Mirrored:</b> nothing.</p>
<p><b>Checks it:</b> Olena from the third floor, with cake.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
