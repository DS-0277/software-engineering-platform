window.LESSONS.push({
  id: 'easing',
  title: 'Time and easing',
  summary: 'How long, and how it starts and stops.',
  sections: [
    {
      heading: 'Nothing in the world starts at once',
      html: `
<p>A ferry casts off slowly, gets faster, and comes alongside gently. If it went from 0 to full speed at once and stopped just as suddenly, you'd be frightened. It's the same on the screen. The course of the speed is called <b>easing</b>.</p>
<div class="tbl"><table><tr><th>Name</th><th>What it does</th><th>What for</th></tr><tr><td><b>ease-out</b></td><td>starts fast, stops gently</td><td>what <b>comes in</b>: it's there at once and lands softly</td></tr><tr><td><b>ease-in</b></td><td>starts gently, gets fast</td><td>what <b>goes out</b></td></tr><tr><td><b>ease-in-out</b></td><td>gentle at both ends</td><td>what moves <b>from one place to another</b></td></tr><tr><td><b>linear</b></td><td>always the same</td><td>only for turning and progress</td></tr><tr><td><b>spring</b></td><td>goes a little too far and back</td><td>playful things, sparingly</td></tr></table></div>
`
    },
    {
      heading: 'How long?',
      html: `
<div class="tbl"><table><tr><th>What</th><th>Duration</th></tr><tr><td>Button reacts, small colour change</td><td>100 to 150 ms</td></tr><tr><td>Menu, tooltip, small thing appears</td><td>150 to 250 ms</td></tr><tr><td>Page, dialog, large area</td><td>250 to 400 ms</td></tr><tr><td>Longer</td><td>only if there's something to celebrate, or something really takes that long</td></tr></table></div>
<p>Three rules of thumb: <b>the larger and the further, the longer. Going is quicker than coming. In case of doubt, shorter.</b> While you're building, 400 ms feels right. After the twentieth time, it's too long.</p>
`
    },
    {
      heading: 'What may move?',
      html: `
<p>On the web, two things run smoothly even on old phones: <b>position and size through <code>transform</code></b>, and <b><code>opacity</code></b>. If you animate <code>width</code>, <code>height</code>, <code>top</code> or <code>margin</code> instead, the browser has to rearrange the page in every single frame. It then jerks on Henrik's phone.</p>
`,
      tip: 'In your design system, define three durations and two curves, and nobody will discuss 280 versus 300 any more.'
    }
  ],
  exercises: [
    {
      id: 'easing-1',
      title: 'Let the message land gently',
      instructions: `<p>"Ticket saved" appears far too slowly and like a machine. Improve the transition: suitable duration, ease-out, and only with <code>transform</code> and <code>opacity</code>.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="page">
  <h2>09:40 to Alder</h2>
  <p>Pier 2</p>
  <div class="toast" role="status">Ticket saved</div>
</div>`,
      'style.css': `.page { position: relative; height: 200px; background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; overflow: hidden; }
.toast {
  position: absolute; left: 16px; right: 16px; bottom: 16px;
  background: #17695f; color: #fff8ea; border-radius: 10px; padding: 14px;
  animation: come 2s linear both;
}
@keyframes come {
  from { bottom: -60px; }
  to   { bottom: 16px; }
}`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 230,
      goals: [
      { t: 'It takes between 150 and 400 milliseconds', js: `var d = num('.toast', 'animation-duration'); if (/ms/.test(css('.toast', 'animation-duration'))) d = d / 1000; return d >= .15 && d <= .4;` },
      { t: 'It starts fast and lands gently (ease-out, or a curve like it)', js: `return /ease-out|cubic-bezier\\(\\s*0(\\.[0-3]\\d*)?\\s*,/.test(src('style.css'));` },
      { t: 'The motion uses transform, and bottom no longer moves', js: `var k = (src('style.css').match(/@keyframes[\\s\\S]*/) || [''])[0]; return /transform/.test(k) && !/bottom/.test(k);` },
      { t: 'It also fades in with opacity', js: `return /@keyframes[\\s\\S]*opacity/.test(src('style.css'));` }
    ],
      hint: '<code>animation: come .25s ease-out both;</code> and in <code>from</code>: <code>transform: translateY(24px); opacity: 0;</code>.',
      solution: `=== style.css
.page { position: relative; height: 200px; background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; overflow: hidden; }
.toast {
  position: absolute; left: 16px; right: 16px; bottom: 16px;
  background: #17695f; color: #fff8ea; border-radius: 10px; padding: 14px;
  animation: come .25s ease-out both;
}
@keyframes come {
  from { transform: translateY(24px); opacity: 0; }
  to   { transform: none; opacity: 1; }
}`
    },
    {
      id: 'easing-2',
      title: 'Which curve?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['ease-out', 'ease-in', 'ease-in-out', 'linear'],
      items: [
      { text: 'A menu opens', bucket: 'ease-out', why: 'There at once, lands gently.' },
      { text: 'A message leaves the screen', bucket: 'ease-in', why: 'Gathers speed.' },
      { text: 'A card moves from place 1 to place 4', bucket: 'ease-in-out', why: 'Gentle at both ends.' },
      { text: 'The circle that turns while something\'s loading', bucket: 'linear', why: 'Evenly.' },
      { text: 'A dialog appears', bucket: 'ease-out', why: 'Like the menu.' }
    ]
    },
    {
      id: 'easing-3',
      title: '"I\'ve set all transitions to 800 ms, it looks so noble"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, slow means high quality', why: 'In a presentation, yes. In daily life, people wait 800 ms a hundred times.' },
      { text: 'Set all of them to 0', why: 'Then connection and feedback are missing.' },
      { text: 'About 200 for small things, 300 for large ones, and test it after 20 repetitions', why: 'That\'s when you notice.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which easing suits something that appears?', options: ['ease-in', 'linear', 'ease-out: quick to arrive, gentle to land'], answer: 2, explain: 'What comes in should be there at once.' },
    { q: 'A dialog should open in about ...', options: ['250 to 400 ms', '50 ms', '1 to 2 seconds, so that people are able to follow the movement'], answer: 0, explain: 'Longer feels like waiting.' },
    { q: 'Why animate <code>transform</code> rather than <code>width</code>?', options: ['Because <code>width</code> can\'t be animated', 'The browser needn\'t rearrange the page every frame', 'It\'s required by the accessibility guidelines for all moving parts'], answer: 1, explain: 'That way it runs smoothly on old phones, too.' }
  ],
  project:
  {
    id: 'easing-p',
    title: 'Measure durations',
    instructions: `<p>Record three motions with the screen recorder or slow motion, and measure them.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which three?', placeholder: '...', rows: 4 }, { label: 'How long is each? (Count the frames: 60 frames are one second)', placeholder: '...', rows: 4 }, { label: 'Which curve do you suspect?', placeholder: '...', rows: 4 }, { label: 'Which one feels too long after ten repetitions?', placeholder: '...', rows: 4 }, { label: 'Your three durations and two curves for your project', placeholder: '...', rows: 4 }],
    checklist: ['I repeated the motion at least ten times'],
    model: `<p><b>Opening an app:</b> about 24 frames, 400 ms, ease-out with a small spring. <b>Menu:</b> 12 frames, 200 ms, ease-out. <b>Deleting in the to-do app:</b> 42 frames, 700 ms.</p>
<p><b>Too long:</b> the to-do app, by far. I delete ten things in a row.</p>
<p><b>Mine:</b> 120, 200, 300 ms. Coming: ease-out. Moving: ease-in-out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
